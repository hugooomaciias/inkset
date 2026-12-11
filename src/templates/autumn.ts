import {
  art,
  box,
  circle,
  collection,
  fade,
  FONT,
  hills,
  img,
  line,
  move,
  put,
  random,
  scatter,
  shape,
  times,
  txt,
} from './kit'
import {
  acorn,
  berries,
  forest,
  ginkgo,
  leaf,
  maple,
  mushroom,
  oak,
  pumpkin,
  sprig,
  tallMushroom,
  tree,
} from './plants'
import { stick } from './stickers'
import { candle, mug, openBook, stack, steam, windowFrame } from './things'
import { catBack, fox } from './creatures'

const CREAM = '#fbeedb'
const BROWN = '#5b3a2c'

const mapleRed = maple('#c9482f', '#8f2c1d')
const mapleGold = maple('#e39a35', '#b06d1c')
const oakBrown = oak('#b5703a', '#7d4722')
const oakGreen = oak('#8a8a44', '#5d5e2a')
const gink = ginkgo('#edbe4b', '#b98a24')
const nut = acorn('#c98541', '#7d4b2c', '#f3d2a0')
const orange = pumpkin('#f09a4a', '#e5832f', '#cf6c22', '#6b7a3c')
const pale = pumpkin('#fbeed6', '#f1dfc0', '#e3cba4', '#8a8a5c')
const toadstool = mushroom('#c9402f', '#fff6e6', '#fbeedb', '#e6cfae')
const brownCap = mushroom('#b5703a', '#e0aa76', '#f6e3c6', '#dcbd94')
const berry = berries('#c9402f', BROWN)

/** Tela escocesa. */
const plaid = (W: number, H: number, base: string, a: string, b: string, thin: string) => {
  const bands = (length: number, vertical: boolean) =>
    times(Math.ceil(length / 42) + 1, (i) => {
      const bar = (at: number, size: number, color: string, op: number) =>
        vertical ? box(at, 0, size, H, color, 0, `opacity="${op}"`) : box(0, at, W, size, color, 0, `opacity="${op}"`)
      const o = i * 42 - 8
      return (
        bar(o, 16, a, 0.55) +
        bar(o + 22, 8, b, 0.5) +
        bar(o + 7.4, 1.2, thin, 0.85) +
        bar(o + 33, 0.8, thin, 0.7) +
        bar(o + 36, 0.8, thin, 0.7)
      )
    })
  return (
    `<defs><pattern id="twill" width="1.400" height="1.400" patternUnits="userSpaceOnUse"><path d="M0 1.400L1.400 0" stroke="#000" stroke-width=".3" opacity=".16"/></pattern></defs>` +
    box(0, 0, W, H, base) +
    bands(W, true) +
    bands(H, false) +
    box(0, 0, W, H, 'url(#twill)')
  )
}

