import { Cloud, CloudAlert, CloudOff, LogOut, Refresh, Spinner, User } from './ui/icons'
import { useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'
import { modelName } from '../data/kindleModels'
import { kindleLabel, kindleSize, type Profile } from '../lib/profile'
import { formatMm } from '../lib/units'
import { requestSync, saveProfile, signOut, useAccount, type SyncState } from '../store/accountStore'
import { ModelChooser } from './ModelChooser'
import { NameForm } from './NameForm'
import { Button, buttonClass } from './ui/Button'
import { Dialog } from './ui/Dialog'
import { Presence } from './ui/Presence'

const SYNC: Record<SyncState, { icon: typeof Cloud; label: string }> = {
  idle: { icon: Cloud, label: 'Todo está guardado en tu cuenta.' },
  syncing: { icon: Spinner, label: 'Sincronizando…' },
  offline: { icon: CloudOff, label: 'Sin conexión. Los cambios se subirán cuando vuelva.' },
  error: { icon: CloudAlert, label: 'Hay cambios sin subir. Siguen guardados en este dispositivo.' },
}

const TITLES = { account: 'Tu cuenta', name: 'Cambiar de nombre', kindle: 'Cambiar de Kindle' }

export function AccountButton() {
  const { ready, userId, email, profile, sync } = useAccount()
  const { name, kindle } = profile
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<keyof typeof TITLES>('account')
  const [saving, setSaving] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!supabase || !ready) return null
  if (!userId) {
    return (
      <Link to="/entrar" className={buttonClass()}>
        <User /> Acceder
      </Link>
    )
  }

  const { icon: Icon, label } = SYNC[sync]
  const leave = async () => {
    setLeaving(true)
    setError(null)
    try {
      await signOut()
      setOpen(false)
    } catch {
      setError('No se ha podido cerrar la sesión. Inténtalo de nuevo.')
    } finally {
      setLeaving(false)
    }
  }

  const goTo = (next: keyof typeof TITLES) => {
    setError(null)
    setView(next)
  }
  const show = () => {
    setView('account')
    setError(null)
    setOpen(true)
  }
  const save = async (changes: Partial<Profile>) => {
    setSaving(true)
    setError(null)
    try {
      await saveProfile(changes)
      setView('account')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido guardar.')
    } finally {
      setSaving(false)
    }
  }
  const size = kindle && kindleSize(kindle)
  const alert = error && (
    <p role="alert" className="my-3 font-semibold text-wine">
      {error}
    </p>
  )

  return (
    <>
      <Button onClick={show} aria-label="Tu cuenta" className="px-3.5!">
        <Icon className={sync === 'syncing' ? 'animate-spin' : sync === 'idle' ? '' : 'text-wine'} />
        <User />
      </Button>
      <Presence>
        {open && (
          <Dialog title={TITLES[view]} onClose={() => setOpen(false)}>
            {view === 'name' && (
              <>
                <NameForm
                  initial={name}
                  saving={saving}
                  submitLabel="Guardar"
                  onSubmit={(value) => void save({ name: value })}
                />
                {alert}
                <Button variant="ghost" className="mt-2 w-full" disabled={saving} onClick={() => goTo('account')}>
                  Volver
                </Button>
              </>
            )}
            {view === 'kindle' && (
              <>
                <p className="mb-4 text-ink-soft">
                  Los diseños nuevos saldrán con sus medidas. Los que ya tienes se quedan como están.
                </p>
                {alert}
                <ModelChooser
                  narrow
                  customLabel="Usar estas medidas"
                  selected={kindle}
                  disabled={saving}
                  onChoose={(choice) => void save({ kindle: choice })}
                />
                <Button variant="ghost" className="mt-2 w-full" disabled={saving} onClick={() => goTo('account')}>
                  Volver
                </Button>
              </>
            )}
            {view === 'account' && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    {name && <p className="text-lead font-semibold break-words">{name}</p>}
                    <p className={`break-words ${name ? 'text-sm text-ink-soft' : 'font-semibold'}`}>{email}</p>
                  </div>
                  <Button aria-label={name ? 'Cambiar el nombre' : 'Añadir tu nombre'} onClick={() => goTo('name')}>
                    {name ? 'Cambiar' : 'Añadir nombre'}
                  </Button>
                </div>
                <p role="status" className="mt-3 mb-5 text-ink-soft">
                  {label}
                </p>
                <div className="mb-5 flex items-center justify-between gap-3 rounded-card bg-ink/5 p-4">
                  <div className="min-w-0">
                    <p className="font-semibold break-words">{kindle ? kindleLabel(name, kindle) : 'Tu Kindle'}</p>
                    {!kindle && <p className="text-sm text-ink-soft">Sin elegir</p>}
                    {kindle && size && (
                      <p className="text-sm text-ink-soft">
                        {name && (
                          <>
                            {modelName(kindle.modelId)}
                            <br />
                          </>
                        )}
                        {formatMm(size.widthMm)} × {formatMm(size.heightMm)} mm
                      </p>
                    )}
                  </div>
                  <Button aria-label={kindle ? 'Cambiar de Kindle' : 'Elegir tu Kindle'} onClick={() => goTo('kindle')}>
                    {kindle ? 'Cambiar' : 'Elegir'}
                  </Button>
                </div>
                <div className="grid gap-2">
                  <Button disabled={sync === 'syncing'} onClick={() => requestSync()}>
                    <Refresh /> Sincronizar ahora
                  </Button>
                  <Button disabled={leaving} onClick={() => void leave()}>
                    {leaving ? <Spinner className="animate-spin" /> : <LogOut />} Cerrar sesión
                  </Button>
                </div>
                {alert}
                <p className="mt-4 text-sm text-ink-soft">
                  Al cerrar la sesión, tus diseños dejan de verse en este dispositivo. Vuelven al entrar otra vez.
                </p>
              </>
            )}
          </Dialog>
        )}
      </Presence>
    </>
  )
}
