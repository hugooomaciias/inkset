import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Design } from '../types/design'
import type { Bucket, Cloud } from './cloud'
import { createDesign, createImageElement } from './designFactory'
import {
  allDesignRecords,
  createStoredDesign,
  deleteDesign,
  deleteSticker,
  forgetSyncedData,
  getAsset,
  hasPendingChanges,
  listDesigns,
  listStickers,
  patchDesignRecord,
  purgeDesign,
  purgeSticker,
  putAsset,
  putSticker,
} from './localDb'
import { syncAll, type SyncHooks } from './sync'

const USER = 'ana'

class FakeCloud implements Cloud {
  designs = new Map<string, Design>()
  files = new Map<string, Blob>()
  fail = new Set<string>()

  private check(op: string) {
    if (this.fail.has(op)) throw new Error(`fallo: ${op}`)
  }
  async listDesigns() {
    this.check('list')
    return [...this.designs.values()].map((d) => ({ id: d.id, updatedAt: d.updatedAt }))
  }
  async getDesign(id: string) {
    return structuredClone(this.designs.get(id) ?? null)
  }
  async insertDesign(d: Design) {
    this.check(`insert:${d.name}`)
    if (this.designs.has(d.id)) throw new Error('duplicado')
    this.designs.set(d.id, structuredClone(d))
  }
  async updateDesign(d: Design, _t: string | null, base: number) {
    if (this.designs.get(d.id)?.updatedAt !== base) return false
    this.designs.set(d.id, structuredClone(d))
    return true
  }
  async deleteDesign(id: string) {
    this.designs.delete(id)
  }
  async listFiles(bucket: Bucket) {
    return [...this.files.keys()].filter((k) => k.startsWith(`${bucket}/`)).map((k) => k.slice(bucket.length + 1))
  }
  async upload(bucket: Bucket, name: string, blob: Blob) {
    this.files.set(`${bucket}/${name}`, blob)
  }
  async download(bucket: Bucket, name: string) {
    const blob = this.files.get(`${bucket}/${name}`)
    if (!blob) throw new Error('no existe')
    return blob
  }
  async removeFiles(bucket: Bucket, names: string[]) {
    for (const n of names) this.files.delete(`${bucket}/${n}`)
  }
}

let cloud: FakeCloud
let editing: string | null
let pulled: string[]
const hooks: SyncHooks = {
  measure: async () => ({ width: 10, height: 10 }),
  isBeingEdited: (id) => id === editing,
  onPulled: (d) => pulled.push(d.id),
}
const sync = () => syncAll(cloud, USER, hooks)

let clock = 1000
async function create(name: string, owner: string | null = USER, assetIds: string[] = []) {
  const design = { ...createDesign('oasis'), name, updatedAt: ++clock }
  design.elements = assetIds.map((id) => createImageElement(design.size, { id, width: 10, height: 10 }))
  await createStoredDesign(design, owner)
  return design
}
const edit = (d: Design, name: string) => patchDesignRecord(d.id, { design: { ...d, name, updatedAt: ++clock } })
const editRemote = (d: Design, name: string) => cloud.designs.set(d.id, { ...d, name, updatedAt: ++clock })
const addAsset = (id: string) =>
  putAsset({ id, blob: new Blob([id], { type: 'image/png' }), width: 10, height: 10, createdAt: 0 })
const names = async () => (await listDesigns(USER)).map((r) => r.design.name).sort()
const remoteNames = () => [...cloud.designs.values()].map((d) => d.name).sort()

beforeEach(async () => {
  cloud = new FakeCloud()
  editing = null
  pulled = []
  for (const owner of [USER, 'bea', null]) {
    for (const r of await allDesignRecords(owner)) await purgeDesign(r.id)
    for (const s of await listStickers(owner)) await purgeSticker(s.id)
  }
})

