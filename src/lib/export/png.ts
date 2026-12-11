import type { Design } from '../../types/design'
import { canvasToBlob } from '../images'
import { mmToPx, PRINT_DPI } from '../units'
import { renderDesign } from './renderDesign'

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(bytes: Uint8Array) {
  let c = 0xffffffff
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

/**
 * Anota la resolución en el PNG (bloque pHYs). El canvas no lo hace, y sin ella
 * los programas de impresión no saben cuánto mide la imagen en papel.
 */
export function withDpi(png: Uint8Array, dpi: number): Uint8Array<ArrayBuffer> {
  const chunk = new Uint8Array(21)
  const view = new DataView(chunk.buffer)
  const pxPerMeter = Math.round(dpi / 0.0254)
  view.setUint32(0, 9)
  chunk.set([0x70, 0x48, 0x59, 0x73], 4)
  view.setUint32(8, pxPerMeter)
  view.setUint32(12, pxPerMeter)
  chunk[16] = 1
  view.setUint32(17, crc32(chunk.subarray(4, 17)))
  // Firma (8 bytes) + bloque IHDR (25 bytes): pHYs tiene que ir antes de los datos de la imagen.
  const head = 33
  const out = new Uint8Array(png.length + chunk.length)
  out.set(png.subarray(0, head))
  out.set(chunk, head)
  out.set(png.subarray(head), head + chunk.length)
  return out
}

export async function exportPng(design: Design): Promise<Blob> {
  const canvas = await renderDesign(design, { pxPerMm: mmToPx(1), roundCorners: true })
  const blob = await canvasToBlob(canvas, 'image/png')
  canvas.width = canvas.height = 0
  return new Blob([withDpi(new Uint8Array(await blob.arrayBuffer()), PRINT_DPI)], { type: 'image/png' })
}

export async function renderThumbnail(design: Design): Promise<Blob> {
  const canvas = await renderDesign(design, { pxPerMm: 360 / design.size.widthMm, roundCorners: true })
  return canvasToBlob(canvas, 'image/png')
}
