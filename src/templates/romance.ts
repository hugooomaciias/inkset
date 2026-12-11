import {
  FONT,
  art,
  box,
  circle,
  collection,
  crescent,
  fade,
  heart,
  heartLine,
  hills,
  img,
  line,
  piece,
  put,
  random,
  scatter,
  shape,
  star,
  times,
  txt,
} from './kit'
import { rose } from './plants'
import { bookmark, lips, phone, polaroid, popcorn, stick } from './stickers'
import { book, cherries, envelope, flask, glasses, mug, stack, tube } from './things'
import { catBack } from './creatures'

const RED = '#c9364a'
const WINE = '#7d1f35'
const CREAM = '#fff6ec'

/** Casilla de la tabla periódica, sin el símbolo. */
const tile = (color: string, dark: string) =>
  piece(
    'Elemento químico',
    'ciencia quimica tabla periodica',
    60,
    68,
    box(1.5, 1.5, 57, 65, dark, 5),
    box(0, 0, 57, 65, color, 5),
    box(2.2, 2.2, 52.6, 60.6, 'none', 3.6, 'stroke="#ffffff" stroke-width=".8" opacity=".7"'),
  )

const check = art(
  20,
  20,
  box(1.5, 3.5, 15, 15, '#fffdf8', 3, `stroke="${WINE}" stroke-width="1.4"`),
  line('M5 11L8.500 15L18 3', RED, 2.6),
)

