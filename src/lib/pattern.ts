import { patternInfo, type Figure } from '../data/patterns'
import type { InsertSize, PatternBackground } from '../types/design'

type Page = Pick<InsertSize, 'widthMm' | 'heightMm'>

/** Mitad del ancho y del alto que hay que pintar para que, ya girado, el patrón cubra toda la lámina. */
export function patternReach({ widthMm, heightMm }: Page, angle: number) {
  const rad = (angle * Math.PI) / 180
  const cos = Math.abs(Math.cos(rad))
  const sin = Math.abs(Math.sin(rad))
  return { x: (widthMm * cos + heightMm * sin) / 2, y: (widthMm * sin + heightMm * cos) / 2 }
}

/** Azar que siempre da lo mismo en la misma casilla: en pantalla y al imprimir sale igual. */
export function noise(i: number, j: number, salt: number) {
  const n = Math.sin(i * 127.1 + j * 311.7 + salt * 74.7) * 43758.5453
  return n - Math.floor(n)
}

const isOdd = (n: number) => Math.abs(n) % 2 === 1

/** Índices de las casillas de lado `step` que tocan el tramo de -reach a reach, con una de margen. */
function cells(reach: number, step: number) {
  const last = Math.ceil(reach / step) + 1
  return Array.from({ length: last * 2 + 1 }, (_, i) => i - last)
}

/**
 * Dibuja el patrón en milímetros, con el origen en la esquina de la lámina. Se centra en ella.
 * Con `stamped`, cada figura se dibuja una vez y se estampa las demás: en el lienzo del editor se
 * repinta en cada fotograma y trazar cientos de figuras lo frenaría. Al exportar se trazan todas.
 */
export function paintPattern(ctx: CanvasRenderingContext2D, bg: PatternBackground, page: Page, stamped = false) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, page.widthMm, page.heightMm)
  ctx.clip()
  ctx.fillStyle = bg.back
  ctx.fillRect(0, 0, page.widthMm, page.heightMm)
  ctx.translate(page.widthMm / 2, page.heightMm / 2)
  ctx.rotate((bg.angle * Math.PI) / 180)
  const { figure } = patternInfo(bg.pattern)
  if (figure) paintFigures(ctx, bg, patternReach(page, bg.angle), figure, page, stamped)
  else paintShapes(ctx, bg, patternReach(page, bg.angle))
  ctx.restore()
}

type Reach = { x: number; y: number }

function paintFigures(
  ctx: CanvasRenderingContext2D,
  bg: PatternBackground,
  reach: Reach,
  figure: Figure,
  page: Page,
  stamped: boolean,
) {
  const { size, weight, layout } = bg
  const turn = (bg.turn * Math.PI) / 180
  const parts = figure.map(({ d, tone }) => ({ path: new Path2D(d), tone }))
  /** Dibuja la figura en un cuadro de 1 × 1. En las impares se intercambian los colores. */
  const draw = (target: CanvasRenderingContext2D, odd: boolean) => {
    const [own, other] = odd ? [bg.color2, bg.color1] : [bg.color1, bg.color2]
    for (const { path, tone } of parts) {
      target.fillStyle = { own, other, back: bg.back }[tone]
      target.fill(path)
    }
  }
  const { a, b } = ctx.getTransform()
  const stamps = stamped
    ? [false, true].map((odd) => makeStamp(Math.hypot(a, b) * size * weight, (c) => draw(c, odd)))
    : null

  const angleCos = Math.cos((bg.angle * Math.PI) / 180)
  const angleSin = Math.sin((bg.angle * Math.PI) / 180)
  /** Girado, el patrón se sale mucho de la lámina: lo que no se ve no se dibuja. */
  const visible = (x: number, y: number) =>
    Math.abs(x * angleCos - y * angleSin) < page.widthMm / 2 + size &&
    Math.abs(x * angleSin + y * angleCos) < page.heightMm / 2 + size

  for (const j of cells(reach.y, size)) {
    for (const i of cells(reach.x, size)) {
      let x = i * size
      let y = j * size
      let scale = size * weight
      let angle = turn
      if (layout !== 'aligned' && isOdd(j)) x += size / 2
      if (layout === 'scattered') {
        x += (noise(i, j, 1) - 0.5) * size * 0.5
        y += (noise(i, j, 2) - 0.5) * size * 0.5
        scale *= 0.65 + noise(i, j, 3) * 0.6
        angle += (noise(i, j, 4) - 0.5) * Math.PI * 0.6
      }
      if (!visible(x, y)) continue
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.scale(scale, scale)
      const odd = isOdd(i + j)
      if (stamps) ctx.drawImage(stamps[Number(odd)], -STAMP_SIDE / 2, -STAMP_SIDE / 2, STAMP_SIDE, STAMP_SIDE)
      else draw(ctx, odd)
      ctx.restore()
    }
  }
}

/** La figura mide 1; el margen evita que se corten sus bordes suavizados. */
const STAMP_SIDE = 1.2

/** Una figura ya dibujada, con algo más de resolución de la que ocupa en pantalla. */
function makeStamp(figurePx: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = Math.ceil(Math.min(1024, Math.max(8, figurePx * STAMP_SIDE * 1.5)))
  const ctx = canvas.getContext('2d')!
  const scale = canvas.width / STAMP_SIDE
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.width / 2)
  draw(ctx)
  return canvas
}

