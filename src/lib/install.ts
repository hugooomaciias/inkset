import { create } from 'zustand'

/** Chrome y Edge lo emiten cuando la app se puede instalar. No está en los tipos estándar. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

export const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true

/** Los iPad modernos se presentan como un Mac, pero con pantalla táctil. */
export const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

/** La versión de desarrollo y las páginas sin HTTPS no se pueden instalar. */
export const canInstall = () => import.meta.env.PROD && window.isSecureContext && !isStandalone()

export const useInstallPrompt = create<{ event: InstallPromptEvent | null; installed: boolean }>(() => ({
  event: null,
  installed: false,
}))

/** Hay que escucharlo desde el principio: el aviso solo llega una vez. */
export function listenForInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    useInstallPrompt.setState({ event: e as InstallPromptEvent })
  })
  window.addEventListener('appinstalled', () => useInstallPrompt.setState({ event: null, installed: true }))
}
