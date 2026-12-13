import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { insertSizeFor, KINDLE_MODELS } from '../../data/kindleModels'
import { ptToMm } from '../units'
import { cropMarks, fitsA4, GAP_MM, layoutA4, SHEET_MARGIN_MM, type Placement } from './a4Layout'
import { buildSheetsPdf } from './pdf'

const items = (id: string, width: number, height: number, n: number) =>
  Array.from({ length: n }, () => ({ id, width, height }))
const ofModel = (modelId: string, n: number) => {
  const s = insertSizeFor(KINDLE_MODELS.find((m) => m.id === modelId)!)
  return items(modelId, s.widthMm, s.heightMm, n)
}

describe('hojas A4', () => {
  it.each([
    ['kindle-2026', 2],
    ['kindle-2022', 2],
    ['paperwhite-2026', 2],
    ['paperwhite-11', 2],
    ['paperwhite-12', 2],
    ['oasis', 2],
    ['scribe-10', 1],
    ['scribe-11', 1],
  ])('%s: caben %i por hoja', (model, perSheet) => {
    expect(layoutA4(ofModel(model, 4)).map((s) => s.placements.length)).toEqual(Array(4 / perSheet).fill(perSheet))
  })

  it('nunca se solapan, se salen del margen ni se pierden láminas', () => {
    const mixed = [
      ...ofModel('kindle-2022', 3),
      ...ofModel('paperwhite-12', 2),
      ...ofModel('scribe-10', 1),
      ...items('mini', 60, 90, 11),
      ...items('ancha', 250, 120, 1),
    ]
    const sheets = layoutA4(mixed)
    expect(sheets.flatMap((s) => s.placements.map((p) => p.id)).sort()).toEqual(mixed.map((m) => m.id).sort())
    const apart = (a: Placement, b: Placement) =>
      Math.max(b.x - a.x - a.width, a.x - b.x - b.width, b.y - a.y - a.height, a.y - b.y - b.height)
    for (const { width, height, placements } of sheets) {
      placements.forEach((p, i) => {
        expect(p.x).toBeGreaterThanOrEqual(SHEET_MARGIN_MM - 0.01)
        expect(p.y).toBeGreaterThanOrEqual(SHEET_MARGIN_MM - 0.01)
        expect(p.x + p.width).toBeLessThanOrEqual(width - SHEET_MARGIN_MM + 0.01)
        expect(p.y + p.height).toBeLessThanOrEqual(height - SHEET_MARGIN_MM + 0.01)
        for (const q of placements.slice(i + 1)) expect(apart(p, q)).toBeGreaterThanOrEqual(GAP_MM - 0.01)
      })
    }
  })

  it('descarta lo que no cabe en un A4', () => {
    expect(fitsA4({ width: 210, height: 297 })).toBe(false)
    expect(layoutA4(items('enorme', 290, 290, 1))).toEqual([])
  })

  it('las marcas de corte quedan fuera de la lámina', () => {
    const p = { id: 'a', x: 20, y: 30, width: 100, height: 150 }
    const marks = cropMarks(p)
    expect(marks).toHaveLength(8)
    for (const [x1, y1, x2, y2] of marks) {
      const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2]
      expect(mx < 20 || mx > 120 || my < 30 || my > 180).toBe(true)
    }
  })

  it('el PDF tiene páginas A4 y prepara cada diseño una sola vez', async () => {
    const JPEG =
      '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA='
    let renders = 0
    const size = insertSizeFor(KINDLE_MODELS[0])
    const jpeg = async () => (renders++, Uint8Array.from(atob(JPEG), (c) => c.charCodeAt(0)))
    const pdf = await PDFDocument.load(await buildSheetsPdf([{ id: 'a', size, copies: 3, jpeg }], true))
    expect(renders).toBe(1)
    expect(pdf.getPages().map((p) => [p.getWidth(), p.getHeight()].map((n) => Math.round(ptToMm(n))))).toEqual([
      [297, 210],
      [210, 297],
    ])
  })
})
