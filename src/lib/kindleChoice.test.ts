import { describe, expect, it } from 'vitest'
import { kindleSize, readKindle } from './kindleChoice'

describe('Kindle de la cuenta', () => {
  it('lee un modelo de la lista y unas medidas a mano', () => {
    const size = { widthMm: 120, heightMm: 170, radiusMm: 9 }
    expect(readKindle({ kindle: { modelId: 'paperwhite-12' } })).toEqual({ modelId: 'paperwhite-12' })
    expect(readKindle({ kindle: { modelId: 'custom', size } })).toEqual({ modelId: 'custom', size })
    expect(kindleSize({ modelId: 'paperwhite-12' }).widthMm).toBe(126.1)
    expect(kindleSize({ modelId: 'custom', size })).toEqual(size)
  })

  it('si falta o no es válido, hay que volver a preguntar', () => {
    for (const data of [
      undefined,
      {},
      { kindle: null },
      { kindle: { modelId: 'uno-que-ya-no-existe' } },
      { kindle: { modelId: 'custom' } },
      { kindle: { modelId: 'custom', size: { widthMm: 5000, heightMm: 170, radiusMm: 9 } } },
    ])
      expect(readKindle(data)).toBeNull()
  })
})
