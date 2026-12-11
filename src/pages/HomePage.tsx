import { Plus, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AccountButton } from '../components/AccountButton'
import { InstallButton } from '../components/InstallButton'
import { SizeFields } from '../components/editor/SizeFields'
import { Button, IconButton } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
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
    <main className="mx-auto flex min-h-full max-w-5xl flex-col px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl">Inkset</h1>
          <p className="mt-1 text-lg text-ink-soft">Láminas para la carcasa de tu Kindle</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {designs && designs.length > 0 && (
            <Button variant="primary" onClick={() => setChoosing(true)}>
              <Plus /> Nuevo diseño
            </Button>
          )}
          <InstallButton />
          <AccountButton />
        </div>
      </header>

      {error && (
        <p role="alert" className="mb-6 rounded-2xl border border-wine bg-paper p-4">
          {error}
        </p>
      )}

      {designs?.length === 0 && userId && sync === 'syncing' && (
        <p role="status" className="mb-6 text-ink-soft">
          Buscando los diseños de tu cuenta…
        </p>
      )}
      {designs?.length === 0 && (
        <section>
          <h2 className="mb-1 text-2xl">¿Qué Kindle tienes?</h2>
          <p className="mb-5 text-ink-soft">Elige el modelo y la lámina tendrá el tamaño justo para su carcasa.</p>
          <ModelChooser onChoose={create} />
        </section>
      )}

      {designs && designs.length > 0 && (
        <section>
          <h2 className="text-2xl">Mis diseños</h2>
          <p className="mt-1 mb-5 text-ink-soft empty:hidden">
            {supabase && !userId && 'Están solo en este dispositivo. Entra para guardarlos en tu cuenta.'}
          </p>
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {designs.map((d) => (
              <li key={d.id} className="flex flex-col">
                <Link to={`/editor/${d.id}`} className="flex flex-1 items-end rounded-2xl">
                  <Thumbnail stored={d} />
                </Link>
                <div className="mt-3 flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <p className="truncate font-serif font-bold">{d.design.name || 'Sin nombre'}</p>
                    <p className="text-sm text-ink-soft">{modelName(d.design.modelId)}</p>
                  </div>
                  <IconButton label={`Borrar ${d.design.name}`} onClick={() => setDeleting(d)} className="-mt-2 -mr-2">
                    <Trash2 />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* La licencia AGPL obliga a ofrecer el código a quien use la app. */}
      <footer className="mt-auto pt-12 text-center text-sm text-ink-soft">
        <a
          href="https://github.com/hugooomaciias/inkset"
          target="_blank"
          rel="noreferrer"
          className="inline-block p-3 underline underline-offset-4 hover:text-ink"
        >
          Código fuente
        </a>
      </footer>

      {choosing && (
        <Dialog title="¿Para qué Kindle?" onClose={() => setChoosing(false)}>
          <ModelChooser narrow onChoose={create} />
        </Dialog>
      )}
      {deleting && (
        <Dialog title="¿Borrar este diseño?" onClose={() => setDeleting(null)}>
          <p className="mb-5">«{deleting.design.name}» se borrará {userId ? 'de tu cuenta' : 'de este dispositivo'} y no se podrá
            recuperar.</p>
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
    </main>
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
      <div className={`grid gap-2 ${narrow ? '' : 'sm:grid-cols-2'}`}>
        {KINDLE_MODELS.map((m) => {
          const size = insertSizeFor(m)
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChoose(m.id)}
              className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-3 text-left hover:border-wine"
            >
              <span className="grid h-16 w-14 shrink-0 place-items-center">
                {/* Silueta a escala, para distinguir los modelos de un vistazo. */}
                <span
                  className="block rounded-md border-2 border-ink bg-cream"
                  style={{ width: size.widthMm / 3.9, height: size.heightMm / 3.9 }}
                />
              </span>
              <span>
                <span className="block font-bold">{m.name}</span>
                <span className="block text-sm text-ink-soft">{m.detail}</span>
                <span className="block text-sm text-ink-soft tabular-nums">
                  {formatMm(size.widthMm)} × {formatMm(size.heightMm)} mm
                </span>
              </span>
            </button>
          )
        })}
      </div>
      {custom ? (
        <div className="mt-4 space-y-3 rounded-2xl border border-line bg-paper p-4">
          <p className="font-bold">Medidas de la lámina en milímetros</p>
          <SizeFields size={custom} onChange={setCustom} />
          <Button variant="primary" className="w-full" onClick={() => onChoose(CUSTOM_MODEL_ID, custom)}>
            Crear con estas medidas
          </Button>
        </div>
      ) : (
        <Button className="mt-3 w-full" onClick={() => setCustom(insertSizeFor(KINDLE_MODELS[2]))}>
          Usar un tamaño personalizado
        </Button>
      )}
    </>
  )
}
