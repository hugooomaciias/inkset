import { Link } from 'react-router'
import { leaveGuest, useAccount } from '../store/accountStore'
import { AccountButton } from './AccountButton'
import { InstallButton } from './InstallButton'

/** Cabecera de la portada y de «Mis diseños». Sin cuenta, el nombre devuelve a la portada. */
export function AppHeader() {
  const { userId, guest } = useAccount()
  const inside = userId !== null || guest
  return (
    <header className="scroll-edge sticky top-0 z-30 -mx-5 flex items-center justify-between gap-3 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 sm:-mx-8 sm:px-8">
      <Link
        to="/"
        aria-label={userId ? 'Inkset, mis diseños' : 'Inkset, ir a la portada'}
        onClick={leaveGuest}
        className="pressable -ml-1.5 flex min-h-12 items-center gap-2 rounded-control pr-2 text-title font-semibold"
      >
        <img src="/favicon.svg" alt="" className="size-10" /> Inkset
      </Link>
      <div className="flex items-center gap-2">
        <InstallButton compact={inside} />
        {inside && <AccountButton />}
      </div>
    </header>
  )
}
