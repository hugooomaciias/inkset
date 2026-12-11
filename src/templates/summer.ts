import {
  FONT,
  art,
  box,
  circle,
  collection,
  fade,
  glow,
  hills,
  img,
  line,
  move,
  piece,
  put,
  random,
  scatter,
  shape,
  times,
  txt,
} from './kit'
import { grass, hibiscus, leaf, lemon, monstera, palm, slice, sunflower } from './plants'
import { stick } from './stickers'
import { book, cherries, cloud, cone, glasses, jar, openBook, popsicle, shell, starfish, watermelon } from './things'

const yellowLemon = lemon('#f9d84a', '#eec02f', '#5f8f55')
const hib = hibiscus('#ee6a5f', '#b8323a', '#f9d84a')

/** Olas en franjas, de `y` hasta abajo. */
const waves = (W: number, H: number, y: number, colors: string[], step = 12) =>
  colors
    .map((c, i) => {
      const y0 = y + i * step
      const n = Math.ceil(W / 14) + 2
      return shape(
        `M-14 ${y0}${times(n, (j) => `q3.500 ${j % 2 ? -4 : 4} 7 0t7 0`)}V${H + 2}H-14Z`,
        c,
        `transform="translate(${-(i % 3) * 4} 0)"`,
      )
    })
    .join('')

const boat = piece(
  'Velero',
  'barco mar playa',
  50,
  56,
  shape('M6 42H46L38 53H13Z', '#b8463f'),
  line('M25 42V4', '#6b4a3a', 1.6),
  shape('M27 6Q46 22 44 38H27Z', '#fffaf0'),
  shape('M23 12Q8 26 8 38H23Z', '#f3dcc0'),
)

const parasol = piece(
  'Sombrilla',
  'playa',
  90,
  90,
  times(8, (i) => {
    const a = (i * Math.PI) / 4
    const b = ((i + 1) * Math.PI) / 4
    return shape(
      `M45 45L${45 + Math.cos(a) * 42} ${45 + Math.sin(a) * 42}Q${45 + Math.cos((a + b) / 2) * 39} ${45 + Math.sin((a + b) / 2) * 39} ${45 + Math.cos(b) * 42} ${45 + Math.sin(b) * 42}Z`,
      i % 2 ? '#fffaf0' : '#ee6a5f',
    )
  }),
  circle(45, 45, 3, '#b8463f'),
)

const flipflop = piece(
  'Chancla',
  'playa zapato',
  26,
  56,
  shape('M13 2C24 2 25 14 22 28C20 40 24 54 13 54S6 40 4 28C1 14 2 2 13 2Z', '#3f9aa3'),
  shape('M13 10Q22 18 21 30M13 10Q4 18 5 30', 'none', 'stroke="#f9d84a" stroke-width="3" stroke-linecap="round"'),
  circle(13, 10, 2, '#f9d84a'),
)

