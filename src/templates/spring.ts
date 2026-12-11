import {
  FONT,
  art,
  box,
  circle,
  collection,
  fade,
  hills,
  img,
  line,
  move,
  oval,
  piece,
  put,
  random,
  scatter,
  shape,
  times,
  txt,
} from './kit'
import {
  berries,
  blossom,
  daisy,
  eucalyptus,
  grass,
  lavender,
  leaf,
  peony,
  poppy,
  sprig,
  tulip,
  wreath,
} from './plants'
import { stick } from './stickers'
import { bee, book, butterfly, cloud, envelope, openBook, stack } from './things'
import { bird } from './creatures'

const GREEN = '#6f8f63'
const DEEP = '#3f6249'
const INK = '#3d3a36'

const white = daisy('#fffdf6', '#f0b93d')
const pinkDaisy = daisy('#f6b7bd', '#f6d774')
const cherry = blossom('#f9cfd8', '#e88aa2', '#b9486a')
const cherryDeep = blossom('#f3a9bc', '#d9627f', '#94304f')

/** Rama de cerezo que cruza la página desde la derecha. */
const branch = () => {
  const rand = random(8)
  const spots = [
    [132, 22],
    [116, 30],
    [98, 26],
    [84, 40],
    [70, 36],
    [58, 50],
    [44, 48],
    [30, 62],
    [104, 48],
    [90, 58],
    [122, 46],
    [74, 54],
    [50, 64],
    [20, 70],
    [110, 12],
    [64, 24],
  ]
  return art(
    140,
    90,
    line(
      'M142 18Q104 34 80 42T18 70M104 34Q98 48 88 60M62 47Q54 34 62 22M120 27Q112 18 110 10M44 56Q48 64 52 66',
      '#6b4a3f',
      2.6,
    ),
    spots.map(([x, y], i) => put(i % 3 ? cherry : cherryDeep, x, y, 15 + rand() * 8, rand() * 70)).join(''),
    [
      [12, 74],
      [36, 74],
      [78, 66],
      [96, 70],
    ]
      .map(([x, y]) => circle(x, y, 2.6, '#e88aa2'))
      .join(''),
  )
}

const umbrella = piece(
  'Paraguas',
  'lluvia',
  100,
  110,
  line('M50 14V92a8 8 0 0 1-16 0', '#7a5240', 3),
  shape(
    'M4 56C6 26 26 12 50 12S94 26 96 56Q88 48 81 56Q73 48 66 56Q58 48 50 56Q42 48 34 56Q27 48 19 56Q12 48 4 56Z',
    '#e98a94',
  ),
  shape('M34 56Q34 26 50 12Q66 26 66 56Q58 48 50 56Q42 48 34 56Z', '#f6b7bd'),
  shape('M50 12C26 12 6 26 4 56Q12 48 19 56Q22 28 50 12Z', '#f6b7bd'),
  line('M50 12V6', '#7a5240', 3),
)

const wateringCan = piece(
  'Regadera',
  'jardin flores',
  100,
  76,
  line('M66 24C96 18 100 56 68 60', '#4f8a8b', 5),
  shape('M28 46L8 26L3 30L26 62Z', '#4f8a8b'),
  shape('M12 18L-1 31L4 35L17 22Z', '#3c6e70'),
  box(26, 28, 44, 44, '#63a3a3', 5),
  box(26, 62, 44, 10, '#4f8a8b', 4),
  shape('M34 28Q48 4 62 28', 'none', 'stroke="#4f8a8b" stroke-width="5"'),
  put(white, 48, 47, 20),
)

