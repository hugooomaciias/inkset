import { canvasToBlob, decode } from './images'
import type { Asset } from './localDb'

/** Ancho del borde respecto al lado mayor de la imagen: unos 2 mm en un sticker de 7 cm. */
const BORDER = 0.028
const DIRECTIONS = 24

/** Añade el borde blanco y la sombra de una pegatina troquelada, como los de las plantillas. */
export async function addStickerBorder(source: Blob): Promise<Pick<Asset, 'blob' | 'width' | 'height'>> {
  const img = await decode(source)
  const border = Math.max(2, Math.max(img.naturalWidth, img.naturalHeight) * BORDER)
  const pad = Math.ceil(border * 1.7)
  const width = img.naturalWidth + pad * 2
  const height = img.naturalHeight + pad * 2
  const newLayer = () => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    return { canvas, ctx: canvas.getContext('2d')! }
  }

  let shape = newLayer()
  shape.ctx.drawImage(img, pad, pad)
  shape.ctx.globalCompositeOperation = 'source-in'
  shape.ctx.fillStyle = '#ffffff'
  shape.ctx.fillRect(0, 0, width, height)
  // La silueta crece en varias pasadas: con una sola quedarían huecos junto a las partes finas.
  for (const step of [border / 2, border / 4, border / 4]) {
    const bigger = newLayer()
    bigger.ctx.drawImage(shape.canvas, 0, 0)
    for (let i = 0; i < DIRECTIONS; i++) {
      const angle = (i / DIRECTIONS) * Math.PI * 2
      bigger.ctx.drawImage(shape.canvas, Math.cos(angle) * step, Math.sin(angle) * step)
    }
    shape.canvas.width = shape.canvas.height = 0
    shape = bigger
  }

  const { canvas, ctx } = newLayer()
  ctx.shadowColor = 'rgb(31 20 26 / 0.38)'
  ctx.shadowBlur = border * 0.6
  ctx.shadowOffsetY = border * 0.25
  ctx.drawImage(shape.canvas, 0, 0)
  ctx.shadowColor = 'transparent'
  ctx.drawImage(img, pad, pad)
  URL.revokeObjectURL(img.src)
  shape.canvas.width = shape.canvas.height = 0
  const blob = await canvasToBlob(canvas, 'image/png')
  canvas.width = canvas.height = 0
  return { blob, width, height }
}
