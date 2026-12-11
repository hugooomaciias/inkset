import { newId } from './id'
import { getAsset, putAsset, type Asset } from './localDb'

/** Suficiente para cubrir el insert más grande (Scribe) a 300 ppp sin agotar la memoria de un móvil. */
const MAX_SIDE_PX = 3000

export const ACCEPTED_IMAGES = 'image/png,image/jpeg,image/webp'

const cache = new Map<string, Promise<HTMLImageElement>>()

export function decode(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => {
      URL.revokeObjectURL(img.src)
      reject(new Error('No se ha podido abrir la imagen'))
    }
    img.src = URL.createObjectURL(blob)
  })
}

/** Busca en la cuenta una imagen que no esté en este dispositivo. La instala accountStore. */
let fetchMissing: ((id: string) => Promise<Asset>) | null = null
export const setAssetFetcher = (fn: typeof fetchMissing) => {
  fetchMissing = fn
}

export function loadAssetImage(assetId: string): Promise<HTMLImageElement> {
  let p = cache.get(assetId)
  if (!p) {
    p = getAsset(assetId)
      .then((local) => local ?? fetchMissing?.(assetId))
      .then((asset) => {
        if (!asset) throw new Error('La imagen ya no está en este dispositivo')
        return decode(asset.blob)
      })
    p.catch(() => cache.delete(assetId))
    cache.set(assetId, p)
  }
  return p
}

/** Libera las imágenes decodificadas al salir del editor. */
export function clearImageCache() {
  for (const p of cache.values()) p.then((img) => URL.revokeObjectURL(img.src)).catch(() => undefined)
  cache.clear()
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se ha podido crear la imagen'))), type, quality),
  )
}

export async function measureImage(blob: Blob) {
  const img = await decode(blob)
  URL.revokeObjectURL(img.src)
  return { width: img.naturalWidth, height: img.naturalHeight }
}

/** Guarda en el dispositivo una imagen para usarla en un diseño. */
export async function importImage(file: File): Promise<Asset> {
  const asset = await prepareImage(file)
  await putAsset(asset)
  return asset
}

/** Reduce la imagen si es más grande de lo que se puede llegar a imprimir. */
export async function prepareImage(file: File): Promise<Asset> {
  return { id: newId(), ...(await downscale(file, MAX_SIDE_PX)), createdAt: Date.now() }
}

export async function downscale(source: Blob, maxSide: number): Promise<Pick<Asset, 'blob' | 'width' | 'height'>> {
  const img = await decode(source)
  try {
    const { naturalWidth, naturalHeight } = img
    const ratio = maxSide / Math.max(naturalWidth, naturalHeight)
    if (ratio >= 1) return { blob: source, width: naturalWidth, height: naturalHeight }
    const width = Math.round(naturalWidth * ratio)
    const height = Math.round(naturalHeight * ratio)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, width, height)
    // JPEG no admite transparencia: el resto de formatos se guarda en PNG para no perderla.
    const blob = await canvasToBlob(canvas, source.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.93)
    canvas.width = canvas.height = 0
    return { blob, width, height }
  } finally {
    URL.revokeObjectURL(img.src)
  }
}

/** Si ya tiene partes transparentes, no hace falta ofrecer quitarle el fondo. */
export async function hasTransparency(blob: Blob): Promise<boolean> {
  if (blob.type === 'image/jpeg') return false
  const img = await decode(blob)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img, 0, 0, 64, 64)
  URL.revokeObjectURL(img.src)
  const { data } = ctx.getImageData(0, 0, 64, 64)
  for (let i = 3; i < data.length; i += 4) if (data[i] < 200) return true
  return false
}
