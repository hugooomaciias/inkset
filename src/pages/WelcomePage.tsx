import { useState } from 'react'
import { AppHeader } from '../components/AppHeader'
import { Greeting } from '../components/Greeting'
import { ModelChooser } from '../components/ModelChooser'
import { NameForm } from '../components/NameForm'
import type { Profile } from '../lib/profile'
import { saveProfile, useAccount } from '../store/accountStore'

/**
 * Primer acceso con una cuenta: pregunta el nombre y el Kindle una sola vez. Cada respuesta se guarda al
 * momento, así que solo se pregunta lo que falte aunque se deje a medias.
 */
export function WelcomePage() {
  const { name } = useAccount((s) => s.profile)
  const [saving, setSaving] = useState<Partial<Profile> | null>(null)
  const [error, setError] = useState<string | null>(null)

  const save = async (changes: Partial<Profile>) => {
    setSaving(changes)
    setError(null)
    try {
      await saveProfile(changes)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido guardar.')
    } finally {
      setSaving(null)
    }
  }

  const alert = error && (
    <p role="alert" className="mb-6 font-semibold text-wine">
      {error}
    </p>
  )

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8">
      <AppHeader />
      <main className="pt-8 lg:pt-10">
        {name === null ? (
          <section className="mx-auto max-w-md sm:pt-10">
            <p className="mb-2 font-medium text-wine">Te damos la bienvenida</p>
            <h1 className="mb-3 text-large">¿Cómo te llamas?</h1>
            <p className="mb-8 text-lead text-ink-soft">Para saludarte y ponerle nombre a tu Kindle.</p>
            {alert}
            <NameForm
              saving={saving !== null}
              submitLabel="Continuar"
              onSubmit={(value) => void save({ name: value })}
            />
          </section>
        ) : (
          <section>
            <Greeting name={name} className="mb-2" />
            <h1 className="mb-3 text-large">¿Qué Kindle tienes?</h1>
            <p className="mb-8 max-w-[38rem] text-lead text-ink-soft">
              Todas tus láminas saldrán con sus medidas. Si algún día cambias de Kindle, podrás decirlo en tu cuenta.
            </p>
            {alert}
            <ModelChooser
              customLabel="Usar estas medidas"
              selected={saving?.kindle}
              disabled={saving !== null}
              onChoose={(kindle) => void save({ kindle })}
            />
          </section>
        )}
      </main>
    </div>
  )
}