export const autumnTemplates = collection('otono', [
  [
    'hojas',
    'Hojas al viento',
    ({ W, H }) => {
      const set = [mapleRed, oakBrown, gink, mapleGold, oakGreen]
      const size = [25, 15, 20, 22, 14]
      return {
        background: {
          draw:
            box(0, 0, W, H, CREAM) +
            scatter(W, H, 25, 9, (x, y, r, i) => put(set[i % 5], x, y, size[i % 5], r() * 360)) +
            scatter(W, H, 25, 14, (x, y, r, i) => circle(x + 12, y + 10, 1 + r() * 0.6, i % 2 ? '#c9482f' : '#b5703a')),
        },
        layers: [],
      }
    },
  ],
  [
    'manta',
    'Manta, café y libro',
    ({ W, H, X, Y }) => ({
      background: { draw: plaid(W, H, '#b5502a', '#7a2d1f', '#e39a35', '#fbe6bf') },
      layers: [
        stick(stack(['#3f5a4a', '#e0a23c', '#8c2f39', '#efe0c4']), X + 6, H - 40, 78, 2),
        stick(mug(CREAM, '#e6cfae', '#7d4b2c', put(mapleRed, 20, 25, 18, 14)), X - 12, Y + 8, 50, -5),
        img(steam('#fff6e6'), X - 18, Y - 23, 24),
        stick(orange, W - 28, Y + 14, 38, 8),
        stick(mapleGold, 19, Y - 10, 20, -30),
        stick(nut, W - 17, Y - 14, 13, 18),
        img(
          art(
            96,
            48,
            box(0, 0, 96, 48, CREAM, 8),
            box(2.5, 2.5, 91, 43, 'none', 6, 'stroke="#7a2d1f" stroke-width=".8"'),
          ),
          X,
          34,
          92,
        ),
        txt('Manta, café\ny libro', X, 34, 16, FONT.abril, '#7a2d1f', { lh: 1.05 }),
      ],
    }),
  ],
  [
    'setas',
    'Setas del bosque',
    ({ W, H, X }) => ({
      background: {
        draw: box(0, 0, W, H, '#e9dcc0') + hills(W, H, H - 26, 4, 3, '#7a7a44') + hills(W, H, H - 15, 3, 8, '#5d6135'),
      },
      layers: [
        img(sprig('#8a8a44', '#5d5e2a'), 18, H - 50, 24, { rot: -12 }),
        img(sprig('#b5703a', '#7d4722'), W - 18, H - 52, 24, { rot: 12 }),
        img(berry, W - 38, H - 46, 18, { rot: 8 }),
        img(tallMushroom('#b5502a', '#f6d2a6', '#f6e3c6', '#dcbd94'), 36, H - 46, 24),
        img(toadstool, X, H - 50, 52),
        img(brownCap, W - 40, H - 30, 32),
        img(brownCap, 24, H - 25, 22),
        img(oakBrown, X + 10, H - 16, 11, { rot: 100 }),
        txt('Lecturas\nde otoño', X, 42, 23, FONT.fraunces, '#7a2d1f', { bold: true, lh: 1 }),
        txt('y nada de prisa', X, 72, 9, FONT.fraunces, '#7a6444', { italic: true }),
      ],
    }),
  ],
  [
    'bosque',
    'Bosque en la niebla',
    ({ W, H, X }) => {
      const rand = random(6)
      const row = (y: number, size: number, gap: number, colors: [string, string][]) =>
        times(Math.ceil(W / gap) + 1, (i) => {
          const [a, b] = colors[Math.floor(rand() * colors.length)]
          const s = size * (0.8 + rand() * 0.4)
          return put(tree(a, b, '#5b3a2c'), i * gap + (rand() - 0.5) * 6, y - s * 0.7, s)
        })
      return {
        background: {
          draw:
            `<defs>${fade('sky', ['#f3c795', '#f9e3c0', '#f3d3b0'])}${fade('mist', ['#f9e3c000', '#f9e3c0cc'])}</defs>` +
            box(0, 0, W, H, 'url(#sky)') +
            circle(W - 26, 74, 12, '#fff3d6') +
            forest(W, H * 0.6, 46, 8, 2, '#dba77a') +
            box(0, H * 0.6, W, H, '#dba77a') +
            box(0, H * 0.42, W, H * 0.22, 'url(#mist)') +
            forest(W, H * 0.72, 48, 10, 5, '#b9744c') +
            box(0, H * 0.72, W, H, '#b9744c') +
            box(0, H * 0.54, W, H * 0.2, 'url(#mist)', 0, 'opacity=".7"') +
            row(H * 0.86, 27, 17, [
              ['#e39a35', '#c67c22'],
              ['#c9482f', '#a53623'],
              ['#b5703a', '#935427'],
            ]) +
            hills(W, H, H * 0.86, 3, 4, '#7d3f26') +
            hills(W, H, H * 0.93, 3, 7, '#5a2b1d'),
        },
        layers: [txt('Perderse también\nes un plan', X, 34, 14.5, FONT.playfair, '#7d3f26', { italic: true })],
      }
    },
  ],
  [
    'zorro',
    'Siesta de zorro',
    ({ W, H, X, Y }) => ({
      background: '#2f4a42',
      layers: [
        ...[
          [18, 24, 24, -20],
          [W - 20, 30, 22, 40],
          [30, H - 24, 22, 120],
          [W - 30, H - 22, 25, -50],
          [X, 14, 16, 70],
          [12, Y - 8, 18, 150],
          [W - 12, Y + 6, 18, 200],
          [X - 4, H - 14, 17, 20],
        ].map(([x, y, w, r], i) =>
          img([mapleRed, mapleGold, oakBrown, gink][i % 4], x, y, w * [1, 1, 0.65, 0.85][i % 4], { rot: r }),
        ),
        img(fox('#e07f3c', '#b95a24', CREAM), X, Y + 22, 88),
        txt('Cinco minutos más', X, Y - 34, 14, FONT.dancing, '#fbe3b8', { bold: true }),
        txt('(o cinco capítulos)', X, Y - 20, 7.5, FONT.nunito, '#cfdcc9', { italic: true }),
      ],
    }),
  ],
  [
    'ventana',
    'Tarde de lluvia',
    ({ W, H, X, Y }) => {
      const rand = random(17)
      const scene =
        box(0, 0, 84, 92, '#8fa3a8') +
        put(tree('#d98a3a', '#b96a24', BROWN), 18, 62, 42) +
        put(tree('#c9482f', '#a53623', BROWN), 66, 66, 40) +
        box(0, 84, 84, 10, '#7a7a44') +
        box(0, 0, 84, 92, '#6f868c', 0, 'opacity=".3"') +
        times(46, () => {
          const [x, y] = [rand() * 84, rand() * 88]
          return line(`M${x} ${y}l-1 5`, '#e6eef0', 0.6, 'opacity=".75"')
        })
      return {
        background: {
          draw:
            box(0, 0, W, H, '#d9a066') +
            scatter(W, H, 13, 1, (x, y) => put(art(10, 10, shape('M5 1Q8 5 5 9Q2 5 5 1Z', '#cc9055')), x, y, 6), 0) +
            box(0, H - 22, W, 22, '#7d4b2c') +
            box(0, H - 22, W, 2, '#9c6238'),
        },
        layers: [
          img(windowFrame(84, 92, scene, '#fbf3e4', '#e0cba8'), X, Y - 1, 98),
          img(catBack('#3a2c2a', '#6b5048'), X + 12, Y + 31, 34),
          img(stack(['#2f5d50', '#c9482f', '#efe0c4']), X - 28, Y + 41, 34),
          txt('Llueve: capítulo extra', X, 17, 12.5, FONT.caveat, '#6b2f1c', { bold: true }),
        ],
      }
    },
  ],
  [
    'calabazas',
    'Hola, otoño',
    ({ W, H, X }) => ({
      background: '#e9b872',
      layers: [
        stick(orange, X - 18, H - 36, 66, -3),
        stick(pale, X + 30, H - 32, 46, 5),
        stick(pumpkin('#8fa07a', '#7c8e68', '#687a56', '#5b3a2c'), X + 10, H - 72, 42, -2),
        stick(candle('#fffaf0', '#f0dfc0'), 20, H - 84, 13),
        stick(mapleRed, W - 17, 70, 21, 24),
        stick(oakGreen, 16, 60, 13, -26),
        stick(nut, W - 20, H - 78, 14, 16),
        txt('Hola,\notoño', X, 37, 23, FONT.pacifico, '#7a2d1f', { lh: 1.02 }),
      ],
    }),
  ],
  [
    'bellotas',
    'Bellotas y bayas',
    ({ W, H }) => {
      const set = [nut, berry, oakBrown, brownCap, berries('#e39a35', '#b5703a')]
      const size = [12, 14, 12, 17, 13]
      return {
        background: {
          draw:
            box(0, 0, W, H, '#283f38') +
            scatter(W, H, 24, 12, (x, y, r, i) => put(set[i % 5], x, y, size[i % 5], (r() - 0.5) * 100)) +
            scatter(W, H, 24, 2, (x, y, r) => move(leaf(6, 3, '#56705f'), { x: x + 12, y: y + 10, rot: r() * 360 })),
        },
        layers: [],
      }
    },
  ],
  [
    'libro',
    'Se caen las hojas',
    ({ W, H, X, Y }) => ({
      background: { from: '#8c2f2a', to: '#c9602f', angle: 180 },
      layers: [
        ...[
          [-26, -46, 22, 20],
          [22, -58, 24, -30],
          [2, -32, 15, 60],
          [34, -26, 19, 110],
          [-38, -18, 14, -50],
          [-8, -66, 14, 10],
        ].map(([dx, dy, w, r], i) =>
          img([mapleGold, gink, oakBrown, mapleGold, oakGreen, gink][i], X + dx, Y + 12 + dy, w, { rot: r }),
        ),
        img(openBook('#3b1d18', CREAM, '#8a6a4a'), X, Y + 26, Math.min(W - 24, 96)),
        txt('Se caen las hojas,\nno las páginas', X, H - 30, 13.5, FONT.playfair, '#fbe3b8', { italic: true }),
      ],
    }),
  ],
])
