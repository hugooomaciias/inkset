import { Close } from './icons'
import { useEffect, useRef, type ReactNode } from 'react'
import { IconButton } from './Button'

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl border border-line bg-paper text-ink shadow-sheet backdrop:bg-ink/45"
    >
      <div className="p-5">
        <header className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl">{title}</h2>
          <IconButton label="Cerrar" onClick={onClose} className="-mr-2">
            <Close />
          </IconButton>
        </header>
        {children}
      </div>
    </dialog>
  )
}
