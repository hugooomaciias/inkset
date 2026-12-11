import { describe, expect, it } from 'vitest'
import { CATEGORIES } from '../templates'
import { createDesign } from './designFactory'
import { searchStickers, templateOf, templateStickers } from './stickerCatalog'
import { buildTemplate } from './templates'

const names = (query: string) => [...new Set(searchStickers(query).map((s) => s.name))]
const all = CATEGORIES.flatMap((c) => c.templates)
const template = (name: string) => all.find((t) => t.name === name)!

describe('stickers de las plantillas', () => {
  it('da los de una plantilla sin repetir, aunque estén en un estampado', () => {
    const villain = templateStickers(template('El villano primero')).map((s) => s.name)
    expect(villain).toEqual(expect.arrayContaining(['Calavera', 'Daga', 'As de corazones', 'Vela']))
    expect(new Set(templateStickers(template('Corazones sobre hielo')).map((s) => s.name))).toEqual(
      new Set(['Patín', 'Camiseta de hockey', 'Palos de hockey', 'Guitarra', 'Banderín', 'Copo de nieve']),
    )
    for (const t of all) {
      const keys = templateStickers(t).map((s) => s.key)
      expect(new Set(keys).size, t.id).toBe(keys.length)
    }
  })

  it('reconoce la plantilla de un diseño aunque cambie de nombre', () => {
    const { design } = buildTemplate(template('Limonada'), { modelId: 'paperwhite-12' })
    expect(templateOf({ ...design, name: 'Otro' })?.name).toBe('Limonada')
    expect(templateOf({ ...design, templateId: undefined })?.name).toBe('Limonada')
    expect(templateOf(createDesign('paperwhite-12'))).toBeUndefined()
  })
})

describe('buscador de stickers', () => {
  it.each(CATEGORIES.map((c) => c.name))('encuentra los de «%s»', (name) => {
    expect(searchStickers(name).length).toBeGreaterThan(8)
  })

  it('encuentra por tema', () => {
    expect(names('fantasía')).toContain('Castillo')
    expect(names('hockey')).toEqual(expect.arrayContaining(['Patín', 'Palos de hockey', 'Garrett', 'Banderín']))
    expect(names('amor')).toEqual(expect.arrayContaining(['Corazón', 'Rosa', 'Carta de amor', 'Olive']))
    expect(names('amor')).not.toContain('Microscopio')
  })

  it('no distingue tildes, mayúsculas ni plurales, y pone antes lo más parecido', () => {
    expect(searchStickers('OTONO')).toEqual(searchStickers('otoño'))
    expect(names('corazones')[0]).toMatch(/coraz/i)
    expect(names('gatos')[0]).toMatch(/^Gato/)
  })

  it('encuentra por libro y por autora', () => {
    expect(names('La hipótesis del amor')).toEqual(expect.arrayContaining(['Olive', 'Adam', 'Crema solar']))
    expect(names('elle kennedy')).toContain('Hannah')
  })

  it('sin texto o sin resultados, no da nada', () => {
    expect(searchStickers('  ')).toEqual([])
    expect(searchStickers('xyz')).toEqual([])
  })
})
