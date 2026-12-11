import type { InsertSize } from '../types/design'

/** Milímetros que se restan al ancho y al alto del dispositivo para que el insert quepa en la carcasa. */
export const INSERT_CLEARANCE_MM = 1.5

/** Distancia al borde dentro de la cual no conviene poner nada importante. */
export const SAFE_MARGIN_MM = 4

export const CUSTOM_MODEL_ID = 'custom'

export const CUSTOM_LIMITS = { minMm: 40, maxMm: 290, maxRadiusMm: 30 }

export interface KindleModel {
  id: string
  name: string
  detail: string
  /** Medidas del dispositivo en vertical, según las especificaciones publicadas. */
  deviceWidthMm: number
  deviceHeightMm: number
  /**
   * Radio de las esquinas del insert. Amazon no lo publica: es una ESTIMACIÓN.
   * Corrígelo aquí si mides una carcasa real (también se puede ajustar en cada diseño).
   */
  radiusMm: number
}

export const KINDLE_MODELS: KindleModel[] = [
  { id: 'kindle-2022', name: 'Kindle', detail: '2022 y 2024 · 6″', deviceWidthMm: 108.6, deviceHeightMm: 157.8, radiusMm: 8 },
  { id: 'paperwhite-11', name: 'Kindle Paperwhite', detail: '11.ª gen. (2021) · 6,8″', deviceWidthMm: 124.6, deviceHeightMm: 174.2, radiusMm: 9 },
  { id: 'paperwhite-12', name: 'Paperwhite y Colorsoft', detail: '12.ª gen. (2024) · 7″', deviceWidthMm: 127.6, deviceHeightMm: 176.7, radiusMm: 9 },
  { id: 'oasis', name: 'Kindle Oasis', detail: '2017 y 2019 · 7″', deviceWidthMm: 141, deviceHeightMm: 159, radiusMm: 7 },
  { id: 'scribe-10', name: 'Kindle Scribe', detail: '2022 y 2024 · 10,2″', deviceWidthMm: 196, deviceHeightMm: 230, radiusMm: 8 },
  { id: 'scribe-11', name: 'Kindle Scribe y Scribe Colorsoft', detail: '2025 · 11″', deviceWidthMm: 189, deviceHeightMm: 245, radiusMm: 8 },
]

const round1 = (n: number) => Math.round(n * 10) / 10

export function insertSizeFor(model: KindleModel): InsertSize {
  return {
    widthMm: round1(model.deviceWidthMm - INSERT_CLEARANCE_MM),
    heightMm: round1(model.deviceHeightMm - INSERT_CLEARANCE_MM),
    radiusMm: model.radiusMm,
  }
}

export function modelName(id: string): string {
  return KINDLE_MODELS.find((m) => m.id === id)?.name ?? 'Tamaño personalizado'
}
