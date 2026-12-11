import { useLayoutEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { ExportDialog } from '../components/editor/ExportDialog'
import { ModelChooser } from '../components/ModelChooser'
import { SourceLink } from '../components/SourceLink'
import { TemplateDialog } from '../components/templates/TemplateDialog'
import { TemplatePreview } from '../components/templates/TemplatePreview'
import { Button, buttonClass } from '../components/ui/Button'
import { ArrowLeft, Plus } from '../components/ui/icons'
import { Presence } from '../components/ui/Presence'
import { createDesign } from '../lib/designFactory'
import { createStoredDesign, requestPersistence } from '../lib/localDb'
import { kindleLabel, type KindleChoice } from '../lib/profile'
import { requestSync, useAccount } from '../store/accountStore'
import { bySaga, CATEGORIES } from '../templates'
import type { Template } from '../templates/kit'
import type { Design } from '../types/design'

/** Parada entre «Mis diseños» y el editor: elegir una plantilla o empezar de cero. */
export default function TemplatesPage() {
  const navigate = useNavigate()
  const { state, key } = useLocation() as { state: { kindle?: KindleChoice | null } | null; key: string }
  const arrival = useNavigationType()
  const { userId, profile } = useAccount()
  const kindle = state?.kindle ?? profile.kindle
  const [params] = useSearchParams()
  const category = CATEGORIES.find((c) => c.id === params.get('categoria'))
  const [opened, setOpened] = useState<Template | null>(null)
  const [exporting, setExporting] = useState<Design | null>(null)
  const [error, setError] = useState(false)

  // Al entrar o abrir una categoría se empieza por arriba; al volver atrás, donde se estaba.
  useLayoutEffect(() => {
    if (arrival === 'PUSH') window.scrollTo(0, 0)
  }, [arrival, key])

  const keep = () => {
    requestPersistence()
    requestSync()
  }
  const edit = (design: Design) => {
    keep()
    void navigate(`/editor/${design.id}`)
  }
  const startBlank = (choice: KindleChoice) => {
    const design = createDesign(choice.modelId, choice.size)
    createStoredDesign(design, userId).then(
      () => edit(design),
      () => setError(true),
    )
  }

  const card = (t: Template) => (
    <button
      type="button"
      onClick={() => setOpened(t)}
      className="press-soft flex h-full w-full flex-col justify-end text-left"
    >
      <TemplatePreview template={t} kindle={kindle!} className="w-full" />
      <span className="mt-2.5 block w-full truncate text-sm font-medium">{t.name}</span>
    </button>
  )

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
      <AppHeader />
      <main className="pt-4 lg:pt-6">
        <Link to="/" className={buttonClass('ghost', '-ml-3 px-3!')}>
          <ArrowLeft /> Mis diseños
        </Link>
        {error && (
          <p role="alert" className="mt-4 rounded-card border border-wine bg-paper p-4">
            No se ha podido crear el diseño. Puede que no quede espacio en el dispositivo.
          </p>
        )}

        {!kindle ? (
          <section className="mt-4">
            <h1 className="mb-3 text-large">¿Para qué Kindle?</h1>
            <p className="mb-8 text-lead text-ink-soft">Las plantillas se adaptan a sus medidas.</p>
            <ModelChooser
              customLabel="Seguir con estas medidas"
              onChoose={(choice) => void navigate('/plantillas', { replace: true, state: { kindle: choice } })}
            />
          </section>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
              <div>
                <h1 className="text-large">Elige una plantilla</h1>
                <p className="mt-2 text-ink-soft">Con las medidas del {kindleLabel(profile.name, kindle)}.</p>
              </div>
              <Button className="max-sm:w-full" onClick={() => startBlank(kindle)}>
                <Plus /> Lienzo en blanco
              </Button>
            </div>

            <nav
              aria-label="Categorías"
              className="shelf -mx-5 mt-6 gap-2 px-5 py-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-wrap lg:px-0"
            >
              {[{ id: null, name: 'Todas' }, ...CATEGORIES].map((c) => {
                const current = (category?.id ?? null) === c.id
                return (
                  <Link
                    key={c.name}
                    to={c.id ? `?categoria=${c.id}` : '/plantillas'}
                    state={state}
                    replace
                    aria-current={current ? 'true' : undefined}
                    className={`pressable inline-flex min-h-11 items-center rounded-control px-4 text-sm font-medium ${current ? 'bg-ink text-paper' : 'tonal bg-ink/8 hover:bg-ink/12'}`}
                  >
                    {c.name}
                  </Link>
                )
              })}
            </nav>

            {category
              ? bySaga(category.templates).map((g) => (
                  <section key={g.saga ?? category.id} className="mt-9">
                    <h2 className="mb-5 text-title">{g.saga ?? category.name}</h2>
                    <ul className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
                      {g.templates.map((t) => (
                        <li key={t.id}>{card(t)}</li>
                      ))}
                    </ul>
                  </section>
                ))
              : CATEGORIES.map((c) => (
                  <section key={c.id} className="mt-9" aria-label={c.name}>
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="text-title">{c.name}</h2>
                      <Link
                        to={`?categoria=${c.id}`}
                        state={state}
                        aria-label={`Ver todas las plantillas de ${c.name}`}
                        className={buttonClass('ghost', '-mr-3 px-3! text-sm text-wine')}
                      >
                        Ver todas
                      </Link>
                    </div>
                    {bySaga(c.templates).map((g) => (
                      <div key={g.saga ?? c.id} className="mb-5 last:mb-0">
                        {g.saga && <h3 className="mt-1 text-sm font-medium text-ink-soft">{g.saga}</h3>}
                        <ul className="shelf -mx-5 gap-4 px-5 pt-3 pb-5 sm:-mx-8 sm:px-8">
                          {g.templates.map((t) => (
                            <li key={t.id} className="w-36 sm:w-44">
                              {card(t)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </section>
                ))}
          </>
        )}
      </main>
      <SourceLink />

      <Presence>
        {opened && kindle && (
          <TemplateDialog
            template={opened}
            kindle={kindle}
            userId={userId}
            onClose={() => setOpened(null)}
            onCustomize={edit}
            onUse={(design) => {
              keep()
              setOpened(null)
              setExporting(design)
            }}
          />
        )}
      </Presence>
      <Presence>{exporting && <ExportDialog design={exporting} onClose={() => void navigate('/')} />}</Presence>
    </div>
  )
}
