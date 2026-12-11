import { Close } from './icons'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { IconButton } from './Button'

interface Props {
  title: string
  onClose: () => void
  /** Avisa de la altura que ocupa, para recolocar el lienzo. */
  onHeight: (px: number) => void
  children: ReactNode
}

const CLOSE_DRAG_PX = 80

/** Panel inferior del móvil. No bloquea el lienzo, para ver los cambios mientras se hacen. */
export function BottomSheet({ title, onClose, onHeight, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const [drag, setDrag] = useState<{ from: number; by: number } | null>(null)

  useLayoutEffect(() => {
    const el = ref.current!
    const observer = new ResizeObserver(() => onHeight(el.offsetHeight))
    observer.observe(el)
    return () => {
      observer.disconnect()
      onHeight(0)
    }
  }, [onHeight])

  const end = () => {
    if (drag && drag.by > CLOSE_DRAG_PX) onClose()
    setDrag(null)
  }

  return (
    <section
      ref={ref}
      aria-label={title}
      className="sheet absolute inset-x-0 bottom-0 z-10 flex max-h-[46dvh] flex-col rounded-t-3xl border-t border-line bg-paper shadow-sheet"
      style={drag ? { transform: `translateY(${drag.by}px)` } : undefined}
    >
      <header
        className="flex shrink-0 touch-none items-center justify-between pt-3 pr-2 pl-5"
        onPointerDown={(e) => {
          if ((e.target as Element).closest('button')) return
          e.currentTarget.setPointerCapture(e.pointerId)
          setDrag({ from: e.clientY, by: 0 })
        }}
        onPointerMove={(e) => drag && setDrag({ ...drag, by: Math.max(0, e.clientY - drag.from) })}
        onPointerUp={end}
        onPointerCancel={() => setDrag(null)}
      >
        <span className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-line" />
        <h2 className="text-lg">{title}</h2>
        <IconButton label="Cerrar panel" onClick={onClose}>
          <Close />
        </IconButton>
      </header>
      <div className="overflow-y-auto overscroll-contain px-5 pt-2 pb-6">{children}</div>
    </section>
  )
}
