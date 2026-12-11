import { newId } from './id'
import { downscale } from './images'
import type { Asset } from './localDb'
import type { Rect } from './trim'

export interface Cutout {
  asset: Asset
  crop: Rect
}

export type RemovalMessage =
  | { type: 'downloading'; fraction: number }
  | { type: 'computing' }
  | { type: 'done'; empty: true }
  | { type: 'done'; empty: false; blob: Blob; width: number; height: number; crop: Rect }
  | { type: 'error'; message: string }

/** Un sticker de 17 cm a 300 ppp. Con fotos más grandes, un móvil puede quedarse sin memoria. */
const MAX_SIDE_PX = 2048

export class NothingFoundError extends Error {}

/** Recorta el motivo principal de una foto. La foto no sale del dispositivo. */
export async function cutOut(
  photo: Blob,
  onProgress: (m: Extract<RemovalMessage, { type: 'downloading' | 'computing' }>) => void,
  signal: AbortSignal,
): Promise<Cutout> {
  const { blob } = await downscale(photo, MAX_SIDE_PX)
  signal.throwIfAborted()
  const worker = new Worker(new URL('./removeBackground.worker.ts', import.meta.url), { type: 'module' })
  try {
    return await new Promise<Cutout>((resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason))
      worker.onerror = (e) => reject(new Error(e.message || 'No se ha podido iniciar el recorte'))
      worker.onmessage = ({ data }: MessageEvent<RemovalMessage>) => {
        if (data.type === 'error') reject(new Error(data.message))
        else if (data.type !== 'done') onProgress(data)
        else if (data.empty) reject(new NothingFoundError())
        else {
          const { blob, width, height, crop } = data
          resolve({ asset: { id: newId(), blob, width, height, createdAt: Date.now() }, crop })
        }
      }
      worker.postMessage(blob)
    })
  } finally {
    // Libera la memoria del modelo, que en un móvil es mucha.
    worker.terminate()
  }
}
