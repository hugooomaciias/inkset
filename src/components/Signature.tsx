import '@fontsource/mrs-saint-delafield/latin-400.css'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { canSign, letters, SIGNATURE_FONT, signatureWidth, timeStrokes, UNITS } from '../lib/signature'
import { prefersReducedMotion } from '../lib/spring'

/** Altura de las mayúsculas, en unidades de la fuente. Lo que sobresale no mueve las líneas de alrededor. */
const CAP_HEIGHT = 740

interface Props {
  text: string
  /** Dibujar la firma al aparecer, siguiendo el trazo de cada letra. */
  animate?: boolean
  className?: string
}

/** Texto con letra de firma. Se apoya en la línea del texto que lo rodea y toma su color. */
export function Signature({ text, animate = true, className = '' }: Props) {
  const [failed, setFailed] = useState(false)
  if (failed || !canSign(text)) return <>{text}</>
  return <Drawing key={text} text={text} animate={animate} className={className} onFail={() => setFailed(true)} />
}

function Drawing({ text, animate, className, onFail }: Required<Props> & { onFail: () => void }) {
  const maskId = useId()
  const ref = useRef<SVGTextElement>(null)
  const { strokes, seconds } = useMemo(() => timeStrokes(text), [text])
  const [width, setWidth] = useState(() => signatureWidth(text))
  /** Dónde empieza cada letra. Se sabe cuando ha cargado la fuente. */
  const [starts, setStarts] = useState<number[] | null>(null)
  const [drawing, setDrawing] = useState(() => animate && !prefersReducedMotion())
  const fail = useRef(onFail)

  useEffect(() => {
    let alive = true
    document.fonts.load(`16px "${SIGNATURE_FONT}"`, text).then(
      (loaded) => {
        if (!alive) return
        if (loaded.length === 0) return fail.current()
        const el = ref.current!
        setWidth(el.getComputedTextLength())
        setStarts(letters(text).map((_, i) => el.getStartPositionOfChar(i).x))
      },
      () => alive && fail.current(),
    )
    return () => {
      alive = false
    }
  }, [text])

  const ready = starts !== null
  useEffect(() => {
    if (!ready || !drawing) return
    // Al terminar se quita la máscara, para que la letra quede completa hasta el último detalle.
    const timer = setTimeout(() => setDrawing(false), seconds * 1000 + 100)
    return () => clearTimeout(timer)
  }, [ready, drawing, seconds])

  return (
    <span className={`signature ${className}`}>
      <span className="sr-only">{text}</span>
      <svg
        aria-hidden
        viewBox={`0 ${-CAP_HEIGHT} ${width} ${CAP_HEIGHT}`}
        style={{ width: `${width / UNITS}em`, height: `${CAP_HEIGHT / UNITS}em` }}
      >
        {drawing && starts && (
          <mask id={maskId} maskUnits="userSpaceOnUse" x={-400} y={-1100} width={width + 1200} height={1900}>
            {strokes.map((s, i) => (
              <path
                key={i}
                d={s.path}
                pathLength={1}
                transform={`translate(${starts[s.letter]} 0)`}
                strokeWidth={s.width}
                style={{ animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }}
              />
            ))}
          </mask>
        )}
        <text
          ref={ref}
          fontSize={UNITS}
          fontFamily={`"${SIGNATURE_FONT}"`}
          mask={drawing && ready ? `url(#${maskId})` : undefined}
          visibility={ready ? undefined : 'hidden'}
        >
          {text.normalize('NFC')}
        </text>
      </svg>
    </span>
  )
}
