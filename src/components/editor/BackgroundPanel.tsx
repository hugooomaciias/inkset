import { ImageAdd } from '../ui/icons'
import { GRADIENTS } from '../../data/palettes'
import { newPattern, PATTERN_PALETTES } from '../../data/patterns'
import { degrees, percent } from '../../lib/units'
import { useEditor } from '../../store/editorStore'
import type { Background, Design } from '../../types/design'
import { Button } from '../ui/Button'
import { Slider } from '../ui/fields'
import { ColorPicker } from './ColorPicker'
import { PatternFields } from './PatternFields'

const TYPES: { value: Background['type']; label: string }[] = [
  { value: 'color', label: 'Color' },
  { value: 'gradient', label: 'Degradado' },
  { value: 'pattern', label: 'Patrón' },
  { value: 'image', label: 'Imagen' },
]

export function BackgroundPanel({ design, onPickImage }: { design: Design; onPickImage: () => void }) {
  const set = useEditor((s) => s.setBackground)
  const bg = design.background

  const changeType = (type: Background['type']) => {
    if (type === bg.type) return
    if (type === 'color') {
      set({ type, color: bg.type === 'gradient' ? bg.from : bg.type === 'pattern' ? bg.back : '#f3d9d0' })
    }
    if (type === 'gradient') set({ type, from: GRADIENTS[0].from, to: GRADIENTS[0].to, angle: GRADIENTS[0].angle })
    if (type === 'pattern') set(newPattern('stripes', PATTERN_PALETTES[0]))
    if (type === 'image') onPickImage()
  }

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Tipo de fondo" className="grid grid-cols-4 gap-2 lg:grid-cols-2">
        {TYPES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === bg.type}
            onClick={() => changeType(value)}
            className={`press-soft min-h-11 rounded-control px-1 text-xs font-medium sm:text-sm ${value === bg.type ? 'bg-wine/8 shadow-[inset_0_0_0_2px_var(--color-wine)]' : 'bg-ink/5 text-ink-soft hover:bg-ink/8'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {bg.type === 'color' && (
        <ColorPicker label="Color de fondo" value={bg.color} onChange={(color) => set({ ...bg, color }, 'bg-color')} />
      )}
      {bg.type === 'gradient' && (
        <>
          <div className="grid grid-cols-3 gap-2">
            {GRADIENTS.map((g) => (
              <button
                key={g.name}
                type="button"
                onClick={() => set({ type: 'gradient', from: g.from, to: g.to, angle: g.angle })}
                className="rounded-control bg-ink/5 p-1 pb-1.5 text-xs font-medium"
              >
                <span
                  className="mb-1 block h-12 rounded-inner"
                  style={{ background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})` }}
                />
                {g.name}
              </button>
            ))}
          </div>
          <div className="grid grid-flow-row-dense grid-cols-2 gap-2">
            <ColorPicker compact label="Desde" value={bg.from} onChange={(from) => set({ ...bg, from }, 'bg-from')} />
            <ColorPicker compact label="Hasta" value={bg.to} onChange={(to) => set({ ...bg, to }, 'bg-to')} />
          </div>
          <Slider
            label="Dirección"
            value={bg.angle}
            min={0}
            max={360}
            step={5}
            format={degrees}
            onChange={(angle) => set({ ...bg, angle }, 'bg-angle')}
          />
        </>
      )}
      {bg.type === 'pattern' && <PatternFields bg={bg} />}
      {bg.type === 'image' && (
        <>
          <Button className="w-full" onClick={onPickImage}>
            <ImageAdd /> Cambiar imagen
          </Button>
          <Slider
            label="Zoom"
            value={bg.zoom}
            min={1}
            max={4}
            step={0.05}
            format={percent}
            onChange={(zoom) => set({ ...bg, zoom }, 'bg-zoom')}
          />
          <Slider
            label="Posición horizontal"
            value={bg.focusX}
            min={0}
            max={1}
            step={0.01}
            format={percent}
            onChange={(focusX) => set({ ...bg, focusX }, 'bg-x')}
          />
          <Slider
            label="Posición vertical"
            value={bg.focusY}
            min={0}
            max={1}
            step={0.01}
            format={percent}
            onChange={(focusY) => set({ ...bg, focusY }, 'bg-y')}
          />
        </>
      )}
    </div>
  )
}
