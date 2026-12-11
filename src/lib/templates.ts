import type { Art, Composition, ImageLayer, Page, Template } from '../templates/kit'
import type { Design, DesignElement, InsertSize } from '../types/design'
import { createDesign } from './designFactory'
import { renderThumbnail } from './export/png'
import { renderDesign } from './export/renderDesign'
import { newId } from './id'
import { canvasToBlob } from './images'
import { createStoredDesign, patchDesignRecord, purgeDesign, putAsset } from './localDb'
import { kindleSize, type KindleChoice } from './profile'
import { mmToPx } from './units'

/** Página con la que se dibujaron las plantillas. En otros Kindle crece por donde haga falta. */
export const BASE_PAGE: Page = { W: 126, H: 175, X: 63, Y: 87.5 }

/** Un poco más de lo que se imprime, por si se amplía el dibujo en el editor. */
export const SPARE = 1.5

interface Drawing {
  art: Art
  widthMm: number
}

export interface BuiltTemplate {
  design: Design
  /** Dibujos del diseño, por el identificador de imagen que tendrán. */
  drawings: Map<string, Drawing>
}

export function pageFor(size: InsertSize): Page & { scale: number } {
  const scale = Math.min(size.widthMm / BASE_PAGE.W, size.heightMm / BASE_PAGE.H)
  const W = size.widthMm / scale
  const H = size.heightMm / scale
  return { scale, W, H, X: W / 2, Y: H / 2 }
}

/** Convierte una plantilla en un diseño normal, con cada dibujo y cada texto en su capa. */
export function buildTemplate(template: Template, kindle: KindleChoice): BuiltTemplate {
  const design = createDesign(kindle.modelId, kindle.size)
  const { scale, ...page } = pageFor(kindleSize(kindle))
  const { background, layers }: Composition = template.draw(page)
  const drawings: BuiltTemplate['drawings'] = new Map()
  const ids = new Map<string, string>()

  /** El mismo dibujo repetido se guarda una sola vez, al tamaño mayor. */
  const assetFor = (a: Art, widthMm: number) => {
    let id = ids.get(a.body)
    if (!id) ids.set(a.body, (id = newId()))
    drawings.set(id, { art: a, widthMm: Math.max(widthMm, drawings.get(id)?.widthMm ?? 0) })
    return id
  }

  const common = (l: { x: number; y: number; rot?: number }) => ({
    id: newId(),
    x: l.x * scale,
    y: l.y * scale,
    rotation: l.rot ?? 0,
    flipX: false,
    flipY: false,
    opacity: 1,
    locked: false,
  })
  const image = (l: ImageLayer): DesignElement => ({
    ...common(l),
    type: 'image',
    assetId: assetFor(l.art, l.width * scale),
    width: l.width * scale,
    height: (l.width * scale * l.art.h) / l.art.w,
    flipX: l.flip ?? false,
    opacity: l.op ?? 1,
  })

  design.name = template.name
  design.templateId = template.id
  design.elements = layers.map((l): DesignElement =>
    'art' in l
      ? image(l)
      : {
          ...common(l),
          type: 'text',
          text: l.text,
          width: (l.width ?? page.W - 14) * scale,
          fontFamily: l.font,
          fontSize: l.size * scale,
          color: l.color,
          bold: l.bold ?? false,
          italic: l.italic ?? false,
          align: l.align ?? 'center',
          lineHeight: l.lh ?? 1.15,
        },
  )
  if (typeof background === 'string') design.background = { type: 'color', color: background }
  else if ('from' in background) design.background = { type: 'gradient', ...background }
  else {
    const assetId = newId()
    drawings.set(assetId, { art: { w: page.W, h: page.H, body: background.draw }, widthMm: design.size.widthMm })
    design.background = { type: 'image', assetId, zoom: 1, focusX: 0.5, focusY: 0.5 }
  }
  return { design, drawings }
}

/** El dibujo como documento SVG completo. */
export const svgOf = ({ w, h, body }: Art, width: number, height: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>`

/** Dibuja el SVG en un canvas. No se usa directamente como imagen porque no todos los navegadores lo repiten bien. */
export async function rasterize(a: Art, widthPx: number): Promise<HTMLCanvasElement> {
  const width = Math.max(1, Math.round(widthPx))
  const height = Math.max(1, Math.round((widthPx * a.h) / a.w))
  const source = new Image()
  source.src = URL.createObjectURL(new Blob([svgOf(a, width, height)], { type: 'image/svg+xml' }))
  try {
    await new Promise((resolve, reject) => {
      source.onload = resolve
      source.onerror = () => reject(new Error('No se ha podido dibujar la plantilla'))
    })
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d')!.drawImage(source, 0, 0, width, height)
    return canvas
  } finally {
    URL.revokeObjectURL(source.src)
  }
}

/** Dibuja la plantilla con el mismo motor que la impresión, así que se ve igual que al usarla. */
export async function renderTemplate({ design, drawings }: BuiltTemplate, widthPx: number) {
  const pxPerMm = widthPx / design.size.widthMm
  const canvases = new Map(
    await Promise.all([...drawings].map(async ([id, d]) => [id, await rasterize(d.art, d.widthMm * pxPerMm)] as const)),
  )
  return renderDesign(design, { pxPerMm, roundCorners: false, loadImage: async (id) => canvases.get(id)! })
}

/** Guarda la plantilla como un diseño propio, con todas sus imágenes y su miniatura. */
export async function saveTemplate({ design, drawings }: BuiltTemplate, userId: string | null) {
  try {
    // De una en una, para no agotar la memoria de un móvil.
    for (const [id, d] of drawings) {
      const isBackground = design.background.type === 'image' && design.background.assetId === id
      const canvas = await rasterize(d.art, d.widthMm * mmToPx(1) * (isBackground ? 1 : SPARE))
      const { width, height } = canvas
      const blob = await canvasToBlob(canvas, 'image/png')
      canvas.width = canvas.height = 0
      await putAsset({ id, blob, width, height, createdAt: Date.now() })
    }
    await createStoredDesign(design, userId)
  } catch (e) {
    // Si no cabe, no deja imágenes sueltas ocupando espacio.
    await purgeDesign(design.id).catch(() => undefined)
    throw e
  }
  const thumbnail = await renderThumbnail(design).catch(() => null)
  if (thumbnail) await patchDesignRecord(design.id, { thumbnail })
}
