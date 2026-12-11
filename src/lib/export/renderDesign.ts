import Konva from 'konva'
import type { Design } from '../../types/design'
import { ensureFont } from '../fontLoader'
import { traceInsert } from '../geometry'
import { loadAssetImage } from '../images'
import { backgroundConfig, imageConfig, textConfig } from '../konvaConfig'

interface RenderOptions {
  pxPerMm: number
  /** Recorta las esquinas redondeadas y las deja transparentes. */
  roundCorners: boolean
  /** De dónde salen las imágenes. Por defecto, de las guardadas en el dispositivo. */
  loadImage?: (assetId: string) => Promise<HTMLImageElement | HTMLCanvasElement>
}

/** Dibuja el diseño en un canvas a la resolución pedida, sin depender del lienzo de la pantalla. */
export async function renderDesign(
  design: Design,
  { pxPerMm, roundCorners, loadImage = loadAssetImage }: RenderOptions,
) {
  const { size, background, elements } = design
  const width = Math.round(size.widthMm * pxPerMm)
  const height = Math.round(size.heightMm * pxPerMm)

  const [backgroundImage, images] = await Promise.all([
    background.type === 'image' ? loadImage(background.assetId) : null,
    Promise.all(elements.map((e) => (e.type === 'image' ? loadImage(e.assetId) : null))),
    Promise.all(elements.map((e) => (e.type === 'text' ? ensureFont(e) : null))),
  ])

  const root = new Konva.Group({
    scaleX: width / size.widthMm,
    scaleY: height / size.heightMm,
    ...(roundCorners && { clipFunc: (ctx: Konva.Context) => traceInsert(ctx, size) }),
  })
  root.add(new Konva.Rect({ width: size.widthMm, height: size.heightMm, fill: '#ffffff' }))
  root.add(new Konva.Rect(backgroundConfig(background, size, backgroundImage)))

  elements.forEach((el, i) => {
    const group = new Konva.Group({ x: el.x, y: el.y, rotation: el.rotation })
    const image = images[i]
    if (el.type === 'text') group.add(new Konva.Text(textConfig(el)))
    else if (image) group.add(new Konva.Image({ image, ...imageConfig(el) }))
    root.add(group)
  })

  const canvas = root.toCanvas({ x: 0, y: 0, width, height, pixelRatio: 1 })
  root.destroy()
  return canvas
}
