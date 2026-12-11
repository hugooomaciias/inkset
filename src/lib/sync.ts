import type { Design } from '../types/design'
import type { Cloud } from './cloud'
import { newId } from './id'
import {
  adoptLocalData,
  allDesignRecords,
  allStickerRecords,
  assetIdsOf,
  getAsset,
  isDesignPending,
  markStickerSynced,
  patchDesignRecord,
  purgeDesign,
  purgeSticker,
  putAsset,
  putDesignRecord,
  putSticker,
  type Asset,
  type StoredDesign,
} from './localDb'

export interface SyncHooks {
  /** Tamaño en píxeles de una imagen descargada. */
  measure: (blob: Blob) => Promise<{ width: number; height: number }>
  /** El diseño está abierto en el editor y se ha tocado. */
  isBeingEdited: (id: string) => boolean
  /** Ha llegado una versión más nueva de un diseño. */
  onPulled: (design: Design) => void
}

const thumbName = (id: string) => `thumbs/${id}`

/**
 * Iguala el dispositivo y la nube.
 *
 * Cada registro local recuerda qué versión de la nube conoce (`syncedAt`), así que se sabe qué lado
 * ha cambiado sin fiarse de los relojes. Si han cambiado los dos, se conservan ambas versiones.
 *
 * Devuelve cuántos elementos han fallado; el fallo de uno no impide sincronizar los demás.
 */
export async function syncAll(cloud: Cloud, userId: string, hooks: SyncHooks): Promise<number> {
  await adoptLocalData(userId)
  let failures = 0
  const attempt = async (task: () => Promise<void>) => {
    try {
      await task()
    } catch (e) {
      failures++
      console.warn('[sync]', e)
    }
  }
  await syncDesigns(cloud, userId, hooks, attempt)
  await syncStickers(cloud, userId, hooks, attempt)
  return failures
}

type Attempt = (task: () => Promise<void>) => Promise<void>

async function syncDesigns(cloud: Cloud, userId: string, hooks: SyncHooks, attempt: Attempt) {
  const remote = new Map((await cloud.listDesigns()).map((d) => [d.id, d.updatedAt]))
  const local = new Map((await allDesignRecords(userId)).map((r) => [r.id, r]))

  for (const [id, remoteVersion] of remote) {
    const record = local.get(id)
    if (record?.syncedAt === remoteVersion) continue
    await attempt(async () => {
      const pending = record && !record.deleted && (isDesignPending(record) || hooks.isBeingEdited(id))
      if (!pending) return pull(cloud, userId, id, hooks)
      // La subida anterior llegó, pero no su confirmación.
      if (record.design.updatedAt !== remoteVersion) await keepBothVersions(cloud, userId, id, hooks)
      await patchDesignRecord(id, { syncedAt: remoteVersion })
    })
  }

  for (const record of await allDesignRecords(userId)) {
    if (record.deleted) continue
    const isRemote = remote.has(record.id)
    await attempt(async () => {
      if (!isRemote && record.syncedAt !== null) {
        // Se borró en otro dispositivo. Si aquí hay cambios sin subir, se vuelve a crear.
        if (!isDesignPending(record) && !hooks.isBeingEdited(record.id)) return purgeDesign(record.id)
        await patchDesignRecord(record.id, { syncedAt: null, syncedAssets: [] })
        return push(cloud, { ...record, syncedAt: null, syncedAssets: [] })
      }
      if (isDesignPending(record)) await push(cloud, record)
    })
  }

  for (const record of (await allDesignRecords(userId)).filter((r) => r.deleted)) {
    await attempt(() => removeFromCloud(cloud, userId, record))
  }
}

