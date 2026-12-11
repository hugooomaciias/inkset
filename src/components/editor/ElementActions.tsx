import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  Lock,
  LockOpen,
  Scissors,
  Trash2,
} from 'lucide-react'
import { useEditor } from '../../store/editorStore'
import type { Design, DesignElement, ImageElement } from '../../types/design'
import { ToolButton } from './ToolButton'

interface Props {
  el: DesignElement
  design: Design
  onCutOut: (el: ImageElement) => void
}

/** Acciones sobre el elemento seleccionado: barra inferior en el móvil y cuadrícula en escritorio. */
export function ElementActions({ el, design, onCutOut }: Props) {
  const { updateElement, duplicateElement, removeElement, moveLayer } = useEditor.getState()
  const index = design.elements.indexOf(el)
  const isTop = index === design.elements.length - 1
  const isBottom = index === 0
  return (
    <>
      <ToolButton icon={Copy} label="Duplicar" onClick={() => duplicateElement(el.id)} />
      <ToolButton icon={Trash2} label="Borrar" disabled={el.locked} onClick={() => removeElement(el.id)} />
      {el.type === 'image' && (
        <ToolButton icon={Scissors} label="Sin fondo" disabled={el.locked} onClick={() => onCutOut(el)} />
      )}
      <ToolButton
        icon={el.locked ? LockOpen : Lock}
        label={el.locked ? 'Desbloquear' : 'Bloquear'}
        onClick={() => updateElement(el.id, { locked: !el.locked })}
      />
      <ToolButton
        icon={FlipVertical2}
        label="Voltear"
        disabled={el.locked}
        onClick={() => updateElement(el.id, { flipX: !el.flipX })}
      />
      <ToolButton
        icon={FlipHorizontal2}
        label="Invertir"
        disabled={el.locked}
        onClick={() => updateElement(el.id, { flipY: !el.flipY })}
      />
      <ToolButton icon={ArrowUp} label="Subir" disabled={isTop} onClick={() => moveLayer(el.id, 'up')} />
      <ToolButton icon={ArrowDown} label="Bajar" disabled={isBottom} onClick={() => moveLayer(el.id, 'down')} />
      <ToolButton icon={ArrowUpToLine} label="Al frente" disabled={isTop} onClick={() => moveLayer(el.id, 'top')} />
      <ToolButton
        icon={ArrowDownToLine}
        label="Al fondo"
        disabled={isBottom}
        onClick={() => moveLayer(el.id, 'bottom')}
      />
    </>
  )
}
