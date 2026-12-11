import { Close, Plus } from '../ui/icons'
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
    for (const file of files) {
      try {
        const asset = await prepareImage(file)
        if (await hasTransparency(asset.blob)) await save(asset)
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

  const resolvePhoto = (asset: Asset) => {
    setPhotos((p) => p.slice(1))
    save(asset).catch(() => onError('No se ha podido guardar el sticker.'))
  }

  const use = async ({ id, blob, width, height }: Sticker) => {
    try {
      // El diseño guarda su propia copia: borrar el sticker de la biblioteca no lo estropea.
      await putAsset({ id, blob, width, height, createdAt: Date.now() })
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

  const empty = stickers?.length === 0
  const deleting = removing && !empty
  return (
    <div className="space-y-6">
      <Suspense fallback={<div className="h-30" />}>
        <CatalogStickers design={design} onError={onError} />
      </Suspense>
      <section className="space-y-4">
        <h3 className="mb-3">Mis stickers</h3>
        <div className="flex flex-wrap gap-2">
          <Button className="flex-1 px-3! whitespace-nowrap" onClick={() => input.current!.click()}>
            <Plus /> Añadir
          </Button>
          {!empty && (
            <Button
              variant={deleting ? 'primary' : 'secondary'}
              className="flex-1 px-3!"
              onClick={() => setRemoving(!deleting)}
            >
              {deleting ? 'Listo' : 'Borrar'}
            </Button>
          )}
        </div>
        {empty && (
          <p className="text-ink-soft">
            Guarda aquí los stickers que uses a menudo. Si subes una foto, puedes quitarle el fondo.
          </p>
        )}
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-3">
          {stickers?.map((s) => (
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
            keepLabel="Guardar con fondo"
            useLabel="Guardar sticker"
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
