import { useId, type CSSProperties, type ReactNode } from 'react'
import { SWATCHES } from '../../data/palettes'

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-sm font-medium text-ink-soft">{label}</p>
      {children}
    </div>
  )
}

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  format?: (n: number) => string
  onChange: (n: number) => void
}

export function Slider({ label, value, min, max, step = 1, format = String, onChange }: SliderProps) {
  const id = useId()
  return (
    <div>
      <div className="flex justify-between text-sm">
        <label htmlFor={id} className="font-medium text-ink-soft">
          {label}
        </label>
        <output htmlFor={id} className="tabular-nums">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        value={value}
        min={min}
        max={max}
        step={step}
        aria-valuetext={format(value)}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: ReactNode; name?: string }[]
  onChange: (v: T) => void
}

export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  const index = options.findIndex((o) => o.value === value)
  return (
    <div role="group" aria-label={label} className="relative flex rounded-control bg-ink/8 p-1">
      <span
        aria-hidden
        hidden={index < 0}
        className="segment-thumb absolute inset-y-1 left-1 rounded-inner bg-paper shadow-soft transition-[translate] duration-300 ease-spring"
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, translate: `${index * 100}%` }}
      />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-label={o.name}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`relative grid min-h-11 flex-1 place-items-center rounded-inner px-2 text-sm font-medium [&_svg]:size-5 ${o.value === value ? '' : 'text-ink-soft'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

interface ColorPickerProps {
  label: string
  value: string
  onChange: (color: string) => void
  /** Solo el selector del sistema, sin muestras. */
  compact?: boolean
}

export function ColorPicker({ label, value, onChange, compact }: ColorPickerProps) {
  const custom = (
    <label className="relative flex min-h-11 cursor-pointer items-center gap-3 rounded-control bg-ink/5 px-3 text-sm font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-wine">
      <span className="size-6 rounded-full border border-ink/20" style={{ background: value }} />
      {compact ? label : 'Otro color'}
      <input
        type="color"
        aria-label={label}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
  if (compact) return custom
  return (
    <Field label={label}>
      <div className="mb-3 grid grid-cols-6 gap-2 sm:grid-cols-9 lg:grid-cols-5">
        {SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Color ${c}`}
            aria-pressed={c === value}
            onClick={() => onChange(c)}
            style={{ background: c }}
            className={`mx-auto size-11 rounded-full border border-ink/15 lg:size-10 ${c === value ? 'ring-2 ring-wine ring-offset-2 ring-offset-paper' : ''}`}
          />
        ))}
      </div>
      {custom}
    </Field>
  )
}
