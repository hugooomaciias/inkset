import type { CutoutState } from '../../hooks/useCutout'
import { Button } from '../ui/Button'
import { Spinner } from '../ui/icons'

/** Foto sobre cuadros, que dejan ver qué partes son transparentes. */
export function PhotoFrame({ url }: { url: string | null | undefined }) {
  return (
    <div className="checkerboard grid h-64 place-items-center overflow-hidden rounded-card border border-line p-3">
      {url && <img src={url} alt="" className="max-h-58 max-w-full object-contain" />}
    </div>
  )
}

interface ProgressProps {
  state: Extract<CutoutState, { step: 'working' }>
  onCancel: () => void
}

export function CutoutProgress({ state, onCancel }: ProgressProps) {
  return (
    <>
      <div role="status" className="flex min-h-12 items-center gap-3 font-semibold">
        <Spinner className="size-5 shrink-0 animate-spin" />
        <span className="flex-1">{state.label}</span>
        {state.fraction !== null && <span className="tabular-nums">{Math.round(state.fraction * 100)} %</span>}
      </div>
      <Button className="w-full" onClick={onCancel}>
        Cancelar
      </Button>
    </>
  )
}
