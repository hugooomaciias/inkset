import type { Background, InsertSize } from '../types/design'
import { clamp } from './units'

/** Recorte de una imagen para que cubra por completo una caja, como `object-fit: cover`. */
export function coverCrop(
  image: { width: number; height: number },
  box: { width: number; height: number },
  { zoom, focusX, focusY }: { zoom: number; focusX: number; focusY: number },
) {
  const scale = Math.min(image.width / box.width, image.height / box.height) / Math.max(1, zoom)
  const width = box.width * scale
  const height = box.height * scale
  return {
    x: (image.width - width) * clamp(focusX, 0, 1),
    y: (image.height - height) * clamp(focusY, 0, 1),
    width,
    height,
  }
}

/** Extremos de un degradado lineal con el mismo criterio de ángulos que CSS (180 = de arriba abajo). */
export function gradientPoints({ angle }: Extract<Background, { type: 'gradient' }>, size: InsertSize) {
  const rad = (angle * Math.PI) / 180
  const dx = Math.sin(rad)
  const dy = -Math.cos(rad)
  const half = (Math.abs(dx) * size.widthMm + Math.abs(dy) * size.heightMm) / 2
  const cx = size.widthMm / 2
  const cy = size.heightMm / 2
  return {
    start: { x: cx - dx * half, y: cy - dy * half },
    end: { x: cx + dx * half, y: cy + dy * half },
  }
}

/** Radio que de verdad cabe en la lámina. */
export const effectiveRadius = (s: InsertSize) => clamp(s.radiusMm, 0, Math.min(s.widthMm, s.heightMm) / 2)

/** Traza un rectángulo redondeado. No usa ctx.roundRect porque falta en Safari anterior al 16. */
export function traceInsert(
  ctx: Pick<CanvasRenderingContext2D, 'beginPath' | 'moveTo' | 'arcTo' | 'closePath'>,
  size: InsertSize,
) {
  const { widthMm: w, heightMm: h } = size
  const r = effectiveRadius(size)
  ctx.beginPath()
  ctx.moveTo(r, 0)
  ctx.arcTo(w, 0, w, h, r)
  ctx.arcTo(w, h, 0, h, r)
  ctx.arcTo(0, h, 0, 0, r)
  ctx.arcTo(0, 0, w, 0, r)
  ctx.closePath()
}