export const romanceTemplates = collection('romance', [
  [
    'quimica',
    'Pura química',
    ({ W, H, X }) => {
      const bubbles: [number, number, number, number][] = [
        [-6, 62, 9, -12],
        [7, 74, 12, 10],
        [-10, 84, 14, 8],
        [4, 98, 9, -8],
        [14, 92, 7, 16],
        [-3, 103, 9, 4],
        [-16, 104, 7, -18],
        [10, 104, 6, 14],
      ]
      return {
        background: {
          draw:
            box(0, 0, W, H, '#fbd5d3') +
            circle(X, H - 62, 54, '#f8c1c1') +
            box(0, H - 22, W, 24, '#e98f98') +
            box(0, H - 22, W, 1.4, '#f6b3b7'),
        },
        layers: [
          img(flask('#e2596c', '#f08d99', '#6d2036'), X, H - 54, 52),
          img(tube('#f6a84e', '#6d2036'), X - 42, H - 42, 12, { rot: -6 }),
          img(tube('#8d5bb0', '#6d2036'), X + 42, H - 42, 12, { rot: 6 }),
          ...bubbles.map(([dx, up, w, r], i) =>
            img(
              piece('Corazón', 'amor san valentin', 20, 20, heart(10, 10, 18, i % 3 ? '#e2596c' : '#fff6ec')),
              X + dx,
              H - up - 8,
              w,
              { rot: r },
            ),
          ),
          txt('Pura\nquímica', X, 34, 23, FONT.abril, WINE, { lh: 0.98 }),
        ],
      }
    },
  ],
  [
    'besos',
    'Besos elementales',
    ({ W, H, X, Y }) => {
      const at = [
        [-30, -26],
        [0, 4],
        [30, 34],
      ]
      const data: [string, string, string, string, string][] = [
        ['Be', '4', 'Berilio', '#e2596c', '#a8304a'],
        ['S', '16', 'Azufre', '#f0a24a', '#c0762a'],
        ['Os', '76', 'Osmio', '#8d5bb0', '#65398a'],
      ]
      return {
        background: {
          draw:
            box(0, 0, W, H, '#33405c') +
            times(Math.ceil(W / 9), (i) => line(`M${i * 9} 0V${H}`, '#ffffff', 0.25, 'opacity=".16"')) +
            times(Math.ceil(H / 9), (i) => line(`M0 ${i * 9}H${W}`, '#ffffff', 0.25, 'opacity=".16"')),
        },
        layers: [
          ...data.flatMap(([symbol, n, name, a, b], i) => {
            const [x, y] = [X + at[i][0], Y - 4 + at[i][1]]
            return [
              img(tile(a, b), x + 1, y, 42),
              txt(symbol, x, y, 20, FONT.quicksand, CREAM, { bold: true, width: 38 }),
              txt(n, x - 12, y - 16.5, 6, FONT.quicksand, CREAM, { bold: true, width: 16 }),
              txt(name, x, y + 16, 5.2, FONT.quicksand, CREAM, { width: 38 }),
            ]
          }),
          txt('La fórmula de los', X, 24, 12, FONT.caveat, '#f7c9cf', { bold: true }),
          txt('¡y sale natural!', X, H - 20, 11, FONT.caveat, '#f7c9cf', { bold: true }),
        ],
      }
    },
  ],
  [
    'lista',
    'Lista de tópicos',
    ({ W, H, X, Y }) => {
      const items = [
        'Falso noviazgo',
        'Solo hay una cama',
        'De enemigos a amantes',
        'Él se enamora primero',
        'Final feliz',
      ]
      return {
        background: {
          draw:
            box(0, 0, W, H, '#fff8ec') +
            times(Math.ceil(H / 8.5), (i) => line(`M0 ${8 + i * 8.5}H${W}`, '#bcd3dc', 0.35)) +
            line(`M17 0V${H}`, '#ee9aa2', 0.6) +
            times(4, (i) => circle(8, (H / 4) * (i + 0.5), 2.6, '#e5d8c2')),
        },
        layers: [
          txt('Que no falte:', X + 6, 33, 18, FONT.caveat, RED, { bold: true }),
          ...items.flatMap((t, i) => [
            img(check, 29, Y - 32 + i * 20, 10),
            txt(t, 37 + (W - 42) / 2, Y - 31.5 + i * 20, 10.2, FONT.caveat, '#33405c', {
              align: 'left',
              width: W - 42,
              bold: true,
            }),
          ]),
          img(piece('Corazón', 'amor san valentin', 30, 30, heart(15, 15, 26, RED)), W - 20, H - 22, 18, { rot: 14 }),
          img(piece('Corazón', 'amor san valentin', 30, 30, heartLine(15, 15, 26, RED, 2)), W - 38, H - 17, 11, {
            rot: -12,
          }),
        ],
      }
    },
  ],
  [
    'gatos',
    'Gatos enamorados',
    ({ W, H, X }) => {
      const roof = H - 34
      const rand = random(5)
      const tiles = times(6, (r) =>
        times(Math.ceil(W / 12) + 2, (c) =>
          shape(
            `M${c * 12 - (r % 2) * 6 - 4} ${roof + r * 7}h12v5a6 5 0 0 1-12 0Z`,
            (r + c) % 3 ? '#7d3347' : '#8f3d52',
          ),
        ),
      )

      return {
        background: {
          draw:
            `<defs>${fade('dusk', ['#3a2a56', '#8c4a78', '#f0988f'])}</defs>` +
            box(0, 0, W, H, 'url(#dusk)') +
            times(40, () => star(rand() * W, rand() * H * 0.45, 0.5 + rand() * 0.9, '#ffe9c9', 4, 0.35)) +
            circle(X, roof - 52, 38, '#ffe9c9') +
            circle(X - 12, roof - 62, 6, '#f7d8b0') +
            circle(X + 14, roof - 44, 4, '#f7d8b0') +
            circle(X + 6, roof - 72, 3, '#f7d8b0') +
            box(0, roof, W, H, '#6b2a3d') +
            tiles,
        },
        layers: [
          img(
            art(
              70,
              60,
              line('M33 58C33 38 8 34 12 16C15 4 30 6 35 18C40 6 55 4 58 16C62 34 37 38 37 58', '#231a2e', 4.6),
            ),
            X,
            roof - 18,
            40,
          ),
          img(catBack('#231a2e', '#4a3a5c'), X - 21, roof - 21, 34, { flip: true }),
          img(catBack('#231a2e', '#4a3a5c'), X + 21, roof - 21, 34),
          txt('Tú, yo\ny un buen libro', X, 30, 15, FONT.playfair, '#ffe9c9', { italic: true }),
        ],
      }
    },
  ],
  [
    'kit',
    'Kit de romántica',
    ({ W, H, X, Y }) => ({
      background: {
        draw: box(0, 0, W, H, '#f5b5b8') + scatter(W, H, 14, 2, (x, y) => circle(x, y, 1.1, '#fbd5d3'), 0),
      },
      layers: [
        stick(polaroid(), 27, 40, 32, -9),
        stick(phone('#cfe3ef', RED), W - 24, 46, 23, 8),
        stick(book(RED, '#9c2438', '#ffe3c4'), X - 1, 36, 25, 3),
        stick(popcorn(), 25, H - 38, 31, -7),
        stick(envelope(CREAM, '#f3ddc4', RED), W - 35, H - 30, 46, 7),
        stick(cherries('#b8202e', '#f39aa0', '#4f7a40'), X - 4, H - 25, 20, -8),
        stick(lips(RED, '#93203a'), W - 20, H - 59, 22, -10),
        stick(bookmark('#4f7a9c', '#ffe3a8'), 15, Y + 4, 10, -8),
        txt('Adicta a los\nfinales felices', X + 3, Y + 1, 17, FONT.pacifico, WINE, { lh: 1.1 }),
      ],
    }),
  ],
  [
    'corazones',
    'Corazones retro',
    ({ W, H }) => {
      const colors = ['#e2596c', '#f0a24a', '#f7d9a8', '#8c2f55']
      return {
        background: {
          draw:
            box(0, 0, W, H, '#fbe9dc') +
            scatter(
              W,
              H,
              25,
              1,
              (x, y, _, i) => [22, 15.5, 9].map((s, k) => heart(x, y, s, colors[(i + k) % 4])).join(''),
              0,
            ),
        },
        layers: [],
      }
    },
  ],
  [
    'cafe',
    'Café para dos',
    ({ W, H, X, Y }) => ({
      background: {
        draw:
          box(0, 0, W, H, '#8fb3ad') +
          circle(X, Y - 2, 52, '#a5c4bd') +
          box(0, H - 46, W, 46, '#e9c9a4') +
          box(0, H - 46, W, 1.6, '#f4dcc0'),
      },
      layers: [
        img(
          art(
            60,
            60,
            line('M18 58C18 44 6 36 10 22C14 8 27 10 30 22', CREAM, 2.6) +
              line('M42 58C42 44 54 36 50 22C46 8 33 10 30 22', CREAM, 2.6),
          ),
          X,
          Y - 4,
          58,
        ),
        img(mug(RED, '#9c2438', '#6b3f2a', heart(21, 25, 13, CREAM)), X - 26, H - 55, 44, { flip: true }),
        img(mug(CREAM, '#ead8bf', '#6b3f2a', heart(21, 25, 13, RED)), X + 26, H - 55, 44),
        txt('Mesa para dos:', X, 25, 14.5, FONT.abril, '#24504a'),
        txt('mi libro y yo', X, 40, 15, FONT.dancing, '#24504a', { bold: true }),
        img(glasses('#24504a'), X, H - 20, 28, { rot: -3 }),
      ],
    }),
  ],
  [
    'eco',
    'Latido a latido',
    ({ W, H, X, Y }) => {
      const colors = ['#8c2f55', '#b5405f', '#d9596a', '#ee8571', '#f6ae7c', '#fbd39a', '#fdeccb']
      const big = Math.max(W, H) * 1.95
      return {
        background: {
          draw: box(0, 0, W, H, '#5c1f42') + colors.map((c, i) => heart(X, Y + 2, big * (1 - i * 0.117), c)).join(''),
        },
        layers: [txt('Solo un\ncapítulo\nmás', X, Y - 3, 16, FONT.pacifico, '#8c2f55', { lh: 1.05 })],
      }
    },
  ],
  [
    'rosas',
    'Ramo de rosas',
    ({ W, H, X, Y }) => {
      const set = [
        rose('#d9596a', '#c03f54', '#8f2438'),
        rose('#f3b0a8', '#e8958f', '#b8605c'),
        rose('#fbe0cf', '#f3cbb4', '#cf9a7c'),
      ]
      const label = art(
        90,
        46,
        box(0, 0, 90, 46, CREAM, 23),
        box(2.5, 2.5, 85, 41, 'none', 20.5, `stroke="${WINE}" stroke-width=".8"`),
      )
      return {
        background: {
          draw:
            box(0, 0, W, H, '#3d5a4a') +
            scatter(W, H, 23, 8, (x, y, r) =>
              times(3, (k) =>
                shape(
                  'M0 0C9 -4 10 -16 0 -22C-10 -16 -9 -4 0 0Z',
                  k % 2 ? '#587a62' : '#4a6a55',
                  `transform="translate(${x} ${y}) rotate(${r() * 360 + k * 120})"`,
                ),
              ),
            ) +
            scatter(W, H, 23, 8, (x, y, r, i) => put(set[i % 3], x, y, 22 + r() * 5, r() * 360)),
        },
        layers: [img(label, X, Y, 88), txt('Amor de papel', X, Y - 0.5, 14, FONT.dancing, WINE, { bold: true })],
      }
    },
  ],
  [
    'mesilla',
    'Mesilla de noche',
    ({ W, H, X }) => ({
      background: {
        draw:
          `<defs><radialGradient id="lamp" cx=".62" cy=".5" r=".62"><stop stop-color="#f9c98a"/><stop offset=".5" stop-color="#c9707a"/><stop offset="1" stop-color="#6d3558"/></radialGradient></defs>` +
          box(0, 0, W, H, 'url(#lamp)') +
          crescent(W - 20, 24, 8, '#ffe9c9') +
          hills(W, H, H + 20, 1, 1, '#000') +
          box(0, H - 28, W, 28, '#5b2c3f') +
          box(0, H - 28, W, 1.8, '#84475a'),
      },
      layers: [
        img(
          piece(
            'Lámpara',
            'luz noche casa',
            60,
            90,
            shape('M16 6H44L56 44H4Z', '#ffe3b3'),
            shape('M16 6H44L45.500 10H14.500Z', '#f3c98a'),
            box(28, 44, 4, 34, '#d9ab4a'),
            box(16, 78, 28, 7, '#d9ab4a', 3),
            line('M44 44V58', '#d9ab4a', 0.8),
            circle(44, 59, 1.6, '#d9ab4a'),
          ),
          X + 24,
          H - 70,
          56,
        ),
        img(stack([WINE, '#f0a24a', '#4f7a9c', '#f7d9a8', '#8d5bb0']), X - 25, H - 51, 62),
        img(glasses('#3b2430'), X - 24, H - 79, 24),
        txt('Pendientes:\ntodos', X - 14, 46, 18, FONT.fraunces, '#ffe9c9', { italic: true, lh: 1.05, width: 94 }),
      ],
    }),
  ],
])
