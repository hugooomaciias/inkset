import { useEffect, useRef } from 'react'
import { newPattern, PATTERN_PALETTES, patternInfo, PATTERNS } from '../../data/patterns'
import { paintPattern } from '../../lib/pattern'
import { degrees, formatMm, normalizeAngle, percent } from '../../lib/units'
import { useEditor } from '../../store/editorStore'
import type { PatternBackground } from '../../types/design'
import { Button } from '../ui/Button'
import { Field, Segmented, Slider } from '../ui/fields'
import { Shuffle } from '../ui/icons'
import { ColorPicker } from './ColorPicker'

const SELECTED = 'ring-2 ring-wine ring-offset-2 ring-offset-paper'
/** Trozo de lámina que se ve en cada muestra. */
const SAMPLE = { widthMm: 44, heightMm: 32 }
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]

export function PatternFields({ bg }: { bg: PatternBackground }) {
  const set = useEditor((s) => s.setBackground)
  const info = patternInfo(bg.pattern)
  const change = (patch: Partial<PatternBackground>, key?: string) => set({ ...bg, ...patch }, key)

  const surprise = () => {
    const { id } = pick(PATTERNS.filter((p) => p.id !== bg.pattern))
    set({
      ...newPattern(id, pick(PATTERN_PALETTES)),
      angle: pick([0, 0, 45, -45, 90]),
      layout: pick(['aligned', 'staggered', 'scattered']),
    })
  }

  /** Inclinación con la que las líneas del patrón quedan en vertical, en horizontal o en diagonal. */
  const directions = info.lines === 'vertical' ? { v: 0, h: 90, d: 45 } : { v: 90, h: 0, d: -45 }

  return (
    <>
      <Button className="w-full" onClick={surprise}>
        <Shuffle /> Sorpréndeme
      </Button>
      <div role="group" aria-label="Patrón" className="grid grid-cols-4 gap-2 lg:grid-cols-3">
        {PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === bg.pattern}
            onClick={() => p.id !== bg.pattern && set(newPattern(p.id, bg))}
            className={`rounded-control bg-ink/5 p-1 pb-1.5 text-xs font-medium ${p.id === bg.pattern ? SELECTED : ''}`}
          >
            <Sample bg={newPattern(p.id, bg)} />
            {p.name}
          </button>
        ))}
      </div>

      <Field label="Colores">
        <div className="mb-3 grid grid-cols-3 gap-2">
          {PATTERN_PALETTES.map(({ name, ...colors }) => (
            <button
              key={name}
              type="button"
              onClick={() => change(colors)}
              className="rounded-control bg-ink/5 p-1 pb-1.5 text-xs font-medium"
            >
              <span className="mb-1 flex h-8 overflow-hidden rounded-inner">
                {[colors.back, colors.color1, colors.color2].map((c) => (
                  <span key={c} className="flex-1" style={{ background: c }} />
                ))}
              </span>
              {name}
            </button>
          ))}
        </div>
        <div className="grid grid-flow-row-dense grid-cols-2 gap-2">
          <ColorPicker compact label="Fondo" value={bg.back} onChange={(back) => change({ back }, 'bg-back')} />
          <ColorPicker
            compact
            label={info.colors === 1 ? 'Dibujo' : 'Dibujo 1'}
            value={bg.color1}
            onChange={(color1) => change({ color1 }, 'bg-color1')}
          />
          {info.colors === 2 && (
            <ColorPicker
              compact
              label="Dibujo 2"
              value={bg.color2}
              onChange={(color2) => change({ color2 }, 'bg-color2')}
            />
          )}
        </div>
      </Field>

      {info.lines && (
        <Segmented
          label="Orientación"
          value={String(bg.angle)}
          onChange={(angle) => change({ angle: Number(angle) })}
          options={[
            { value: String(directions.v), label: 'Vertical' },
            { value: String(directions.h), label: 'Horizontal' },
            { value: String(directions.d), label: 'Diagonal' },
          ]}
        />
      )}
      {info.figure && (
        <Segmented
          label="Colocación"
          value={bg.layout}
          onChange={(layout) => change({ layout })}
          options={[
            { value: 'aligned', label: 'En fila' },
            { value: 'staggered', label: 'Alterna' },
            { value: 'scattered', label: 'Suelta' },
          ]}
        />
      )}
      <Slider
        label="Inclinación"
        value={bg.angle}
        min={-180}
        max={180}
        step={5}
        format={degrees}
        onChange={(angle) => change({ angle }, 'bg-angle')}
      />
      {info.figure && bg.pattern !== 'dots' && (
        <Slider
          label="Giro de cada figura"
          value={normalizeAngle(bg.turn)}
          min={-180}
          max={180}
          step={5}
          format={degrees}
          onChange={(turn) => change({ turn }, 'bg-turn')}
        />
      )}
      <Slider
        label="Tamaño"
        value={bg.size}
        min={4}
        max={50}
        step={0.5}
        format={(n) => `${formatMm(n)} mm`}
        onChange={(size) => change({ size }, 'bg-size')}
      />
      {info.weightLabel && (
        <Slider
          label={info.weightLabel}
          value={bg.weight}
          min={0.04}
          max={0.96}
          step={0.02}
          format={percent}
          onChange={(weight) => change({ weight }, 'bg-weight')}
        />
      )}
    </>
  )
}

function Sample({ bg }: { bg: PatternBackground }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const scale = canvas.width / SAMPLE.widthMm
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    paintPattern(ctx, bg, SAMPLE)
    // El objeto se crea en cada pintado; lo que cambia entre muestras son los colores.
  }, [bg.pattern, bg.back, bg.color1, bg.color2])
  return <canvas ref={ref} width={220} height={160} className="mb-1 block w-full rounded-inner" />
}
