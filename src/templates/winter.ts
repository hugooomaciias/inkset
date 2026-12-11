import {
  FONT,
  box,
  circle,
  collection,
  crescent,
  fade,
  heart,
  hills,
  img,
  line,
  move,
  peaks,
  piece,
  put,
  random,
  scatter,
  shape,
  star,
  times,
  txt,
} from './kit'
import { berries, eucalyptus, fir, forest, holly, leaf, wreath } from './plants'
import { stick } from './stickers'
import { book, candle, lights, mug, snowflake, stack, steam } from './things'
import { cabin, catSleep, penguin } from './creatures'

const SNOW = '#f6f9fc'
const NAVY = '#1f3350'
const RED = '#b5323a'

const hollyArt = holly('#3f7a5a', '#285642', '#c9323c')
const snowyFir = fir('#3f7367', '#2f5d55', '#5b3a2c', SNOW)

const snowfall = (W: number, H: number, n: number, seed: number) => {
  const rand = random(seed)
  return times(n, () =>
    circle(rand() * W, rand() * H, 0.4 + rand() * 1.1, '#fff', `opacity="${(0.5 + rand() * 0.5).toFixed(2)}"`),
  )
}

const mitten = (color: string, cuff: string) =>
  piece(
    'Manopla',
    'guante frio ropa',
    50,
    60,
    shape('M12 44V20Q12 4 26 4T40 20V24Q50 18 49 28Q47 38 38 44Z', color),
    box(9, 42, 33, 14, cuff, 4),
    times(6, (i) => line(`M${13 + i * 5} 44V54`, '#00000018', 1)),
    put(snowflake('#fff', 0, 1.8), 25, 24, 20),
  )

const gingerbread = (kind: number) =>
  kind === 0
    ? piece(
        'Galleta de jengibre',
        'navidad comida dulce',
        50,
        60,
        circle(25, 13, 11, '#b8733d'),
        shape(
          'M16 20H34L48 27Q50 34 43 35L35 33L40 52Q38 59 31 57L25 44L19 57Q12 59 10 52L15 33L7 35Q0 34 2 27Z',
          '#b8733d',
          'stroke="#b8733d" stroke-width="2" stroke-linejoin="round"',
        ),
        circle(21, 12, 1.3, '#fff') + circle(29, 12, 1.3, '#fff'),
        line('M20 16Q25 20 30 16M5 30Q8 28 8 33M45 30Q42 28 42 33M13 50Q16 48 19 52M37 50Q34 48 31 52', '#fff', 1.3),
        circle(25, 27, 1.8, '#d63a3f') + circle(25, 34, 1.8, '#3f7a5a'),
      )
    : kind === 1
      ? piece(
          'Galleta de jengibre',
          'navidad comida dulce',
          50,
          50,
          heart(25, 25, 46, '#b8733d'),

          move(line('M-12 -6Q-6 -11 0 -4Q6 -11 12 -6M-8 4Q0 12 8 4', '#fff', 1.5), { x: 25, y: 23 }),
        )
      : piece(
          'Galleta de jengibre',
          'navidad comida dulce',
          50,
          50,
          star(25, 26, 24, '#b8733d', 5, 0.55),
          times(5, (i) =>
            circle(
              25 + Math.cos((i * 72 - 90) * 0.01745) * 13,
              26 + Math.sin((i * 72 - 90) * 0.01745) * 13,
              1.5,
              '#fff',
            ),
          ),
          circle(25, 26, 2.2, '#d63a3f'),
        )

/** Jersey de punto a partir de un dibujo de cuadros. Cada letra es un color. */
function knit(W: number, H: number, rows: string[], colors: Record<string, string>) {
  const s = 2.9
  const h = 2.5
  const cols = Math.ceil(W / s) + 1
  const paths: Record<string, string> = {}
  const offset = Math.floor((cols - 1) / 2)
  for (let r = 0; r < Math.ceil(H / h) + 1; r++) {
    const row = rows[r % rows.length]
    for (let c = 0; c < cols; c++) {
      const n = row.length
      const ch = row[(((c - offset + Math.floor(n / 2)) % n) + n) % n]
      const x = W / 2 + (c - offset - 0.5) * s
      const y = r * h
      paths[ch] =
        (paths[ch] ?? '') +
        `M${x.toFixed(2)} ${y.toFixed(2)}l1.450 1.500v2.200l-1.450-1.500zm2.900 0l-1.450 1.500v2.200l1.450-1.500z`
    }
  }
  return (
    box(0, 0, W, H, colors.shadow) +
    Object.entries(paths)
      .map(([ch, d]) => shape(d, colors[ch]))
      .join('')
  )
}

