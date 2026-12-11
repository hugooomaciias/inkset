/**
 * Utensilios para dibujar las plantillas. Todo es SVG en texto: pesa poco, se ve nítido a cualquier
 * tamaño y se convierte en imagen al crear el diseño. Las medidas son milímetros sobre una página de
 * referencia de al menos 126 × 175 (un Paperwhite), que después se ajusta a cada Kindle.
 */

/** Un dibujo suelto, con su caja. */
export interface Art {
  w: number
  h: number
  body: string
  /** Solo los dibujos que se ofrecen como sticker: cómo se llama y con qué más palabras se busca. */
  name?: string
  tags?: string
  /** En una pegatina, el dibujo sin el borde. */
  plain?: Art
}

export const art = (w: number, h: number, ...parts: string[]): Art => ({ w, h, body: parts.join('') })

/** Un dibujo que también se puede usar suelto, como sticker. */
export const piece = (name: string, tags: string, w: number, h: number, ...parts: string[]): Art => ({
  ...art(w, h, ...parts),
  name,
  tags,
})

// Formas --------------------------------------------------------------------------

export const round = (x: number) => Math.round(x * 100) / 100

export const shape = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`

export const line = (d: string, color: string, width: number, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`

export const circle = (x: number, y: number, r: number, fill: string, extra = '') =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}" ${extra}/>`

export const oval = (x: number, y: number, rx: number, ry: number, fill: string, rot = 0, extra = '') =>
  `<ellipse cx="${round(x)}" cy="${round(y)}" rx="${rx}" ry="${ry}" fill="${fill}" ${rot ? `transform="rotate(${round(rot)} ${round(x)} ${round(y)})"` : ''} ${extra}/>`

export const box = (x: number, y: number, w: number, h: number, fill: string, r = 0, extra = '') =>
  `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${r}" fill="${fill}" ${extra}/>`

interface Move {
  x?: number
  y?: number
  rot?: number
  s?: number
  flip?: boolean
  op?: number
}

export const move = (body: string, { x = 0, y = 0, rot = 0, s = 1, flip = false, op = 1 }: Move) =>
  `<g transform="translate(${round(x)} ${round(y)})${rot ? ` rotate(${round(rot)})` : ''} scale(${flip ? -round(s) : round(s)} ${round(s)})"${op < 1 ? ` opacity="${op}"` : ''}>${body}</g>`

let placed: Set<Art> | null = null

/** Dibuja una plantilla y apunta qué dibujos se han pintado dentro de otros, como los de los estampados. */
export function watchPlaced<T>(draw: () => T): { result: T; placed: Set<Art> } {
  const found = (placed = new Set<Art>())
  try {
    return { result: draw(), placed: found }
  } finally {
    placed = null
  }
}

/** Pinta un dibujo dentro de otro, centrado en un punto. */
export const put = (a: Art, x: number, y: number, width: number, rot = 0, flip = false) => {
  placed?.add(a)
  return move(move(a.body, { x: -a.w / 2, y: -a.h / 2 }), { x, y, rot, s: width / a.w, flip })
}

export const times = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join('')

/** Repite alrededor del origen. */
export const around = (n: number, draw: string, from = 0) =>
  times(n, (i) => `<g transform="rotate(${round(from + (360 / n) * i)})">${draw}</g>`)

type Point = [x: number, y: number]

/** Curva suave que pasa por todos los puntos. */
export function curve(points: Point[], closed = false): string {
  const n = points.length
  const at = (i: number) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))])
  let d = `M${round(points[0][0])} ${round(points[0][1])}`
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const c = [
      p1[0] + (p2[0] - p0[0]) / 6,
      p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6,
      p2[1] - (p3[1] - p1[1]) / 6,
      p2[0],
      p2[1],
    ]
    d += `C${c.map(round).join(' ')}`
  }
  return closed ? `${d}Z` : d
}

export const polygon = (points: Point[]) => `M${points.map((p) => p.map(round).join(' ')).join('L')}Z`

export function star(x: number, y: number, r: number, fill: string, points = 4, inner = 0.32, rot = 0) {
  const pts = Array.from({ length: points * 2 }, (_, i): Point => {
    const a = (Math.PI * i) / points - Math.PI / 2 + (rot * Math.PI) / 180
    const d = i % 2 ? r * inner : r
    return [x + Math.cos(a) * d, y + Math.sin(a) * d]
  })
  return shape(polygon(pts), fill)
}

const HEART =
  'M0 .46C-.2 .28-.52 .06-.52-.2-.52-.38-.39-.48-.26-.48-.14-.48-.05-.41 0-.3 .05-.41 .14-.48 .26-.48 .39-.48 .52-.38 .52-.2 .52 .06 .2 .28 0 .46Z'
export const heart = (x: number, y: number, size: number, fill: string, rot = 0) =>
  move(shape(HEART, fill), { x, y, rot, s: size })
export const heartLine = (x: number, y: number, size: number, color: string, width: number, rot = 0) =>
  `<path d="${HEART}" fill="none" stroke="${color}" stroke-width="${round(width / size)}" stroke-linejoin="round" transform="translate(${round(x)} ${round(y)}) rotate(${rot}) scale(${size})"/>`

