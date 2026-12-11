import { LoaderCircle, Scissors } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useObjectUrl } from '../../hooks/useObjectUrl'
import { cutOut, NothingFoundError, type Cutout } from '../../lib/removeBackground'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

interface Props {
  photo: Blob
  /** Texto del botón que deja la foto como está. */
  keepLabel: string
  useLabel: string
  onKeep: () => void
  onUse: (cutout: Cutout) => void
}

type State =
  | { step: 'ask'; error?: string }
  | { step: 'working'; label: string; fraction: number | null }
  | { step: 'review'; cutout: Cutout }

/** Ofrece quitar el fondo de una foto y enseña el resultado antes de usarlo. */
export function CutoutDialog({ photo, keepLabel, useLabel, onKeep, onUse }: Props) {
  const [state, setState] = useState<State>({ step: 'ask' })
  const controller = useRef<AbortController | null>(null)
  const url = useObjectUrl(state.step === 'review' ? state.cutout.asset.blob : photo)
  useEffect(() => () => controller.current?.abort(), [])

  const start = async () => {
    const abort = new AbortController()
    controller.current = abort
    setState({ step: 'working', label: 'Preparando la foto…', fraction: null })
    try {
      const cutout = await cutOut(
        photo,
        (m) =>
          setState(
            m.type === 'downloading'
              ? { step: 'working', label: 'Descargando el recortador…', fraction: m.fraction }
              : { step: 'working', label: 'Recortando… Puede tardar hasta un minuto.', fraction: null },
          ),
        abort.signal,
      )
      if (!abort.signal.aborted) setState({ step: 'review', cutout })
    } catch (e) {
      if (abort.signal.aborted) return
      console.warn('[recorte]', e)
      const error =
        e instanceof NothingFoundError
          ? 'No se distingue nada que recortar en esta foto. Prueba con otra en la que destaque más.'
          : navigator.onLine
            ? 'No se ha podido quitar el fondo. Puede que a este dispositivo le falte memoria o que el navegador sea antiguo.'
            : 'La primera vez hace falta conexión para descargar el recortador.'
      setState({ step: 'ask', error })
    }
  }

  return (
    <Dialog title={state.step === 'review' ? '¿Ha quedado bien?' : '¿Quitar el fondo?'} onClose={onKeep}>
      <div className="space-y-4">
        <div className="checkerboard grid h-64 place-items-center overflow-hidden rounded-2xl border border-line p-3">
          {url && <img src={url} alt="" className="max-h-58 max-w-full object-contain" />}
        </div>

        {state.step === 'ask' && (
          <>
            {state.error ? (
              <p role="alert" className="font-bold text-wine">
                {state.error}
              </p>
            ) : (
              <p className="text-ink-soft">
                Deja solo a la persona, mascota u objeto, como un sticker. La foto no sale de tu dispositivo. La primera
                vez se descargan unos 60 MB: mejor con wifi.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" className="flex-1 whitespace-nowrap" onClick={() => void start()}>
                <Scissors /> Quitar fondo
              </Button>
              <Button className="flex-1 whitespace-nowrap" onClick={onKeep}>
                {keepLabel}
              </Button>
            </div>
          </>
        )}

        {state.step === 'working' && (
          <>
            <div role="status" className="flex min-h-12 items-center gap-3 font-bold">
              <LoaderCircle className="size-5 shrink-0 animate-spin" />
              <span className="flex-1">{state.label}</span>
              {state.fraction !== null && <span className="tabular-nums">{Math.round(state.fraction * 100)} %</span>}
            </div>
            <Button
              className="w-full"
              onClick={() => {
                controller.current?.abort()
                setState({ step: 'ask' })
              }}
            >
              Cancelar
            </Button>
          </>
        )}

        {state.step === 'review' && (
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" className="flex-1 whitespace-nowrap" onClick={() => onUse(state.cutout)}>
              {useLabel}
            </Button>
            <Button className="flex-1 whitespace-nowrap" onClick={onKeep}>
              {keepLabel}
            </Button>
          </div>
        )}
      </div>
    </Dialog>
  )
}