export const summerTemplates = collection('verano', [
  [
    'atardecer',
    'Atardecer en el mar',
    ({ W, H, X }) => {
      const sea = H * 0.6
      return {
        background: {
          draw:
            `<defs>${fade('sky', ['#f6995c', '#f9bf75', '#fbe0a5'])}${fade('sun', ['#fff0c0', '#fbd36b', '#f48a5a'])}<clipPath id="half"><rect width="${W}" height="${sea}"/></clipPath></defs>` +
            box(0, 0, W, H, 'url(#sky)') +
            `<g clip-path="url(#half)">${circle(X, sea - 6, 34, 'url(#sun)')}${times(4, (i) => box(0, sea - 14 + i * 4.4 - i * i * 0.25, W, 1 + i * 0.35, '#f6995c'))}</g>` +
            waves(W, H, sea, ['#d9604f', '#b8476a', '#8f3a72', '#643168', '#43275a', '#2f1d47'], 13) +
            times(9, (i) =>
              box(X - 14 + ((i * 7) % 12) - i, sea + 4 + i * 5, 24 - i * 2, 1, '#fbe0a5', 0.5, 'opacity=".7"'),
            ),
        },
        layers: [
          img(boat, X + 26, sea - 3, 17),
          txt('El último capítulo\ndel día', X, 33, 13, FONT.playfair, '#7a2d3f', { italic: true, bold: true }),
        ],
      }
    },
  ],
  [
    'limones',
    'Limonada',
    ({ W, H }) => ({
      background: {
        draw:
          box(0, 0, W, H, '#3f7fa6') +
          scatter(
            W,
            H,
            34,
            7,
            (x, y, r, i) =>
              move(leaf(15, 7, '#8fb56f', '#ffffff44'), { x, y, rot: r() * 360 }) +
              (i % 3 === 1
                ? put(slice('#f9d84a', '#fff8dc', '#fbe68a'), x, y, 20, r() * 60)
                : put(yellowLemon, x, y, 29, r() * 360)),
          ) +
          scatter(W, H, 34, 11, (x, y) => circle(x + 17, y + 12, 1.1, '#fff8dc')),
      },
      layers: [],
    }),
  ],
  [
    'maleta',
    'Maleta de verano',
    ({ W, H, X, Y }) => ({
      background: { from: '#fbd9a8', to: '#f6ad8c', angle: 170 },
      layers: [
        stick(cone(['#f7b2bd', '#fdf0cf', '#a9d6c0']), W - 18, 68, 18, 10),
        stick(popsicle('#ee6a5f', '#f6a84e', '#f9d84a'), 18, 70, 15, -12),
        stick(glasses('#26505f', '#3f9aa3'), X, Y + 2, 54, -5),
        stick(book('#3f7fa6', '#2c6184', '#fbe6b5'), 30, Y + 42, 33, -8),
        stick(watermelon(), W - 32, Y + 34, 42, -10),
        stick(shell('#fde3d2', '#e79a83'), W - 26, H - 24, 23, 12),
        stick(starfish('#f0874a', '#fde0bd'), X + 4, H - 25, 22, -14),
        stick(hib, 24, H - 22, 24),
        txt('Modo\nverano', X, 38, 21, FONT.pacifico, '#b23a4a', { lh: 1.05 }),
      ],
    }),
  ],
  [
    'tropical',
    'Selva tropical',
    ({ W, H, X, Y }) => {
      const m = monstera('#3f7f5c', '#8fc39a')
      const dark = monstera('#24584a', '#4f9377')
      const p = palm('#2f6d55', '#4c9470')
      return {
        background: '#f7d9c9',
        layers: [
          img(p, 8, 30, 50, { rot: 140 }),
          img(p, W - 6, H - 28, 52, { rot: -36 }),
          img(dark, W - 12, 22, 58, { rot: 205 }),
          img(dark, 12, H - 18, 60, { rot: 24 }),
          img(m, W - 46, 8, 44, { rot: 165 }),
          img(m, 50, H - 6, 46, { rot: -8 }),
          img(hib, 24, H - 48, 28),
          img(hibiscus('#f9a94a', '#d9702e', '#fff3c4'), W - 24, 50, 26, { rot: 30 }),
          txt('Aquí solo\nse lee', X, Y, 22, FONT.abril, '#24584a', { lh: 1.05 }),
        ],
      }
    },
  ],
  [
    'toalla',
    'Toalla y novela',
    ({ W, H, X, Y }) => {
      const rand = random(2)
      const towelW = 58
      const towel = piece(
        'Toalla',
        'playa',
        towelW,
        108,
        box(0, 0, towelW, 108, '#fffaf0', 2),
        times(7, (i) => box(0, 8 + i * 14, towelW, 7, '#3f9aa3')),
        times(14, (i) => line(`M${2 + i * 4.15} 0v-2.500M${2 + i * 4.15} 108v2.500`, '#fffaf0', 1)),
      )
      return {
        background: {
          draw:
            box(0, 0, W, H, '#f3dcae') +
            times(260, () =>
              circle(rand() * W, rand() * H, 0.25 + rand() * 0.45, rand() > 0.5 ? '#dfc08a' : '#fbeccb'),
            ) +
            `<g transform="translate(0 ${H}) scale(1 -1)">${waves(W, 40, 10, ['#ffffffaa', '#a9dcd9', '#6fc0c2'], -6).replaceAll(`V42H-14Z`, 'V-20H-14Z')}</g>`,
        },
        layers: [
          img(towel, X + 6, Y + 20, towelW, { rot: 11 }),
          img(parasol, 22, Y - 4, 74),
          img(openBook('#b8463f', '#fffdf6', '#8a7a6a'), X + 9, Y + 12, 38, { rot: 11 }),
          img(glasses('#3b2f2a', '#3b2f2a99'), X + 1, Y + 40, 22, { rot: -8 }),
          img(flipflop, W - 22, H - 34, 14, { rot: 24 }),
          img(flipflop, W - 38, H - 28, 14, { rot: 8 }),
          img(starfish('#f0874a', '#fde0bd'), 20, H - 26, 19, { rot: 20 }),
          img(shell('#fde3d2', '#e79a83'), W - 15, Y - 40, 13, { rot: -20 }),
          txt('No molestar:\nestoy en la página 237', X, 25, 12, FONT.caveat, '#26505f', { bold: true, lh: 1 }),
        ],
      }
    },
  ],
  [
    'luciernagas',
    'Noche de luciérnagas',
    ({ W, H, X }) => {
      const rand = random(21)
      return {
        background: {
          draw:
            `<defs>${fade('night', ['#16243f', '#2c4a63', '#5c7f78'])}${glow('fly', '#f9e08a')}</defs>` +
            box(0, 0, W, H, 'url(#night)') +
            times(60, () =>
              circle(rand() * W, rand() * H * 0.55, 0.3 + rand() * 0.5, '#fff8dc', `opacity="${0.4 + rand() * 0.6}"`),
            ) +
            hills(W, H, H - 52, 6, 4, '#25453f') +
            hills(W, H, H - 34, 5, 6, '#183530') +
            grass(W, H - 10, 26, 3, ['#10271f', '#183530', '#1f4238']) +
            times(22, () => {
              const [x, y] = [rand() * W, H * 0.4 + rand() * H * 0.55]
              return circle(x, y, 5, 'url(#fly)') + circle(x, y, 0.8, '#fffbe0')
            }),
        },
        layers: [
          img(jar('#cfe3ef', '#c99a5f', '#f9d96b'), X, H - 48, 42),
          txt('Las mejores historias\nse leen de noche', X, 38, 11.6, FONT.fraunces, '#fbeec2', { italic: true }),
        ],
      }
    },
  ],
  [
    'girasoles',
    'Girasoles',
    ({ W, H, X }) => {
      const big = sunflower('#f7c137', '#e39a24', '#5b3a22')
      const stalk = art(
        40,
        100,
        line('M20 100Q24 50 20 4', '#5f8a4a', 3.4),
        move(leaf(34, 18, '#76a35c', '#4f7a40'), { x: 21, y: 62, rot: 62 }),
        move(leaf(30, 17, '#5f8a4a', '#41683a'), { x: 21, y: 78, rot: -64 }),
      )
      const at: [number, number, number][] = [
        [-44, 66, 40],
        [44, 70, 42],
        [-20, 46, 36],
        [22, 42, 38],
        [0, 78, 50],
      ]
      return {
        background: { from: '#a8d3e6', to: '#e6f1e8', angle: 180 },
        layers: [
          img(cloud('#ffffffcc'), 28, 26, 40),
          img(cloud('#ffffffaa'), W - 24, 52, 32),
          ...at.flatMap(([dx, top, w]) => [
            img(stalk, X + dx, H - top / 2 + 4, 34, { flip: dx > 0 }),
            img(big, X + dx, H - top, w, { rot: dx }),
          ]),
          txt('Busca la luz.\nO un buen libro.', X, 34, 13.8, FONT.playfair, '#2d5468', { bold: true }),
        ],
      }
    },
  ],
  [
    'cerezas',
    'Picnic de cerezas',
    ({ W, H, X, Y }) => {
      const s = 10.5
      const grid =
        times(Math.ceil(W / s / 2) + 1, (i) => box(i * s * 2, 0, s, H, '#d9434f', 0, 'opacity=".5"')) +
        times(Math.ceil(H / s / 2) + 1, (i) => box(0, i * s * 2, W, s, '#d9434f', 0, 'opacity=".5"'))
      const label = art(
        96,
        64,
        box(0, 0, 96, 64, '#fffaf0', 32),
        box(3, 3, 90, 58, 'none', 29, 'stroke="#d9434f" stroke-width="1"'),
      )
      const c = cherries('#b8202e', '#f39aa0', '#4f7a40')
      return {
        background: { draw: box(0, 0, W, H, '#fff6ea') + grid },
        layers: [
          stick(c, 28, 34, 28, -12),
          stick(c, W - 28, H - 34, 30, 10),
          stick(watermelon(), W - 32, 32, 38, 12),
          stick(book('#4f7a40', '#39602f', '#fff3c4'), 30, H - 38, 28, -9),
          img(label, X, Y, 100),
          txt('Merienda\nliteraria', X, Y, 16.5, FONT.pacifico, '#b8202e', { lh: 1.05 }),
        ],
      }
    },
  ],
  [
    'olas',
    'Mar en calma',
    ({ W, H }) => {
      const r = 10.5
      const scale = (x: number, y: number, i: number) =>
        circle(x, y, r, i % 2 ? '#2f7f95' : '#26708a') +
        [0.76, 0.52, 0.28].map((k) => circle(x, y, r * k, 'none', 'stroke="#d9eef0" stroke-width=".75"')).join('') +
        circle(x, y, r - 0.35, 'none', 'stroke="#d9eef0" stroke-width=".9"')
      return {
        background: {
          draw:
            box(0, 0, W, H, '#26708a') +
            times(Math.ceil(H / (r / 2)) + 4, (j) =>
              times(Math.ceil(W / (r * 2)) + 2, (i) => scale(i * r * 2 + (j % 2 ? r : 0), (j * r) / 2 - r, i + j)),
            ),
        },
        layers: [],
      }
    },
  ],
])