/** Luna creciente. */
export const crescent = (x: number, y: number, r: number, fill: string, rot = 0) =>
  `<path d="M90 31a17 17 0 1 0 12 27 14 14 0 0 1-12-27z" fill="${fill}" transform="translate(${x} ${y}) rotate(${rot}) scale(${round(r / 17)}) translate(-88.3 -47.9)"/>`

/** Degradado vertical para usar como relleno. `name` no se puede repetir en el mismo dibujo. */
export const fade = (name: string, stops: string[], horizontal = false) =>
  `<linearGradient id="${name}" ${horizontal ? '' : 'x2="0" y2="1"'}>${stops.map((c, i) => `<stop offset="${round(i / (stops.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>`

export const glow = (name: string, color: string, strength = 0.8) =>
  `<radialGradient id="${name}"><stop stop-color="${color}" stop-opacity="${strength}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`

// Azar que siempre sale igual -------------------------------------------------------

export function random(seed: number) {
  let s = seed * 7919 + 13
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Reparte dibujos por toda la página al tresbolillo, con un poco de desorden. */
export function scatter(
  W: number,
  H: number,
  step: number,
  seed: number,
  draw: (x: number, y: number, rand: () => number, i: number) => string,
  jitter = 0.18,
) {
  const rand = random(seed)
  const rows = Math.ceil(H / (step * 0.86)) + 2
  const cols = Math.ceil(W / step) + 2
  // Centrado, para que los bordes queden iguales.
  const x0 = (W - (cols - 1) * step) / 2
  const y0 = (H - (rows - 1) * step * 0.86) / 2
  let out = ''
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = x0 + (c + (r % 2 ? 0.25 : -0.25)) * step + (rand() - 0.5) * step * jitter * 2
      const y = y0 + r * step * 0.86 + (rand() - 0.5) * step * jitter * 2
      out += draw(x, y, rand, r * 2 + c)
    }
  return out
}

/** Colinas de lado a lado que llegan hasta abajo. */
export function hills(W: number, H: number, y: number, height: number, seed: number, fill: string) {
  const rand = random(seed)
  const steps = Math.max(3, Math.round(W / 32))
  const pts = Array.from({ length: steps + 3 }, (_, i): Point => [
    ((i - 1) * W) / steps,
    y + (rand() - 0.5) * height * 2,
  ])
  return shape(`${curve(pts)}V${H + 2}H${-W / steps}Z`, fill)
}

/** Montañas con picos. */
export function peaks(W: number, H: number, y: number, height: number, seed: number, fill: string) {
  const rand = random(seed)
  const step = 13
  const n = Math.ceil(W / step) + 2
  const pts = Array.from({ length: n }, (_, i): Point => [
    (i - 0.5) * step + rand() * 5,
    y - (i % 2 ? height * (0.45 + rand() * 0.55) : height * rand() * 0.25),
  ])
  return shape(polygon([[-9, H + 2], [-9, y], ...pts, [W + 9, y], [W + 9, H + 2]]), fill)
}

// Composición -----------------------------------------------------------------------

export const FONT = {
  playfair: 'Playfair Display',
  lora: 'Lora',
  garamond: 'EB Garamond',
  baskerville: 'Libre Baskerville',
  fraunces: 'Fraunces',
  abril: 'Abril Fatface',
  special: 'Special Elite',
  nunito: 'Nunito',
  quicksand: 'Quicksand',
  caveat: 'Caveat',
  dancing: 'Dancing Script',
  vibes: 'Great Vibes',
  pacifico: 'Pacifico',
  amatic: 'Amatic SC',
} as const

export interface ImageLayer {
  art: Art
  x: number
  y: number
  width: number
  rot?: number
  flip?: boolean
  op?: number
}

export interface TextLayer {
  text: string
  x: number
  y: number
  size: number
  font: string
  color: string
  bold?: boolean
  italic?: boolean
  /** Interlineado. */
  lh?: number
  width?: number
  rot?: number
  align?: 'left' | 'center' | 'right'
}

export type Layer = ImageLayer | TextLayer

export const img = (a: Art, x: number, y: number, width: number, more: Partial<ImageLayer> = {}): ImageLayer => ({
  art: a,
  x,
  y,
  width,
  ...more,
})

export const txt = (
  text: string,
  x: number,
  y: number,
  size: number,
  font: string,
  color: string,
  more: Partial<TextLayer> = {},
): TextLayer => ({ text, x, y, size, font, color, ...more })

/** Página de trabajo: `W` ≥ 126 y `H` ≥ 175, según las proporciones del Kindle. */
export interface Page {
  W: number
  H: number
  /** Centro. */
  X: number
  Y: number
}

export interface Composition {
  /** Un color, un degradado o un dibujo que llena la página. */
  background: string | { from: string; to: string; angle: number } | { draw: string }
  layers: Layer[]
}

export type CategoryId = 'primavera' | 'verano' | 'otono' | 'invierno' | 'romance' | 'fantasia' | 'dark' | 'destacados'

export interface Template {
  id: string
  name: string
  category: CategoryId
  /** Libros en los que se inspira, solo en «Destacados». */
  saga?: string
  draw: (page: Page) => Composition
}

export const collection = (
  category: CategoryId,
  items: [id: string, name: string, draw: Template['draw']][],
): Template[] => items.map(([id, name, draw]) => ({ id: `${category}-${id}`, name, category, draw }))
