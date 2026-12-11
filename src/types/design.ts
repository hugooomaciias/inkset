/**
 * Todas las medidas de un diseño están en milímetros y con origen en la esquina superior izquierda
 * del insert. Así el mismo diseño se ve igual en cualquier pantalla y se exporta a tamaño real.
 */
export interface InsertSize {
  widthMm: number
  heightMm: number
  radiusMm: number
}

export type PatternId =
  | 'stripes'
  | 'duo-stripes'
  | 'grid'
  | 'gingham'
  | 'checks'
  | 'tartan'
  | 'diamonds'
  | 'triangles'
  | 'zigzag'
  | 'waves'
  | 'scales'
  | 'dots'
  | 'hearts'
  | 'stars'
  | 'sparkles'
  | 'flowers'
  | 'leaves'
  | 'moons'
  | 'snow'
  | 'books'
  | 'crosses'

export interface PatternBackground {
  type: 'pattern'
  pattern: PatternId
  back: string
  color1: string
  color2: string
  /** Lado del motivo que se repite, en milímetros. */
  size: number
  /** Grosor de las líneas o tamaño de las figuras respecto al motivo, de 0 a 1. */
  weight: number
  /** Inclinación de todo el patrón, en grados. */
  angle: number
  /** Giro de cada figura sobre sí misma, en grados. */
  turn: number
  /** Cómo se reparten las figuras. Los patrones de líneas no lo usan. */
  layout: 'aligned' | 'staggered' | 'scattered'
}

export type Background =
  | { type: 'color'; color: string }
  | { type: 'gradient'; from: string; to: string; angle: number }
  | PatternBackground
  /** `zoom` ≥ 1; `focusX` y `focusY` van de 0 a 1 e indican qué parte de la imagen se ve. */
  | { type: 'image'; assetId: string; zoom: number; focusX: number; focusY: number }

interface ElementBase {
  id: string
  /** Centro del elemento. */
  x: number
  y: number
  width: number
  /** Grados, en sentido horario. */
  rotation: number
  flipX: boolean
  flipY: boolean
  opacity: number
  locked: boolean
}

export interface ImageElement extends ElementBase {
  type: 'image'
  assetId: string
  height: number
}

export interface TextElement extends ElementBase {
  type: 'text'
  text: string
  fontFamily: string
  fontSize: number
  color: string
  bold: boolean
  italic: boolean
  align: 'left' | 'center' | 'right'
  lineHeight: number
}

/** El alto de un texto no se guarda: depende de la fuente y de los saltos de línea. */
export type DesignElement = ImageElement | TextElement

export interface Design {
  id: string
  name: string
  modelId: string
  /** La plantilla de la que salió, para ofrecer sus stickers. */
  templateId?: string
  /** Los colores creados para este diseño, para reutilizarlos. */
  colors?: string[]
  size: InsertSize
  background: Background
  /** De abajo a arriba: el último elemento es el que queda encima. */
  elements: DesignElement[]
  createdAt: number
  updatedAt: number
}
