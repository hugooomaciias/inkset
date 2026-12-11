import { useId, type CSSProperties, type ReactNode } from 'react'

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
