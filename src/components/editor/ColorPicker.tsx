import { useEffect, useId, useRef } from 'react'
import { create } from 'zustand'
import { SWATCHES } from '../../data/palettes'
import { useTemplateColors } from '../../hooks/useTemplateColors'
import { useEditor } from '../../store/editorStore'
import { Button } from '../ui/Button'
import { ColorEditor } from '../ui/ColorEditor'
import { Field } from '../ui/fields'
import { Check, Close, Palette } from '../ui/icons'

const NONE: string[] = []
export const useMyColors = () => useEditor((s) => s.design?.colors) ?? NONE

/** Solo hay un selector abierto a la vez. */
const useOpenPicker = create<{ id: string | null }>(() => ({ id: null }))

interface SwatchesProps {
  label: string
  colors: string[]
  value?: string | null
  removing?: boolean
  onPick: (color: string) => void
}

export function Swatches({ label, colors, value, removing, onPick }: SwatchesProps) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-6 gap-2 sm:grid-cols-9 lg:grid-cols-5">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={removing ? `Borrar el color ${c}` : `Color ${c}`}
          aria-pressed={removing ? undefined : c === value}
          onClick={() => onPick(c)}
          style={{ background: c }}
          className={`relative mx-auto size-11 press-soft rounded-full border border-ink/15 lg:size-10 ${c === value ? 'ring-2 ring-wine ring-offset-2 ring-offset-paper' : ''}`}
        >
          {removing && (
            <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-wine text-paper">
              <Close className="size-3.5" />
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

/** Los colores a mano: los de la plantilla, los creados para este diseño y los de siempre. */
function Palettes({ value, onPick }: { value: string; onPick: (color: string) => void }) {
  const groups = [
    { label: 'De la plantilla', colors: useTemplateColors() },
    { label: 'Tus colores', colors: useMyColors() },
    { label: 'Básicos', colors: SWATCHES },
  ].filter((g) => g.colors.length > 0)
  return groups.map((g) => (
    <div key={g.label}>
      {groups.length > 1 && <p className="mb-1.5 text-xs text-ink-soft">{g.label}</p>}
      <Swatches {...g} value={value} onPick={onPick} />
    </div>
  ))
}

interface CreatorProps {
  value: string
  onChange: (color: string) => void
}

/** Crea un color. Queda guardado en «Tus colores»; mientras no se cierre, los retoques son del mismo color. */
export function ColorCreator({ value, onChange }: CreatorProps) {
  const template = useTemplateColors()
  const draft = useRef<string | null>(null)
  const keep = (color: string) => {
    if (color === draft.current) return
    const { design, keepColor } = useEditor.getState()
    const known = [...SWATCHES, ...template, ...(design?.colors ?? [])].includes(color)
    keepColor(known ? null : color, draft.current)
    draft.current = known ? null : color
  }
  return <ColorEditor value={value} onChange={onChange} onSettle={keep} />
}

interface Props {
  label: string
  value: string
  onChange: (color: string) => void
  /** Solo un botón, que despliega las muestras y el selector debajo. */
  compact?: boolean
}

export function ColorPicker({ label, value, onChange, compact }: Props) {
  const id = useId()
  const open = useOpenPicker((s) => s.id === id)
  const toggle = () => useOpenPicker.setState({ id: open ? null : id })
  useEffect(
    () => () => {
      if (useOpenPicker.getState().id === id) useOpenPicker.setState({ id: null })
    },
    [id],
  )

  if (compact) {
    return (
      <>
        <button
          type="button"
          aria-expanded={open}
          onClick={toggle}
          className={`flex min-h-11 items-center gap-3 press-soft rounded-control px-3 text-sm font-medium ${open ? 'bg-wine/8 shadow-[inset_0_0_0_2px_var(--color-wine)]' : 'bg-ink/5 hover:bg-ink/8'}`}
        >
          <span className="size-6 shrink-0 rounded-full border border-ink/20" style={{ background: value }} />
          {label}
        </button>
        {open && (
          <div role="group" aria-label={label} className="col-span-full space-y-3 rounded-card bg-ink/4 p-3">
            <ColorCreator value={value} onChange={onChange} />
            <Palettes value={value} onPick={onChange} />
            <Button variant="primary" className="w-full" onClick={toggle}>
              <Check /> Listo
            </Button>
          </div>
        )}
      </>
    )
  }
  return (
    <Field label={label}>
      <div className="space-y-3">
        <Palettes value={value} onPick={onChange} />
        {open && (
          <div className="rounded-card bg-ink/4 p-3">
            <ColorCreator value={value} onChange={onChange} />
          </div>
        )}
        <Button variant={open ? 'primary' : undefined} className="w-full" aria-expanded={open} onClick={toggle}>
          {open ? <Check /> : <Palette />} {open ? 'Listo' : 'Crear color'}
        </Button>
      </div>
    </Field>
  )
}
