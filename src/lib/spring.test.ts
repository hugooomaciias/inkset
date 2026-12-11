import { describe, expect, it } from 'vitest'
import { projectMomentum, rubberband, stepSpring } from './spring'

const run = (damping: number, velocity = 0) => {
  let s = { value: 0, velocity }
  let max = 0
  for (let i = 0; i < 120; i++) {
    s = stepSpring(s, 100, 1 / 60, { damping, response: 0.35 })
    max = Math.max(max, s.value)
  }
  return { ...s, max }
}

describe('muelles', () => {
  it('llegan al destino; solo rebotan con amortiguación menor que 1', () => {
    expect(run(1).value).toBeCloseTo(100, 1)
    expect(run(1).max).toBeLessThan(100.1)
    expect(run(0.8).value).toBeCloseTo(100, 1)
    expect(run(0.8).max).toBeGreaterThan(101)
  })

  it('conservan la velocidad del gesto', () => {
    const still = stepSpring({ value: 0, velocity: 0 }, 100, 1 / 60)
    const thrown = stepSpring({ value: 0, velocity: 1500 }, 100, 1 / 60)
    expect(thrown.value).toBeGreaterThan(still.value + 10)
  })

  it('el resultado no depende de los fotogramas por segundo', () => {
    let slow = { value: 0, velocity: 0 }
    let fast = slow
    for (let i = 0; i < 6; i++) slow = stepSpring(slow, 100, 1 / 30)
    for (let i = 0; i < 24; i++) fast = stepSpring(fast, 100, 1 / 120)
    expect(slow.value).toBeCloseTo(fast.value, 3)
  })

  it('un gesto rápido llega más lejos y el límite se resiste', () => {
    expect(projectMomentum(1000)).toBeCloseTo(499)
    expect(rubberband(50, 400)).toBeLessThan(50)
    expect(rubberband(5000, 400)).toBeLessThan(400)
    expect(rubberband(-50, 400)).toBeCloseTo(-rubberband(50, 400))
  })
})