export const springTemplates = collection('primavera', [
  [
    'cerezo',
    'Bajo el cerezo',
    ({ W, H, X }) => ({
      background: { from: '#fdf3ee', to: '#f6dbe0', angle: 180 },
      layers: [
        img(branch(), W - 63, 44, 140),
        img(
          art(
            80,
            70,
            times(13, (i) => oval((i * 37) % 76, (i * 23) % 66, 2.6, 1.5, i % 2 ? '#f3a9bc' : '#f9cfd8', i * 41)),
          ),
          X,
          H - 62,
          100,
        ),
        txt('Un capítulo\nbajo el cerezo', X, H - 38, 15, FONT.playfair, '#7d2f48', { italic: true }),
      ],
    }),
  ],
  [
    'jardin',
    'Jardín lector',
    ({ W, H, X, Y }) => ({
      background: '#cfdcc0',
      layers: [
        stick(tulip('#e9717b', '#cf5360', '#f6a3a6', GREEN, DEEP), 24, H - 46, 25, -8),
        stick(tulip('#f2b63c', '#d99722', '#fad57a', GREEN, DEEP), W - 19, 62, 21, 10),
        stick(wateringCan, W - 40, H - 34, 52, 4),
        stick(stack(['#8c4a6b', '#e9a23c', '#3f6f6b']), X + 2, Y + 16, 58, -3),
        stick(bee(), 34, 70, 17, -12),
        stick(butterfly('#e98a94', '#f6c7a8', '#8c4a6b'), W - 42, Y - 18, 20, 14),
        stick(white, 22, 28, 22),
        stick(pinkDaisy, X + 2, H - 24, 18),
        txt('Florece\na tu ritmo', X + 2, 40, 17, FONT.dancing, '#33523d', { bold: true, lh: 1 }),
      ],
    }),
  ],
  [
    'margaritas',
    'Campo de margaritas',
    ({ W, H }) => ({
      background: {
        draw:
          box(0, 0, W, H, '#8fae86') +
          scatter(
            W,
            H,
            25,
            4,
            (x, y, r, i) =>
              move(leaf(13, 5, '#6f9168'), { x, y, rot: r() * 360 }) +
              move(leaf(11, 5, '#7c9d74'), { x, y, rot: r() * 360 }) +
              put(i % 5 === 2 ? pinkDaisy : white, x, y, 17 + r() * 8, r() * 60),
          ),
      },
      layers: [],
    }),
  ],
  [
    'corona',
    'Corona silvestre',
    ({ X, Y }) => {
      const stem = (c: string) => leaf(24, 8, c, '#ffffff55')
      const flower = (a: typeof white, w: number) => put(a, 0, -6, w)
      return {
        background: '#fbf4e6',
        layers: [
          img(
            wreath(
              43,
              [
                stem('#8fae86'),
                stem('#5f8260'),
                flower(peony('#f3b6b0', '#ee9c98', '#f8d2c6', '#e9b23c'), 21),
                stem('#a9bf95'),
                stem('#6f9168'),
                flower(white, 15),
                stem('#8fae86'),
                flower(daisy('#b9a3d6', '#f0d06a'), 13),
              ],
              32,
              5,
            ),
            X,
            Y,
            122,
          ),
          txt('Primavera\nentre\npáginas', X, Y, 16.5, FONT.dancing, '#4d6b4c', { bold: true, lh: 1 }),
        ],
      }
    },
  ],
  [
    'libro-en-flor',
    'Libro en flor',
    ({ W, H, X }) => {
      const ground = H - 42
      const stems: [Parameters<typeof img>[0], number, number, number, number][] = [
        [lavender('#9a82c4', '#b9a3d6', GREEN), -30, 52, 14, -18],
        [poppy('#e8604c', '#c9443a', GREEN), -17, 60, 26, -9],
        [sprig('#7fa06e', DEEP), 2, 72, 28, 0],
        [tulip('#f2a54a', '#dd8930', '#f9c67c', GREEN, DEEP), 17, 58, 24, 10],
        [eucalyptus('#9dbb9d', '#83a88a', '#5f8260'), 33, 50, 20, 22],
        [poppy('#f3a9bc', '#e0809a', GREEN), -2, 46, 24, -3],
      ]
      return {
        background: '#dfeaf0',
        layers: [
          ...stems.map(([a, x, h, w, r]) => img(a, X + x, ground - h * 0.62, w, { rot: r })),
          img(openBook('#8c4a6b', '#fffaf0', '#8a7a6a'), X, ground + 6, Math.min(W - 18, 110)),
          img(butterfly('#f2b63c', '#f7d58a', '#8c5a20'), W - 18, 62, 15, { rot: 18 }),
          txt('Los libros\ntambién florecen', X, 31, 14.5, FONT.playfair, '#3d5a6b', { italic: true }),
        ],
      }
    },
  ],
  [
    'lavanda',
    'Campo de lavanda',
    ({ W, H, X }) => {
      const horizon = H * 0.5
      const rand = random(3)
      const rows = times(13, (i) => {
        const k = (i - 6) / 6
        const bottom = X + k * W * 1.7
        const top = X + k * W * 0.34
        return shape(
          `M${top - 1.2} ${horizon + 4}L${top + 1.2} ${horizon + 4}L${bottom + 12} ${H + 2}H${bottom - 12}Z`,
          i % 2 ? '#8069b3' : '#9a82c8',
        )
      })
      const tufts = times(150, () => {
        const t = rand() ** 0.7
        const y = horizon + 8 + t * (H - horizon)
        return oval(
          rand() * W,
          y,
          0.8 + t * 1.8,
          1.4 + t * 3.4,
          rand() > 0.5 ? '#b9a3dd' : '#6b549e',
          0,
          'opacity=".8"',
        )
      })
      return {
        background: {
          draw:
            `<defs>${fade('sky', ['#f7c59f', '#fbe3c0', '#f3c6cf'])}</defs>` +
            box(0, 0, W, H, 'url(#sky)') +
            circle(X, horizon - 10, 17, '#fff3d6') +
            put(cloud('#ffffff88'), 24, 18, 30) +
            put(cloud('#ffffff66'), W - 22, 62, 26) +
            hills(W, H, horizon - 5, 6, 12, '#a88bb8') +
            hills(W, H, horizon + 2, 3, 5, '#8a9a78') +
            box(0, horizon + 4, W, H, '#5d4a8c') +
            rows +
            tufts,
        },
        layers: [txt('Campo adentro,\nlibro en mano', X, 34, 14, FONT.fraunces, '#5b3f66', { italic: true })],
      }
    },
  ],
  [
    'cartas',
    'Correo de abril',
    ({ W, H, X, Y }) => ({
      background: {
        draw: box(0, 0, W, H, '#fbe6d8') + times(Math.ceil(W / 12), (i) => box(i * 12, 0, 6, H, '#f9dccb')),
      },
      layers: [
        stick(envelope('#fffaf0', '#f3ddc4', '#d9606c'), X, Y - 12, 74, -5),
        stick(sprig('#7fa06e', DEEP), 19, Y + 4, 20, -20),
        stick(peony('#f3b6b0', '#ee9c98', '#f8d2c6', '#e9b23c'), 30, Y + 22, 28),
        stick(white, 47, Y + 32, 17),
        stick(bird('#7fb0c9', '#5688a3', '#f7d3b0'), W - 32, Y - 48, 30, -4, true),
        stick(berries('#d9606c', DEEP), W - 26, Y + 20, 16, 14),
        stick(book('#5688a3', '#3f6b84', '#fbe6d8'), W - 28, H - 32, 26, 9),
        txt('Con amor,\nabril', 42, H - 25, 15, FONT.dancing, '#a23f4e', { bold: true, width: 80, lh: 1, rot: -4 }),
      ],
    }),
  ],
  [
    'lluvia',
    'Lluvia de flores',
    ({ W, H, X }) => ({
      background: {
        draw:
          box(0, 0, W, H, '#bcd5da') +
          scatter(W, H * 0.62, 15, 6, (x, y, r) =>
            line(`M${x} ${y}l-1.600 6`, '#e6f1f2', 0.8, `opacity="${0.4 + r() * 0.5}"`),
          ) +
          hills(W, H, H - 24, 4, 9, '#8fae86') +
          grass(W, H - 14, 13, 2, ['#6f9168', '#7fa06e', '#5f8260']) +
          box(0, H - 14, W, 16, '#6f9168') +
          times(Math.ceil(W / 12), (i) => put(i % 2 ? white : pinkDaisy, i * 12 + 5, H - 11 + (i % 3) * 2.6, 9)),
      },
      layers: [
        img(umbrella, X, H - 64, 82, { rot: 8 }),
        img(cherry, X - 34, H - 102, 13),
        img(cherryDeep, X + 34, H - 108, 11, { rot: 30 }),
        txt('Que llueva.\nTengo un libro.', X, 34, 15.5, FONT.abril, '#33606a'),
      ],
    }),
  ],
  [
    'mariposas',
    'Cuaderno de mariposas',
    ({ W, H, X }) => {
      const colors: [string, string, string][] = [
        ['#5f86a0', '#9cc0cf', '#26405a'],
        ['#e9a23c', '#f6cf7c', '#8c4a20'],
        ['#b5607c', '#e9a3b2', '#6b2540'],
        ['#6f8f63', '#b7cb9c', '#34502f'],
        ['#8a73a8', '#c5b4dc', '#473366'],
        ['#d96c4a', '#f3b08c', '#7a2d18'],
      ]
      const names = ['Aurora', 'Ámbar', 'Camelia', 'Musgo', 'Lila', 'Coral']
      const dy = (H - 60) / 3
      return {
        background: {
          draw:
            box(0, 0, W, H, '#f4ead4') +
            box(6, 6, W - 12, H - 12, 'none', 4, 'stroke="#a88a5c" stroke-width=".7"') +
            box(7.5, 7.5, W - 15, H - 15, 'none', 3, 'stroke="#a88a5c" stroke-width=".3"'),
        },
        layers: [
          txt('Mariposas en el estómago', X, 23, 9.5, FONT.garamond, INK, { italic: true }),
          ...colors.map(([a, b, c], i) =>
            img(butterfly(a, b, c), X + (i % 2 ? 1 : -1) * W * 0.22, 52 + Math.floor(i / 2) * dy, 34),
          ),
          ...names.map((n, i) =>
            txt(n, X + (i % 2 ? 1 : -1) * W * 0.22, 52 + Math.floor(i / 2) * dy + 17, 5.8, FONT.garamond, '#7a6444', {
              italic: true,
              width: 50,
            }),
          ),
        ],
      }
    },
  ],
])
