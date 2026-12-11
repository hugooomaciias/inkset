import { useState } from 'react'
import { useTemplateColors } from '../../hooks/useTemplateColors'
import { useEditor, useSelectedElement } from '../../store/editorStore'
import type { Background, Design } from '../../types/design'
import { Button } from '../ui/Button'
import { Check, PaintBucket, Palette, Type } from '../ui/icons'
import { ColorCreator, Swatches, useMyColors } from './ColorPicker'

const FIRST_COLOR = '#d98c8c'

const withColor = (bg: Background, color: string): Background =>
  bg.type === 'pattern' ? { ...bg, back: color } : { type: 'color', color }

/** La paleta del diseño: los colores de su plantilla y los que se han ido creando. */
export function ColorsPanel({ design }: { design: Design }) {
  const { setBackground, updateElement, removeColor } = useEditor.getState()
  const template = useTemplateColors()
  const mine = useMyColors()
  const selected = useSelectedElement()
  const [picked, setPicked] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [removing, setRemoving] = useState(false)
  const deleting = removing && mine.length > 0
  const text = selected?.type === 'text' && !selected.locked ? selected : null

  const pick = (color: string) => {
    setCreating(false)
    setPicked(color)
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-card bg-ink/4 p-3">
        {creating ? (
          <ColorCreator value={picked ?? FIRST_COLOR} onChange={setPicked} />
        ) : (
          <div className="flex min-h-11 items-center gap-3">
            <span
              className={`size-11 shrink-0 rounded-control border ${picked ? 'border-ink/15' : 'border-dashed border-ink/30'}`}
              style={{ background: picked ?? undefined }}
            />
            {picked ? (
              <span className="font-mono uppercase">{picked}</span>
            ) : (
              <p className="text-sm text-ink-soft">
                Toca un color para ponerlo en el fondo o en el texto seleccionado.
              </p>
            )}
          </div>
        )}
        {picked && (
          <div className="flex gap-2">
            <Button className="flex-1 px-3!" onClick={() => setBackground(withColor(design.background, picked))}>
              <PaintBucket /> Al fondo
            </Button>
            {text && (
              <Button className="flex-1 px-3!" onClick={() => updateElement(text.id, { color: picked })}>
                <Type /> Al texto
              </Button>
            )}
          </div>
        )}
        <Button
          variant={creating ? 'primary' : undefined}
          className="w-full"
          aria-expanded={creating}
          onClick={() => setCreating(!creating)}
        >
          {creating ? <Check /> : <Palette />} {creating ? 'Listo' : 'Crear color'}
        </Button>
      </div>

      {template.length > 0 && (
        <section>
          <h3 className="mb-3">De la plantilla</h3>
          <Swatches label="Colores de la plantilla" colors={template} value={picked} onPick={pick} />
        </section>
      )}

      <section>
        <div className="mb-2 flex min-h-11 items-center justify-between">
          <h3>Tus colores</h3>
          {mine.length > 0 && (
            <Button
              variant={deleting ? 'primary' : 'ghost'}
              className={`min-h-11! px-3! text-sm ${deleting ? '' : '-mr-3'}`}
              onClick={() => setRemoving(!deleting)}
            >
              {deleting ? 'Listo' : 'Borrar'}
            </Button>
          )}
        </div>
        {mine.length > 0 ? (
          <Swatches
            label="Tus colores"
            colors={mine}
            value={deleting ? null : picked}
            removing={deleting}
            onPick={deleting ? removeColor : pick}
          />
        ) : (
          <p className="text-sm text-ink-soft">Aquí se guardan los colores que crees para este diseño.</p>
        )}
      </section>
    </div>
  )
}
