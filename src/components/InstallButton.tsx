import { Download, Share, SquarePlus } from 'lucide-react'
import { useState } from 'react'
import { isIos, isStandalone, useInstallPrompt } from '../lib/install'
import { supabase } from '../lib/supabase'
import { useAccount } from '../store/accountStore'
import { Button } from './ui/Button'
import { Dialog } from './ui/Dialog'

/** Solo aparece donde se puede instalar y aún no se ha hecho. */
export function InstallButton() {
  const event = useInstallPrompt((s) => s.event)
  const userId = useAccount((s) => s.userId)
  const [open, setOpen] = useState(false)
  if (isStandalone() || (!event && !isIos())) return null

  const install = async () => {
    if (!event) return setOpen(true)
    await event.prompt()
    // El navegador solo deja usar cada aviso una vez.
    useInstallPrompt.setState({ event: null })
  }

  return (
    <>
      <Button onClick={() => void install()}>
        <Download /> Instalar
      </Button>
      {open && (
        <Dialog title="Instalar Inkset" onClose={() => setOpen(false)}>
          <ol className="space-y-4">
            <li className="flex items-center gap-3">
              <Share className="size-6 shrink-0 text-wine" /> Pulsa «Compartir» en el navegador.
            </li>
            <li className="flex items-center gap-3">
              <SquarePlus className="size-6 shrink-0 text-wine" /> Elige «Añadir a pantalla de inicio».
            </li>
          </ol>
          {!userId && (
            <p className="mt-5 rounded-2xl bg-cream-dark p-4 text-sm">
              La app instalada no comparte los datos con el navegador: los diseños que ya tengas aquí no aparecerán en
              ella.{supabase && ' Entra antes en tu cuenta y los tendrás en los dos sitios.'}
            </p>
          )}
        </Dialog>
      )}
    </>
  )
}
