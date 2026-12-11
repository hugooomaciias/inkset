import { useEffect, useState } from 'react'
import { CUSTOM_LIMITS } from '../../data/kindleModels'
import { clamp } from '../../lib/units'
import type { InsertSize } from '../../types/design'

interface Props {
  size: InsertSize
  onChange: (size: InsertSize) => void
}

const FIELDS = [
  { key: 'widthMm', label: 'Ancho', min: CUSTOM_LIMITS.minMm, max: CUSTOM_LIMITS.maxMm },
  { key: 'heightMm', label: 'Alto', min: CUSTOM_LIMITS.minMm, max: CUSTOM_LIMITS.maxMm },
  { key: 'radiusMm', label: 'Esquinas', min: 0, max: CUSTOM_LIMITS.maxRadiusMm },
] as const

/** Medidas en milímetros. */
export function SizeFields({ size, onChange }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {FIELDS.map(({ key, label, min, max }) => (
        <MmInput
          key={key}
          label={label}
          value={size[key]}
          min={min}
          max={max}
          onCommit={(v) => onChange({ ...size, [key]: v })}
        />
      ))}
    </div>
  )
}

interface MmInputProps {
  label: string
  value: number
  min: number
  max: number
  onCommit: (n: number) => void
}

/** Se aplica al salir del campo, para no deformar el insert mientras se escribe. Admite coma decimal. */
function MmInput({ label, value, min, max, onCommit }: MmInputProps) {
  const shown = String(value).replace('.', ',')
  const [text, setText] = useState(shown)
  useEffect(() => setText(shown), [shown])
  const commit = () => {
    const n = Number(text.replace(',', '.'))
    if (text.trim() === '' || !Number.isFinite(n)) return setText(shown)
    const next = Math.round(clamp(n, min, max) * 10) / 10
    setText(String(next).replace('.', ','))
    if (next !== value) onCommit(next)
  }
  return (
    <label className="text-sm font-medium text-ink-soft">
      {label}
      <input
        className="input mt-1 font-normal text-ink"
        inputMode="decimal"
        aria-label={`${label} en milímetros`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
    </label>
  )
}
