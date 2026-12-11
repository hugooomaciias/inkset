import { PDFDocument, PrintScaling, rgb, type PDFPage } from 'pdf-lib'
import type { Design, InsertSize } from '../../types/design'
import { effectiveRadius } from '../geometry'
import { canvasToBlob } from '../images'
import { mmToPt, mmToPx } from '../units'
import { cropMarks, layoutA4 } from './a4Layout'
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

async function createPdf(title: string) {
  const pdf = await PDFDocument.create()
  pdf.setTitle(title)
  pdf.setCreator('Inkset')
  // Pide al visor que no proponga «ajustar a la página» al imprimir.
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None)
  return pdf
}

/** `x` e `y` son la esquina superior izquierda, en puntos PDF (que cuentan desde abajo). */
function drawCutLine(page: PDFPage, size: InsertSize, x: number, y: number) {
  page.drawSvgPath(outlinePath(size), { x, y, borderColor: rgb(0.55, 0.55, 0.55), borderWidth: 0.5 })
}

/** PDF de una página con el tamaño exacto del insert. */
export async function buildPdf(jpeg: Uint8Array, size: InsertSize, title: string, cutLine: boolean) {
  const pdf = await createPdf(title)
  const width = mmToPt(size.widthMm)
  const height = mmToPt(size.heightMm)
  const page = pdf.addPage([width, height])
  page.drawImage(await pdf.embedJpg(jpeg), { x: 0, y: 0, width, height })
  if (cutLine) drawCutLine(page, size, 0, height)
  return pdf.save()
}

export interface SheetItem {
  id: string
  size: InsertSize
  copies: number
  /** Se llama una sola vez, aunque haya varias copias. */
  jpeg: () => Promise<Uint8Array>
}

/** PDF con varias láminas por hoja A4, a tamaño real y con marcas de corte. */
export async function buildSheetsPdf(items: SheetItem[], cutLine: boolean) {
  const pdf = await createPdf('Inkset · Hojas A4')
  const sheets = layoutA4(
    items.flatMap(({ id, size, copies }) =>
      Array.from({ length: copies }, () => ({ id, width: size.widthMm, height: size.heightMm })),
    ),
  )
  const pages = sheets.map((s) => pdf.addPage([mmToPt(s.width), mmToPt(s.height)]))
  // Un diseño cada vez, para no tener todas las imágenes en memoria.
  for (const { id, size, copies, jpeg } of items) {
    if (copies === 0) continue
    const image = await pdf.embedJpg(await jpeg())
    sheets.forEach((sheet, i) => {
      for (const p of sheet.placements.filter((q) => q.id === id)) {
        const x = mmToPt(p.x)
        const top = mmToPt(sheet.height - p.y)
        const height = mmToPt(p.height)
        pages[i].drawImage(image, { x, y: top - height, width: mmToPt(p.width), height })
        if (cutLine) drawCutLine(pages[i], size, x, top)
        for (const [x1, y1, x2, y2] of cropMarks(p)) {
          pages[i].drawLine({
            start: { x: mmToPt(x1), y: mmToPt(sheet.height - y1) },
            end: { x: mmToPt(x2), y: mmToPt(sheet.height - y2) },
            thickness: 0.4,
            color: rgb(0, 0, 0),
          })
        }
      }
    })
  }
  return pdf.save()
}

async function renderJpeg(design: Design): Promise<Uint8Array> {
  const canvas = await renderDesign(design, { pxPerMm: mmToPx(1), roundCorners: false })
  const jpeg = await canvasToBlob(canvas, 'image/jpeg', 0.95)
  canvas.width = canvas.height = 0
  return new Uint8Array(await jpeg.arrayBuffer())
}

const toBlob = (bytes: Uint8Array) => new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' })

export async function exportPdf(design: Design, { cutLine }: { cutLine: boolean }): Promise<Blob> {
  return toBlob(await buildPdf(await renderJpeg(design), design.size, design.name, cutLine))
}

export async function exportSheetsPdf(
  designs: { design: Design; copies: number }[],
  { cutLine }: { cutLine: boolean },
): Promise<Blob> {
  const items = designs.map(({ design, copies }) => ({
    id: design.id,
    size: design.size,
    copies,
    jpeg: () => renderJpeg(design),
  }))
  return toBlob(await buildSheetsPdf(items, cutLine))
}
