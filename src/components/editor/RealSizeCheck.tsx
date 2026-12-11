import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { renderDesign } from '../../lib/export/renderDesign'
import { CARD_MM, DEFAULT_PX_PER_MM, PX_PER_MM_LIMITS, savedPxPerMm, savePxPerMm } from '../../lib/screenScale'
import { clamp, formatMm } from '../../lib/units'
import type { Design } from '../../types/design'
import { Button, IconButton } from '../ui/Button'
import { Segmented } from '../ui/fields'
import { Close, FitScreen, Minus, Plus } from '../ui/icons'

/** Largo de la línea que se mide con una regla. En vertical no caben 10 cm junto a los controles. */
const rulerMm = (vertical: boolean) => (vertical ? 50 : 100)
/** Cada toque de los botones ± cambia la escala en esta proporción. */
const FINE_STEP = 1.002

interface Props {
  design: Design
  onClose: () => void
}

/** Enseña el diseño a tamaño real para comprobar con la funda encima de la pantalla si encaja. */
export function RealSizeCheck({ design, onClose }: Props) {
  const saved = useRef(savedPxPerMm())
  const [pxPerMm, setPxPerMm] = useState(saved.current ?? DEFAULT_PX_PER_MM)
  const [step, setStep] = useState<'calibrate' | 'check'>(saved.current ? 'check' : 'calibrate')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    // Por debajo no se debe mover nada mientras se arrastra.
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal
      aria-label="Comprobar a tamaño real"
      className="fade-in fixed inset-0 z-50 flex flex-col bg-cream"
    >
      <header className="flex items-center gap-2 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
        <h2 className="flex-1 truncate pl-2 text-lead font-semibold">
          {step === 'calibrate' ? 'Ajusta la pantalla' : 'Tamaño real'}
        </h2>
        <IconButton label="Cerrar" onClick={onClose}>
          <Close />
        </IconButton>
      </header>
      {step === 'calibrate' ? (
        <Calibrate
          pxPerMm={pxPerMm}
          onChange={setPxPerMm}
          onDone={() => {
            savePxPerMm(pxPerMm)
            setStep('check')
          }}
        />
      ) : (
        <Check design={design} pxPerMm={pxPerMm} onRecalibrate={() => setStep('calibrate')} />
      )}
    </div>
  )
}

interface CalibrateProps {
  pxPerMm: number
  onChange: (n: number) => void
  onDone: () => void
}

function Calibrate({ pxPerMm, onChange, onDone }: CalibrateProps) {
  const [tool, setTool] = useState<'card' | 'ruler'>('card')
  // En un móvil en vertical la tarjeta no cabe a lo ancho: se pone de pie.
  const vertical = useVertical()
  const drag = useRef<{ at: number; pxPerMm: number } | null>(null)
  const set = (n: number) => onChange(clamp(n, PX_PER_MM_LIMITS.min, PX_PER_MM_LIMITS.max))
  /** Lo que se estira: el largo de la tarjeta o de la regla. */
  const lengthMm = tool === 'card' ? CARD_MM.width : rulerMm(vertical)
  const pointer = (e: PointerEvent) => (vertical ? e.clientY : e.clientX)

  // Se agarra el extremo y se estira: es lo más fácil de hacer coincidir con el borde de la tarjeta.
  const start = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { at: pointer(e), pxPerMm }
  }
  const move = (e: PointerEvent) => {
    if (!drag.current) return
    set((drag.current.pxPerMm * lengthMm + pointer(e) - drag.current.at) / lengthMm)
  }
  const long = lengthMm * pxPerMm
  const short = tool === 'card' ? CARD_MM.height * pxPerMm : 56

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto w-full max-w-md space-y-3">
        <Segmented
          label="Con qué ajustar"
          value={tool}
          onChange={setTool}
          options={[
            { value: 'card', label: 'Tarjeta' },
            { value: 'ruler', label: 'Regla' },
          ]}
        />
        <p className="text-ink-soft">
          {tool === 'card'
            ? 'Apoya una tarjeta bancaria, o cualquiera de su tamaño (DNI, carné de conducir), sobre la pantalla, en la esquina de arriba a la izquierda del recuadro. Agranda o achica el recuadro hasta que tenga justo su tamaño.'
            : `Pon una regla sobre la pantalla y ajusta la línea hasta que mida exactamente ${rulerMm(vertical) / 10} cm.`}
        </p>
      </div>

      <div className="my-6 flex flex-1 items-center justify-center overflow-hidden">
        <div className="relative" style={vertical ? { width: short, height: long } : { width: long, height: short }}>
          {tool === 'card' ? (
            <div
              className="size-full border-2 border-wine bg-wine/10"
              style={{ borderRadius: CARD_MM.radius * pxPerMm }}
            />
          ) : (
            <Ruler pxPerMm={pxPerMm} lengthMm={lengthMm} vertical={vertical} />
          )}
          <span
            role="presentation"
            className={`absolute touch-none ${vertical ? 'inset-x-0 -bottom-6 h-12 cursor-ns-resize' : 'inset-y-0 -right-6 w-12 cursor-ew-resize'}`}
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            <span
              className={`absolute top-1/2 left-1/2 -translate-1/2 rounded-full bg-wine shadow-soft ${vertical ? 'h-2.5 w-12' : 'h-12 w-2.5'}`}
            />
          </span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md space-y-3">
        <div className="flex items-center gap-2">
          <IconButton label="Achicar un poco" className="bg-ink/5" onClick={() => set(pxPerMm / FINE_STEP)}>
            <Minus />
          </IconButton>
          <input
            type="range"
            aria-label="Tamaño en pantalla"
            className="slider flex-1"
            min={PX_PER_MM_LIMITS.min}
            max={PX_PER_MM_LIMITS.max}
            step={0.001}
            value={pxPerMm}
            onChange={(e) => set(Number(e.target.value))}
          />
          <IconButton label="Agrandar un poco" className="bg-ink/5" onClick={() => set(pxPerMm * FINE_STEP)}>
            <Plus />
          </IconButton>
        </div>
        <Button variant="primary" className="w-full" onClick={onDone}>
          Ya coincide
        </Button>
      </div>
    </div>
  )
}

