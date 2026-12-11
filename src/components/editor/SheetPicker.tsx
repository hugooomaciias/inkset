import { Minus, Plus } from '../ui/icons'
import { useEffect, useState } from 'react'
import { useObjectUrl } from '../../hooks/useObjectUrl'
import { fitsA4, layoutA4 } from '../../lib/export/a4Layout'
import { listDesigns } from '../../lib/localDb'
import { useAccount } from '../../store/accountStore'
import type { Design } from '../../types/design'
import { IconButton } from '../ui/Button'

export interface SheetChoice {
  design: Design
  copies: number
}

const MAX_COPIES = 20
const itemOf = ({ id, size }: Design) => ({ id, width: size.widthMm, height: size.heightMm })

/** Tantas copias como quepan en una hoja. */
export function defaultChoice(design: Design): SheetChoice[] {
  const copies = layoutA4(Array.from({ length: MAX_COPIES }, () => itemOf(design)))[0]?.placements.length ?? 0
  return [{ design, copies }]
}

interface Props {
  /** Solo copias de este diseño. Sin él, se elige entre todos. */
  current?: Design
  choices: SheetChoice[]
  onChange: (choices: SheetChoice[]) => void
}

/** Elige qué diseños y cuántas copias van en las hojas A4, con una vista previa del reparto. */
export function SheetPicker({ current, choices, onChange }: Props) {
  const userId = useAccount((s) => s.userId)
  const [designs, setDesigns] = useState<{ design: Design; thumbnail: Blob | null }[]>(
    current ? [{ design: current, thumbnail: null }] : [],
  )

  useEffect(() => {
    listDesigns(userId).then(
      (stored) =>
        setDesigns(
          current
            ? // El diseño abierto puede tener cambios más recientes que los guardados.
              [{ design: current, thumbnail: stored.find((s) => s.id === current.id)?.thumbnail ?? null }]
            : stored,
        ),
      () => undefined,
    )
  }, [userId, current])

  const copiesOf = (id: string) => choices.find((c) => c.design.id === id)?.copies ?? 0
  const setCopies = (design: Design, copies: number) =>
    onChange([...choices.filter((c) => c.design.id !== design.id), { design, copies }].filter((c) => c.copies > 0))

  const sheets = layoutA4(choices.flatMap((c) => Array.from({ length: c.copies }, () => itemOf(c.design))))
  const total = choices.reduce((n, c) => n + c.copies, 0)

  return (
    <div className="space-y-4">
      <ul className="-mx-1 max-h-52 space-y-1 overflow-y-auto px-1">
        {designs.map(({ design, thumbnail }) => {
          const copies = copiesOf(design.id)
          const fits = fitsA4(itemOf(design))
          const name = design.name || 'Sin nombre'
          return (
            <li key={design.id} className="flex items-center gap-3">
              <Thumb blob={thumbnail} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{name}</span>
                {!fits && <span className="block text-sm text-ink-soft">No cabe en un A4</span>}
              </span>
              {fits && (
                <span className="flex items-center">
                  <IconButton
                    label={`Quitar una copia de ${name}`}
                    disabled={copies === 0}
                    onClick={() => setCopies(design, copies - 1)}
                  >
                    <Minus />
                  </IconButton>
                  <output className="w-6 text-center font-semibold tabular-nums">{copies}</output>
                  <IconButton
                    label={`Añadir una copia de ${name}`}
                    disabled={copies === MAX_COPIES}
                    onClick={() => setCopies(design, copies + 1)}
                  >
                    <Plus />
                  </IconButton>
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {total > 0 && (
        <div className="flex items-center gap-4 rounded-card bg-cream-dark p-3">
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto" aria-hidden>
            {sheets.map((s, i) => (
              <svg
                key={i}
                viewBox={`0 0 ${s.width} ${s.height}`}
                className="h-20 shrink-0 bg-white"
                style={{ aspectRatio: `${s.width} / ${s.height}` }}
              >
                {s.placements.map((p, j) => (
                  <rect key={j} x={p.x} y={p.y} width={p.width} height={p.height} rx={8} className="fill-wine/30" />
                ))}
              </svg>
            ))}
          </div>
          <p role="status" className="shrink-0 text-right text-sm font-semibold">
            {total === 1 ? '1 lámina' : `${total} láminas`}
            <br />
            {sheets.length === 1 ? '1 hoja' : `${sheets.length} hojas`}
          </p>
        </div>
      )}
    </div>
  )
}

function Thumb({ blob }: { blob: Blob | null }) {
  const url = useObjectUrl(blob)
  return (
    <span className="h-12 w-10 shrink-0">
      {url ? (
        <img src={url} alt="" className="size-full object-contain" />
      ) : (
        <span className="mx-auto block h-full w-8 rounded-inner bg-cream-dark" />
      )}
    </span>
  )
}
