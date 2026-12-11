import { CircleUserRound, Cloud, CloudAlert, CloudOff, LoaderCircle, LogOut, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabase'
import { requestSync, signOut, useAccount, type SyncState } from '../store/accountStore'
import { Button } from './ui/Button'
import { Dialog } from './ui/Dialog'

const SYNC: Record<SyncState, { icon: typeof Cloud; label: string }> = {
  idle: { icon: Cloud, label: 'Todo está guardado en tu cuenta.' },
  syncing: { icon: LoaderCircle, label: 'Sincronizando…' },
  offline: { icon: CloudOff, label: 'Sin conexión. Los cambios se subirán cuando vuelva.' },
  error: { icon: CloudAlert, label: 'Hay cambios sin subir. Siguen guardados en este dispositivo.' },
}

export function AccountButton() {
  const { ready, userId, email, sync } = useAccount()
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!supabase || !ready) return null
  if (!userId) {
    return (
      <Link
        to="/entrar"
        className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-paper px-5 font-bold hover:bg-cream-dark"
      >
        <CircleUserRound className="size-5" /> Entrar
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

  return (
    <>
      <Button onClick={() => setOpen(true)} aria-label="Tu cuenta" className="px-3.5!">
        <Icon className={sync === 'syncing' ? 'animate-spin' : sync === 'idle' ? '' : 'text-wine'} />
        <CircleUserRound />
      </Button>
      {open && (
        <Dialog title="Tu cuenta" onClose={() => setOpen(false)}>
          <p className="font-bold break-words">{email}</p>
          <p role="status" className="mt-1 mb-5 text-ink-soft">
            {label}
          </p>
          <div className="grid gap-2">
            <Button disabled={sync === 'syncing'} onClick={() => requestSync()}>
              <RefreshCw /> Sincronizar ahora
            </Button>
            <Button disabled={leaving} onClick={() => void leave()}>
              {leaving ? <LoaderCircle className="animate-spin" /> : <LogOut />} Cerrar sesión
            </Button>
          </div>
          {error && (
            <p role="alert" className="mt-3 font-bold text-wine">
              {error}
            </p>
          )}
          <p className="mt-4 text-sm text-ink-soft">
            Al cerrar la sesión, tus diseños dejan de verse en este dispositivo. Vuelven al entrar otra vez.
          </p>
        </Dialog>
      )}
    </>
  )
}
