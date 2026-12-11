import type { PatternBackground, PatternId } from '../types/design'

/** Figura sobre un cuadro de 1 × 1 centrado en el origen. `tone` indica de qué color se pinta. */
export type Figure = { d: string; tone: 'own' | 'other' | 'back' }[]

interface PatternInfo {
  id: PatternId
  name: string
  /** Lado del motivo, en milímetros. */
  size: number
  /** Cuánto ocupa el dibujo dentro del motivo, de 0 a 1. */
  weight: number
  /** Nombre de ese ajuste, si al patrón le afecta. */
  weightLabel?: string
  colors: 1 | 2
  /** Hacia dónde van las líneas cuando la inclinación es 0. */
  lines?: 'vertical' | 'horizontal'
  figure?: Figure
}

const round = (n: number) => Math.round(n * 1000) / 1000

function polygon(points: [number, number][], turn = 0) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  return `M${points.map(([x, y]) => `${round(x * cos - y * sin)} ${round(x * sin + y * cos)}`).join('L')}Z`
}

const circle = (x: number, y: number, r: number) =>
  `M${round(x - r)} ${round(y)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`

/** Repite algo alrededor del centro, empezando por arriba. */
const around = (count: number, draw: (angle: number) => string) =>
  Array.from({ length: count }, (_, i) => draw((i / count) * Math.PI * 2)).join('')

const star = polygon(
  Array.from({ length: 10 }, (_, i) => {
    const angle = (i / 10) * Math.PI * 2
    const r = i % 2 ? 0.23 : 0.5
    return [Math.sin(angle) * r, -Math.cos(angle) * r]
  }),
)

const snowflake = around(
  6,
  (a) =>
    polygon(
      [
        [-0.03, 0],
        [-0.03, -0.5],
        [0.03, -0.5],
        [0.03, 0],
      ],
      a,
    ) +
    polygon(
      [
        [-0.03, -0.24],
        [0.13, -0.42],
        [0.17, -0.38],
        [0.03, -0.2],
      ],
      a,
    ) +
    polygon(
      [
        [0.03, -0.24],
        [-0.03, -0.2],
        [-0.17, -0.38],
        [-0.13, -0.42],
      ],
      a,
    ),
)

