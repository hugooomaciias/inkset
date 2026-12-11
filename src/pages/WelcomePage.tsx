import { useState } from 'react'
import { AppHeader } from '../components/AppHeader'
import { ModelChooser } from '../components/ModelChooser'
import type { KindleChoice } from '../lib/kindleChoice'
import { saveKindle } from '../store/accountStore'

/** Primer acceso con una cuenta: pregunta el Kindle una sola vez y todos los diseños salen con sus medidas. */
export function WelcomePage() {
  const [saving, setSaving] = useState<KindleChoice | null>(null)
  const [error, setError] = useState<string | null>(null)

  const choose = async (kindle: KindleChoice) => {
    setSaving(kindle)
    setError(null)
    try {
      await saveKindle(kindle)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido guardar.')
      setSaving(null)
    }
  }

  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8">
      <AppHeader />
      <main className="pt-8 lg:pt-10">
        <p className="mb-2 font-medium text-wine">Te damos la bienvenida</p>
        <h1 className="mb-3 text-large">¿Qué Kindle tienes?</h1>
        <p className="mb-8 max-w-[38rem] text-lead text-ink-soft">
          Todas tus láminas saldrán con sus medidas. Si algún día cambias de Kindle, podrás decirlo en tu cuenta.
        </p>
        {error && (
          <p role="alert" className="mb-6 font-semibold text-wine">
            {error}
          </p>
        )}
        <ModelChooser customLabel="Usar estas medidas" selected={saving} disabled={saving !== null} onChoose={choose} />
      </main>
    </div>
  )
}
