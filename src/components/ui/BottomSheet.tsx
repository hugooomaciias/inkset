import { Close } from './icons'
import { useCallback, useEffect, useLayoutEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { animateSpring, projectMomentum, rubberband, type SpringAnimation } from '../../lib/spring'
import { IconButton } from './Button'
import { usePresence } from './Presence'

interface Props {
  title: string
  /** Altura de la barra inferior, sobre la que se apoya el panel. */
  bottom: number
  onClose: () => void
  /** Avisa de la altura que ocupa, para recolocar el lienzo. */
  onHeight: (px: number) => void
  children: ReactNode
}

/** Para calcular la velocidad solo cuenta el final del gesto. */
const VELOCITY_WINDOW_MS = 80

/** Panel inferior del móvil. No bloquea el lienzo, para ver los cambios mientras se hacen. */
export function BottomSheet({ title, bottom, onClose, onHeight, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const { leaving, onLeft } = usePresence()
  /** Píxeles por debajo de su sitio. Se mueve sin pasar por React, para seguir al dedo en cada fotograma. */
  const y = useRef<number | null>(null)
  const velocity = useRef(0)
  const animation = useRef<SpringAnimation | null>(null)
  const drag = useRef<{ from: number; samples: { t: number; y: number }[] } | null>(null)
  const below = useRef(bottom)
  below.current = bottom

  const place = useCallback((value: number) => {
    y.current = value
    ref.current!.style.transform = `translateY(${value}px)`
  }, [])

  const stop = useCallback(() => {
    if (animation.current) velocity.current = animation.current.stop()[0]
    animation.current = null
  }, [])

  const springTo = useCallback(
    (to: number, damping: number, onDone?: () => void) => {
      stop()
      const from = y.current!
      animation.current = animateSpring({
        from: [from],
        to: [to],
        velocity: [velocity.current],
        damping,
        response: 0.35,
        onUpdate: ([value]) => place(value),
        onDone: () => {
          animation.current = null
          velocity.current = 0
          onDone?.()
        },
      })
    },
    [place, stop],
  )

  useLayoutEffect(() => {
    const hidden = ref.current!.offsetHeight + below.current
    if (leaving) {
      springTo(hidden, 1, onLeft)
      return
    }
    if (y.current === null) place(hidden)
    springTo(0, 1)
  }, [leaving, onLeft, place, springTo])
  useEffect(() => () => void animation.current?.stop(), [])

  useLayoutEffect(() => {
    if (leaving) return
    const el = ref.current!
    const observer = new ResizeObserver(() => onHeight(el.offsetHeight))
    observer.observe(el)
    return () => {
      observer.disconnect()
      onHeight(0)
    }
  }, [onHeight, leaving])

  const start = (e: PointerEvent<HTMLElement>) => {
    if (leaving || (e.target as Element).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    // Se puede agarrar a mitad de una animación.
    stop()
    drag.current = { from: e.clientY - y.current!, samples: [{ t: e.timeStamp, y: e.clientY }] }
  }

  const move = (e: PointerEvent) => {
    if (!drag.current) return
    const raw = e.clientY - drag.current.from
    place(raw >= 0 ? raw : rubberband(raw, ref.current!.offsetHeight))
    drag.current.samples.push({ t: e.timeStamp, y: e.clientY })
  }

  const end = (e: PointerEvent, cancelled = false) => {
    if (!drag.current) return
    const recent = drag.current.samples.filter((s) => e.timeStamp - s.t < VELOCITY_WINDOW_MS)
    drag.current = null
    const seconds = recent.length > 1 ? (recent[recent.length - 1].t - recent[0].t) / 1000 : 0
    velocity.current = seconds > 0 ? (recent[recent.length - 1].y - recent[0].y) / seconds : 0
    // Decide según dónde acabaría el gesto, no dónde se ha soltado.
    const landing = y.current! + projectMomentum(velocity.current)
    if (!cancelled && landing > ref.current!.offsetHeight * 0.4) onClose()
    else springTo(0, Math.abs(velocity.current) > 200 ? 0.8 : 1)
  }

  return (
    <section
      ref={ref}
      aria-label={title}
      inert={leaving}
      style={{ bottom }}
      // Por debajo se alarga: tapa el hueco al tirar hacia arriba y queda tras la barra translúcida.
      className="absolute inset-x-0 z-10 flex max-h-[46dvh] flex-col rounded-t-surface bg-paper shadow-sheet after:absolute after:inset-x-0 after:top-[calc(100%-1px)] after:h-[60dvh] after:bg-paper"
    >
      <header
        className="flex shrink-0 cursor-grab touch-none items-center justify-between pt-3 pr-2 pl-5 active:cursor-grabbing"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={(e) => end(e, true)}
      >
        <span className="absolute top-2 left-1/2 h-1.25 w-9 -translate-x-1/2 rounded-full bg-ink/25" />
        <h2 className="text-lead">{title}</h2>
        <IconButton label="Cerrar panel" onClick={onClose}>
          <Close />
        </IconButton>
      </header>
      <div className="overflow-y-auto overscroll-contain px-5 pt-2 pb-6">{children}</div>
    </section>
  )
}
