import { describe, expect, it } from 'vitest'
import { createDesign } from './designFactory'
import { designLabel, EMPTY_PROFILE, isComplete, kindleSize, readProfile, writeProfile } from './profile'

const size = { widthMm: 120, heightMm: 170, radiusMm: 9 }
const custom = { modelId: 'custom', size }

describe('datos de la cuenta', () => {
  it('lee lo que guarda, con un modelo de la lista o con medidas a mano', () => {
    for (const kindle of [{ modelId: 'paperwhite-12' }, custom]) {
      const profile = readProfile(writeProfile({ name: '  Hugo  ', kindle }))
      expect(profile).toEqual({ name: 'Hugo', kindle })
      expect(isComplete(profile)).toBe(true)
    }
    expect(kindleSize({ modelId: 'paperwhite-12' }).widthMm).toBe(126.1)
    expect(kindleSize(custom)).toEqual(size)
  })

  it('cambiar un dato no toca el otro', () => {
    expect(writeProfile({ name: 'Ana' })).toEqual({ name: 'Ana' })
    expect(writeProfile({ kindle: custom })).not.toHaveProperty('name')
  })

  it('entiende las cuentas creadas antes de pedir el nombre', () => {
    const profile = readProfile({ kindle: { modelId: 'oasis' } })
    expect(profile).toEqual({ name: null, kindle: { modelId: 'oasis' } })
    expect(isComplete(profile)).toBe(false)
  })

  it('si falta o no es válido, hay que volver a preguntar', () => {
    for (const data of [
      undefined,
      {},
      { name: '   ', kindles: [] },
      { name: 7, kindles: [{ modelId: 'uno-que-ya-no-existe' }] },
      { kindles: [{ modelId: 'custom' }] },
      { kindles: [{ modelId: 'custom', size: { ...size, widthMm: 5000 } }] },
    ])
      expect(readProfile(data)).toEqual(EMPTY_PROFILE)
  })

  it('pone el nombre solo a los diseños con las medidas de su Kindle', () => {
    const profile = { name: 'Hugo', kindle: { modelId: 'oasis' } }
    expect(designLabel(createDesign('oasis'), profile)).toBe('Kindle de Hugo')
    expect(designLabel(createDesign('scribe-11'), profile)).toBe('Kindle Scribe y Scribe Colorsoft')
    expect(designLabel(createDesign('custom', size), { name: 'Hugo', kindle: custom })).toBe('Kindle de Hugo')
    expect(designLabel(createDesign('oasis'), EMPTY_PROFILE)).toBe('Kindle Oasis')
  })
})
