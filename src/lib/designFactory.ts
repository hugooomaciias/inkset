import { CUSTOM_MODEL_ID, DEFAULT_MODEL_ID, insertSizeFor, KINDLE_MODELS, modelById } from '../data/kindleModels'
import { DEFAULT_FONT } from '../data/fonts'
import type { Design, ImageElement, InsertSize, TextElement } from '../types/design'
import { newId } from './id'

export function createDesign(modelId: string, customSize?: InsertSize): Design {
  const model = KINDLE_MODELS.find((m) => m.id === modelId)
  const now = Date.now()
  return {
    id: newId(),
    name: 'Mi insert',
    modelId: model ? model.id : CUSTOM_MODEL_ID,
    size: model ? insertSizeFor(model) : (customSize ?? insertSizeFor(modelById(DEFAULT_MODEL_ID)!)),
    background: { type: 'color', color: '#f3d9d0' },
    elements: [],
    createdAt: now,
    updatedAt: now,
  }
}

const base = (size: InsertSize) => ({
  id: newId(),
  x: size.widthMm / 2,
  y: size.heightMm / 2,
  rotation: 0,
  flipX: false,
  flipY: false,
  opacity: 1,
  locked: false,
})

export function createImageElement(
  size: InsertSize,
  asset: { id: string; width: number; height: number },
): ImageElement {
  const scale = Math.min((size.widthMm * 0.6) / asset.width, (size.heightMm * 0.6) / asset.height)
  return { ...base(size), type: 'image', assetId: asset.id, width: asset.width * scale, height: asset.height * scale }
}

export function createTextElement(size: InsertSize): TextElement {
  return {
    ...base(size),
    type: 'text',
    text: 'Un capítulo más…',
    width: size.widthMm * 0.75,
    fontFamily: DEFAULT_FONT,
    fontSize: Math.round(size.widthMm / 10),
    color: '#3b2f2a',
    bold: false,
    italic: false,
    align: 'center',
    lineHeight: 1.2,
  }
}
