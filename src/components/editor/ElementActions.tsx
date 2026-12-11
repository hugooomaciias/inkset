import { ArrowDown, ArrowUp, Copy, FlipX, FlipY, Lock, Scissors, ToBack, ToFront, Trash, Unlock } from '../ui/icons'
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
      <ToolButton icon={Trash} label="Borrar" disabled={el.locked} onClick={() => removeElement(el.id)} />
      {el.type === 'image' && (
        <ToolButton icon={Scissors} label="Sin fondo" disabled={el.locked} onClick={() => onCutOut(el)} />
      )}
      <ToolButton
        icon={el.locked ? Unlock : Lock}
        label={el.locked ? 'Desbloquear' : 'Bloquear'}
        onClick={() => updateElement(el.id, { locked: !el.locked })}
      />
      <ToolButton
        icon={FlipX}
        label="Voltear"
        disabled={el.locked}
        onClick={() => updateElement(el.id, { flipX: !el.flipX })}
      />
      <ToolButton
        icon={FlipY}
        label="Invertir"
        disabled={el.locked}
        onClick={() => updateElement(el.id, { flipY: !el.flipY })}
      />
      <ToolButton icon={ArrowUp} label="Subir" disabled={isTop} onClick={() => moveLayer(el.id, 'up')} />
      <ToolButton icon={ArrowDown} label="Bajar" disabled={isBottom} onClick={() => moveLayer(el.id, 'down')} />
      <ToolButton icon={ToFront} label="Al frente" disabled={isTop} onClick={() => moveLayer(el.id, 'top')} />
      <ToolButton
        icon={ToBack}
        label="Al fondo"
        disabled={isBottom}
        onClick={() => moveLayer(el.id, 'bottom')}
      />
    </>
  )
}