const SWEATER = [
  '..............',
  '..............',
  'w.w.w.w.w.w.w.',
  '.w.w.w.w.w.w.w',
  '..............',
  'rrrrrrrrrrrrrr',
  '..............',
  '..ww......ww..',
  '.wwww....wwww.',
  '.wwwww..wwwww.',
  '.wwwwwwwwwwww.',
  '..wwwwwwwwww..',
  '...wwwwwwww...',
  '....wwwwww....',
  '.....wwww.....',
  '......ww......',
  '..............',
  'rrrrrrrrrrrrrr',
  '..............',
  '.w.w.w.w.w.w.w',
  'w.w.w.w.w.w.w.',
  '..............',
  '..............',
  'g......g......',
  'gg....ggg....g',
  'ggg..ggggg..gg',
  'gg....ggg....g',
  'ggg..ggggg..gg',
  'gggggggggggggg',
  'g......g......',
  '..............',
]

export const winterTemplates = collection('invierno', [
  [
    'cabana',
    'Cabaña en la nieve',
    ({ W, H, X }) => ({
      background: {
        draw:
          `<defs>${fade('night', ['#16243f', '#2f4d73', '#8fa9c4'])}</defs>` +
          box(0, 0, W, H, 'url(#night)') +
          crescent(W - 24, 24, 8, '#fbeec2', 10) +
          peaks(W, H, H * 0.62, 34, 5, '#5f7ba0') +
          forest(W, H * 0.72, 38, 8, 4, '#35557a') +
          box(0, H * 0.71, W, H, '#dfe9f3') +
          forest(W, H * 0.77, 30, 15, 9, '#23405f') +
          hills(W, H, H * 0.75, 4, 3, '#e6eef6') +
          hills(W, H, H * 0.88, 4, 8, SNOW) +
          snowfall(W, H, 120, 3),
      },
      layers: [
        img(cabin('#9c5f3c', '#5e3522', SNOW, '#f9cf6b'), X + 4, H * 0.74, 62),
        img(snowyFir, 18, H * 0.76, 34),
        img(snowyFir, W - 14, H * 0.8, 30),
        txt('Quédate en casa\ny lee', X, 50, 15, FONT.playfair, '#fbeec2', { italic: true }),
      ],
    }),
  ],
  [
    'jersey',
    'Jersey de punto',
    ({ W, H }) => ({
      background: {
        draw: knit(W, H, SWEATER, { '.': '#8c2f39', w: '#fbf1e0', r: '#e0a94a', g: '#2f5d50', shadow: '#5e1c26' }),
      },
      layers: [],
    }),
  ],
  [
    'chocolate',
    'Chocolate caliente',
    ({ W, H, X, Y }) => ({
      background: {
        draw:
          box(0, 0, W, H, '#a9c3d1') +
          scatter(W, H, 30, 4, (x, y, r, i) =>
            put(snowflake('#ffffff', i), x, y, 10 + r() * 6, r() * 60).replace('<g ', '<g opacity=".55" '),
          ),
      },
      layers: [
        stick(
          mug(
            RED,
            '#8f222b',
            '#6b3f2a',
            [
              [14, 5],
              [22, 3.4],
              [31, 4],
              [38, 6],
            ]
              .map(([x, y]) => box(x - 4, y - 3, 7.4, 6, '#fffaf2', 2))
              .join('') + put(snowflake('#fff', 0, 2), 20, 25, 20),
          ),
          X,
          Y + 6,
          72,
          -3,
        ),
        img(steam('#ffffff'), X - 8, Y - 32, 26),
        stick(mitten('#2f5d50', '#f3e3c8'), 24, H - 34, 27, -14),
        stick(book('#e0a94a', '#bd8730', '#fff6e0'), W - 26, H - 36, 29, 10),
        stick(hollyArt, X, H - 24, 28, 4),
        stick(gingerbread(0), W - 22, Y - 34, 22, 14),
        stick(gingerbread(2), 22, Y - 30, 20, -10),
        txt('Calor de hogar', X, 28, 15, FONT.pacifico, '#7a2430'),
      ],
    }),
  ],
  [
    'copos',
    'Copos de nieve',
    ({ W, H }) => ({
      background: {
        draw:
          box(0, 0, W, H, NAVY) +
          scatter(W, H, 27, 8, (x, y, r, i) =>
            put(snowflake(i % 2 ? '#ffffff' : '#b9d3e6', i), x, y, 14 + r() * 11, r() * 60),
          ) +
          scatter(W, H, 27, 3, (x, y, r) => circle(x + 13, y + 11, 0.6 + r() * 0.9, '#dbe8f3')),
      },
      layers: [],
    }),
  ],
  [
    'corona',
    'Felices lecturas',
    ({ X, Y }) => ({
      background: '#f4ecdf',
      layers: [
        img(
          wreath(
            43,
            [
              leaf(26, 8, '#3f7a5a', '#ffffff44'),
              put(hollyArt, 0, -8, 30),
              leaf(25, 7, '#2f5d50', '#ffffff44'),
              put(eucalyptus('#8fb0a0', '#7c9f90', '#5f8072'), 0, -14, 13),
              put(berries('#c9323c', '#5b3a2c'), 0, -9, 13),
            ],
            35,
            3,
          ),
          X,
          Y,
          124,
        ),
        txt('Felices\nlecturas', X, Y, 18, FONT.dancing, '#8c2430', { bold: true, lh: 1.05 }),
      ],
    }),
  ],
  [
    'pinguino',
    'Pingüino lector',
    ({ W, H, X }) => ({
      background: {
        draw:
          `<defs>${fade('ice', ['#7fb0cf', '#cfe3ef'])}</defs>` +
          box(0, 0, W, H, 'url(#ice)') +
          peaks(W, H, H - 52, 30, 11, '#a9cbe0') +
          hills(W, H, H - 34, 4, 5, '#eaf2f8') +
          hills(W, H, H - 16, 3, 2, '#ffffff') +
          snowfall(W, H, 90, 5),
      },
      layers: [
        img(snowyFir, 18, H - 48, 30),
        img(snowyFir, W - 16, H - 52, 34),
        img(penguin('#2c3550', RED, '#e0a94a'), X, H - 54, 64),
        txt('Hace frío fuera', X, 28, 14.5, FONT.abril, '#23405f'),
        txt('y dentro quedan 12 capítulos', X, 44, 8, FONT.nunito, '#23405f', { bold: true }),
      ],
    }),
  ],
  [
    'arbol-de-libros',
    'Árbol de libros',
    ({ W, H, X }) => {
      const colors = [
        '#2f5d50',
        '#3f7a5a',
        '#8c2f39',
        '#2f5d50',
        '#e0a94a',
        '#4c8a69',
        '#b5323a',
        '#2f5d50',
        '#3f7a5a',
        '#e0a94a',
        '#8c2f39',
      ]
      const tall = 9
      const pile = piece(
        'Árbol de libros',
        'navidad lectura leer',
        100,
        colors.length * tall + 22,
        star(50, 11, 11, '#f3c14e', 5, 0.45),
        colors
          .map((c, i) => {
            const w = 20 + i * 7.2
            const x = 50 - w / 2 + ((i * 5) % 7) - 3
            const y = 21 + i * tall
            return (
              box(x, y, w, tall, c, 1.5) +
              box(x + w - 7, y + 1.5, 7, tall - 3, '#f8efd9') +
              line(`M${x + 5} ${y + 1}v7M${x + 7.5} ${y + 1}v7`, '#fff6e0', 0.7, 'opacity=".8"')
            )
          })
          .join(''),
        line('M44 34Q52 42 64 38M34 60Q52 74 74 62M24 88Q52 104 84 90M18 112Q50 124 88 112', '#fbeec2', 0.6),
        [
          [50, 40],
          [62, 39],
          [40, 66],
          [56, 70],
          [72, 64],
          [32, 94],
          [48, 99],
          [66, 98],
          [82, 91],
          [30, 116],
          [52, 120],
          [74, 117],
        ]
          .map(([x, y]) => circle(x, y, 3.4, '#fbe08a', 'opacity=".35"') + circle(x, y, 1.6, '#fff3c4'))
          .join(''),
      )
      return {
        background: {
          draw: box(0, 0, W, H, '#f1e2cf') + box(0, H - 26, W, 26, '#d9bd98') + box(0, H - 26, W, 1.2, '#c9a67c'),
        },
        layers: [
          img(pile, X, H - 73, 88),
          img(catSleep('#e0a064', '#fbe9d2', '#a5652e'), 30, H - 18, 34),
          img(lights(W, 8, 11, '#5b4a44', ['#e0a94a', '#b5323a', '#3f7a5a']), X, 9, W),
          txt('Todo lo que quiero\nson libros', X, 33, 11, FONT.lora, '#7a2430', { italic: true }),
        ],
      }
    },
  ],
  [
    'aurora',
    'Aurora boreal',
    ({ W, H, X }) => {
      const rand = random(44)
      const veil = (y: number, i: number) =>
        shape(
          `M-5 ${y}C${W * 0.25} ${y - 34} ${W * 0.45} ${y + 30} ${W * 0.7} ${y - 8}S${W} ${y - 26} ${W + 5} ${y - 14}V${y - 64}C${W * 0.8} ${y - 60} ${W * 0.6} ${y - 30} ${W * 0.4} ${y - 44}S${W * 0.1} ${y - 70} -5 ${y - 50}Z`,
          `url(#v${i})`,
          `filter="url(#soft)" opacity=".85" `,
        )
      const veils = ['#5fe0b0', '#4cc3d9', '#a97be0']
      return {
        background: {
          draw:
            `<defs>${fade('night', ['#0d1730', '#173353', '#2f5d73'])}<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>${veils.map((c, i) => fade(`v${i}`, [`${c}00`, `${c}bb`, `${c}10`])).join('')}</defs>` +
            box(0, 0, W, H, 'url(#night)') +
            times(110, () =>
              circle(
                rand() * W,
                rand() * H * 0.7,
                0.2 + rand() * 0.6,
                '#fff',
                `opacity="${(0.4 + rand() * 0.6).toFixed(2)}"`,
              ),
            ) +
            veil(78, 2) +
            veil(98, 0) +
            veil(116, 1) +
            peaks(W, H, H * 0.8, 30, 13, '#1d3a52') +
            forest(W, H * 0.92, 40, 7, 3, '#0f2233') +
            box(0, H * 0.91, W, H, '#0f2233'),
        },
        layers: [txt('Bajo el mismo cielo', X, H - 17, 11, FONT.playfair, '#d9f3ea', { italic: true })],
      }
    },
  ],
  [
    'vela',
    'Noche de velas',
    ({ W, H, X }) => ({
      background: {
        draw:
          `<defs><radialGradient id="warm" cy=".62" r=".7"><stop stop-color="#5a7a6a"/><stop offset="1" stop-color="#1f3d38"/></radialGradient></defs>` +
          box(0, 0, W, H, 'url(#warm)') +
          scatter(W, H * 0.8, 22, 5, (x, y, r, i) =>
            i % 3 ? circle(x, y, 0.5 + r() * 0.5, '#f3dca0') : star(x, y, 1.8 + r(), '#f3dca0', 4, 0.25),
          ) +
          box(0, H - 24, W, 24, '#4a2c22') +
          box(0, H - 24, W, 1.5, '#6b4332'),
      },
      layers: [
        img(stack(['#8c2f39', '#e9dcc0', '#3f7a5a']), X + 6, H - 38, 66),
        img(candle('#fbf1e0', '#ead6b4'), X + 2, H - 77, 20),
        img(candle('#e9c9a8', '#d1a67e'), 24, H - 41, 17),
        img(hollyArt, W - 22, H - 27, 26, { rot: 8 }),
        txt('Una página más\ny apago la luz', X, 40, 15, FONT.garamond, '#fbe6b5', { italic: true }),
      ],
    }),
  ],
])
