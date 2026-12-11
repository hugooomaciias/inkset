import { useState } from 'react'
import { Link } from 'react-router'
import { InstallButton } from '../components/InstallButton'
import { ChooseArt, DesignArt, HeroArt, PrintArt } from '../components/LandingArt'
import { SourceLink } from '../components/SourceLink'
import { Button, buttonClass } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { supabase } from '../lib/supabase'
import { continueAsGuest } from '../store/accountStore'

const STEPS = [
  {
    art: ChooseArt,
    title: 'Elige tu Kindle',
    text: 'La lámina sale con las medidas de tu modelo. Si no está en la lista, escribe las tuyas.',
  },
  {
    art: DesignArt,
    title: 'Diséñala a tu gusto',
    text: 'Añade fotos, stickers y frases. También puedes quitarle el fondo a una foto.',
  },
  {
    art: PrintArt,
    title: 'Imprime y recorta',
    text: 'Descarga un PDF a tamaño real, con varias láminas por folio y marcas para cortar.',
  },
]

export function LandingPage() {
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
      <header className="flex min-h-12 items-center justify-between gap-4">
        <p className="flex items-center gap-2.5 text-xl font-bold">
          <img src="/favicon.svg" alt="" className="size-9" /> Inkset
        </p>
        <InstallButton />
      </header>

      <main>
        <section className="grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:py-16">
          <div>
            <h1 className="text-[2.6rem] leading-[1.08] tracking-tight sm:text-6xl">Dale tu estilo a la trasera de tu Kindle</h1>
            <p className="mt-5 max-w-[34rem] text-lg text-ink-soft sm:text-xl">
              Diseña láminas a medida para tu carcasa transparente e imprímelas en casa.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {supabase && (
                <Link to="/entrar" className={buttonClass('primary', 'min-h-14 px-8')}>
                  Acceder
                </Link>
              )}
              <Button
                variant={supabase ? 'secondary' : 'primary'}
                className="min-h-14"
                onClick={() => setConfirming(true)}
              >
                Continuar sin cuenta
              </Button>
            </div>
          </div>
          <HeroArt />
        </section>

        <section className="border-t border-line py-12 lg:py-16">
          <h2 className="text-3xl tracking-tight sm:text-4xl">Cómo funciona</h2>
          <ol className="mt-8 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map(({ art: Art, title, text }, i) => (
              <li key={title}>
                <Art />
                <h3 className="mt-5 text-xl">
                  {i + 1}. {title}
                </h3>
                <p className="mt-1.5 text-ink-soft">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <SourceLink />

      {confirming && (
        <Dialog title="¿Continuar sin cuenta?" onClose={() => setConfirming(false)}>
          <p>
            <strong>Tu progreso no se guardará en ninguna cuenta.</strong> Los diseños se quedan solo en este navegador:
            si borras sus datos o cambias de dispositivo, los perderás.
          </p>
          {supabase && (
            <p className="mt-3 text-ink-soft">
              Si accedes más tarde desde aquí, los diseños que hayas hecho pasarán a tu cuenta.
            </p>
          )}
          <div className="mt-6 grid gap-2">
            {supabase && (
              <Link to="/entrar" className={buttonClass('primary')}>
                Acceder
              </Link>
            )}
            <Button onClick={continueAsGuest}>Continuar sin cuenta</Button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
