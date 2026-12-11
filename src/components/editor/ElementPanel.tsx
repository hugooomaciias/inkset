import { AlignCenter, AlignLeft, AlignRight, Unlock } from '../ui/icons'
import { FONTS, fontOption } from '../../data/fonts'
import { degrees, formatMm, mmToPt, normalizeAngle, percent, ptToMm } from '../../lib/units'
import { useEditor, type ElementPatch } from '../../store/editorStore'
import type { DesignElement, TextElement } from '../../types/design'
import { Button, IconButton } from '../ui/Button'
import { Field, Segmented, Slider } from '../ui/fields'
import { ColorPicker } from './ColorPicker'

type Update = (patch: ElementPatch, coalesceKey?: string) => void

export function ElementPanel({ el }: { el: DesignElement }) {
  const updateElement = useEditor((s) => s.updateElement)
  const update: Update = (patch, key) => updateElement(el.id, patch, key)

  if (el.locked) {
    return (
      <div className="space-y-4">
        <p className="text-ink-soft">Este elemento está bloqueado para que no se mueva sin querer.</p>
        <Button className="w-full" onClick={() => update({ locked: false })}>
          <Unlock /> Desbloquear
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {el.type === 'text' ? (
        <TextFields el={el} update={update} />
      ) : (
        <Slider
          label="Ancho"
          value={el.width}
          min={5}
          max={300}
          format={(n) => `${formatMm(n)} mm`}
          onChange={(width) => update({ width, height: (el.height * width) / el.width }, 'size')}
        />
      )}
      <Slider
        label="Giro"
        value={Math.round(normalizeAngle(el.rotation))}
        min={-180}
        max={180}
        format={degrees}
        onChange={(rotation) => update({ rotation }, 'rotation')}
      />
      <Slider
        label="Opacidad"
        value={el.opacity}
        min={0.1}
        max={1}
        step={0.05}
        format={percent}
        onChange={(opacity) => update({ opacity }, 'opacity')}
      />
    </div>
  )
}

function TextFields({ el, update }: { el: TextElement; update: Update }) {
  const font = fontOption(el.fontFamily)
  return (
    <>
      <label className="block text-sm font-medium text-ink-soft">
        Texto
        <textarea
          rows={2}
          className="input mt-1 resize-y font-normal text-ink"
          value={el.text}
          onChange={(e) => update({ text: e.target.value }, 'text')}
        />
      </label>
      <Field label="Fuente">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 max-lg:[scrollbar-width:none] lg:mx-0 lg:max-h-60 lg:flex-col lg:gap-1 lg:overflow-y-auto lg:px-1">
          {FONTS.map((f) => (
            <button
              key={f.family}
              type="button"
              aria-pressed={f.family === el.fontFamily}
              onClick={() => update({ fontFamily: f.family, bold: el.bold && f.bold, italic: el.italic && f.italic })}
              style={{ fontFamily: `"${f.family}"` }}
              className={`min-h-12 shrink-0 press-soft rounded-control px-4 text-left text-lead whitespace-nowrap ${f.family === el.fontFamily ? 'bg-wine/8 shadow-[inset_0_0_0_2px_var(--color-wine)]' : 'bg-ink/5 hover:bg-ink/8'}`}
            >
              {f.family}
            </button>
          ))}
        </div>
      </Field>
      <div className="flex gap-2">
        <div className="flex-1">
          <Segmented
            label="Alineación"
            value={el.align}
            onChange={(align) => update({ align })}
            options={[
              { value: 'left', name: 'Izquierda', label: <AlignLeft /> },
              { value: 'center', name: 'Centro', label: <AlignCenter /> },
              { value: 'right', name: 'Derecha', label: <AlignRight /> },
            ]}
          />
        </div>
        <IconButton
          label="Negrita"
          active={el.bold}
          disabled={!font.bold}
          onClick={() => update({ bold: !el.bold })}
          className="size-13! font-bold not-aria-pressed:bg-ink/8"
        >
          N
        </IconButton>
        <IconButton
          label="Cursiva"
          active={el.italic}
          disabled={!font.italic}
          onClick={() => update({ italic: !el.italic })}
          className="size-13! italic not-aria-pressed:bg-ink/8"
        >
          C
        </IconButton>
      </div>
      <Slider
        label="Tamaño"
        value={Math.round(mmToPt(el.fontSize))}
        min={6}
        max={200}
        format={(n) => `${n} pt`}
        onChange={(pt) => update({ fontSize: ptToMm(pt) }, 'size')}
      />
      <ColorPicker label="Color del texto" value={el.color} onChange={(color) => update({ color }, 'color')} />
      <Slider
        label="Interlineado"
        value={el.lineHeight}
        min={0.8}
        max={2.4}
        step={0.05}
        format={(n) => n.toLocaleString('es-ES', { maximumFractionDigits: 2 })}
        onChange={(lineHeight) => update({ lineHeight }, 'line')}
      />
    </>
  )
}
