import { describe, expect, it } from 'vitest'
import { canSign, signatureWidth, timeStrokes } from './signature'

describe('firma', () => {
  it('admite nombres en español, también con los acentos separados', () => {
    for (const name of ['Hugo', 'Begoña', 'María José', 'Àngels', 'Zoë', 'Lucía'.normalize('NFD')]) {
      expect(canSign(name)).toBe(true)
      expect(signatureWidth(name)).toBeGreaterThan(500)
    }
    expect(canSign('Анна')).toBe(false)
    expect(canSign('Ana 🌸')).toBe(false)
  })

  it('escribe las letras en orden, sin huecos y en menos de dos segundos y medio', () => {
    for (const name of ['Jo', 'estilo', 'Maximiliana de las Mercedes']) {
      const { strokes, seconds } = timeStrokes(name)
      strokes.slice(1).forEach((s, i) => {
        expect(s.letter).toBeGreaterThanOrEqual(strokes[i].letter)
        expect(s.delay).toBeCloseTo(strokes[i].delay + strokes[i].duration)
      })
      expect(seconds).toBeLessThan(2.5)
    }
  })
})
