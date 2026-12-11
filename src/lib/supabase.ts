import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const AUTH_STORAGE_KEY = 'inkset-auth'

/** `null` si no hay variables de entorno: la app funciona entonces solo en el dispositivo. */
export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        // Flujo implícito: el enlace del correo funciona aunque se abra en otro navegador.
        auth: { storageKey: AUTH_STORAGE_KEY, flowType: 'implicit' },
      })
    : null
