import { CATEGORIES } from '../templates'
import { SAGA_AUTHORS } from '../templates/featured'
import { watchPlaced, type Art, type Template } from '../templates/kit'
import { sticker } from '../templates/stickers'
import type { Design, InsertSize } from '../types/design'
import { newId } from './id'
import { canvasToBlob } from './images'
import { putAsset, type Asset } from './localDb'
import { BASE_PAGE, pageFor, rasterize, SPARE, svgOf } from './templates'
import { mmToPx } from './units'

export interface CatalogSticker {
  /** El mismo dibujo con otros colores es otro sticker. */
  key: string
  name: string
  art: Art
  /** Ancho en la página con la que se dibujan las plantillas. */
  width: number
}

interface Entry extends CatalogSticker {
  words: string[]
  groups: Set<string>
  /** Títulos completos: solo cuentan si se escribe una frase. */
  titles: Set<string>
}

const MIN_WIDTH = 18
const MAX_WIDTH = 60
/** Para los dibujos que solo salen en estampados, donde son muy pequeños. */
const PATTERN_WIDTH = 26

const SMALL_WORDS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'un', 'una', 'con', 'en', 'para'])

const plainText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const wordsOf = (text: string) =>
  plainText(text)
    .split(' ')
    .filter((w) => w && !SMALL_WORDS.has(w))

const svgUrl = new WeakMap<Art, string>()
/** El dibujo como imagen, sin rasterizarlo. */
export function stickerUrl(a: Art): string {
  let url = svgUrl.get(a)
  if (!url) svgUrl.set(a, (url = `data:image/svg+xml,${encodeURIComponent(svgOf(a, a.w * 2, a.h * 2))}`))
  return url
}

/** Los stickers de una plantilla, tal como salen en ella, y los dibujos de su fondo. */
export function templateStickers(template: Template): CatalogSticker[] {
  const { result, placed } = watchPlaced(() => template.draw(BASE_PAGE))
  const found = new Map<string, CatalogSticker>()
  for (const layer of result.layers) {
    if (!('art' in layer) || !layer.art.name) continue
    const key = (layer.art.plain ?? layer.art).body
    const width = Math.max(layer.width, found.get(key)?.width ?? 0)
    found.set(key, { key, name: layer.art.name, art: layer.art, width })
  }
  for (const a of placed)
    if (a.name && !found.has(a.body))
      found.set(a.body, { key: a.body, name: a.name, art: sticker(a, PATTERN_WIDTH), width: PATTERN_WIDTH })
  return [...found.values()].map((s) => ({ ...s, width: Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, s.width)) }))
}

/** La plantilla de la que salió un diseño. Los primeros no la guardaban: se reconocen por el nombre. */
export const templateOf = ({ templateId, name }: Design): Template | undefined =>
  CATEGORIES.flatMap((c) => c.templates).find((t) => (templateId ? t.id === templateId : t.name === name))

let catalog: Entry[] | null = null

/** Todos los stickers de las plantillas, sin repetir, con las palabras que los encuentran. */
function allStickers(): Entry[] {
  if (catalog) return catalog
  const entries = new Map<string, Entry>()
  for (const category of CATEGORIES) {
    for (const template of category.templates) {
      for (const s of templateStickers(template)) {
        let entry = entries.get(s.key)
        if (!entry) {
          const plain = s.art.plain ?? s.art
          // Sueltos, todos llevan el borde de pegatina: así se distinguen sobre cualquier fondo.
          entry = {
            ...s,
            art: s.art.plain ? s.art : sticker(plain, s.width),
            words: wordsOf(s.art.tags ?? ''),
            groups: new Set(),
            titles: new Set(),
          }
          entries.set(s.key, entry)
        }
        for (const w of wordsOf(`${category.name} ${category.aliases ?? ''}`)) entry.groups.add(w)
        entry.titles.add(plainText(template.name)).add(plainText(category.name))
        if (template.saga) {
          entry.titles.add(plainText(template.saga))
          // «Amor» está en los títulos de una trilogía entera: no dice nada de cada sticker.
          for (const w of wordsOf(`${template.saga} ${SAGA_AUTHORS[template.saga]}`))
            if (w !== 'amor') entry.groups.add(w)
        }
      }
    }
  }
  return (catalog = [...entries.values()])
}

/** «corazones» debe encontrar «corazón». */
const singular = (word: string) => (word.length > 4 ? word.replace(/(es|s)$/, '') : word)

/** Busca por nombre, tema, categoría o libro. Primero, lo que más se parece. */
export function searchStickers(query: string): CatalogSticker[] {
  const phrase = plainText(query)
  const words = wordsOf(query)
  if (words.length === 0) return []
  const rank = (e: Entry) => {
    const name = wordsOf(e.name)
    const levels = words.map((word) => {
      const starts = (w: string) => w.startsWith(word) || w.startsWith(singular(word))
      return name.some(starts) ? 0 : e.words.some(starts) ? 1 : [...e.groups].some(starts) ? 2 : 9
    })
    const worst = Math.max(...levels)
    if (worst < 9) return worst
    return words.length > 1 && [...e.titles].some((t) => t.includes(phrase)) ? 3 : 9
  }
  return allStickers()
    .map((e) => ({ e, rank: rank(e) }))
    .filter((r) => r.rank < 9)
    .sort((a, b) => a.rank - b.rank)
    .map((r) => r.e)
}

const assetIds = new Map<string, string>()

/** Convierte el sticker en una imagen para el diseño. Repetirlo no ocupa más. */
export async function importSticker(
  { art, width }: CatalogSticker,
  size: InsertSize,
): Promise<{ asset: Asset; widthMm: number }> {
  const widthMm = width * pageFor(size).scale
  const key = `${widthMm} ${art.body}`
  const id = assetIds.get(key) ?? newId()
  assetIds.set(key, id)
  const canvas = await rasterize(art, widthMm * mmToPx(1) * SPARE)
  const asset = {
    id,
    blob: await canvasToBlob(canvas, 'image/png'),
    width: canvas.width,
    height: canvas.height,
    createdAt: Date.now(),
  }
  canvas.width = canvas.height = 0
  await putAsset(asset)
  return { asset, widthMm }
}
