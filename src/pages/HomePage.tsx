import { CloudOff, Plus, Trash } from '../components/ui/icons'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { SourceLink } from '../components/SourceLink'
import { SizeFields } from '../components/editor/SizeFields'
import { Button, IconButton } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Presence } from '../components/ui/Presence'
import { CUSTOM_MODEL_ID, insertSizeFor, KINDLE_MODELS, modelName } from '../data/kindleModels'
import { useObjectUrl } from '../hooks/useObjectUrl'
import { createDesign } from '../lib/designFactory'
import { clearImageCache } from '../lib/images'
import { createStoredDesign, deleteDesign, listDesigns, requestPersistence, type StoredDesign } from '../lib/localDb'
import { supabase } from '../lib/supabase'
import { formatMm } from '../lib/units'
import { requestSync, useAccount } from '../store/accountStore'
import type { InsertSize } from '../types/design'

export function HomePage() {
  const navigate = useNavigate()
  const { ready, userId, sync, dataVersion } = useAccount()
  const [designs, setDesigns] = useState<StoredDesign[] | null>(null)
  const [choosing, setChoosing] = useState(false)
  const [deleting, setDeleting] = useState<StoredDesign | null>(null)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(
    () =>
      listDesigns(userId).then(setDesigns, () => {
        setDesigns([])
        setError('Este navegador no permite guardar datos. Si estás en una ventana privada, abre una normal.')
      }),
    [userId],
  )
  useEffect(() => {
    if (ready) void reload()
  }, [reload, ready, dataVersion])
  useEffect(() => {
    requestSync()
    // Al salir del editor todavía se puede estar guardando la última miniatura.
    const timer = setTimeout(() => {
      clearImageCache()
      if (useAccount.getState().ready) void reload()
    }, 1200)
    return () => clearTimeout(timer)
  }, [reload])

  const create = async (modelId: string, size?: InsertSize) => {
    try {
      const design = createDesign(modelId, size)
      await createStoredDesign(design, userId)
      requestPersistence()
      void navigate(`/editor/${design.id}`)
    } catch {
      setChoosing(false)
      setError('No se ha podido crear el diseño. Puede que no quede espacio en el dispositivo.')
    }
  }

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
      <AppHeader />
      <main className="pt-8 lg:pt-10">
        {error && (
          <p role="alert" className="mb-6 rounded-card border border-wine bg-paper p-4">
            {error}
          </p>
        )}

        {supabase && ready && !userId && (
          <p className="mb-8 flex items-start gap-2 text-sm text-ink-soft">
            <CloudOff className="mt-0.5 size-4.5 shrink-0" />
            <span>Estás sin cuenta: tus diseños están solo en este navegador y puedes perderlos.</span>
          </p>
        )}

        {designs?.length === 0 && userId && sync === 'syncing' && (
          <p role="status" className="mb-6 text-ink-soft">
            Buscando los diseños de tu cuenta…
          </p>
        )}
        {designs?.length === 0 && (
          <section>
            <h1 className="mb-3 text-large">¿Qué Kindle tienes?</h1>
            <p className="mb-8 text-lead text-ink-soft">
              Elige el modelo y la lámina tendrá el tamaño justo para su carcasa.
            </p>
            <ModelChooser onChoose={create} />
          </section>
        )}

        {designs && designs.length > 0 && (
          <section>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-large">Mis diseños</h1>
              <Button variant="primary" className="max-sm:px-4!" onClick={() => setChoosing(true)}>
                <Plus /> Nuevo diseño
              </Button>
            </div>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {designs.map((d) => (
                <li key={d.id} className="flex flex-col">
                  <Link to={`/editor/${d.id}`} className="pressable press-soft flex flex-1 items-end rounded-card">
                    <Thumbnail stored={d} />
                  </Link>
                  <div className="mt-3 flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{d.design.name || 'Sin nombre'}</p>
                      <p className="text-sm text-ink-soft">{modelName(d.design.modelId)}</p>
                    </div>
                    <IconButton
                      label={`Borrar ${d.design.name}`}
                      onClick={() => setDeleting(d)}
                      className="-mt-2 -mr-2"
                    >
                      <Trash />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <SourceLink />

      <Presence>
        {choosing && (
          <Dialog title="¿Para qué Kindle?" onClose={() => setChoosing(false)}>
            <ModelChooser narrow onChoose={create} />
          </Dialog>
        )}
      </Presence>
      <Presence>
        {deleting && (
          <Dialog title="¿Borrar este diseño?" onClose={() => setDeleting(null)}>
            <p className="mb-5">
              «{deleting.design.name}» se borrará {userId ? 'de tu cuenta' : 'de este dispositivo'} y no se podrá
              recuperar.
            </p>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setDeleting(null)}>Cancelar</Button>
              <Button
                variant="primary"
                onClick={() => {
                  void deleteDesign(deleting.id)
                    .catch(() => setError('No se ha podido borrar el diseño.'))
                    .then(reload)
                    .then(() => requestSync())
                  setDeleting(null)
                }}
              >
                Borrar diseño
              </Button>
            </div>
          </Dialog>
        )}
      </Presence>
    </div>
  )
}

function Thumbnail({ stored: { design, thumbnail } }: { stored: StoredDesign }) {
  const url = useObjectUrl(thumbnail)
  const { widthMm, heightMm, radiusMm } = design.size
  return (
    <span
      className="block w-full overflow-hidden shadow-[0_4px_16px_rgb(59_47_42/0.18)]"
      style={{
        aspectRatio: `${widthMm} / ${heightMm}`,
        borderRadius: `${(radiusMm / widthMm) * 100}% / ${(radiusMm / heightMm) * 100}%`,
        background: design.background.type === 'color' ? design.background.color : 'white',
      }}
    >
      {url ? (
        <img src={url} alt={`Abrir ${design.name}`} className="size-full" />
      ) : (
        <span className="sr-only">Abrir {design.name}</span>
      )}
    </span>
  )
}

interface ChooserProps {
  onChoose: (modelId: string, size?: InsertSize) => void
  narrow?: boolean
}

function ModelChooser({ onChoose, narrow }: ChooserProps) {
  const [custom, setCustom] = useState<InsertSize | null>(null)
  return (
    <>
      <div className={`grid gap-3 ${narrow ? '' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {KINDLE_MODELS.map((m) => {
          const size = insertSizeFor(m)
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChoose(m.id)}
              className="press-soft flex items-center gap-4 rounded-card bg-paper p-4 text-left shadow-card hover:shadow-float"
            >
              <span className="grid h-16 w-14 shrink-0 place-items-center">
                {/* Silueta a escala, para distinguir los modelos de un vistazo. */}
                <span
                  className="block rounded-inner border-2 border-ink bg-cream"
                  style={{ width: size.widthMm / 3.9, height: size.heightMm / 3.9 }}
                />
              </span>
              <span>
                <span className="block font-semibold">{m.name}</span>
                <span className="block text-sm text-ink-soft">{m.detail}</span>
                <span className="block text-sm text-ink-soft">
                  {formatMm(size.widthMm)} × {formatMm(size.heightMm)} mm
                </span>
              </span>
            </button>
          )
        })}
      </div>
      {custom ? (
        <div className="mt-4 space-y-4 rounded-card bg-paper p-5 shadow-card">
          <p className="font-semibold">Medidas de la lámina en milímetros</p>
          <SizeFields size={custom} onChange={setCustom} />
          <Button variant="primary" className="w-full" onClick={() => onChoose(CUSTOM_MODEL_ID, custom)}>
            Crear con estas medidas
          </Button>
        </div>
      ) : (
        <Button
          className={`mt-4 ${narrow ? 'w-full' : 'max-sm:w-full'}`}
          onClick={() => setCustom(insertSizeFor(KINDLE_MODELS[2]))}
        >
          Usar un tamaño personalizado
        </Button>
      )}
    </>
  )
}
