import { PDFDocument, PrintScaling, rgb } from 'pdf-lib'
import type { Design, InsertSize } from '../../types/design'
import { effectiveRadius } from '../geometry'
import { canvasToBlob } from '../images'
import { mmToPt, mmToPx } from '../units'
import { renderDesign } from './renderDesign'

/** Contorno del insert como ruta SVG, en puntos PDF. */
function outlinePath(size: InsertSize): string {
  const w = mmToPt(size.widthMm)
  const h = mmToPt(size.heightMm)
  const r = mmToPt(effectiveRadius(size))
  return (
    `M ${r} 0 H ${w - r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h} ` +
    `H ${r} A ${r} ${r} 0 0 1 0 ${h - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`
  )
}

/** PDF de una página con el tamaño exacto del insert. */
export async function buildPdf(jpeg: Uint8Array, size: InsertSize, title: string, cutLine: boolean) {
  const pdf = await PDFDocument.create()
  pdf.setTitle(title)
  pdf.setCreator('Inkset')
  // Pide al visor que no proponga «ajustar a la página» al imprimir.
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None)
  const width = mmToPt(size.widthMm)
  const height = mmToPt(size.heightMm)
  const page = pdf.addPage([width, height])
  page.drawImage(await pdf.embedJpg(jpeg), { x: 0, y: 0, width, height })
  if (cutLine) {
    page.drawSvgPath(outlinePath(size), { x: 0, y: height, borderColor: rgb(0.55, 0.55, 0.55), borderWidth: 0.5 })
  }
  return pdf.save()
}

export async function exportPdf(design: Design, { cutLine }: { cutLine: boolean }): Promise<Blob> {
  const canvas = await renderDesign(design, { pxPerMm: mmToPx(1), roundCorners: false })
  const jpeg = await canvasToBlob(canvas, 'image/jpeg', 0.95)
  canvas.width = canvas.height = 0
  const bytes = await buildPdf(new Uint8Array(await jpeg.arrayBuffer()), design.size, design.name, cutLine)
  return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' })
}
