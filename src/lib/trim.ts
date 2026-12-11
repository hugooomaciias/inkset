export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** Por debajo de esto, un píxel no se distingue del papel. */
const MIN_ALPHA = 16
/** Una mancha suelta más pequeña que esta parte de la mayor es un resto del fondo. */
const MIN_SHARE = 0.01

/**
 * Borra de la imagen los restos sueltos que deja el recorte automático y devuelve el rectángulo
 * que ocupa lo demás, o `null` si no queda nada.
 */
export function cleanCutout({ data, width, height }: Pick<ImageData, 'data' | 'width' | 'height'>): Rect | null {
  const alpha = (i: number) => data[i * 4 + 3]
  const blobOf = new Int32Array(width * height)
  const stack = new Int32Array(width * height)
  const blobs: { weight: number; left: number; right: number; top: number; bottom: number }[] = []

  for (let start = 0; start < blobOf.length; start++) {
    if (blobOf[start] || alpha(start) < MIN_ALPHA) continue
    const blob = { weight: 0, left: width, right: 0, top: height, bottom: 0 }
    const id = blobs.push(blob)
    let size = 0
    const visit = (i: number) => {
      if (blobOf[i] || alpha(i) < MIN_ALPHA) return
      blobOf[i] = id
      stack[size++] = i
    }
    visit(start)
    while (size > 0) {
      const i = stack[--size]
      const x = i % width
      const y = (i - x) / width
      blob.weight += alpha(i)
      blob.left = Math.min(blob.left, x)
      blob.right = Math.max(blob.right, x)
      blob.top = Math.min(blob.top, y)
      blob.bottom = Math.max(blob.bottom, y)
      if (x > 0) visit(i - 1)
      if (x < width - 1) visit(i + 1)
      if (y > 0) visit(i - width)
      if (y < height - 1) visit(i + width)
    }
  }
  if (blobs.length === 0) return null

  const minWeight = blobs.reduce((max, b) => Math.max(max, b.weight), 0) * MIN_SHARE
  const keep = blobs.map((b) => b.weight >= minWeight)
  for (let i = 0; i < blobOf.length; i++) if (!blobOf[i] || !keep[blobOf[i] - 1]) data[i * 4 + 3] = 0

  const rect = blobs
    .filter((_, i) => keep[i])
    .reduce((a, b) => ({
      weight: 0,
      left: Math.min(a.left, b.left),
      right: Math.max(a.right, b.right),
      top: Math.min(a.top, b.top),
      bottom: Math.max(a.bottom, b.bottom),
    }))
  return { x: rect.left, y: rect.top, width: rect.right - rect.left + 1, height: rect.bottom - rect.top + 1 }
}

interface Placed {
  x: number
  y: number
  width: number
  height: number
  rotation: number
  flipX: boolean
  flipY: boolean
}

/** Medidas de un elemento al recortar su imagen, de forma que lo que queda no se mueva del sitio. */
export function cropPlacement(el: Placed, crop: Rect): Pick<Placed, 'x' | 'y' | 'width' | 'height'> {
  const dx = (crop.x + crop.width / 2 - 0.5) * el.width * (el.flipX ? -1 : 1)
  const dy = (crop.y + crop.height / 2 - 0.5) * el.height * (el.flipY ? -1 : 1)
  const angle = (el.rotation * Math.PI) / 180
  return {
    x: el.x + dx * Math.cos(angle) - dy * Math.sin(angle),
    y: el.y + dx * Math.sin(angle) + dy * Math.cos(angle),
    width: el.width * crop.width,
    height: el.height * crop.height,
  }
}