async function push(cloud: Cloud, { design, thumbnail, syncedAt, syncedAssets }: StoredDesign) {
  const uploaded: string[] = []
  for (const id of assetIdsOf(design)) {
    if (!syncedAssets.includes(id)) {
      const asset = await getAsset(id)
      if (!asset) continue
      await cloud.upload('design-assets', id, asset.blob)
    }
    uploaded.push(id)
  }
  if (thumbnail) await cloud.upload('design-assets', thumbName(design.id), thumbnail, true)
  const thumb = thumbnail && thumbName(design.id)

  if (syncedAt === null) await cloud.insertDesign(design, thumb)
  else if (!(await cloud.updateDesign(design, thumb, syncedAt))) {
    throw new Error('El diseño ha cambiado en otro dispositivo mientras se subía')
  }
  await patchDesignRecord(design.id, { syncedAt: design.updatedAt, syncedAssets: uploaded })
}

async function pull(cloud: Cloud, userId: string, id: string, hooks: SyncHooks) {
  const design = await cloud.getDesign(id)
  if (!design) return
  const thumbnail = await cloud.download('design-assets', thumbName(id)).catch(() => null)
  await downloadAssets(cloud, design, hooks)
  // Por si se ha empezado a editar durante la descarga: se resolverá en la próxima vuelta.
  if (hooks.isBeingEdited(id)) return
  await putDesignRecord({
    id,
    design,
    thumbnail,
    userId,
    syncedAt: design.updatedAt,
    syncedAssets: assetIdsOf(design),
    deleted: false,
  })
  hooks.onPulled(design)
}

/** La versión de este dispositivo conserva su sitio; la de la nube se guarda como un diseño aparte. */
async function keepBothVersions(cloud: Cloud, userId: string, id: string, hooks: SyncHooks) {
  const other = await cloud.getDesign(id)
  if (!other) return
  await downloadAssets(cloud, other, hooks)
  const copyId = newId()
  await putDesignRecord({
    id: copyId,
    design: { ...other, id: copyId, name: `${other.name.slice(0, 60)} (otra versión)` },
    thumbnail: await cloud.download('design-assets', thumbName(id)).catch(() => null),
    userId,
    syncedAt: null,
    syncedAssets: assetIdsOf(other),
    deleted: false,
  })
}

async function downloadAssets(cloud: Cloud, design: Design, hooks: SyncHooks) {
  for (const id of assetIdsOf(design)) {
    // Si una imagen falla, el diseño se descarga igualmente y ella se reintenta al abrirlo.
    if (!(await getAsset(id))) await downloadAsset(cloud, id, hooks.measure).catch(() => undefined)
  }
}

export async function downloadAsset(cloud: Cloud, id: string, measure: SyncHooks['measure']): Promise<Asset> {
  const blob = await cloud.download('design-assets', id)
  const asset: Asset = { id, blob, ...(await measure(blob)), createdAt: Date.now() }
  await putAsset(asset)
  return asset
}

async function removeFromCloud(cloud: Cloud, userId: string, record: StoredDesign) {
  await cloud.deleteDesign(record.id)
  const others = (await allDesignRecords(userId)).filter((r) => r.id !== record.id)
  const used = new Set(others.flatMap((r) => assetIdsOf(r.design)))
  const orphans = assetIdsOf(record.design).filter((id) => !used.has(id))
  await purgeDesign(record.id)
  await cloud.removeFiles('design-assets', [thumbName(record.id), ...orphans])
}

async function syncStickers(cloud: Cloud, userId: string, hooks: SyncHooks, attempt: Attempt) {
  const remote = new Set(await cloud.listFiles('stickers'))
  const local = new Map((await allStickerRecords(userId)).map((s) => [s.id, s]))

  for (const sticker of local.values()) {
    await attempt(async () => {
      if (sticker.deleted) {
        await cloud.removeFiles('stickers', [sticker.id])
        await purgeSticker(sticker.id)
      } else if (!sticker.synced) {
        await cloud.upload('stickers', sticker.id, sticker.blob)
        await markStickerSynced(sticker.id)
      } else if (!remote.has(sticker.id)) await purgeSticker(sticker.id)
    })
  }

  for (const id of remote) {
    if (local.has(id)) continue
    await attempt(async () => {
      const blob = await cloud.download('stickers', id)
      const size = await hooks.measure(blob)
      await putSticker({ id, blob, ...size, createdAt: Date.now(), userId, synced: true, deleted: false })
    })
  }
}
