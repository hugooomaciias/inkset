import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createImageElement } from '../lib/designFactory'
import type { Design } from '../types/design'
import { useEditor } from './editorStore'

const size = { widthMm: 100, heightMm: 150, radiusMm: 8 }
const base: Design = {
  id: 'd',
  name: 'Prueba',
  modelId: 'kindle-2022',
  size,
  background: { type: 'color', color: '#ffffff' },
  elements: [],
  createdAt: 0,
  updatedAt: 0,
}
const s = () => useEditor.getState()
const ids = () => s().design!.elements.map((e) => e.id)
const add = () => {
  const el = createImageElement(size, { id: 'asset', width: 200, height: 100 })
  s().addElement(el)
  return el.id
}

describe('editor', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    s().open(base)
  })

  it('guarda los colores creados y no los pierde al deshacer', () => {
    s().setBackground({ type: 'color', color: '#111111' })
    s().keepColor('#111111', null)
    s().keepColor('#222222', '#111111')
    s().keepColor('#333333', null)
    s().undo()
    expect(s().design!.background).toEqual(base.background)
    expect(s().design!.colors).toEqual(['#222222', '#333333'])
    s().removeColor('#222222')
    s().redo()
    expect(s().design!.colors).toEqual(['#333333'])
  })

  it('deshace y rehace, y un cambio nuevo descarta lo rehacible', () => {
    const a = add()
    s().undo()
    expect(ids()).toEqual([])
    s().redo()
    expect(ids()).toEqual([a])
    s().undo()
    add()
    expect(s().future).toEqual([])
  })

  it('agrupa los cambios seguidos del mismo control', () => {
    const a = add()
    s().updateElement(a, { opacity: 0.9 }, 'opacity')
    s().updateElement(a, { opacity: 0.5 }, 'opacity')
    vi.advanceTimersByTime(2000)
    s().updateElement(a, { opacity: 0.2 }, 'opacity')
    s().undo()
    expect(s().design!.elements[0].opacity).toBe(0.5)
    s().undo()
    expect(s().design!.elements[0].opacity).toBe(1)
  })

  it('cambia el orden de las capas', () => {
    const [a, b, c] = [add(), add(), add()]
    s().moveLayer(a, 'top')
    expect(ids()).toEqual([b, c, a])
    s().moveLayer(a, 'down')
    expect(ids()).toEqual([b, a, c])
    s().moveLayer(c, 'bottom')
    expect(ids()).toEqual([c, b, a])
    const steps = s().past.length
    s().moveLayer(a, 'up')
    expect(s().past.length).toBe(steps)
  })

  it('duplica justo encima, desbloqueado y seleccionado', () => {
    const a = add()
    const b = add()
    s().updateElement(a, { locked: true })
    s().duplicateElement(a)
    expect(ids()).toEqual([a, s().selectedId, b])
    expect(s().design!.elements[1].locked).toBe(false)
  })

  it('al cambiar de tamaño mantiene los elementos respecto al centro', () => {
    add()
    s().setSize('scribe-10', { widthMm: 200, heightMm: 250, radiusMm: 8 })
    expect(s().design!.elements[0]).toMatchObject({ x: 100, y: 125 })
  })
})
