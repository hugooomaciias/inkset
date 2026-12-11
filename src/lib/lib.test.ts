import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { insertSizeFor, KINDLE_MODELS } from '../data/kindleModels'
import type { InsertSize } from '../types/design'
import { buildPdf } from './export/pdf'
import { withDpi } from './export/png'
import { fileName } from './export/saveFile'
import { coverCrop, effectiveRadius, gradientPoints } from './geometry'
import { newId } from './id'
import { mmToPt, mmToPx, normalizeAngle, ptToMm } from './units'

const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
// JPEG y PNG de 1 × 1 píxel
const JPEG = b64('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=')
const PNG = b64('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')

const size: InsertSize = { widthMm: 126.1, heightMm: 175.2, radiusMm: 9 }

describe('unidades', () => {
  it('convierte milímetros a píxeles y puntos', () => {
    expect(mmToPx(25.4)).toBeCloseTo(300)
    expect(mmToPt(25.4)).toBeCloseTo(72)
    expect(ptToMm(mmToPt(10))).toBeCloseTo(10)
  })
  it('normaliza ángulos', () => {
    expect(normalizeAngle(270)).toBe(-90)
    expect(normalizeAngle(-190)).toBe(170)
  })
})

describe('modelos', () => {
  it('el insert es entre 1 y 2 mm más pequeño que el dispositivo', () => {
    for (const m of KINDLE_MODELS) {
      const s = insertSizeFor(m)
      expect(m.deviceWidthMm - s.widthMm).toBeCloseTo(1.5)
      expect(m.deviceHeightMm - s.heightMm).toBeCloseTo(1.5)
    }
  })
})

describe('geometría', () => {
  it('recorta la imagen con la proporción de la caja y sin salirse', () => {
    const crop = coverCrop({ width: 1000, height: 500 }, { width: 100, height: 200 }, { zoom: 2, focusX: 1, focusY: 0 })
    expect(crop.width / crop.height).toBeCloseTo(0.5)
    expect(crop.x + crop.width).toBeCloseTo(1000)
    expect(crop.y).toBe(0)
  })
  it('un degradado de 180° va de arriba abajo', () => {
    const { start, end } = gradientPoints({ type: 'gradient', from: '#000', to: '#fff', angle: 180 }, size)
    expect(start.y).toBeCloseTo(0)
    expect(end.y).toBeCloseTo(size.heightMm)
    expect(start.x).toBeCloseTo(end.x)
  })
  it('limita el radio a la mitad del lado corto', () => {
    expect(effectiveRadius({ widthMm: 40, heightMm: 90, radiusMm: 30 })).toBe(20)
  })
})

describe('exportación', () => {
  it('la página del PDF mide lo mismo que el insert y pide imprimir sin escalar', async () => {
    const pdf = await PDFDocument.load(await buildPdf(JPEG, size, 'Prueba', true))
    const page = pdf.getPage(0)
    expect(pdf.getPageCount()).toBe(1)
    expect(ptToMm(page.getWidth())).toBeCloseTo(126.1, 3)
    expect(ptToMm(page.getHeight())).toBeCloseTo(175.2, 3)
    expect(String(pdf.catalog.getViewerPreferences()?.getPrintScaling())).toBe('None')
  })
  it('el PNG lleva la resolución anotada justo después de IHDR', () => {
    const out = withDpi(PNG, 300)
    expect(String.fromCharCode(...out.subarray(37, 41))).toBe('pHYs')
    expect(new DataView(out.buffer).getUint32(41)).toBe(11811)
    expect(out.length).toBe(PNG.length + 21)
  })
  it('crea nombres de archivo seguros', () => {
    expect(fileName('¡Otoño & té!', 'pdf')).toBe('otono-te.pdf')
    expect(fileName('★', 'png')).toBe('insert.png')
  })
})

it('genera UUID v4 válidos', () => {
  expect(newId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
})
