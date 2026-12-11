import { Download, type Icon, IosShare, MoreVertical, PlusSquare } from './ui/icons'
import { useState } from 'react'
import { canInstall, isIos, useInstallPrompt } from '../lib/install'
import { supabase } from '../lib/supabase'
import { useAccount } from '../store/accountStore'
import { Button } from './ui/Button'
import { Dialog } from './ui/Dialog'
import { Presence } from './ui/Presence'

const IOS_STEPS: [Icon, string][] = [
  [IosShare, 'Pulsa «Compartir» en el navegador.'],
  [PlusSquare, 'Elige «Añadir a pantalla de inicio».'],
]
const MENU_STEPS: [Icon, string][] = [
  [MoreVertical, 'Abre el menú del navegador, arriba a la derecha.'],
  [
    Download,
    'Elige «Instalar Inkset» o «Añadir a pantalla de inicio». Puede estar dentro de «Guardar y compartir» o de «Aplicaciones».',
  ],
]

/**
 * Instala la app con el aviso del navegador o, si no lo ofrece, explica cómo hacerlo a mano.
 * Safari no lo ofrece nunca, y Brave no siempre.
 */
export function InstallButton({ compact = false }: { compact?: boolean }) {
  const { event, installed } = useInstallPrompt()
  const userId = useAccount((s) => s.userId)
  const [open, setOpen] = useState(false)
  if (installed || !canInstall()) return null
  const ios = isIos()

  const install = async () => {
    if (!event) return setOpen(true)
    await event.prompt()
    // El navegador solo deja usar cada aviso una vez.
    useInstallPrompt.setState({ event: null })
  }

  return (
    <>
      <Button className={compact ? 'max-sm:px-3.5!' : ''} onClick={() => void install()}>
        <Download /> <span className={compact ? 'max-sm:sr-only' : ''}>Instalar</span>
      </Button>
      <Presence>
        {open && (
          <Dialog title="Instalar Inkset" onClose={() => setOpen(false)}>
            <ol className="space-y-4">
              {(ios ? IOS_STEPS : MENU_STEPS).map(([Icon, text]) => (
                <li key={text} className="flex items-center gap-3">
                  <Icon className="size-6 shrink-0 text-wine" /> <span>{text}</span>
                </li>
              ))}
            </ol>
            {!ios && (
              <p className="mt-5 text-sm text-ink-soft">
                Si no aparece, puede que ya esté instalada o que tu navegador no lo permita. Prueba con Chrome o Edge.
              </p>
            )}
            {ios && !userId && (
              <p className="mt-5 rounded-card bg-cream-dark p-4 text-sm">
                La app instalada no comparte los datos con el navegador: los diseños que ya tengas aquí no aparecerán en
                ella.{supabase && ' Entra antes en tu cuenta y los tendrás en los dos sitios.'}
              </p>
            )}
          </Dialog>
        )}
      </Presence>
    </>
  )
}
