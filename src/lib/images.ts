import { newId } from './id'
import { getAsset, putAsset, type Asset } from './localDb'

/** Suficiente para cubrir el insert más grande (Scribe) a 300 ppp sin agotar la memoria de un móvil. */
const MAX_SIDE_PX = 3000

export const ACCEPTED_IMAGES = 'image/png,image/jpeg,image/webp'

const cache = new Map<string, Promise<HTMLImageElement>>()

function decode(blob: Blob): Promise<HTMLImageElement> {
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

export function loadAssetImage(assetId: string): Promise<HTMLImageElement> {
  let p = cache.get(assetId)
  if (!p) {
    p = getAsset(assetId).then((a) => {
      if (!a) throw new Error('La imagen ya no está en este dispositivo')
      return decode(a.blob)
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

/** Guarda una imagen subida, reduciéndola si es más grande de lo que se puede llegar a imprimir. */
export async function importImage(file: File): Promise<Asset> {
  const img = await decode(file)
  let blob: Blob = file
  let { naturalWidth: width, naturalHeight: height } = img
  const ratio = MAX_SIDE_PX / Math.max(width, height)
  if (ratio < 1) {
    width = Math.round(width * ratio)
    height = Math.round(height * ratio)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, width, height)
    // JPEG no admite transparencia: el resto de formatos se guarda en PNG para no perderla.
    blob = await canvasToBlob(canvas, file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.93)
    canvas.width = canvas.height = 0
  }
  URL.revokeObjectURL(img.src)
  const asset: Asset = { id: newId(), blob, width, height, createdAt: Date.now() }
  await putAsset(asset)
  return asset
}
