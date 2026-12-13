import { useState } from 'react'
import { Help, OpenLink } from './ui/icons'

/** Página de Amazon con todos los modelos y cómo distinguirlos. */
const IDENTIFY_URL = 'https://www.amazon.es/gp/help/customer/display.html?nodeId=GK33S847NN4V6Y83'
/** Lista de dispositivos de la cuenta de Amazon, con el nombre exacto de cada Kindle. */
const DEVICES_URL = 'https://www.amazon.es/hz/mycd/digital-console/alldevices'

const linkClass = 'inline-flex items-center gap-1 font-semibold text-wine underline-offset-4 hover:underline'

/** Ayuda plegable para averiguar qué Kindle se tiene. */
export function FindMyKindle() {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-4 rounded-card bg-ink/5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="press-soft flex w-full items-center gap-3 rounded-card px-4 py-3 text-left font-semibold"
      >
        <Help className="size-5 shrink-0 text-wine" />
        ¿No sabes cuál es tu Kindle?
      </button>
      {open && (
        <div className="fade-in space-y-3 px-4 pb-4 text-sm text-ink-soft">
          <p>
            <span className="font-semibold text-ink">En el propio Kindle:</span> desliza desde arriba, entra en{' '}
            <span className="text-ink">Todos los ajustes › Opciones del dispositivo › Información del dispositivo</span>
            . Ahí sale el nombre del modelo.
          </p>
          <p>
            <span className="font-semibold text-ink">En tu cuenta de Amazon:</span> en{' '}
            <a href={DEVICES_URL} target="_blank" rel="noreferrer" className={linkClass}>
              Contenido y dispositivos
              <OpenLink className="size-4" />
            </a>{' '}
            aparece cada Kindle con su nombre y generación.
          </p>
          <p>
            <span className="font-semibold text-ink">Por cómo es:</span> Amazon tiene una guía con fotos de todos los
            modelos,{' '}
            <a href={IDENTIFY_URL} target="_blank" rel="noreferrer" className={linkClass}>
              Identificar tu Kindle
              <OpenLink className="size-4" />
            </a>
            .
          </p>
          <p>
            Si tu modelo no está en la lista o no lo tienes claro, mide el Kindle con una regla y usa un tamaño
            personalizado.
          </p>
        </div>
      )}
    </div>
  )
}
