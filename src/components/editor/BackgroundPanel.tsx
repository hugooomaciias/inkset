import { ImagePlus } from 'lucide-react'
import { GRADIENTS } from '../../data/palettes'
import { degrees, percent } from '../../lib/units'
import { useEditor } from '../../store/editorStore'
import type { Background, Design } from '../../types/design'
import { Button } from '../ui/Button'
import { ColorPicker, Segmented, Slider } from '../ui/fields'

export function BackgroundPanel({ design, onPickImage }: { design: Design; onPickImage: () => void }) {
  const set = useEditor((s) => s.setBackground)
  const bg = design.background

  const changeType = (type: Background['type']) => {
    if (type === bg.type) return
    if (type === 'color') set({ type, color: bg.type === 'gradient' ? bg.from : '#f3d9d0' })
    if (type === 'gradient') set({ type, from: GRADIENTS[0].from, to: GRADIENTS[0].to, angle: GRADIENTS[0].angle })
    if (type === 'image') onPickImage()
  }

  return (
    <div className="space-y-5">
      <Segmented
        label="Tipo de fondo"
        value={bg.type}
        onChange={changeType}
        options={[
          { value: 'color', label: 'Color' },
          { value: 'gradient', label: 'Degradado' },
          { value: 'image', label: 'Imagen' },
        ]}
      />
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
                className="rounded-xl border border-line bg-paper p-1 text-xs font-bold"
              >
                <span
                  className="mb-1 block h-12 rounded-lg"
                  style={{ background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})` }}
                />
                {g.name}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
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
      {bg.type === 'image' && (
        <>
          <Button className="w-full" onClick={onPickImage}>
            <ImagePlus /> Cambiar imagen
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
