import Konva from 'konva'
import type { Background, ImageElement, InsertSize, TextElement } from '../types/design'
import { coverCrop, gradientPoints } from './geometry'
import { paintPattern } from './pattern'

/**
 * Propiedades de Konva compartidas por el lienzo del editor y la exportación,
 * para que lo que se imprime sea exactamente lo que se ve.
 */

/** Las imágenes suelen verse mucho más pequeñas de lo que son: sin esto, los bordes salen dentados. */
const drawImage = Konva.Image.prototype._sceneFunc
Konva.Image.prototype._sceneFunc = function (context) {
  context.setAttr('imageSmoothingQuality', 'high')
  drawImage.call(this, context)
}

/** Los textos se miden a 10× y se reducen, porque el navegador redondea mal las fuentes diminutas. */
const TEXT_UNITS = 10

export function backgroundConfig(
  bg: Background,
  size: InsertSize,
  image?: HTMLImageElement | HTMLCanvasElement | null,
  /** Para el lienzo del editor, que se repinta en cada fotograma. */
  fast = false,
): Konva.RectConfig {
  const box = { x: 0, y: 0, width: size.widthMm, height: size.heightMm }
  if (bg.type === 'color') return { ...box, fill: bg.color, fillPriority: 'color' }
  if (bg.type === 'gradient') {
    const { start, end } = gradientPoints(bg, size)
    return {
      ...box,
      fillPriority: 'linear-gradient',
      fillLinearGradientStartPoint: start,
      fillLinearGradientEndPoint: end,
      fillLinearGradientColorStops: [0, bg.from, 1, bg.to],
    }
  }
  if (bg.type === 'pattern') {
    return {
      ...box,
      fill: bg.back,
      fillPriority: 'color',
      // Se dibuja con trazos, no con una imagen repetida: queda nítido al acercarse y al imprimir.
      sceneFunc: (ctx) => paintPattern(ctx._context, bg, size, fast),
      hitFunc: (ctx, shape) => {
        ctx.beginPath()
        ctx.rect(0, 0, box.width, box.height)
        ctx.fillShape(shape)
      },
    }
  }
  if (!image) return { ...box, fill: '#ffffff', fillPriority: 'color' }
  const crop = coverCrop(
    image instanceof HTMLCanvasElement ? image : { width: image.naturalWidth, height: image.naturalHeight },
    box,
    bg,
  )
  const scale = box.width / crop.width
  return {
    ...box,
    // Blanco debajo, por si la imagen tiene transparencia, lo pone quien la dibuja.
    fillPriority: 'pattern',
    // Konva solo declara imágenes, pero el navegador también acepta un canvas.
    fillPatternImage: image as HTMLImageElement,
    fillPatternRepeat: 'no-repeat',
    fillPatternScale: { x: scale, y: scale },
    fillPatternOffset: { x: crop.x, y: crop.y },
  }
}

export const flipScale = (e: { flipX: boolean; flipY: boolean }) => ({
  scaleX: e.flipX ? -1 : 1,
  scaleY: e.flipY ? -1 : 1,
})

/** La imagen se dibuja centrada en el origen del grupo del elemento. */
export function imageConfig(el: ImageElement) {
  return {
    width: el.width,
    height: el.height,
    offsetX: el.width / 2,
    offsetY: el.height / 2,
    opacity: el.opacity,
    ...flipScale(el),
  }
}

export function textConfig(el: TextElement): Konva.TextConfig {
  const config = {
    text: el.text || ' ',
    width: el.width * TEXT_UNITS,
    fontFamily: el.fontFamily,
    fontSize: el.fontSize * TEXT_UNITS,
    fontStyle: `${el.italic ? 'italic ' : ''}${el.bold ? 'bold' : 'normal'}`,
    align: el.align,
    lineHeight: el.lineHeight,
    fill: el.color,
  }
  const probe = new Konva.Text(config)
  const height = probe.height()
  probe.destroy()
  const flip = flipScale(el)
  return {
    ...config,
    offsetX: config.width / 2,
    offsetY: height / 2,
    scaleX: flip.scaleX / TEXT_UNITS,
    scaleY: flip.scaleY / TEXT_UNITS,
    opacity: el.opacity,
  }
}
