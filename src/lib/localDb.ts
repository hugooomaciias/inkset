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
  /** `null`: creado sin cuenta. Pasa a ser de quien entre después en este dispositivo. */
  userId: string | null
  /** `design.updatedAt` de la última versión igual a la de la nube; `null` si nunca se ha subido. */
  syncedAt: number | null
  /** Imágenes de este diseño que ya están en la nube. */
  syncedAssets: string[]
  /** Borrado aquí, pendiente de borrar en la nube. */
  deleted: boolean
}

export interface Sticker extends Asset {
  userId: string | null
  synced: boolean
  deleted: boolean
}

interface InksetDb extends DBSchema {
  designs: { key: string; value: StoredDesign }
  assets: { key: string; value: Asset }
  stickers: { key: string; value: Sticker }
}

const NOT_SYNCED = { userId: null, syncedAt: null, syncedAssets: [], deleted: false }

let dbPromise: Promise<IDBPDatabase<InksetDb>> | null = null

function db() {
  dbPromise ??= openDB<InksetDb>('inkset', 2, {
    async upgrade(d, oldVersion, _new, tx) {
      if (oldVersion < 1) {
        d.createObjectStore('designs', { keyPath: 'id' })
        d.createObjectStore('assets', { keyPath: 'id' })
      }
      if (oldVersion < 2) {
        d.createObjectStore('stickers', { keyPath: 'id' })
        const designs = tx.objectStore('designs')
        for (const old of await designs.getAll()) await designs.put({ ...NOT_SYNCED, ...old })
      }
    },
    // Otra pestaña con una versión nueva de la app necesita actualizar la base de datos.
    blocking: () => {
      void dbPromise?.then((d) => d.close())
      dbPromise = null
    },
    terminated: () => {
      dbPromise = null
    },
  }).catch((e) => {
    dbPromise = null
    throw e
  })
  return dbPromise
}

// Diseños -----------------------------------------------------------------------

/** Todos los registros de una cuenta, incluidos los pendientes de borrar en la nube. */
export async function allDesignRecords(userId: string | null): Promise<StoredDesign[]> {
  return (await (await db()).getAll('designs')).filter((s) => s.userId === userId)
}

export async function listDesigns(userId: string | null): Promise<StoredDesign[]> {
  const mine = (await allDesignRecords(userId)).filter((s) => !s.deleted)
  return mine.sort((a, b) => b.design.updatedAt - a.design.updatedAt)
}

export async function getDesign(id: string): Promise<StoredDesign | undefined> {
  const stored = await (await db()).get('designs', id)
  return stored?.deleted ? undefined : stored
}

export async function createStoredDesign(design: Design, userId: string | null) {
  await (await db()).put('designs', { ...NOT_SYNCED, id: design.id, design, thumbnail: null, userId })
}

export async function putDesignRecord(record: StoredDesign) {
  await (await db()).put('designs', record)
}

/** Modifica un registro sin pisar lo que otra tarea haya escrito entretanto. */
export async function patchDesignRecord(
  id: string,
  patch: Partial<StoredDesign> | ((r: StoredDesign) => Partial<StoredDesign>),
) {
  const tx = (await db()).transaction('designs', 'readwrite')
  const record = await tx.store.get(id)
  if (record) await tx.store.put({ ...record, ...(typeof patch === 'function' ? patch(record) : patch) })
  await tx.done
}

export function assetIdsOf(design: Design): string[] {
  const ids = design.elements.flatMap((e) => (e.type === 'image' ? [e.assetId] : []))
  if (design.background.type === 'image') ids.push(design.background.assetId)
  return [...new Set(ids)]
}

/** Quita el diseño de «Mis diseños». Si es de una cuenta, queda marcado para borrarlo también en la nube. */
export async function deleteDesign(id: string) {
  const record = await (await db()).get('designs', id)
  if (record?.userId) await patchDesignRecord(id, { deleted: true })
  else await purgeDesign(id)
}

/** Borra el registro y las imágenes que ya no usa ningún otro diseño. */
export async function purgeDesign(id: string) {
  const tx = (await db()).transaction(['designs', 'assets'], 'readwrite')
  const designs = tx.objectStore('designs')
  const assets = tx.objectStore('assets')
  await designs.delete(id)
  const used = new Set((await designs.getAll()).flatMap((s) => assetIdsOf(s.design)))
  for (const key of await assets.getAllKeys()) if (!used.has(key)) await assets.delete(key)
  await tx.done
}

// Imágenes ----------------------------------------------------------------------

export const getAsset = async (id: string) => (await db()).get('assets', id)

export async function putAsset(asset: Asset) {
  await (await db()).put('assets', asset)
}

// Stickers ----------------------------------------------------------------------

export async function allStickerRecords(userId: string | null): Promise<Sticker[]> {
  return (await (await db()).getAll('stickers')).filter((s) => s.userId === userId)
}

export async function listStickers(userId: string | null): Promise<Sticker[]> {
  const mine = (await allStickerRecords(userId)).filter((s) => !s.deleted)
  return mine.sort((a, b) => b.createdAt - a.createdAt)
}

export async function putSticker(sticker: Sticker) {
  await (await db()).put('stickers', sticker)
}

/** Marca como subido sin deshacer un borrado hecho durante la subida. */
export async function markStickerSynced(id: string) {
  const tx = (await db()).transaction('stickers', 'readwrite')
  const sticker = await tx.store.get(id)
  if (sticker) await tx.store.put({ ...sticker, synced: true })
  await tx.done
}

export async function purgeSticker(id: string) {
  await (await db()).delete('stickers', id)
}

/** Los diseños que ya lo usan conservan su propia copia. */
export async function deleteSticker(sticker: Sticker) {
  if (sticker.userId) await putSticker({ ...sticker, deleted: true })
  else await purgeSticker(sticker.id)
}

// Cuentas -----------------------------------------------------------------------

/** Pasa a la cuenta lo que se creó en este dispositivo antes de entrar. */
export async function adoptLocalData(userId: string) {
  const tx = (await db()).transaction(['designs', 'stickers'], 'readwrite')
  const designs = tx.objectStore('designs')
  const stickers = tx.objectStore('stickers')
  for (const r of await designs.getAll()) if (r.userId === null) await designs.put({ ...r, userId })
  for (const r of await stickers.getAll()) if (r.userId === null) await stickers.put({ ...r, userId })
  await tx.done
}

export const isDesignPending = (r: StoredDesign) => r.deleted || r.syncedAt !== r.design.updatedAt
const isStickerPending = (r: Sticker) => r.deleted || !r.synced

export async function hasPendingChanges(userId: string): Promise<boolean> {
  return (
    (await allDesignRecords(userId)).some(isDesignPending) || (await allStickerRecords(userId)).some(isStickerPending)
  )
}

/** Al salir de la cuenta se borra de este dispositivo lo que ya está en la nube. */
export async function forgetSyncedData(userId: string) {
  for (const r of await allDesignRecords(userId)) if (!isDesignPending(r)) await purgeDesign(r.id)
  for (const r of await allStickerRecords(userId)) if (!isStickerPending(r)) await purgeSticker(r.id)
}

/** Pide al navegador que no borre los datos por falta de espacio o de uso. */
export function requestPersistence() {
  void navigator.storage?.persist?.().catch(() => undefined)
}
