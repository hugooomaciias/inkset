import { useState } from 'react'
import { useCutout } from '../../hooks/useCutout'
import { useObjectUrl } from '../../hooks/useObjectUrl'
import { newId } from '../../lib/id'
import type { Asset } from '../../lib/localDb'
import { addStickerBorder } from '../../lib/stickerBorder'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { ImageIcon, Sticker } from '../ui/icons'
import { CutoutProgress, PhotoFrame } from './CutoutProgress'

interface Props {
  photo: Blob
  /** Ya viene sin fondo: solo le falta el borde. */
  transparent: boolean
  onSticker: (asset: Asset) => void
  onImage: () => void
  onClose: () => void
}

/** Lo primero al subir una foto: convertirla en sticker, sin fondo y con borde blanco, o dejarla como imagen. */
export function StickerDialog({ photo, transparent, onSticker, onImage, onClose }: Props) {
  const { state, start, cancel } = useCutout(photo)
  const url = useObjectUrl(photo)
  const [failed, setFailed] = useState(false)
  const busy = state.step !== 'ask'

  const makeSticker = async () => {
    setFailed(false)
    const cut = transparent ? photo : (await start())?.asset.blob
    if (!cut) return
    try {
      onSticker({ id: newId(), ...(await addStickerBorder(cut)), createdAt: Date.now() })
    } catch {
      cancel()
      setFailed(true)
    }
  }

  const error = failed ? 'No se ha podido crear el sticker.' : state.step === 'ask' && state.error
  return (
    <Dialog title="¿La quieres como sticker?" onClose={busy ? cancel : onClose}>
      <div className="space-y-4">
        <PhotoFrame url={url} />

        {busy ? (
          <CutoutProgress
            state={state.step === 'working' ? state : { step: 'working', label: 'Poniendo el borde…', fraction: null }}
            onCancel={cancel}
          />
        ) : (
          <>
            {error ? (
              <p role="alert" className="font-semibold text-wine">
                {error}
              </p>
            ) : (
              <p className="text-ink-soft">
                {transparent
                  ? 'Le pondremos un borde blanco, como una pegatina.'
                  : 'Le quitaremos el fondo y le pondremos un borde blanco. La foto no sale de tu dispositivo. La primera vez se descargan unos 60 MB: mejor con wifi.'}
              </p>
            )}
            <div className="grid gap-2">
              <Button variant="primary" onClick={() => void makeSticker()}>
                <Sticker /> Sí, hacerla sticker
              </Button>
              <Button onClick={onImage}>
                <ImageIcon /> No, dejarla como imagen
              </Button>
            </div>
          </>
        )}
      </div>
    </Dialog>
  )
}