/** Se mueve a lo largo de la línea: en vertical, de arriba abajo. */
function Ruler({ pxPerMm, lengthMm, vertical }: { pxPerMm: number; lengthMm: number; vertical: boolean }) {
  return (
    <div className={`relative size-full border-wine ${vertical ? 'border-l-2' : 'border-b-2'}`}>
      {Array.from({ length: lengthMm + 1 }, (_, mm) => {
        const size = mm % 10 === 0 ? 28 : mm % 5 === 0 ? 18 : 10
        return (
          <span
            key={mm}
            className={`absolute bg-wine ${vertical ? 'left-0 h-px' : 'bottom-0 w-px'}`}
            style={vertical ? { top: mm * pxPerMm, width: size } : { left: mm * pxPerMm, height: size }}
          >
            {mm % 10 === 0 && mm < lengthMm && (
              <span
                className={`absolute text-xs tabular-nums ${vertical ? 'top-0 left-8 -translate-y-1/2' : 'bottom-8 left-0 -translate-x-1/2'}`}
              >
                {mm / 10}
              </span>
            )}
          </span>
        )
      })}
    </div>
  )
}

function useVertical() {
  const [vertical, setVertical] = useState(() => window.innerHeight > window.innerWidth)
  useEffect(() => {
    const update = () => setVertical(window.innerHeight > window.innerWidth)
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return vertical
}

interface CheckProps {
  design: Design
  pxPerMm: number
  onRecalibrate: () => void
}

function Check({ design, pxPerMm, onRecalibrate }: CheckProps) {
  const holder = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const [outline, setOutline] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; from: { x: number; y: number } } | null>(null)
  const { widthMm, heightMm, radiusMm } = design.size
  const width = widthMm * pxPerMm
  const height = heightMm * pxPerMm

  useLayoutEffect(() => {
    let alive = true
    const ratio = window.devicePixelRatio || 1
    renderDesign(design, { pxPerMm: pxPerMm * ratio, roundCorners: true }).then(
      (canvas) => {
        if (!alive) return
        canvas.style.width = '100%'
        canvas.style.height = '100%'
        holder.current!.replaceChildren(canvas)
      },
      () => undefined,
    )
    return () => {
      alive = false
    }
  }, [design, pxPerMm])

  /** Lo que no cabe en pantalla se ve arrastrando. */
  const limit = (o: { x: number; y: number }) => {
    const box = area.current!.getBoundingClientRect()
    const maxX = Math.max(0, (width - box.width) / 2 + 24)
    const maxY = Math.max(0, (height - box.height) / 2 + 24)
    return { x: clamp(o.x, -maxX, maxX), y: clamp(o.y, -maxY, maxY) }
  }

  return (
    <>
      <div
        ref={area}
        className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, y: e.clientY, from: offset }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (d) setOffset(limit({ x: d.from.x + e.clientX - d.x, y: d.from.y + e.clientY - d.y }))
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <div
          className="absolute top-1/2 left-1/2"
          style={{ width, height, transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))` }}
        >
          <div ref={holder} className={`size-full transition-opacity ${outline ? 'opacity-0' : ''}`} />
          <div
            className="pointer-events-none absolute inset-0 border-2 border-wine"
            style={{ borderRadius: radiusMm * pxPerMm }}
          />
        </div>
      </div>
      <div className="mx-auto w-full max-w-xl space-y-3 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <p className="text-sm text-ink-soft">
          Pon la funda vacía sobre la pantalla: el borde rojo ({formatMm(widthMm)} × {formatMm(heightMm)} mm) debe
          quedar justo por dentro del hueco, con algo menos de 1 mm de holgura por cada lado. Si no cabe entero,
          arrástralo para mirar cada esquina.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button className="flex-1 px-3! whitespace-nowrap" onClick={() => setOutline(!outline)}>
            {outline ? 'Ver el diseño' : 'Solo el borde'}
          </Button>
          <Button className="flex-1 px-3! whitespace-nowrap" onClick={() => setOffset({ x: 0, y: 0 })}>
            <FitScreen /> Centrar
          </Button>
          <Button className="flex-1 px-3! whitespace-nowrap" onClick={onRecalibrate}>
            Volver a ajustar
          </Button>
        </div>
      </div>
    </>
  )
}
