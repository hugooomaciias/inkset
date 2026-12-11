import type { Template } from '../templates/kit'
import type { Design } from '../types/design'
import { colorDistance, parseHex } from './color'
import { templateOf } from './stickerCatalog'
import { BASE_PAGE } from './templates'

const MAX_COLORS = 12
/** Más cerca que esto, dos colores parecen el mismo. */
const MIN_DISTANCE = 28

const colorsIn = (svg: string) =>
  (svg.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi) ?? []).map(parseHex).filter((c) => c !== null)

/** Los colores de una plantilla: primero el fondo, después los textos y al final los que más salen en los dibujos. */
export function templateColors(template: Template): string[] {
  const { background, layers } = template.draw(BASE_PAGE)
  const main: string[] = []
  const drawn: string[] = []
  if (typeof background === 'string') main.push(background)
  else if ('from' in background) main.push(background.from, background.to)
  else {
    const found = colorsIn(background.draw)
    main.push(...found.slice(0, 1))
    drawn.push(...found)
  }
  for (const layer of layers) {
    if ('art' in layer) drawn.push(...colorsIn((layer.art.plain ?? layer.art).body))
    else main.push(layer.color)
  }
  const count = new Map<string, number>()
  for (const c of drawn) count.set(c, (count.get(c) ?? 0) + 1)
  const byUse = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c)

  const palette: string[] = []
  for (const color of [...main.map(parseHex), ...byUse])
    if (color && palette.every((c) => colorDistance(c, color) >= MIN_DISTANCE)) palette.push(color)
  return palette.slice(0, MAX_COLORS)
}

export function designTemplateColors(design: Design): string[] {
  const template = templateOf(design)
  return template ? templateColors(template) : []
}
