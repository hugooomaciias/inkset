import { Close, ImageAdd } from '../ui/icons'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useObjectUrl } from '../../hooks/useObjectUrl'
import { createImageElement } from '../../lib/designFactory'
import { ACCEPTED_IMAGES, hasTransparency, prepareImage } from '../../lib/images'
import { deleteSticker, listStickers, putAsset, putSticker, type Asset, type Sticker } from '../../lib/localDb'
import { requestSync, useAccount } from '../../store/accountStore'
import { useEditor } from '../../store/editorStore'
import type { Design } from '../../types/design'
import { Button } from '../ui/Button'
import { Presence } from '../ui/Presence'
import { CutoutDialog } from './CutoutDialog'

/** Los dibujos de las plantillas pesan bastante: solo se cargan al abrir este panel. */
const CatalogStickers = lazy(() => import('./CatalogStickers'))

interface Props {
  design: Design
  onError: (message: string) => void
}

export function StickersPanel({ design, onError }: Props) {
  const userId = useAccount((s) => s.userId)
  const dataVersion = useAccount((s) => s.dataVersion)
  const addElement = useEditor((s) => s.addElement)
  const [stickers, setStickers] = useState<Sticker[] | null>(null)
  const [removing, setRemoving] = useState(false)
  /** Fotos con fondo recién subidas: se pregunta por cada una antes de guardarla. */
  const [photos, setPhotos] = useState<Asset[]>([])
  const input = useRef<HTMLInputElement>(null)

  const reload = useCallback(() => listStickers(userId).then(setStickers, () => setStickers([])), [userId])
  useEffect(() => void reload(), [reload, dataVersion])

  const upload = async (files: File[]) => {
    setRemoving(false)
    for (const file of files) {
      try {
        const asset = await prepareImage(file)
        if (await hasTransparency(asset.blob)) await keep(asset)
        else setPhotos((p) => [...p, asset])
      } catch {
        onError(`No se ha podido añadir «${file.name}». Prueba con una imagen PNG, JPG o WebP.`)
      }
    }
  }

  const save = async (asset: Asset) => {
    await putSticker({ ...asset, userId, synced: false, deleted: false })
    await reload()
    requestSync()
  }

  /** Lo que se sube queda en la biblioteca y, además, en el diseño. */
  const keep = async (asset: Asset) => {
    await save(asset)
    await use(asset)
  }

  const resolvePhoto = (asset: Asset) => {
    setPhotos((p) => p.slice(1))
    keep(asset).catch(() => onError('No se ha podido guardar el sticker.'))
  }

  const use = async ({ id, blob, width, height }: Asset) => {
    try {
      // El diseño guarda su propia copia: borrar el sticker de la biblioteca no lo estropea.
      await putAsset({ id, blob, width, height, createdAt: Date.now() })
      // Mientras se guardaba se puede haber salido del diseño.
      if (useEditor.getState().design?.id !== design.id) return
      addElement(createImageElement(design.size, { id, width, height }))
    } catch {
      onError('No se ha podido añadir el sticker.')
    }
  }

  const remove = async (sticker: Sticker) => {
    await deleteSticker(sticker).catch(() => onError('No se ha podido borrar el sticker.'))
    await reload()
    requestSync()
  }

  const deleting = removing && stickers?.length !== 0
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Button className="w-full" onClick={() => input.current!.click()}>
          <ImageAdd /> Subir foto o sticker
        </Button>
        <Suspense fallback={<div className="h-30" />}>
          <CatalogStickers design={design} onError={onError} />
        </Suspense>
      </div>
      {stickers && stickers.length > 0 && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3>Mis stickers</h3>
            <Button
              variant={deleting ? 'primary' : 'ghost'}
              className={`min-h-11! px-3! text-sm ${deleting ? '' : '-mr-3'}`}
              onClick={() => setRemoving(!deleting)}
            >
              {deleting ? 'Listo' : 'Borrar'}
            </Button>
          </div>
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-3">
            {stickers.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-label={deleting ? 'Borrar sticker' : 'Añadir sticker al diseño'}
                  onClick={() => void (deleting ? remove(s) : use(s))}
                  className="relative grid aspect-square w-full place-items-center press-soft rounded-control bg-white p-1.5 shadow-card"
                >
                  <StickerImage blob={s.blob} />
                  {deleting && (
                    <span className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-wine text-paper">
                      <Close className="size-4" />
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPTED_IMAGES}
        className="hidden"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])]
          e.target.value = ''
          void upload(files)
        }}
      />
      <Presence>
        {photos.length > 0 && (
          <CutoutDialog
            key={photos[0].id}
            photo={photos[0].blob}
            keepLabel="Usar con fondo"
            useLabel="Usar sin fondo"
            onKeep={() => resolvePhoto(photos[0])}
            onUse={({ asset }) => resolvePhoto(asset)}
          />
        )}
      </Presence>
    </div>
  )
}

function StickerImage({ blob }: { blob: Blob }) {
  const url = useObjectUrl(blob)
  return url ? <img src={url} alt="" draggable={false} className="max-h-full max-w-full object-contain" /> : null
}
