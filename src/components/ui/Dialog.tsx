import { Close } from './icons'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { IconButton } from './Button'
import { usePresence } from './Presence'

/** Lo que dura la salida en `index.css`. */
const EXIT_MS = 240

/** Hace crecer la ventana desde el botón que la ha abierto. */
function growFromTrigger(el: HTMLDialogElement, trigger: Element | null) {
  if (!trigger || trigger === document.body) return
  const r = trigger.getBoundingClientRect()
  const x = r.left + r.width / 2 - (window.innerWidth - el.offsetWidth) / 2
  const y = r.top + r.height / 2 - (window.innerHeight - el.offsetHeight) / 2
  el.style.transformOrigin = `${x}px ${y}px`
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { leaving, onLeft } = usePresence()

  useLayoutEffect(() => {
    const el = ref.current!
    if (leaving) {
      el.close()
      const timer = setTimeout(onLeft, EXIT_MS)
      return () => clearTimeout(timer)
    }
    const trigger = document.activeElement
    el.showModal()
    growFromTrigger(el, trigger)
  }, [leaving, onLeft])
  useLayoutEffect(() => {
    const el = ref.current!
    return () => el.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        // El selector de archivos también emite «cancel».
        if (e.target !== ref.current) return
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="dialog rounded-surface bg-paper text-ink shadow-float"
    >
      <div className="p-6">
        <header className="mb-4 flex items-center justify-between">
          <h2 className="text-title">{title}</h2>
          <IconButton label="Cerrar" onClick={onClose} className="-mr-2">
            <Close />
          </IconButton>
        </header>
        {children}
      </div>
    </dialog>
  )
}
