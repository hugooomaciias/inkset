import { describe, expect, it } from 'vitest'
import { cleanCutout, cropPlacement } from './trim'

const image = (rows: string[]) => ({
  width: rows[0].length,
  height: rows.length,
  data: Uint8ClampedArray.from(rows.join('').split('').flatMap((c) => [0, 0, 0, c === '#' ? 255 : c === '.' ? 5 : 0])),
})

describe('recorte', () => {
  it('encuentra lo visible y descarta restos casi transparentes', () => {
    expect(cleanCutout(image(['.     ', '  ##  ', '   #  ', '     .']))).toEqual({ x: 2, y: 1, width: 2, height: 2 })
    expect(cleanCutout(image(['  ', ' .']))).toBeNull()
  })

  it('borra las motas sueltas pero conserva los objetos separados', () => {
    const row = (s: string) => s.padEnd(40)
    const big = Array.from({ length: 12 }, () => row('   ' + '#'.repeat(12) + '     ####'))
    const img = image([row('#'), row(''), ...big])
    expect(cleanCutout(img)).toEqual({ x: 3, y: 2, width: 21, height: 12 })
    expect(img.data[3]).toBe(0)
  })

  const el = { x: 50, y: 50, width: 40, height: 20, rotation: 0, flipX: false, flipY: false }
  const leftHalf = { x: 0, y: 0, width: 0.5, height: 1 }

  it('lo que queda no se mueve, tampoco si la imagen está girada o volteada', () => {
    expect(cropPlacement(el, leftHalf)).toEqual({ x: 40, y: 50, width: 20, height: 20 })
    expect(cropPlacement({ ...el, flipX: true }, leftHalf)).toMatchObject({ x: 60, y: 50 })
    const turned = cropPlacement({ ...el, rotation: 90 }, leftHalf)
    expect(turned.x).toBeCloseTo(50)
    expect(turned.y).toBeCloseTo(40)
  })
})
