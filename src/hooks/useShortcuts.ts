import { useEffect } from 'react'
import { useEditor } from '../store/editorStore'

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** Atajos de teclado del editor. No actúan mientras se escribe en un campo o hay un diálogo abierto. */
export function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      if ((e.target as Element).matches?.('input, textarea, select')) return
      const s = useEditor.getState()
      const el = s.design?.elements.find((x) => x.id === s.selectedId)
      const mod = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()

      if (mod && key === 'z') {
        if (e.shiftKey) s.redo()
        else s.undo()
      } else if (mod && key === 'y') s.redo()
      else if (mod && key === 'd' && el) s.duplicateElement(el.id)
      else if (key === 'escape') s.select(null)
      else if ((key === 'delete' || key === 'backspace') && el && !el.locked) s.removeElement(el.id)
      else if (ARROWS[e.key] && el && !el.locked) {
        const step = e.shiftKey ? 5 : 0.5
        const [dx, dy] = ARROWS[e.key]
        s.updateElement(el.id, { x: el.x + dx * step, y: el.y + dy * step }, 'nudge')
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
