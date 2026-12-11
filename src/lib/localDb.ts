import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Design } from '../types/design'

export interface Asset {
  id: string
  blob: Blob
  width: number
  height: number
  createdAt: number
}

export interface StoredDesign {
  id: string
  design: Design
  thumbnail: Blob | null
}

interface InksetDb extends DBSchema {
  designs: { key: string; value: StoredDesign }
  assets: { key: string; value: Asset }
}

let dbPromise: Promise<IDBPDatabase<InksetDb>> | null = null

function db() {
  dbPromise ??= openDB<InksetDb>('inkset', 1, {
    upgrade(d) {
      d.createObjectStore('designs', { keyPath: 'id' })
      d.createObjectStore('assets', { keyPath: 'id' })
    },
  }).catch((e) => {
    dbPromise = null
    throw e
  })
  return dbPromise
}

export async function listDesigns(): Promise<StoredDesign[]> {
  const all = await (await db()).getAll('designs')
  return all.sort((a, b) => b.design.updatedAt - a.design.updatedAt)
}

export const getDesign = async (id: string) => (await db()).get('designs', id)

export async function putDesign(design: Design, thumbnail: Blob | null) {
  await (await db()).put('designs', { id: design.id, design, thumbnail })
}

export const getAsset = async (id: string) => (await db()).get('assets', id)

export async function putAsset(asset: Asset) {
  await (await db()).put('assets', asset)
}

export function assetIdsOf(design: Design): string[] {
  const ids = design.elements.flatMap((e) => (e.type === 'image' ? [e.assetId] : []))
  return design.background.type === 'image' ? [...ids, design.background.assetId] : ids
}

/** Borra el diseño y las imágenes que ya no usa ningún otro. */
export async function deleteDesign(id: string) {
  const tx = (await db()).transaction(['designs', 'assets'], 'readwrite')
  const designs = tx.objectStore('designs')
  const assets = tx.objectStore('assets')
  await designs.delete(id)
  const used = new Set((await designs.getAll()).flatMap((s) => assetIdsOf(s.design)))
  for (const key of await assets.getAllKeys()) if (!used.has(key)) await assets.delete(key)
  await tx.done
}

/** Pide al navegador que no borre los datos por falta de espacio o de uso. */
export function requestPersistence() {
  void navigator.storage?.persist?.().catch(() => undefined)
}
