import { ArrowDown, ArrowUp, Image as ImageIcon, Lock, LockOpen, Trash2, Type } from 'lucide-react'
import { useEditor } from '../../store/editorStore'
import type { Design } from '../../types/design'
import { IconButton } from '../ui/Button'

export function LayersPanel({ design }: { design: Design }) {
  const { selectedId, select, moveLayer, updateElement, removeElement } = useEditor()
  if (design.elements.length === 0) {
    return <p className="text-ink-soft">Aún no hay nada encima del fondo. Añade una imagen o un texto.</p>
  }
  const last = design.elements.length - 1
  return (
    <ul className="space-y-2">
      {design.elements
        .map((el, i) => (
          <li
            key={el.id}
            className={`flex flex-wrap items-center justify-end rounded-xl border ${el.id === selectedId ? 'border-wine bg-wine/8' : 'border-line'}`}
          >
            <button
              type="button"
              onClick={() => select(el.id)}
              aria-pressed={el.id === selectedId}
              className="flex min-h-12 min-w-32 flex-1 items-center gap-2 px-3 text-left [&_svg]:size-5 [&_svg]:shrink-0"
            >
              {el.type === 'text' ? <Type /> : <ImageIcon />}
              <span className="truncate">{el.type === 'text' ? el.text.trim() || 'Texto vacío' : 'Imagen'}</span>
            </button>
            <span className="flex">
              <IconButton label="Subir capa" disabled={i === last} onClick={() => moveLayer(el.id, 'up')}>
                <ArrowUp />
              </IconButton>
              <IconButton label="Bajar capa" disabled={i === 0} onClick={() => moveLayer(el.id, 'down')}>
                <ArrowDown />
              </IconButton>
              <IconButton
                label={el.locked ? 'Desbloquear' : 'Bloquear'}
                onClick={() => updateElement(el.id, { locked: !el.locked })}
              >
                {el.locked ? <Lock /> : <LockOpen />}
              </IconButton>
              <IconButton label="Borrar" disabled={el.locked} onClick={() => removeElement(el.id)}>
                <Trash2 />
              </IconButton>
            </span>
          </li>
        ))
        .reverse()}
    </ul>
  )
}
