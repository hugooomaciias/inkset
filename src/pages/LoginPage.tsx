import { ArrowLeft, Mail, Spinner } from '../components/ui/icons'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'
import { requestCode, useAccount, verifyCode } from '../store/accountStore'

/** Supabase no envía otro correo a la misma dirección hasta que pasa un minuto. */
const RESEND_SECONDS = 60

export function LoginPage() {
  const userId = useAccount((s) => s.userId)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(0)
  // Un enlace de correo caducado vuelve a la app con el error en la dirección.
  const [error, setError] = useState<string | null>(() =>
    window.location.hash.includes('error_code=') ? 'Ese enlace ya no sirve. Pide un correo nuevo.' : null,
  )

  useEffect(() => {
    if (wait === 0) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  if (!supabase || userId) return <Navigate to="/" replace />

  const run = async (task: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await task()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido completar.')
    } finally {
      setBusy(false)
    }
  }

  const send = () =>
    run(async () => {
      await requestCode(email.trim())
      setSent(true)
      setWait(RESEND_SECONDS)
    })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    void (sent ? run(() => verifyCode(email.trim(), code)) : send())
  }

  return (
    <main className="mx-auto flex min-h-full max-w-lg flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-10">
      <Link
        to="/"
        className="pressable -ml-2 inline-flex min-h-11 items-center gap-2 self-start rounded-control px-2 font-semibold"
      >
        <ArrowLeft className="size-5" /> Volver
      </Link>
      <form
        onSubmit={submit}
        className="space-y-6 pt-10 sm:my-auto sm:rounded-surface sm:bg-paper sm:p-8 sm:shadow-card"
      >
        <div>
          <img src="/favicon.svg" alt="" className="mb-5 -ml-1.5 size-14 sm:hidden" />
          <h1 className="text-large">{sent ? 'Mira tu correo' : 'Accede a Inkset'}</h1>
          <p className="mt-3 text-lead text-ink-soft">
            {sent ? (
              <>
                Hemos enviado un código a <strong className="break-words text-ink">{email.trim()}</strong>. Escríbelo
                aquí o abre el enlace del correo.
              </>
            ) : (
              'Tus diseños y stickers estarán en todos tus dispositivos. Sin contraseñas: te enviamos un código.'
            )}
          </p>
        </div>

        {sent ? (
          <label className="block font-semibold">
            Código
            <input
              key="code"
              className="input mt-2 text-center text-title! font-normal tracking-[0.3em] tabular-nums"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </label>
        ) : (
          <label className="block font-semibold">
            Correo electrónico
            <input
              key="email"
              className="input mt-2 font-normal"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        )}

        {error && (
          <p role="alert" className="font-semibold text-wine">
            {error}
          </p>
        )}

        <Button type="submit" variant="primary" className="w-full" disabled={busy || (sent && code.length < 6)}>
          {busy ? <Spinner className="animate-spin" /> : !sent && <Mail />}
          {sent ? 'Acceder' : 'Enviarme el código'}
        </Button>

        {sent && (
          <div className="flex flex-wrap justify-between gap-2">
            <Button variant="ghost" className="px-3!" disabled={busy} onClick={() => setSent(false)}>
              Cambiar el correo
            </Button>
            <Button variant="ghost" className="px-3!" disabled={busy || wait > 0} onClick={() => void send()}>
              {wait > 0 ? `Reenviar en ${wait} s` : 'Reenviar el código'}
            </Button>
          </div>
        )}
      </form>
    </main>
  )
}
