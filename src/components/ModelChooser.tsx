import { useState } from 'react'
import {
  CUSTOM_MODEL_ID,
  DEFAULT_MODEL_ID,
  insertSizeFor,
  KINDLE_MODELS,
  modelById,
  SOURCE_LABELS,
} from '../data/kindleModels'
import type { KindleChoice } from '../lib/profile'
import { formatMm } from '../lib/units'
import type { InsertSize } from '../types/design'
import { SizeFields } from './editor/SizeFields'
import { FindMyKindle } from './FindMyKindle'
import { Button } from './ui/Button'

interface ChooserProps {
  onChoose: (kindle: KindleChoice) => void
  /** Texto del botón que acepta unas medidas a mano. */
  customLabel: string
  /** El que está elegido ahora. */
  selected?: KindleChoice | null
  disabled?: boolean
  narrow?: boolean
}

/** Lista de modelos, con la opción de escribir las medidas a mano. */
export function ModelChooser({ onChoose, customLabel, selected, disabled, narrow }: ChooserProps) {
  const [custom, setCustom] = useState<InsertSize | null>(selected?.size ?? null)
  return (
    <>
      <div className={`grid gap-3 ${narrow ? '' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {KINDLE_MODELS.map((m) => {
          const size = insertSizeFor(m)
          return (
            <button
              key={m.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected ? selected.modelId === m.id : undefined}
              onClick={() => onChoose({ modelId: m.id })}
              className={`press-soft flex items-center gap-4 rounded-card p-4 text-left disabled:opacity-60 ${selected?.modelId === m.id ? 'bg-wine/8 shadow-[inset_0_0_0_2px_var(--color-wine)]' : 'bg-paper shadow-card hover:shadow-float'}`}
            >
              <span className="grid h-16 w-14 shrink-0 place-items-center">
                {/* Silueta a escala, para distinguir los modelos de un vistazo. */}
                <span
                  className="block rounded-inner border-2 border-ink bg-cream"
                  style={{ width: size.widthMm / 3.9, height: size.heightMm / 3.9 }}
                />
              </span>
              <span>
                <span className="block font-semibold">{m.name}</span>
                <span className="block text-sm text-ink-soft">{m.detail}</span>
                <span className="block text-sm text-ink-soft">
                  {formatMm(size.widthMm)} × {formatMm(size.heightMm)} mm
                </span>
                <span className="mt-1 block text-xs text-ink-soft">{m.looks}</span>
                {SOURCE_LABELS[m.source] && (
                  <span className="mt-1 block text-xs font-semibold text-wine">{SOURCE_LABELS[m.source]}</span>
                )}
              </span>
            </button>
          )
        })}
      </div>
      <FindMyKindle />
      {custom ? (
        <div className="mt-4 space-y-4 rounded-card bg-paper p-5 shadow-card">
          <p className="font-semibold">Medidas de la lámina en milímetros</p>
          <SizeFields size={custom} onChange={setCustom} />
          <Button
            variant="primary"
            className="w-full"
            disabled={disabled}
            onClick={() => onChoose({ modelId: CUSTOM_MODEL_ID, size: custom })}
          >
            {customLabel}
          </Button>
        </div>
      ) : (
        <Button
          className={`mt-4 ${narrow ? 'w-full' : 'max-sm:w-full'}`}
          disabled={disabled}
          onClick={() => setCustom(insertSizeFor(modelById(DEFAULT_MODEL_ID)!))}
        >
          Usar un tamaño personalizado
        </Button>
      )}
    </>
  )
}
