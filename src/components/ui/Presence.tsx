import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from 'react'

const PresenceContext = createContext({ leaving: false, onLeft: () => {} })

/** Lo que hay dentro de un `Presence`: si debe irse y a quién avisar cuando haya terminado de hacerlo. */
export const usePresence = () => use(PresenceContext)

/** Mantiene a su hijo en pantalla hasta que acaba de salir: `<Presence>{abierto && <Dialog />}</Presence>`. */
export function Presence({ children }: { children: ReactNode }) {
  const present = Boolean(children)
  const last = useRef(children)
  const [, rerender] = useState(0)
  if (present) last.current = children

  const onLeft = useCallback(() => {
    last.current = null
    rerender((n) => n + 1)
  }, [])
  const value = useMemo(() => ({ leaving: !present, onLeft }), [present, onLeft])
  return <PresenceContext value={value}>{last.current}</PresenceContext>
}
