import { useEffect, useState } from 'react'
import { renderThumbnail } from '../lib/export/png'
import { patchDesignRecord } from '../lib/localDb'
import { requestSync } from '../store/accountStore'
import { useEditor } from '../store/editorStore'
import type { Design } from '../types/design'

const DELAY_MS = 700
/** Se sube a la cuenta cuando se deja de tocar el diseño un momento. */
const SYNC_DELAY_MS = 3000

export type SaveStatus = 'saved' | 'saving' | 'error'

/** Guarda el diseño abierto en el dispositivo cada vez que cambia. */
export function useAutosave(): SaveStatus {
  const [status, setStatus] = useState<SaveStatus>('saved')

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let pending: Design | null = null

    async function flush() {
      clearTimeout(timer)
      if (!pending) return
      const design = { ...pending, updatedAt: Date.now() }
      pending = null
      try {
        // Primero el diseño, que es lo importante; la miniatura tarda más.
        await patchDesignRecord(design.id, { design })
        requestSync(SYNC_DELAY_MS)
        if (!pending) setStatus('saved')
        const thumbnail = await renderThumbnail(design).catch(() => null)
        if (thumbnail && !pending) await patchDesignRecord(design.id, { thumbnail })
        if (!pending) requestSync(SYNC_DELAY_MS)
      } catch {
        setStatus('error')
      }
    }

    const unsubscribe = useEditor.subscribe((state, prev) => {
      if (!state.design || !prev.design || state.design === prev.design || state.design.id !== prev.design.id) return
      pending = state.design
      setStatus('saving')
      clearTimeout(timer)
      timer = setTimeout(() => void flush(), DELAY_MS)
    })
    const onHide = () => void flush()
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', onHide)
    return () => {
      unsubscribe()
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', onHide)
      void flush()
    }
  }, [])

  return status
}
