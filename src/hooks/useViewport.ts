import type Konva from 'konva'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { InsertSize } from '../types/design'
import { animateSpring, type SpringAnimation } from '../lib/spring'
import { clamp } from '../lib/units'

/** Posición y escala (píxeles por milímetro) del insert en la pantalla. */
export interface Viewport {
  x: number
  y: number
  scale: number
}

const MIN_SCALE = 0.5
const MAX_SCALE = 40
const TAP_SLOP_PX = 6
/** Hueco para los botones de zoom, que se ocultan mientras hay un panel inferior abierto. */
const ZOOM_BAR_PX = 60

interface Options {
  containerRef: RefObject<HTMLDivElement | null>
  stageRef: RefObject<Konva.Stage | null>
  size: InsertSize
  /** Altura tapada por la cabecera. */
  topInset: number
  /** Altura tapada por la barra y el panel inferiores en el móvil. */
  bottomInset: number
  /** Si hay que dejar sitio a los botones de zoom. */
  zoomBar: boolean
  /** Un segundo dedo toca la pantalla: hay que cancelar lo que se estuviera arrastrando. */
  onPinchStart: () => void
}

export function useViewport({ containerRef, stageRef, size, topInset, bottomInset, zoomBar, onPinchStart }: Options) {
  const [viewport, setViewport] = useState<Viewport>({ x: 0, y: 0, scale: 1 })
  const [container, setContainer] = useState({ width: 0, height: 0 })
  const [panning, setPanning] = useState(false)
  /** Mientras nadie mueva el lienzo a mano, se mantiene encajado aunque cambie el espacio. */
  const autoFit = useRef(true)
  const current = useRef(viewport)
  current.current = viewport
  /** Lo que ha pasado desde que se apoyó el primer dedo. */
  const gesture = useRef({ moved: false, pinched: false })
  const pinchStart = useRef(onPinchStart)
  pinchStart.current = onPinchStart

  const animation = useRef<SpringAnimation | null>(null)
  /** Adónde va la animación en curso: pulsar + dos veces seguidas acerca dos pasos. */
  const target = useRef<Viewport | null>(null)
  const stop = useCallback(() => {
    const velocity = animation.current?.stop()
    animation.current = null
    target.current = null
    return velocity
  }, [])
  useEffect(() => () => void stop(), [stop])

  const glideTo = useCallback(
    (to: Viewport) => {
      const velocity = stop()
      const { x, y, scale } = current.current
      target.current = to
      animation.current = animateSpring({
        from: [x, y, scale],
        to: [to.x, to.y, to.scale],
        velocity,
        precision: [0.2, 0.2, 0.002],
        onUpdate: ([x, y, scale]) => setViewport({ x, y, scale }),
        onDone: () => {
          animation.current = null
          target.current = null
        },
      })
    },
    [stop],
  )

  const fit = useCallback(
    (animate = true) => {
      autoFit.current = true
      if (!container.width || !container.height) return
      const free = Math.max(120, container.height - topInset - bottomInset - (zoomBar ? ZOOM_BAR_PX : 0))
      const pad = Math.min(32, container.width * 0.06)
      const scale = Math.max(
        MIN_SCALE,
        Math.min((container.width - pad * 2) / size.widthMm, (free - pad * 2) / size.heightMm),
      )
      const next = {
        scale,
        x: (container.width - size.widthMm * scale) / 2,
        y: topInset + (free - size.heightMm * scale) / 2,
      }
      if (animate) return glideTo(next)
      stop()
      setViewport(next)
    },
    [container, topInset, bottomInset, zoomBar, size.widthMm, size.heightMm, glideTo, stop],
  )

  // Al redimensionar la ventana se ajusta en el acto; al abrir un panel o cambiar de medidas, con suavidad.
  const placedIn = useRef<{ container: object; topInset: number } | null>(null)
  useLayoutEffect(() => {
    const before = placedIn.current
    if (autoFit.current) fit(before?.container === container && before.topInset === topInset)
    placedIn.current = { container, topInset }
  }, [fit, container, topInset])

  useLayoutEffect(() => {
    const el = containerRef.current!
    const observer = new ResizeObserver(() => setContainer({ width: el.clientWidth, height: el.clientHeight }))
    observer.observe(el)
    setContainer({ width: el.clientWidth, height: el.clientHeight })
    return () => observer.disconnect()
  }, [containerRef])

  const zoomAt = useCallback(
    (px: number, py: number, factor: number, panX = 0, panY = 0) => {
      autoFit.current = false
      stop()
      setViewport((v) => {
        const scale = clamp(v.scale * factor, MIN_SCALE, MAX_SCALE)
        const k = scale / v.scale
        return { scale, x: px - (px - v.x) * k + panX, y: py - (py - v.y) * k + panY }
      })
    },
    [stop],
  )

  const zoomCenter = useCallback(
    (factor: number) => {
      autoFit.current = false
      const from = target.current ?? current.current
      const scale = clamp(from.scale * factor, MIN_SCALE, MAX_SCALE)
      const k = scale / from.scale
      const px = container.width / 2
      const py = (topInset + container.height - bottomInset) / 2
      glideTo({ scale, x: px - (px - from.x) * k, y: py - (py - from.y) * k })
    },
    [glideTo, container, topInset, bottomInset],
  )

  useEffect(() => {
    const el = containerRef.current!
    const pointers = new Map<number, { x: number; y: number }>()
    let mode: 'none' | 'pan' | 'pinch' = 'none'
    let start = { x: 0, y: 0 }
    let spaceDown = false

    const local = (e: PointerEvent | WheelEvent) => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }

    /** ¿Hay bajo el puntero algo que Konva vaya a arrastrar? */
    const hitsDraggable = (p: { x: number; y: number }) => {
      let node: Konva.Node | null = stageRef.current?.getIntersection(p) ?? null
      while (node) {
        if (node.draggable() || node.getClassName() === 'Transformer') return true
        node = node.getParent()
      }
      return false
    }

    const onDown = (e: PointerEvent) => {
      const p = local(e)
      pointers.set(e.pointerId, p)
      if (pointers.size === 1) {
        gesture.current = { moved: false, pinched: false }
        start = p
        const forced = e.button === 1 || (e.button === 0 && spaceDown)
        mode = forced || (e.button === 0 && !hitsDraggable(p)) ? 'pan' : 'none'
        if (forced) {
          e.preventDefault()
          e.stopPropagation()
        }
      } else if (pointers.size === 2) {
        gesture.current = { moved: true, pinched: true }
        mode = 'pinch'
        setPanning(false)
        pinchStart.current()
      }
    }

    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId)
      if (!prev) return
      const p = local(e)
      if (mode === 'pan') {
        if (!gesture.current.moved) {
          if (Math.hypot(p.x - start.x, p.y - start.y) < TAP_SLOP_PX) return
          gesture.current.moved = true
          stop()
          setPanning(true)
        }
        autoFit.current = false
        setViewport((v) => ({ ...v, x: v.x + p.x - prev.x, y: v.y + p.y - prev.y }))
      } else if (mode === 'pinch' && pointers.size === 2) {
        const other = [...pointers].find(([id]) => id !== e.pointerId)![1]
        const before = Math.hypot(prev.x - other.x, prev.y - other.y)
        const after = Math.hypot(p.x - other.x, p.y - other.y)
        const midX = (prev.x + other.x) / 2
        const midY = (prev.y + other.y) / 2
        if (before > 0) zoomAt(midX, midY, after / before, (p.x - prev.x) / 2, (p.y - prev.y) / 2)
      }
      pointers.set(e.pointerId, p)
    }

    const onUp = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId)) return
      // Al levantar un dedo tras pellizcar, el otro no debe mover nada.
      mode = 'none'
      setPanning(false)
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const p = local(e)
      const lines = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 24 : 1
      const delta = clamp(e.deltaY * lines, -120, 120)
      // Los paneles táctiles envían el pellizco como ctrl + rueda, con incrementos muy pequeños.
      zoomAt(p.x, p.y, Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.0018)))
    }

    const isTyping = () => document.activeElement?.matches('input, textarea, select, button') ?? false
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || isTyping()) return
      spaceDown = e.type === 'keydown'
      e.preventDefault()
    }
    const onBlur = () => {
      spaceDown = false
    }

    el.addEventListener('pointerdown', onDown, { capture: true })
    el.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    window.addEventListener('blur', onBlur)
    return () => {
      el.removeEventListener('pointerdown', onDown, { capture: true })
      el.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
      window.removeEventListener('blur', onBlur)
    }
  }, [containerRef, stageRef, zoomAt, stop])

  return { viewport, container, fit, zoomCenter, gesture, panning }
}
