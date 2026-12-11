import { useEffect, useState } from 'react'
import { useEditor } from '../store/editorStore'

const NONE: string[] = []
const cache = new Map<string, string[]>()

/** Los colores de la plantilla del diseño abierto. Las plantillas pesan: solo se cargan al hacer falta. */
export function useTemplateColors(): string[] {
  const id = useEditor((s) => s.design?.id)
  const [, setLoaded] = useState(0)
  useEffect(() => {
    const { design } = useEditor.getState()
    if (!design || cache.has(design.id)) return
    let alive = true
    import('../lib/templateColors').then(
      ({ designTemplateColors }) => {
        cache.set(design.id, designTemplateColors(design))
        if (alive) setLoaded((n) => n + 1)
      },
      () => undefined,
    )
    return () => {
      alive = false
    }
  }, [id])
  return (id && cache.get(id)) || NONE
}
