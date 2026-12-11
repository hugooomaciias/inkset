export const A4 = { widthMm: 210, heightMm: 297 }

/** Franja que muchas impresoras no llegan a imprimir. */
export const SHEET_MARGIN_MM = 5
/** Hueco entre láminas, para que quepan las marcas de corte y la tijera. */
export const GAP_MM = 6

export interface Placement {
  id: string
  /** Esquina superior izquierda en la hoja. */
  x: number
  y: number
  width: number
  height: number
}

export interface Sheet {
  width: number
  height: number
  placements: Placement[]
}

interface Item {
  id: string
  width: number
  height: number
}

// Los tamaños vienen de restas con decimales.
const EPSILON = 0.001

/** Coloca las láminas por filas y devuelve las que caben en una hoja, centradas. */
function fillSheet(items: Item[], width: number, height: number): Placement[] {
  const maxX = width - SHEET_MARGIN_MM + EPSILON
  const maxY = height - SHEET_MARGIN_MM + EPSILON
  const rows: { y: number; height: number; x: number }[] = []
  const placed: Placement[] = []

  for (const item of items) {
    let row = rows.find((r) => item.height <= r.height + EPSILON && r.x + item.width <= maxX)
    if (!row) {
      const last = rows.at(-1)
      const y = last ? last.y + last.height + GAP_MM : SHEET_MARGIN_MM
      if (y + item.height > maxY || SHEET_MARGIN_MM + item.width > maxX) continue
      row = { y, height: item.height, x: SHEET_MARGIN_MM }
      rows.push(row)
    }
    placed.push({ ...item, x: row.x, y: row.y })
    row.x += item.width + GAP_MM
  }

  const dx = (width - SHEET_MARGIN_MM - Math.max(...placed.map((p) => p.x + p.width))) / 2
  const dy = (height - SHEET_MARGIN_MM - Math.max(...placed.map((p) => p.y + p.height))) / 2
  return placed.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy }))
}

export function fitsA4({ width, height }: { width: number; height: number }) {
  const [w, h] = [A4.widthMm - SHEET_MARGIN_MM * 2, A4.heightMm - SHEET_MARGIN_MM * 2]
  return (width <= w && height <= h) || (width <= h && height <= w)
}

/**
 * Reparte las láminas en las menos hojas posibles, eligiendo en cada una si va vertical u horizontal.
 * Ignora las que no caben en un A4: hay que comprobarlo antes con `fitsA4`.
 */
export function layoutA4(items: Item[]): Sheet[] {
  let pending = items.filter(fitsA4).sort((a, b) => b.height - a.height || b.width - a.width)
  const sheets: Sheet[] = []
  while (pending.length > 0) {
    const options = [
      [A4.widthMm, A4.heightMm],
      [A4.heightMm, A4.widthMm],
    ].map(([width, height]) => ({ width, height, placements: fillSheet(pending, width, height) }))
    const best = options[1].placements.length > options[0].placements.length ? options[1] : options[0]
    sheets.push(best)
    // Puede haber copias con el mismo id: se quitan tantas como se han colocado.
    for (const p of best.placements) {
      const i = pending.findIndex((item) => item.id === p.id)
      pending = [...pending.slice(0, i), ...pending.slice(i + 1)]
    }
  }
  return sheets
}

const MARK_OFFSET_MM = 1
const MARK_LENGTH_MM = 3

/** Marcas de corte: dos rayitas por esquina, fuera de la lámina. Cada una es [x1, y1, x2, y2]. */
export function cropMarks({ x, y, width, height }: Placement): [number, number, number, number][] {
  const near = MARK_OFFSET_MM
  const far = MARK_OFFSET_MM + MARK_LENGTH_MM
  return [x, x + width].flatMap((cx, i) =>
    [y, y + height].flatMap((cy, j): [number, number, number, number][] => {
      const sx = i === 0 ? -1 : 1
      const sy = j === 0 ? -1 : 1
      return [
        [cx + sx * near, cy, cx + sx * far, cy],
        [cx, cy + sy * near, cx, cy + sy * far],
      ]
    }),
  )
}
