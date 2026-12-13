import { CUSTOM_MODEL_ID, insertSizeFor, KINDLE_MODELS, SOURCE_LABELS } from '../../data/kindleModels'
import { formatMm } from '../../lib/units'
import { useEditor } from '../../store/editorStore'
import type { Design } from '../../types/design'
import { Field } from '../ui/fields'
import { FindMyKindle } from '../FindMyKindle'
import { SizeFields } from './SizeFields'

export function SizePanel({ design }: { design: Design }) {
  const setSize = useEditor((s) => s.setSize)
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        {KINDLE_MODELS.map((m) => {
          const size = insertSizeFor(m)
          const active = design.modelId === m.id
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSize(m.id, size)}
              className={`w-full press-soft rounded-card px-4 py-3 text-left ${active ? 'bg-wine/8 shadow-[inset_0_0_0_2px_var(--color-wine)]' : 'bg-ink/5 hover:bg-ink/8'}`}
            >
              <span className="block font-semibold">{m.name}</span>
              <span className="block text-sm text-ink-soft">{m.detail}</span>
              <span className="block text-sm text-ink-soft">
                {formatMm(size.widthMm)} × {formatMm(size.heightMm)} mm
              </span>
              {SOURCE_LABELS[m.source] && (
                <span className="mt-1 block text-xs font-semibold text-wine">{SOURCE_LABELS[m.source]}</span>
              )}
            </button>
          )
        })}
        <FindMyKindle />
      </div>
      <Field label="Ajustar las medidas (mm)">
        <SizeFields
          size={design.size}
          onChange={(size) => {
            // Retocar solo las esquinas no convierte el insert en otro modelo.
            const same = size.widthMm === design.size.widthMm && size.heightMm === design.size.heightMm
            setSize(same ? design.modelId : CUSTOM_MODEL_ID, size)
          }}
        />
        <p className="mt-2 text-sm text-ink-soft">
          El radio de las esquinas es aproximado. Si puedes, mide el hueco de tu carcasa y corrígelo aquí.
        </p>
      </Field>
    </div>
  )
}
