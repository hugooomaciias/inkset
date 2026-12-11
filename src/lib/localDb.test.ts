import 'fake-indexeddb/auto'
import { openDB } from 'idb'
import { expect, it } from 'vitest'
import { createDesign } from './designFactory'
import { listDesigns } from './localDb'

it('conserva los diseños guardados con la primera versión de la app', async () => {
  const design = { ...createDesign('oasis'), name: 'Antiguo' }
  const v1 = await openDB('inkset', 1, {
    upgrade(d) {
      d.createObjectStore('designs', { keyPath: 'id' })
      d.createObjectStore('assets', { keyPath: 'id' })
    },
  })
  await v1.put('designs', { id: design.id, design, thumbnail: null })
  v1.close()

  expect(await listDesigns(null)).toEqual([
    { id: design.id, design, thumbnail: null, userId: null, syncedAt: null, syncedAssets: [], deleted: false },
  ])
})
