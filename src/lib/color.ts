import { clamp } from './units'

/** Tono de 0 a 360; saturación y brillo de 0 a 1. */
export interface Hsv {
  h: number
  s: number
  v: number
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

export function hexToHsv(hex: string): Hsv {
  const [r, g, b] = channels(hex).map((n) => n / 255)
  const v = Math.max(r, g, b)
  const range = v - Math.min(r, g, b)
  if (range === 0) return { h: 0, s: 0, v }
  const h = v === r ? (g - b) / range : v === g ? (b - r) / range + 2 : (r - g) / range + 4
  return { h: (h * 60 + 360) % 360, s: range / v, v }
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    const value = v - v * s * clamp(Math.min(k, 4 - k), 0, 1)
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(5)}${channel(3)}${channel(1)}`
}

/** Entiende `#abc`, `abc` y `#AABBCC`. Devuelve `null` si no es un color. */
export function parseHex(text: string): string | null {
  const digits = text.trim().replace(/^#/, '').toLowerCase()
  if (/^[0-9a-f]{6}$/.test(digits)) return `#${digits}`
  if (/^[0-9a-f]{3}$/.test(digits)) return `#${[...digits].map((d) => d + d).join('')}`
  return null
}

/** Distancia entre dos colores: 0 son iguales y 441 es de blanco a negro. */
export function colorDistance(a: string, b: string) {
  const other = channels(b)
  return Math.hypot(...channels(a).map((n, i) => n - other[i]))
}
