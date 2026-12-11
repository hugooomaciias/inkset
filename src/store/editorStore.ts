import { create } from 'zustand'
import { newId } from '../lib/id'
import type { Background, Design, DesignElement, ImageElement, InsertSize, TextElement } from '../types/design'

const MAX_HISTORY = 100
/** Los cambios seguidos del mismo control (un deslizador, escribir…) cuentan como uno al deshacer. */
const COALESCE_MS = 800
const MAX_COLORS = 40

export type ElementPatch = Partial<Omit<ImageElement, 'type' | 'id'>> & Partial<Omit<TextElement, 'type' | 'id'>>
export type LayerMove = 'up' | 'down' | 'top' | 'bottom'

interface EditorState {
  design: Design | null
  selectedId: string | null
  past: Design[]
  future: Design[]
  open: (design: Design) => void
  close: () => void
  select: (id: string | null) => void
  rename: (name: string) => void
  setBackground: (background: Background, coalesceKey?: string) => void
  setSize: (modelId: string, size: InsertSize) => void
  addElement: (element: DesignElement) => void
  updateElement: (id: string, patch: ElementPatch, coalesceKey?: string) => void
  duplicateElement: (id: string) => void
  removeElement: (id: string) => void
  moveLayer: (id: string, move: LayerMove) => void
  /** Guarda un color del usuario; si se estaba retocando, en el lugar del anterior. No se deshace. */
  keepColor: (color: string | null, replaces: string | null) => void
  removeColor: (color: string) => void
  undo: () => void
  redo: () => void
}

let lastKey: string | undefined
let lastTime = 0

export const useEditor = create<EditorState>((set, get) => {
  function change(fn: (d: Design) => Design, coalesceKey?: string) {
    const { design, past } = get()
    if (!design) return
    const next = fn(design)
    if (next === design) return
    const now = Date.now()
    const merge = coalesceKey !== undefined && coalesceKey === lastKey && now - lastTime < COALESCE_MS
    lastKey = coalesceKey
    lastTime = now
    set({ design: next, past: merge ? past : [...past, design].slice(-MAX_HISTORY), future: [] })
  }

  function travel(from: 'past' | 'future') {
    const state = get()
    const target = state[from].at(-1)
    if (!state.design || !target) return
    lastKey = undefined
    const to = from === 'past' ? 'future' : 'past'
    set({
      // Los colores guardados no forman parte del historial.
      design: { ...target, colors: state.design.colors },
      [from]: state[from].slice(0, -1),
      [to]: [...state[to], state.design],
      selectedId: target.elements.some((e) => e.id === state.selectedId) ? state.selectedId : null,
    })
  }

  return {
    design: null,
    selectedId: null,
    past: [],
    future: [],
    open: (design) => {
      lastKey = undefined
      set({ design, selectedId: null, past: [], future: [] })
    },
    close: () => set({ design: null, selectedId: null, past: [], future: [] }),
    select: (selectedId) => set({ selectedId }),
    rename: (name) => change((d) => ({ ...d, name }), 'name'),
    setBackground: (background, key) => change((d) => ({ ...d, background }), key),
    setSize: (modelId, size) =>
      change((d) => {
        // Los elementos se quedan a la misma distancia del centro.
        const dx = (size.widthMm - d.size.widthMm) / 2
        const dy = (size.heightMm - d.size.heightMm) / 2
        return { ...d, modelId, size, elements: d.elements.map((e) => ({ ...e, x: e.x + dx, y: e.y + dy })) }
      }),
    addElement: (element) => {
      change((d) => {
        // Si ya hay algo justo en ese punto, se baja un poco para que no quede tapado.
        let { y } = element
        const taken = () => d.elements.some((e) => Math.hypot(e.x - element.x, e.y - y) < 4)
        while (taken() && y < d.size.heightMm - 20) y += 12
        return { ...d, elements: [...d.elements, { ...element, y }] }
      })
      set({ selectedId: element.id })
    },
    updateElement: (id, patch, key) =>
      change(
        (d) => ({ ...d, elements: d.elements.map((e) => (e.id === id ? ({ ...e, ...patch } as DesignElement) : e)) }),
        key && `${id}:${key}`,
      ),
    duplicateElement: (id) => {
      const copyId = newId()
      change((d) => {
        const i = d.elements.findIndex((e) => e.id === id)
        if (i < 0) return d
        const source = d.elements[i]
        const copy = { ...source, id: copyId, x: source.x + 5, y: source.y + 5, locked: false }
        return { ...d, elements: [...d.elements.slice(0, i + 1), copy, ...d.elements.slice(i + 1)] }
      })
      set({ selectedId: copyId })
    },
    removeElement: (id) => {
      change((d) => ({ ...d, elements: d.elements.filter((e) => e.id !== id) }))
      if (get().selectedId === id) set({ selectedId: null })
    },
    moveLayer: (id, move) =>
      change((d) => {
        const i = d.elements.findIndex((e) => e.id === id)
        const last = d.elements.length - 1
        const to = { up: Math.min(i + 1, last), down: Math.max(i - 1, 0), top: last, bottom: 0 }[move]
        if (i < 0 || to === i) return d
        const elements = [...d.elements]
        elements.splice(to, 0, ...elements.splice(i, 1))
        return { ...d, elements }
      }),
    keepColor: (color, replaces) => {
      const { design } = get()
      if (!design) return
      const colors = (design.colors ?? []).filter((c) => c !== replaces && c !== color)
      set({ design: { ...design, colors: (color ? [...colors, color] : colors).slice(-MAX_COLORS) } })
    },
    removeColor: (color) => {
      const { design } = get()
      if (design) set({ design: { ...design, colors: design.colors?.filter((c) => c !== color) } })
    },
    undo: () => travel('past'),
    redo: () => travel('future'),
  }
})

export const useSelectedElement = () => useEditor((s) => s.design?.elements.find((e) => e.id === s.selectedId) ?? null)
