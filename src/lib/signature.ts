import strokes from '../data/signatureStrokes.json'

export const SIGNATURE_FONT = 'Mrs Saint Delafield'
/** Unidades por cuadratín: los trazos y los avances están en esta escala. */
export const UNITS = 1000

/** Grosor, longitud y recorrido de cada trazo, en el orden en que se dibujan. */
type Stroke = [width: number, length: number, path: string]
const GLYPHS = strokes as unknown as Record<string, [advance: number, strokes: Stroke[]]>

const START_S = 0.2
const MAX_S = 1.9

export const letters = (text: string) => [...text.normalize('NFC')]

/** Si se conocen los trazos de todas las letras. Con otro alfabeto, el texto se muestra sin firma. */
export const canSign = (text: string) => letters(text).every((ch) => ch === ' ' || ch in GLYPHS)

/** Ancho aproximado, para reservar el sitio antes de que cargue la fuente. */
export const signatureWidth = (text: string) => letters(text).reduce((w, ch) => w + (GLYPHS[ch]?.[0] ?? 250), 0)

export interface TimedStroke {
  letter: number
  width: number
  path: string
  delay: number
  duration: number
}

/** Reparte el tiempo entre los trazos. Los cortos van algo más despacio, como al escribir a mano. */
export function timeStrokes(text: string): { strokes: TimedStroke[]; seconds: number } {
  const all = letters(text).flatMap((ch, letter) =>
    (GLYPHS[ch]?.[1] ?? []).map(([width, length, path]) => ({ letter, width, path, effort: length ** 0.7 })),
  )
  const total = all.reduce((sum, s) => sum + s.effort, 0)
  const writing = Math.min(MAX_S, 0.5 + letters(text).length * 0.18)
  let at = START_S
  const timed = all.map(({ effort, ...stroke }) => {
    const duration = (effort / total) * writing
    const delay = at
    at += duration
    return { ...stroke, delay, duration }
  })
  return { strokes: timed, seconds: at }
}
