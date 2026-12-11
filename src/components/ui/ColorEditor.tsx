import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { hexToHsv, hsvToHex, parseHex, type Hsv } from '../../lib/color'
import { clamp, percent } from '../../lib/units'
import { IconButton } from './Button'
import { Eyedropper } from './icons'

/** Cuentagotas del navegador. Solo existe en Chrome y Edge de escritorio. */
const EyeDropper = (window as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper

const RAINBOW = {
  '--track': 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)',
  '--track-height': '0.875rem',
} as CSSProperties

const STEPS: Record<string, [number, number]> = {
  ArrowLeft: [-0.02, 0],
  ArrowRight: [0.02, 0],
  ArrowUp: [0, 0.02],
  ArrowDown: [0, -0.02],
}

interface Props {
  value: string
  /** Se llama de continuo mientras se arrastra. */
  onChange: (color: string) => void
  /** Se llama al soltar, con el color ya elegido. */
  onSettle: (color: string) => void
}

/** Selector de color: un cuadro de intensidad y brillo, una barra de tonos y el código. */
export function ColorEditor({ value, onChange, onSettle }: Props) {
  // Se guarda aparte: el negro y los grises no tienen tono, y al pasar por ellos se perdería.
  const [hsv, setHsv] = useState(() => hexToHsv(value))
  const [text, setText] = useState(value)
  const latest = useRef(value)
  const touched = useRef(false)
  const area = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setText(value)
    if (value === latest.current) return
    latest.current = value
    setHsv(hexToHsv(value))
  }, [value])

  const apply = (next: Hsv) => {
    setHsv(next)
    const hex = hsvToHex(next)
    if (hex === latest.current) return
    latest.current = hex
    touched.current = true
    setText(hex)
    onChange(hex)
  }
  const settle = () => {
    if (touched.current) onSettle(latest.current)
    touched.current = false
  }
  const applyHex = (hex: string) => {
    const next = hexToHsv(hex)
    apply(next.s === 0 ? { ...next, h: hsv.h } : next)
  }

  const track = (e: PointerEvent) => {
    const box = area.current!.getBoundingClientRect()
    apply({
      ...hsv,
      s: clamp((e.clientX - box.left) / box.width, 0, 1),
      v: 1 - clamp((e.clientY - box.top) / box.height, 0, 1),
    })
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const step = STEPS[e.key]
    if (!step) return
    // Si no, las flechas moverían también el elemento seleccionado.
    e.stopPropagation()
    e.preventDefault()
    apply({ ...hsv, s: clamp(hsv.s + step[0], 0, 1), v: clamp(hsv.v + step[1], 0, 1) })
  }

  return (
    <div className="space-y-2">
      <div
        ref={area}
        role="slider"
        tabIndex={0}
        aria-label="Intensidad y brillo"
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={`Intensidad ${percent(hsv.s)}, brillo ${percent(hsv.v)}`}
        className="relative h-36 cursor-crosshair touch-none rounded-control border border-ink/15"
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))`,
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          track(e)
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && track(e)}
        onPointerUp={settle}
        onPointerCancel={settle}
        onKeyDown={onKeyDown}
        onKeyUp={settle}
        onBlur={settle}
      >
        <span
          className="pointer-events-none absolute size-6 -translate-1/2 rounded-full border-3 border-white shadow-[0_0_0_1px_rgb(59_47_42/0.35),0_2px_6px_rgb(59_47_42/0.35)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: value }}
        />
      </div>
      <input
        type="range"
        aria-label="Tono"
        className="slider"
        style={RAINBOW}
        min={0}
        max={359}
        value={Math.round(hsv.h)}
        aria-valuetext={`${Math.round(hsv.h)}°`}
        onChange={(e) => apply({ ...hsv, h: Number(e.target.value) })}
        onPointerUp={settle}
        onKeyUp={settle}
        onBlur={settle}
      />
      <div className="flex items-center gap-2">
        <span className="size-11 shrink-0 rounded-control border border-ink/15" style={{ background: value }} />
        <input
          aria-label="Código del color"
          className="input min-w-0 flex-1 font-mono uppercase"
          value={text}
          maxLength={7}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          onChange={(e) => {
            setText(e.target.value)
            // Con tres cifras se puede estar aún a medias.
            const hex = e.target.value.replace('#', '').length === 6 && parseHex(e.target.value)
            if (hex) applyHex(hex)
          }}
          onBlur={() => {
            const hex = parseHex(text)
            if (hex) applyHex(hex)
            setText(latest.current)
            settle()
          }}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        {EyeDropper && (
          <IconButton
            label="Coger un color de la pantalla"
            className="bg-ink/5"
            onClick={() =>
              new EyeDropper().open().then(
                ({ sRGBHex }) => {
                  const hex = parseHex(sRGBHex)
                  if (!hex) return
                  applyHex(hex)
                  settle()
                },
                // Se ha cancelado con Escape.
                () => undefined,
              )
            }
          >
            <Eyedropper />
          </IconButton>
        )}
      </div>
    </div>
  )
}
