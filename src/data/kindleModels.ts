import type { InsertSize } from '../types/design'

/** Milímetros que se restan al ancho y al alto del dispositivo para que el insert quepa en la carcasa. */
export const INSERT_CLEARANCE_MM = 1.5

/** Distancia al borde dentro de la cual no conviene poner nada importante. */
export const SAFE_MARGIN_MM = 4

export const CUSTOM_MODEL_ID = 'custom'

export const CUSTOM_LIMITS = { minMm: 40, maxMm: 290, maxRadiusMm: 30 }

/**
 * De dónde salen las medidas del dispositivo:
 * - `specs`: las fichas técnicas publicadas, que repiten tiendas y reseñas.
 * - `reviews`: medidas de reseñas; Amazon aún no las ha publicado en milímetros.
 * - `estimate`: una sola fuente y redondeada. Conviene medir el Kindle antes de imprimir.
 */
export type MeasureSource = 'specs' | 'reviews' | 'estimate'

export interface KindleModel {
  id: string
  name: string
  detail: string
  /** Medidas del dispositivo en vertical. */
  deviceWidthMm: number
  deviceHeightMm: number
  source: MeasureSource
  /** Cómo reconocerlo a simple vista. */
  looks: string
  /**
   * Radio de las esquinas del insert. Amazon no lo publica: es una ESTIMACIÓN.
   * Corrígelo aquí si mides una carcasa real (también se puede ajustar en cada diseño).
   */
  radiusMm: number
}

export const KINDLE_MODELS: KindleModel[] = [
  {
    id: 'kindle-2026',
    name: 'Kindle (2026)',
    detail: '2026 · 6″',
    deviceWidthMm: 102,
    deviceHeightMm: 152,
    source: 'estimate',
    looks: 'El más pequeño, con la pantalla casi hasta el borde.',
    radiusMm: 8,
  },
  {
    id: 'kindle-2022',
    name: 'Kindle',
    detail: '2022 y 2024 · 6″',
    deviceWidthMm: 108.6,
    deviceHeightMm: 157.8,
    source: 'specs',
    looks: 'Pequeño, con marco alrededor de la pantalla y carga USB-C.',
    radiusMm: 8,
  },
  {
    id: 'paperwhite-2026',
    name: 'Paperwhite y Colorsoft (2026)',
    detail: '2026 · 7″',
    deviceWidthMm: 126.8,
    deviceHeightMm: 174.7,
    source: 'reviews',
    looks: 'Pantalla de 7″ casi hasta el borde y cuerpo muy fino (6,8 mm).',
    radiusMm: 9,
  },
  {
    id: 'paperwhite-12',
    name: 'Paperwhite y Colorsoft',
    detail: '12.ª gen. (2024) · 7″',
    deviceWidthMm: 127.6,
    deviceHeightMm: 176.7,
    source: 'specs',
    looks: 'Pantalla de 7″ a ras del marco. El Colorsoft es el de color.',
    radiusMm: 9,
  },
  {
    id: 'paperwhite-11',
    name: 'Kindle Paperwhite',
    detail: '11.ª gen. (2021) · 6,8″',
    deviceWidthMm: 124.6,
    deviceHeightMm: 174.2,
    source: 'specs',
    looks: 'Pantalla de 6,8″ a ras del marco y carga USB-C.',
    radiusMm: 9,
  },
  {
    id: 'oasis',
    name: 'Kindle Oasis',
    detail: '2017 y 2019 · 7″',
    deviceWidthMm: 141,
    deviceHeightMm: 159,
    source: 'specs',
    looks: 'Casi cuadrado, más grueso por un lado y con botones para pasar página.',
    radiusMm: 7,
  },
  {
    id: 'scribe-10',
    name: 'Kindle Scribe',
    detail: '2022 y 2024 · 10,2″',
    deviceWidthMm: 196,
    deviceHeightMm: 230,
    source: 'specs',
    looks: 'Grande, con lápiz y un marco ancho en un lado.',
    radiusMm: 8,
  },
  {
    id: 'scribe-11',
    name: 'Kindle Scribe y Scribe Colorsoft',
    detail: '2025 · 11″',
    deviceWidthMm: 189,
    deviceHeightMm: 245,
    source: 'specs',
    looks: 'Grande, con lápiz y marcos iguales por los cuatro lados.',
    radiusMm: 8,
  },
]

/** El que se propone cuando no se sabe cuál es. */
export const DEFAULT_MODEL_ID = 'paperwhite-12'

export const modelById = (id: string) => KINDLE_MODELS.find((m) => m.id === id)

export const SOURCE_LABELS: Record<MeasureSource, string | null> = {
  specs: null,
  reviews: 'Medidas de reseñas: Amazon aún no las ha publicado.',
  estimate: 'Medidas aproximadas: mídelo antes de imprimir.',
}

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
