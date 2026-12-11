import { describe, expect, it } from 'vitest'
import { newPattern, PATTERN_PALETTES, PATTERNS } from '../data/patterns'
import { noise, patternReach } from './pattern'

const page = { widthMm: 126, heightMm: 175 }

describe('patrones de fondo', () => {
  it('llegan a las cuatro esquinas con cualquier inclinación', () => {
    for (let angle = -180; angle <= 180; angle += 5) {
      const reach = patternReach(page, angle)
      const rad = (-angle * Math.PI) / 180
      for (const [x, y] of [
        [63, 87.5],
        [-63, 87.5],
        [63, -87.5],
        [-63, -87.5],
      ]) {
        expect(Math.abs(x * Math.cos(rad) - y * Math.sin(rad))).toBeLessThanOrEqual(reach.x + 1e-9)
        expect(Math.abs(x * Math.sin(rad) + y * Math.cos(rad))).toBeLessThanOrEqual(reach.y + 1e-9)
      }
    }
  })

  it('no repiten identificador y parten de sus propias medidas', () => {
    expect(new Set(PATTERNS.map((p) => p.id)).size).toBe(PATTERNS.length)
    for (const p of PATTERNS) {
      expect(newPattern(p.id, PATTERN_PALETTES[0])).toMatchObject({ pattern: p.id, size: p.size, weight: p.weight })
    }
  })

  it('esparcen las figuras siempre igual', () => {
    expect(noise(3, -2, 1)).toBe(noise(3, -2, 1))
    expect(noise(3, -2, 1)).not.toBe(noise(2, -3, 1))
  })
})