describe('diseños', () => {
  it('sube lo creado sin cuenta, con sus imágenes, y no toca lo de otra persona', async () => {
    await addAsset('foto')
    await create('A', null, ['foto'])
    await create('De Bea', 'bea')
    expect(await sync()).toBe(0)
    expect(remoteNames()).toEqual(['A'])
    expect(cloud.files.has('design-assets/foto')).toBe(true)
    expect(await hasPendingChanges(USER)).toBe(false)
  })

  it('un dispositivo nuevo recibe diseños e imágenes', async () => {
    await addAsset('foto')
    await create('A', USER, ['foto'])
    await sync()
    await forgetSyncedData(USER)
    expect(await names()).toEqual([])
    expect(await getAsset('foto')).toBeUndefined()
    await sync()
    expect(await names()).toEqual(['A'])
    expect(await getAsset('foto')).toMatchObject({ id: 'foto', width: 10 })
  })

  it('sube y baja cambios', async () => {
    const a = await create('A')
    await sync()
    await edit(a, 'A2')
    await sync()
    expect(remoteNames()).toEqual(['A2'])
    editRemote(a, 'A3')
    await sync()
    expect(await names()).toEqual(['A3'])
    expect(pulled).toEqual([a.id])
  })

  it('si cambian los dos lados, conserva ambas versiones', async () => {
    const a = await create('A')
    await sync()
    await edit(a, 'local')
    editRemote(a, 'remoto')
    expect(await sync()).toBe(0)
    expect(await names()).toEqual(['local', 'remoto (otra versión)'])
    expect(remoteNames()).toEqual(['local', 'remoto (otra versión)'])
    await sync()
    expect(await names()).toHaveLength(2)
  })

  it('no reemplaza un diseño que se está editando', async () => {
    const a = await create('A')
    await sync()
    editRemote(a, 'remoto')
    editing = a.id
    await sync()
    expect(pulled).toEqual([])
    expect(await names()).toEqual(['A', 'remoto (otra versión)'])
  })

  it('un borrado aquí borra en la nube solo lo que no usa nadie más', async () => {
    await addAsset('compartida')
    await addAsset('suya')
    const a = await create('A', USER, ['compartida', 'suya'])
    await create('B', USER, ['compartida'])
    await sync()
    await deleteDesign(a.id)
    expect(await names()).toEqual(['B'])
    await sync()
    expect(remoteNames()).toEqual(['B'])
    expect(cloud.files.has('design-assets/suya')).toBe(false)
    expect(cloud.files.has('design-assets/compartida')).toBe(true)
    expect(await allDesignRecords(USER)).toHaveLength(1)
  })

  it('un borrado en otro dispositivo se aplica, salvo que aquí haya cambios', async () => {
    const a = await create('A')
    const b = await create('B')
    await sync()
    cloud.designs.clear()
    await edit(b, 'B2')
    await sync()
    expect(await names()).toEqual(['B2'])
    expect(remoteNames()).toEqual(['B2'])
    expect(cloud.designs.has(a.id)).toBe(false)
  })

  it('un borrado aquí no elimina cambios hechos en otro dispositivo', async () => {
    const a = await create('A')
    await sync()
    await deleteDesign(a.id)
    editRemote(a, 'A nuevo')
    await sync()
    expect(await names()).toEqual(['A nuevo'])
  })

  it('el fallo de un diseño no impide subir los demás ni lo da por guardado', async () => {
    await create('malo')
    await create('bueno')
    cloud.fail.add('insert:malo')
    expect(await sync()).toBe(1)
    expect(remoteNames()).toEqual(['bueno'])
    expect(await hasPendingChanges(USER)).toBe(true)
    cloud.fail.clear()
    expect(await sync()).toBe(0)
    expect(remoteNames()).toEqual(['bueno', 'malo'])
  })

  it('si la nube no responde, no se borra nada', async () => {
    await create('A')
    await sync()
    cloud.fail.add('list')
    await expect(sync()).rejects.toThrow()
    expect(await names()).toEqual(['A'])
  })

  it('reconoce una subida cuya confirmación se perdió', async () => {
    const a = await create('A')
    cloud.designs.set(a.id, a)
    expect(await sync()).toBe(0)
    expect(await names()).toEqual(['A'])
    expect(await hasPendingChanges(USER)).toBe(false)
  })

  it('al salir conserva lo que no se ha podido subir', async () => {
    await create('subido')
    await sync()
    await create('pendiente')
    await forgetSyncedData(USER)
    expect(await names()).toEqual(['pendiente'])
  })
})

describe('stickers', () => {
  const add = (id: string, userId: string | null = USER) =>
    putSticker({
      id, userId, blob: new Blob([id]), width: 10, height: 10, createdAt: 0, synced: false, deleted: false,
    })
  const ids = async () => (await listStickers(USER)).map((s) => s.id).sort()

  it('sube, baja y borra en los dos sentidos', async () => {
    await add('gato', null)
    await add('luna')
    await cloud.upload('stickers', 'flor', new Blob(['flor']))
    await sync()
    expect(await ids()).toEqual(['flor', 'gato', 'luna'])
    expect((await cloud.listFiles('stickers')).sort()).toEqual(['flor', 'gato', 'luna'])

    await deleteSticker((await listStickers(USER)).find((s) => s.id === 'gato')!)
    await cloud.removeFiles('stickers', ['luna'])
    await sync()
    expect(await ids()).toEqual(['flor'])
    expect(await cloud.listFiles('stickers')).toEqual(['flor'])
  })
})