export const PATTERNS: PatternInfo[] = [
  { id: 'stripes', name: 'Rayas', size: 10, weight: 0.5, weightLabel: 'Grosor', colors: 1, lines: 'vertical' },
  {
    id: 'duo-stripes',
    name: 'Rayas dobles',
    size: 9,
    weight: 0.5,
    weightLabel: 'Grosor',
    colors: 2,
    lines: 'vertical',
  },
  { id: 'grid', name: 'Cuadrícula', size: 8, weight: 0.08, weightLabel: 'Grosor', colors: 1 },
  { id: 'gingham', name: 'Vichy', size: 12, weight: 0.5, colors: 1 },
  { id: 'checks', name: 'Ajedrez', size: 12, weight: 0.5, colors: 1 },
  { id: 'tartan', name: 'Tartán', size: 26, weight: 0.5, weightLabel: 'Grosor', colors: 2 },
  { id: 'diamonds', name: 'Rombos', size: 16, weight: 0.5, colors: 2 },
  { id: 'triangles', name: 'Triángulos', size: 13, weight: 0.5, colors: 2 },
  { id: 'zigzag', name: 'Zigzag', size: 12, weight: 0.4, weightLabel: 'Grosor', colors: 2, lines: 'horizontal' },
  { id: 'waves', name: 'Ondas', size: 14, weight: 0.35, weightLabel: 'Grosor', colors: 2, lines: 'horizontal' },
  { id: 'scales', name: 'Escamas', size: 16, weight: 0.15, weightLabel: 'Grosor', colors: 2 },
  ...(
    [
      ['dots', 'Lunares', 12, 0.5, [{ d: circle(0, 0, 0.5), tone: 'own' }]],
      [
        'hearts',
        'Corazones',
        14,
        0.55,
        [
          {
            d: 'M0 .45C-.2 .28-.5 .08-.5-.17C-.5-.34-.38-.43-.26-.43C-.14-.43-.04-.35 0-.24C.04-.35 .14-.43 .26-.43C.38-.43 .5-.34 .5-.17C.5 .08 .2 .28 0 .45Z',
            tone: 'own',
          },
        ],
      ],
      ['stars', 'Estrellas', 14, 0.6, [{ d: star, tone: 'own' }]],
      [
        'sparkles',
        'Destellos',
        14,
        0.7,
        [{ d: 'M0-.5Q.07-.07 .5 0Q.07 .07 0 .5Q-.07 .07-.5 0Q-.07-.07 0-.5Z', tone: 'own' }],
      ],
      [
        'flowers',
        'Flores',
        16,
        0.65,
        [
          {
            d: around(5, (a) => circle(Math.sin(a) * 0.28, -Math.cos(a) * 0.28, 0.2)) + circle(0, 0, 0.2),
            tone: 'own',
          },
          { d: circle(0, 0, 0.12), tone: 'back' },
        ],
      ],
      [
        'leaves',
        'Hojas',
        14,
        0.75,
        [
          { d: 'M0-.5C.35-.2 .33 .18 0 .42C-.33 .18-.35-.2 0-.5Z', tone: 'own' },
          { d: 'M0-.28L.018 .42L-.018 .42Z', tone: 'back' },
          { d: 'M-.018 .4L.018 .4L.018 .5L-.018 .5Z', tone: 'own' },
        ],
      ],
      ['moons', 'Lunas', 15, 0.6, [{ d: 'M.25-.46A.5 .5 0 1 0 .25 .46A.47 .47 0 0 1 .25-.46Z', tone: 'own' }]],
      ['snow', 'Copos', 15, 0.7, [{ d: snowflake, tone: 'own' }]],
      [
        'books',
        'Libros',
        17,
        0.7,
        [
          { d: 'M-.5-.24L.5-.24L.5 .36L-.5 .36Z', tone: 'other' },
          {
            d: 'M-.015-.22C-.14-.34-.3-.35-.45-.3L-.45 .26C-.3 .21-.14 .22-.015 .32ZM.015-.22C.14-.34 .3-.35 .45-.3L.45 .26C.3 .21 .14 .22 .015 .32Z',
            tone: 'own',
          },
        ],
      ],
      [
        'crosses',
        'Cruces',
        10,
        0.5,
        [
          {
            d: 'M-.14-.5L.14-.5L.14-.14L.5-.14L.5 .14L.14 .14L.14 .5L-.14 .5L-.14 .14L-.5 .14L-.5-.14L-.14-.14Z',
            tone: 'own',
          },
        ],
      ],
    ] as [PatternId, string, number, number, Figure][]
  ).map(([id, name, size, weight, figure]) => ({
    id,
    name,
    size,
    weight,
    figure,
    weightLabel: 'Relleno',
    colors: 2 as const,
  })),
]

export const patternInfo = (id: PatternId) => PATTERNS.find((p) => p.id === id) ?? PATTERNS[0]

export type PatternColors = Pick<PatternBackground, 'back' | 'color1' | 'color2'>

export const PATTERN_PALETTES: (PatternColors & { name: string })[] = [
  { name: 'Rosa', back: '#fbeae5', color1: '#e9b7b0', color2: '#d98c8c' },
  { name: 'Vino', back: '#f7f0e3', color1: '#8c2f39', color2: '#d98c8c' },
  { name: 'Salvia', back: '#eef1e4', color1: '#a9b892', color2: '#5f7a58' },
  { name: 'Cielo', back: '#eaf2f5', color1: '#a5c6d3', color2: '#5f86a0' },
  { name: 'Lavanda', back: '#f2ecf7', color1: '#c4b0d8', color2: '#8a73a8' },
  { name: 'Miel', back: '#fdf4dd', color1: '#ecc46f', color2: '#cf8a3a' },
  { name: 'Otoño', back: '#f5e4cc', color1: '#c4622d', color2: '#7d4a2a' },
  { name: 'Noche', back: '#1d2b45', color1: '#f2d7a0', color2: '#7f9dbd' },
  { name: 'Gótico', back: '#221a20', color1: '#8c2f39', color2: '#5a4450' },
]

/** Un patrón con sus medidas de partida. */
export function newPattern(id: PatternId, { back, color1, color2 }: PatternColors): PatternBackground {
  const { size, weight } = patternInfo(id)
  return { type: 'pattern', pattern: id, back, color1, color2, size, weight, angle: 0, turn: 0, layout: 'staggered' }
}
