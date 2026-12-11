import { useCutout } from '../../hooks/useCutout'
import { useObjectUrl } from '../../hooks/useObjectUrl'
import type { Cutout } from '../../lib/removeBackground'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { Scissors } from '../ui/icons'
import { CutoutProgress, PhotoFrame } from './CutoutProgress'

interface Props {
  photo: Blob
  onKeep: () => void
  onUse: (cutout: Cutout) => void
}

/** Quita el fondo de una imagen ya colocada y enseña el resultado antes de usarlo. */
export function CutoutDialog({ photo, onKeep, onUse }: Props) {
  const { state, start, cancel } = useCutout(photo)
  const url = useObjectUrl(state.step === 'done' ? state.cutout.asset.blob : photo)

  return (
    <Dialog title={state.step === 'done' ? '¿Ha quedado bien?' : '¿Quitar el fondo?'} onClose={onKeep}>
      <div className="space-y-4">
        <PhotoFrame url={url} />

        {state.step === 'ask' && (
          <>
            {state.error ? (
              <p role="alert" className="font-semibold text-wine">
                {state.error}
              </p>
            ) : (
              <p className="text-ink-soft">
                Deja solo a la persona, mascota u objeto. La foto no sale de tu dispositivo. La primera vez se descargan
                unos 60 MB: mejor con wifi.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" className="flex-1 whitespace-nowrap" onClick={() => void start()}>
                <Scissors /> Quitar fondo
              </Button>
              <Button className="flex-1 whitespace-nowrap" onClick={onKeep}>
                Dejarla como está
              </Button>
            </div>
          </>
        )}

        {state.step === 'working' && <CutoutProgress state={state} onCancel={cancel} />}

        {state.step === 'done' && (
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" className="flex-1 whitespace-nowrap" onClick={() => onUse(state.cutout)}>
              Usar sin fondo
            </Button>
            <Button className="flex-1 whitespace-nowrap" onClick={onKeep}>
              Dejarla como está
            </Button>
          </div>
        )}
      </div>
    </Dialog>
  )
}
