import { describe, expect, it } from 'vitest'
import { SWATCHES } from '../data/palettes'
import { CATEGORIES } from '../templates'
import { colorDistance, hexToHsv, hsvToHex, parseHex } from './color'
import { templateColors } from './templateColors'

describe('colores', () => {
  it('van y vuelven de HSV sin cambiar', () => {
    for (const hex of [...SWATCHES, '#000000', '#ff0000', '#00ff00', '#0000ff', '#01fe7f'])
      expect(hsvToHex(hexToHsv(hex))).toBe(hex)
    expect(hsvToHex({ h: 360, s: 1, v: 1 })).toBe('#ff0000')
  })

  it('entiende las formas habituales de escribir un código', () => {
    expect(parseHex(' #AbC ')).toBe('#aabbcc')
    expect(parseHex('8C2F39')).toBe('#8c2f39')
    for (const bad of ['', '#12', '#12345', 'rojo', '#12345g']) expect(parseHex(bad)).toBeNull()
  })

  it('cada plantilla da una paleta de colores válidos y distintos', () => {
    for (const t of CATEGORIES.flatMap((c) => c.templates)) {
      const colors = templateColors(t)
      expect(colors.length, t.id).toBeGreaterThanOrEqual(2)
      expect(colors.length, t.id).toBeLessThanOrEqual(12)
      for (const [i, a] of colors.entries()) {
        expect(parseHex(a), t.id).toBe(a)
        for (const b of colors.slice(i + 1)) expect(colorDistance(a, b), t.id).toBeGreaterThanOrEqual(28)
      }
    }
  })
})
