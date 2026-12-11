/// <reference lib="webworker" />
import { removeBackground } from '@imgly/background-removal'
import type { RemovalMessage } from './removeBackground'
import { cleanCutout } from './trim'

/**
 * El modelo se ejecuta en un worker: tarda varios segundos y, si no, congelaría la pantalla.
 * `isnet_quint8` es la versión pequeña (44 MB); las otras ocupan el doble y el cuádruple.
 */
const MODEL = 'isnet_quint8'

/** Modelo y motor. Los archivos se anuncian de uno en uno, así que hay que saber el total de antemano. */
const DOWNLOAD_BYTES = 56_000_000

/**
 * La librería usa tantos hilos como núcleos dice tener el equipo y no deja elegirlo.
 * Con más de 8 se estorban: en un PC con 16 tardaba el doble.
 */
const MAX_THREADS = 8
const threads = Math.min(navigator.hardwareConcurrency || 4, MAX_THREADS)
Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => threads })

const post = (message: RemovalMessage) => self.postMessage(message)

self.onmessage = async ({ data }: MessageEvent<Blob>) => {
  try {
    const downloads = new Map<string, number>()
    const cutout = await removeBackground(data, {
      model: MODEL,
      output: { format: 'image/png' },
      progress: (key, done) => {
        if (!key.startsWith('fetch:')) return post({ type: 'computing' })
        downloads.set(key, done)
        const bytes = [...downloads.values()].reduce((sum, loaded) => sum + loaded, 0)
        post({ type: 'downloading', fraction: Math.min(1, bytes / DOWNLOAD_BYTES) })
      },
    })
    post({ type: 'done', ...(await trim(cutout)) })
  } catch (e) {
    post({ type: 'error', message: String(e) })
  }
}

/** Quita los restos sueltos y el espacio transparente de alrededor, para que el sticker se pueda colocar y escalar bien. */
async function trim(blob: Blob) {
  const bitmap = await createImageBitmap(blob)
  const { width, height } = bitmap
  const canvas = new OffscreenCanvas(width, height)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  const pixels = ctx.getImageData(0, 0, width, height)
  const bounds = cleanCutout(pixels)
  if (!bounds) return { empty: true as const }
  const out = new OffscreenCanvas(bounds.width, bounds.height)
  out.getContext('2d')!.putImageData(pixels, -bounds.x, -bounds.y)
  return {
    empty: false as const,
    blob: await out.convertToBlob({ type: 'image/png' }),
    width: bounds.width,
    height: bounds.height,
    /** Qué parte de la foto original ocupa el recorte, de 0 a 1. */
    crop: {
      x: bounds.x / width,
      y: bounds.y / height,
      width: bounds.width / width,
      height: bounds.height / height,
    },
  }
}
