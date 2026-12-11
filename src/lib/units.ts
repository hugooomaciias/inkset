export const MM_PER_INCH = 25.4
export const POINTS_PER_INCH = 72
export const PRINT_DPI = 300

export const mmToPx = (mm: number, dpi = PRINT_DPI) => (mm / MM_PER_INCH) * dpi
export const mmToPt = (mm: number) => (mm / MM_PER_INCH) * POINTS_PER_INCH
export const ptToMm = (pt: number) => (pt / POINTS_PER_INCH) * MM_PER_INCH

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/** Deja un ángulo entre -180 y 180 grados. */
export const normalizeAngle = (deg: number) => {
  const a = ((deg % 360) + 360) % 360
  return a > 180 ? a - 360 : a
}

export const formatMm = (n: number) => n.toLocaleString('es-ES', { maximumFractionDigits: 1 })
export const percent = (n: number) => `${Math.round(n * 100)} %`
export const degrees = (n: number) => `${Math.round(n)}°`