function paintShapes(ctx: CanvasRenderingContext2D, bg: PatternBackground, reach: Reach) {
  const { size, weight, color1, color2 } = bg
  const columns = cells(reach.x, size)
  const rows = cells(reach.y, size)
  // Cada franja es una sola pieza de lado a lado: a trozos se verían las juntas al girarla.
  const upright = (x: number, width: number) => ctx.fillRect(x - width / 2, -reach.y, width, reach.y * 2)
  const flat = (y: number, height: number) => ctx.fillRect(-reach.x, y - height / 2, reach.x * 2, height)
  const polygon = (...points: [number, number][]) => {
    ctx.beginPath()
    points.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.fill()
  }

  switch (bg.pattern) {
    case 'stripes':
    case 'duo-stripes':
      for (const i of columns) {
        ctx.fillStyle = bg.pattern === 'duo-stripes' && isOdd(i) ? color2 : color1
        upright(i * size, size * weight)
      }
      break
    case 'grid':
      ctx.fillStyle = color1
      for (const i of columns) upright((i + 0.5) * size, size * weight)
      for (const j of rows) flat((j + 0.5) * size, size * weight)
      break
    case 'gingham':
      ctx.fillStyle = color1
      ctx.globalAlpha = 0.5
      for (const i of columns) upright(i * size, size / 2)
      for (const j of rows) flat(j * size, size / 2)
      ctx.globalAlpha = 1
      for (const j of rows)
        for (const i of columns) ctx.fillRect((i - 0.25) * size, (j - 0.25) * size, size / 2, size / 2)
      break
    case 'checks':
      ctx.fillStyle = color1
      for (const j of rows)
        for (const i of columns) if (!isOdd(i + j)) ctx.fillRect((i - 0.5) * size, (j - 0.5) * size, size, size)
      break
    case 'tartan': {
      const bands: [color: string, at: number, width: number, alpha: number][] = [
        [color1, 0, weight, 0.5],
        [color2, 0, weight * 0.3, 0.55],
        [color2, 0.5, 0.04, 0.9],
        [color2, 0.42, 0.015, 0.8],
        [color2, 0.58, 0.015, 0.8],
      ]
      for (const [color, at, width, alpha] of bands) {
        ctx.fillStyle = color
        ctx.globalAlpha = alpha
        for (const i of columns) upright((i + at) * size, width * size)
        for (const j of rows) flat((j + at) * size, width * size)
      }
      ctx.globalAlpha = 1
      break
    }
    case 'diamonds': {
      const height = size * 1.5
      for (const j of cells(reach.y, height)) {
        ctx.fillStyle = isOdd(j) ? color2 : color1
        const y = j * height
        for (const i of columns) {
          const x = i * size
          polygon([x, y - height / 2], [x + size / 2, y], [x, y + height / 2], [x - size / 2, y])
        }
      }
      // Pespunte cruzado, como en los jerséis de rombos.
      ctx.strokeStyle = color2
      ctx.lineWidth = size * 0.03
      ctx.setLineDash([size * 0.12, size * 0.08])
      const span = Math.ceil(reach.x / size + reach.y / height) + 1
      const far = reach.y + height
      ctx.beginPath()
      for (let i = -span; i <= span; i++) {
        for (const side of [1, -1]) {
          const lean = (side * far * size) / height
          ctx.moveTo(i * size - lean, -far)
          ctx.lineTo(i * size + lean, far)
        }
      }
      ctx.stroke()
      break
    }
    case 'triangles': {
      const height = size * 0.866
      for (const j of cells(reach.y, height)) {
        const y = j * height
        for (const i of columns) {
          const x = (i + (isOdd(j) ? 0.5 : 0)) * size
          ctx.fillStyle = isOdd(i) ? color2 : color1
          polygon([x, y - height / 2], [x + size / 2, y + height / 2], [x - size / 2, y + height / 2])
        }
      }
      break
    }
    case 'zigzag':
    case 'waves':
      ctx.lineWidth = size * weight
      for (const j of rows) {
        ctx.strokeStyle = isOdd(j) ? color2 : color1
        ctx.beginPath()
        const y = j * size
        for (const i of columns) {
          const x = i * size
          if (bg.pattern === 'zigzag') {
            ctx.lineTo(x - size / 2, y + size / 4)
            ctx.lineTo(x, y - size / 4)
          } else {
            if (i === columns[0]) ctx.moveTo(x - size / 2, y)
            ctx.quadraticCurveTo(x - size / 4, y - size * 0.45, x, y)
            ctx.quadraticCurveTo(x + size / 4, y + size * 0.45, x + size / 2, y)
          }
        }
        ctx.stroke()
      }
      break
    case 'scales': {
      // De abajo arriba: cada fila tapa la mitad de la de debajo.
      const line = size * weight
      ctx.lineWidth = line / 2
      ctx.strokeStyle = bg.back
      for (const j of [...cells(reach.y, size / 2)].reverse()) {
        ctx.fillStyle = isOdd(j) ? color2 : color1
        for (const i of columns) {
          ctx.beginPath()
          ctx.arc((i + (isOdd(j) ? 0.5 : 0)) * size, (j * size) / 2, size / 2, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
      }
      break
    }
  }
}
