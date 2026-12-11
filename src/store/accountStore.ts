import type { AuthError } from '@supabase/supabase-js'
import { create } from 'zustand'
import { createSupabaseCloud } from '../lib/cloud'
import { measureImage, setAssetFetcher } from '../lib/images'
import { adoptLocalData, forgetSyncedData } from '../lib/localDb'
import { AUTH_STORAGE_KEY, supabase } from '../lib/supabase'
import { downloadAsset, syncAll } from '../lib/sync'
import { useEditor } from './editorStore'

export type SyncState = 'idle' | 'syncing' | 'offline' | 'error'

interface AccountState {
  /** Ya se sabe si hay una cuenta abierta. */
  ready: boolean
  userId: string | null
  email: string | null
  /** Ha elegido usar la app sin cuenta. */
  guest: boolean
  sync: SyncState
  /** Cambia cuando la sincronización puede haber modificado los datos del dispositivo. */
  dataVersion: number
}

/** Dura lo que la pestaña: al volver otro día se muestra de nuevo la portada. */
const GUEST_KEY = 'inkset-sin-cuenta'

export const useAccount = create<AccountState>(() => ({
  ready: supabase === null,
  userId: null,
  email: null,
  guest: sessionStorage.getItem(GUEST_KEY) !== null,
  sync: 'idle',
  dataVersion: 0,
}))

export function continueAsGuest() {
  sessionStorage.setItem(GUEST_KEY, '1')
  useAccount.setState({ guest: true })
}

export function leaveGuest() {
  sessionStorage.removeItem(GUEST_KEY)
  useAccount.setState({ guest: false })
}

/** Última cuenta usada, para ver los diseños sin conexión aunque la sesión no se pueda renovar. */
const LAST_USER_KEY = 'inkset-usuario'

const cloudFor = (userId: string) => createSupabaseCloud(supabase!, userId)

export function initAccount() {
  if (!supabase) return
  supabase.auth.onAuthStateChange((event, session) => {
    if (session) {
      const { id, email = null } = session.user
      const isNew = useAccount.getState().userId !== id
      localStorage.setItem(LAST_USER_KEY, JSON.stringify({ id, email }))
      setAssetFetcher((assetId) => downloadAsset(cloudFor(id), assetId, measureImage))
      if (!isNew) return
      // Supabase desaconseja llamarlo de nuevo dentro de este aviso: se deja para después.
      setTimeout(() => void enter(id, email))
      return
    }
    const last = event === 'INITIAL_SESSION' && localStorage.getItem(AUTH_STORAGE_KEY) ? lastUser() : null
    if (!last) {
      localStorage.removeItem(LAST_USER_KEY)
      setAssetFetcher(null)
    }
    useAccount.setState({ ready: true, userId: last?.id ?? null, email: last?.email ?? null, sync: 'idle' })
  })
  window.addEventListener('online', () => requestSync())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') requestSync(500)
  })
}

function lastUser(): { id: string; email: string | null } | null {
  try {
    return JSON.parse(localStorage.getItem(LAST_USER_KEY) ?? 'null')
  } catch {
    return null
  }
}

async function enter(userId: string, email: string | null) {
  // Antes de mostrar la cuenta, para que los diseños del dispositivo no parezcan haber desaparecido.
  await adoptLocalData(userId).catch(() => undefined)
  leaveGuest()
  useAccount.setState((s) => ({ ready: true, userId, email, dataVersion: s.dataVersion + 1 }))
  requestSync()
}

const RETRY_MS = 60_000

let timer: ReturnType<typeof setTimeout> | undefined
let running: Promise<void> | null = null
let again = false

/** Pide una sincronización. Las peticiones seguidas se juntan en una. */
export function requestSync(delayMs = 0) {
  if (!supabase || !useAccount.getState().userId) return
  clearTimeout(timer)
  timer = setTimeout(() => void syncNow(), delayMs)
  // Desde ya, para no decir «guardado en tu cuenta» mientras espera.
  useAccount.setState({ sync: navigator.onLine ? 'syncing' : 'offline' })
}

function syncNow(): Promise<void> {
  if (running) {
    again = true
    return running
  }
  running = runSync().finally(() => {
    running = null
    if (again) {
      again = false
      requestSync()
    }
  })
  return running
}

async function runSync() {
  const { userId } = useAccount.getState()
  if (!supabase || !userId) return
  if (!navigator.onLine) return useAccount.setState({ sync: 'offline' })
  useAccount.setState({ sync: 'syncing' })
  let sync: SyncState
  try {
    // Sin sesión válida, la nube respondería «no hay nada» y parecería que todo se ha borrado.
    const { data } = await supabase.auth.getSession()
    if (data.session?.user.id !== userId) throw new Error('La sesión no está disponible')
    const failures = await syncAll(cloudFor(userId), userId, {
      measure: measureImage,
      isBeingEdited: (id) => {
        const { design, past, future } = useEditor.getState()
        return design?.id === id && past.length + future.length > 0
      },
      onPulled: (design) => {
        if (useEditor.getState().design?.id === design.id) useEditor.getState().open(design)
      },
    })
    sync = failures > 0 ? 'error' : 'idle'
  } catch (e) {
    console.warn('[sync]', e)
    sync = navigator.onLine ? 'error' : 'offline'
  }
  if (useAccount.getState().userId !== userId) return
  useAccount.setState((s) => ({ sync, dataVersion: s.dataVersion + 1 }))
  if (sync === 'error') {
    clearTimeout(timer)
    timer = setTimeout(() => void syncNow(), RETRY_MS)
  }
}

export const requestCode = async (email: string) => {
  const { error } = await supabase!.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } })
  if (error) throw new Error(authMessage(error))
}

export const verifyCode = async (email: string, token: string) => {
  const { error } = await supabase!.auth.verifyOtp({ email, token, type: 'email' })
  if (error) throw new Error(authMessage(error))
}

export async function signOut() {
  const { userId } = useAccount.getState()
  if (!supabase || !userId) return
  clearTimeout(timer)
  await syncNow()
  await forgetSyncedData(userId)
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) throw new Error(authMessage(error))
  // Si la sesión ya no existía, Supabase puede no avisar del cierre.
  localStorage.removeItem(LAST_USER_KEY)
  setAssetFetcher(null)
  useAccount.setState({ userId: null, email: null, sync: 'idle' })
}

function authMessage(error: AuthError): string {
  switch (error.code) {
    case 'otp_expired':
      return 'El código no es correcto o ha caducado. Revísalo o pide otro.'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Se han pedido demasiados correos seguidos. Espera unos minutos y vuelve a intentarlo.'
    case 'email_address_invalid':
    case 'validation_failed':
      return 'Esa dirección de correo no es válida.'
    case 'signup_disabled':
    case 'otp_disabled':
      return 'No hay ninguna cuenta con ese correo y no se admiten cuentas nuevas.'
    case 'email_address_not_authorized':
      return 'El servidor de correo todavía no puede enviar a esa dirección. Falta configurar el SMTP en Supabase.'
    default:
      return navigator.onLine ? 'No se ha podido completar. Inténtalo de nuevo en un momento.' : 'No hay conexión a internet.'
  }
}
