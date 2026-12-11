import { CloudOff, Plus, Trash } from '../components/ui/icons'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { Greeting } from '../components/Greeting'
import { SourceLink } from '../components/SourceLink'
import { ModelChooser } from '../components/ModelChooser'
import { Button, IconButton } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Presence } from '../components/ui/Presence'
import { useObjectUrl } from '../hooks/useObjectUrl'
import { createDesign } from '../lib/designFactory'
import { clearImageCache } from '../lib/images'
import { designLabel, kindleLabel, kindleSize, type KindleChoice } from '../lib/profile'
import { createStoredDesign, deleteDesign, listDesigns, requestPersistence, type StoredDesign } from '../lib/localDb'
import { supabase } from '../lib/supabase'
import { requestSync, useAccount } from '../store/accountStore'

export function HomePage() {
  const navigate = useNavigate()
  const { ready, userId, profile, sync, dataVersion } = useAccount()
  const { name, kindle } = profile
  const [designs, setDesigns] = useState<StoredDesign[] | null>(null)
  const [choosing, setChoosing] = useState(false)
  const [deleting, setDeleting] = useState<StoredDesign | null>(null)
  const [error, setError] = useState<string | null>(null)
  /** Ya se ha mirado si la cuenta tiene diseños, aunque no estén en este dispositivo. */
  const [searched, setSearched] = useState(false)
  useEffect(() => {
    if (sync !== 'syncing') setSearched(true)
  }, [sync])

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

  const create = async ({ modelId, size }: KindleChoice) => {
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

        {designs?.length === 0 && userId && !searched && (
          <p role="status" className="mb-6 text-ink-soft">
            Buscando los diseños de tu cuenta…
          </p>
        )}
        {designs?.length === 0 && kindle && searched && (
          <section className="mx-auto flex max-w-md flex-col items-center py-10 text-center lg:py-16">
            <KindleOutline kindle={kindle} />
            {name && <Greeting name={name} className="mt-8" />}
            <h1 className={`mb-3 text-large ${name ? 'mt-2' : 'mt-8'}`}>Crea tu primera lámina</h1>
            <p className="mb-8 text-lead text-ink-soft">Saldrá con las medidas del {kindleLabel(name, kindle)}.</p>
            <Button variant="primary" className="min-h-14 px-8!" onClick={() => void create(kindle)}>
              <Plus /> Nuevo diseño
            </Button>
          </section>
        )}
        {designs?.length === 0 && !kindle && (
          <section>
            <h1 className="mb-3 text-large">¿Qué Kindle tienes?</h1>
            <p className="mb-8 text-lead text-ink-soft">
              Elige el modelo y la lámina tendrá el tamaño justo para su carcasa.
            </p>
            <ModelChooser customLabel="Crear con estas medidas" onChoose={create} />
          </section>
        )}

        {designs && designs.length > 0 && (
          <section>
            {name && <Greeting name={name} className="mb-2" />}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-large">Mis diseños</h1>
              <Button
                variant="primary"
                className="max-sm:px-4!"
                onClick={() => (kindle ? void create(kindle) : setChoosing(true))}
              >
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
                      <p className="text-sm text-ink-soft">{designLabel(d.design, profile)}</p>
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
            <ModelChooser narrow customLabel="Crear con estas medidas" onChoose={create} />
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

/** Silueta de la lámina, con sus proporciones reales. */
function KindleOutline({ kindle }: { kindle: KindleChoice }) {
  const { widthMm, heightMm, radiusMm } = kindleSize(kindle)
  return (
    <svg viewBox={`-3 -3 ${widthMm + 6} ${heightMm + 6}`} className="h-44" aria-hidden>
      <rect width={widthMm} height={heightMm} rx={radiusMm} className="fill-paper stroke-ink" strokeWidth={2.5} />
      <path
        d={`M${widthMm / 2 - 14} ${heightMm / 2}h28m-14 -14v28`}
        className="stroke-wine"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
    </svg>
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
