import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from './ui/Button'

const CHECK_MS = 60 * 60 * 1000

/** Avisa de que hay una versión nueva. Los cambios del diseño ya están guardados al actualizar. */
export function UpdateNotice() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return
      const check = () => {
        if (navigator.onLine) registration.update().catch(() => undefined)
      }
      check()
      // Una app instalada puede pasar días abierta sin recargarse.
      setInterval(check, CHECK_MS)
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && check())
    },
  })
  if (!needRefresh) return null
  return (
    <div
      role="status"
      className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-50 mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-line bg-paper p-2 pl-4 shadow-sheet"
    >
      <p className="flex-1 font-bold">Hay una versión nueva</p>
      <Button variant="ghost" className="px-3!" onClick={() => setNeedRefresh(false)}>
        Luego
      </Button>
      <Button variant="primary" className="px-4!" onClick={() => void updateServiceWorker(true)}>
        Actualizar
      </Button>
    </div>
  )
}
