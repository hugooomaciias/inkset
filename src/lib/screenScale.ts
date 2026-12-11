/** Tarjeta bancaria (ISO/IEC 7810 ID-1): mide lo mismo en todo el mundo. */
export const CARD_MM = { width: 85.6, height: 53.98, radius: 3.18 }

/** Lo que el navegador da por hecho (96 puntos por pulgada). Casi nunca acierta: solo sirve para empezar. */
export const DEFAULT_PX_PER_MM = 96 / 25.4

export const PX_PER_MM_LIMITS = { min: 1.5, max: 12 }

/**
 * Cada pantalla y cada zoom del navegador tienen su propia escala, así que se guarda por separado.
 * Si se cambia el zoom, cambia `devicePixelRatio` y hay que volver a ajustarla.
 */
const key = () => `inkset:px-per-mm:${screen.width}x${screen.height}@${Math.round(window.devicePixelRatio * 100) / 100}`

export function savedPxPerMm(): number | null {
  try {
    const n = Number(localStorage.getItem(key()))
    return n >= PX_PER_MM_LIMITS.min && n <= PX_PER_MM_LIMITS.max ? n : null
  } catch {
    return null
  }
}

export function savePxPerMm(n: number) {
  try {
    localStorage.setItem(key(), String(n))
  } catch {
    // Sin almacenamiento se ajusta cada vez.
  }
}
