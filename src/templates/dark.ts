import {
  FONT,
  art,
  box,
  circle,
  collection,
  crescent,
  curve,
  fade,
  glow,
  heart,
  img,
  line,
  move,
  piece,
  put,
  random,
  scatter,
  shape,
  star,
  times,
  txt,
} from './kit'
import { leaf, rose } from './plants'
import { card, heartLock, lips, mask, moth, perfume, raven, skull, snakeRose, stick, wine } from './stickers'
import { book, candle, dagger, key } from './things'

const BLACK = '#17111a'
const BLOOD = '#a11f30'
const DARK = '#5e0f1c'
const BONE = '#ecdfd0'
const GOLD = '#d2a653'

const redRose = rose('#a11f30', '#7d1626', '#4a0a15')
const blackRose = rose('#3a3040', '#2a2230', '#6b5c74')
const silver = dagger('#dfe1e8', '#b0b4c2', GOLD, BLOOD)

/** Rosa con tallo y espinas. 50 × 110. */
const stemRose = (a: string, b: string, c: string, green: string) =>
  piece(
    'Rosa con tallo',
    'flor amor espinas san valentin',
    50,
    110,
    line('M25 108Q21 70 25 26', green, 2),
    shape('M23 88l-5 -3l5 -2ZM24 66l5 -3l-5 -2ZM23 50l-5 -3l5 -2Z', green),
    move(leaf(22, 11, green, '#ffffff22'), { x: 23, y: 80, rot: 56 }),
    move(leaf(20, 10, green, '#ffffff22'), { x: 23, y: 62, rot: -58 }),
    put(rose(a, b, c), 25, 22, 42),
  )

/** Brillo rojizo en el centro de una página negra. */
const ember = (W: number, H: number, inner = '#4a1422', outer = BLACK) =>
  `<defs><radialGradient id="ember" r=".75"><stop stop-color="${inner}"/><stop offset="1" stop-color="${outer}"/></radialGradient></defs>` +
  box(0, 0, W, H, 'url(#ember)')

const chain = (W: number, y: number, color: string) =>
  times(Math.ceil(W / 9) + 1, (i) =>
    i % 2
      ? box(i * 9 - 6, y - 1, 12, 2, color, 1)
      : box(i * 9 - 6, y - 3, 12, 6, 'none', 3, `stroke="${color}" stroke-width="1.700"`),
  )

export const darkTemplates = collection('dark', [
  [
    'villano',
    'El villano primero',
    ({ W, H, X, Y }) => ({
      background: {
        draw: ember(W, H, '#5a1a2a') + scatter(W, H, 11, 2, (x, y) => circle(x, y, 0.4, '#ffffff', 'opacity=".13"'), 0),
      },
      layers: [
        stick(skull(BONE, '#c9b8a8', BLOOD, '#6d1220'), X - 2, 48, 46, -4),
        stick(silver, 19, 50, 18, -12),
        stick(heartLock(BLOOD, DARK, '#b9b3bd'), W - 22, 56, 29, 10),
        stick(stemRose('#a11f30', '#7d1626', '#4a0a15', '#3a5242'), W - 20, H - 34, 22, 12),
        stick(card('#a11f30'), X - 4, H - 32, 26, -8),
        stick(candle('#2c2430', '#1d1720'), 24, H - 30, 15, 4),
        txt('Me quedo\ncon el villano', X, Y + 15, 14.5, FONT.abril, BONE, { lh: 1.05 }),
      ],
    }),
  ],
  [
    'serpiente',
    'Rosa y serpiente',
    ({ W, H, X, Y }) => ({
      background: {
        draw:
          box(0, 0, W, H, '#1c2420') +
          box(7, 7, W - 14, H - 14, 'none', 5, `stroke="${GOLD}" stroke-width=".8"`) +
          box(10, 10, W - 20, H - 20, 'none', 3, `stroke="${GOLD}" stroke-width=".3"`) +
          crescent(X, 34, 10, GOLD, -38) +
          [
            [24, 34],
            [W - 24, 34],
            [X - 24, 26],
            [X + 24, 26],
          ]
            .map(([x, y]) => star(x, y, 2.2, GOLD, 4, 0.25))
            .join(''),
      },
      layers: [
        img(snakeRose('#3f8a68', '#c9e6b4', BLOOD, '#6d1220', '#587a62'), X, Y + 4, 54),
        img(redRose, 23, H - 44, 20),
        img(redRose, W - 23, H - 44, 20, { rot: 40 }),
        txt('Bonita y letal', X, H - 21, 12, FONT.playfair, BONE, { italic: true }),
      ],
    }),
  ],
  [
    'mascarada',
    'Baile de máscaras',
    ({ W, H, X, Y }) => ({
      background: {
        draw:
          `<defs>${fade('velvet', ['#3a1030', '#6d1a3a'])}</defs>` +
          box(0, 0, W, H, 'url(#velvet)') +
          times(Math.ceil(W / 14), (i) => box(i * 14, 0, 7, H, '#000', 0, 'opacity=".13"')),
      },
      layers: [
        stick(mask('#241019', GOLD, BLOOD), X, 38, 78, -5),
        stick(wine('#8c1228'), 24, H - 42, 25, -8),
        stick(perfume('#c96a80', GOLD), W - 24, H - 64, 23, 8),
        stick(lips('#c9283e', '#84132a'), W - 30, H - 28, 34, -8),
        stick(key(GOLD, BLOOD), X - 5, H - 29, 11, 24),
        stick(redRose, X, H - 67, 19, 10),
        txt('Sin nombres.\nSin promesas.', X, Y - 7, 13.5, FONT.playfair, '#f6dcc8', { italic: true }),
      ],
    }),
  ],
  [
    'rosas-negras',
    'Rosas negras',
    ({ W, H }) => ({
      background: {
        draw:
          box(0, 0, W, H, '#5e0f1c') +
          scatter(W, H, 25, 3, (x, y, r) =>
            times(3, (k) => move(leaf(19, 9, k % 2 ? '#3f0a14' : '#4c0c18'), { x, y, rot: r() * 360 + k * 120 })),
          ) +
          scatter(W, H, 25, 3, (x, y, r, i) => put(i % 4 === 1 ? redRose : blackRose, x, y, 21 + r() * 6, r() * 360)),
      },
      layers: [],
    }),
  ],
  [
    'cuervo',
    'Ventana gótica',
    ({ W, H, X, Y }) => {
      const pane = `M${X - 36} ${H - 34}V${Y - 14}Q${X - 36} ${Y - 58} ${X} ${Y - 74}Q${X + 36} ${Y - 58} ${X + 36} ${Y - 14}V${H - 34}Z`
      const rand = random(9)
      return {
        background: {
          draw:
            `<defs>${fade('moonlit', ['#2a3355', '#6d6a92', '#c99a9c'])}<clipPath id="pane"><path d="${pane}"/></clipPath></defs>` +
            box(0, 0, W, H, '#1d1720') +
            times(Math.ceil(H / 12), (j) =>
              times(Math.ceil(W / 24) + 1, (i) => box(i * 24 - (j % 2) * 12, j * 12, 23, 11, '#282029', 1)),
            ) +
            `<g clip-path="url(#pane)">${box(0, 0, W, H, 'url(#moonlit)')}${circle(X + 9, Y - 24, 17, '#f6e9d6')}${times(30, () => circle(X - 36 + rand() * 72, Y - 70 + rand() * 80, 0.3 + rand() * 0.5, '#fff'))}${line(
              curve([
                [X - 40, Y + 40],
                [X - 22, Y + 20],
                [X - 8, Y + 14],
                [X + 6, Y + 4],
              ]),
              '#1d1720',
              2,
            )}${line(`M${X - 20} ${Y + 19}L${X - 18} ${Y + 4}M${X - 10} ${Y + 15}L${X + 2} ${Y + 20}`, '#1d1720', 1.2)}</g>` +
            shape(pane, 'none', 'stroke="#0f0b12" stroke-width="5"') +
            shape(pane, 'none', `stroke="${GOLD}" stroke-width=".7"`) +
            line(`M${X} ${Y - 74}V${H - 34}M${X - 36} ${Y - 14}H${X + 36}`, '#0f0b12', 2) +
            box(X - 44, H - 35, 88, 7, '#0f0b12', 1),
        },
        layers: [
          img(raven('#1a151d', '#2c2531', GOLD), X - 12, H - 51, 46),
          img(candle(BONE, '#c9b8a8'), X + 26, H - 48, 13),
          img(redRose, X + 12, H - 40, 12),
          txt('Nunca es solo un capítulo', X, H - 16, 9.4, FONT.garamond, BONE, { italic: true }),
        ],
      }
    },
  ],
  [
    'corazon',
    'Corazón y daga',
    ({ H, X, Y }) => ({
      background: BONE,
      layers: [
        img(redRose, X - 34, Y + 12, 27, { rot: -20 }),
        img(redRose, X + 34, Y + 12, 27, { rot: 20 }),
        img(dagger('#4a4656', '#33303e', '#3b2c30', BLOOD), X, Y + 2, 30),
        img(
          piece(
            'Corazón',
            'amor san valentin',
            80,
            80,
            heart(41, 41, 74, DARK),
            heart(39, 39, 70, BLOOD),
            line('M12 30Q13 16 24 14', '#fff', 3, 'opacity=".45"'),
          ),
          X,
          Y - 4,
          66,
        ),

        img(
          art(
            110,
            30,
            shape('M4 8L22 11V27L4 29L10 18ZM106 8L88 11V27L106 29L100 18Z', '#c9a878'),
            shape('M16 5Q55 -3 94 5V22Q55 14 16 22Z', '#f6e6c8', 'stroke="#3b2c30" stroke-width="1"'),
          ),
          X,
          Y - 3,
          98,
        ),
        txt('hasta el final', X, Y - 6, 9.4, FONT.special, '#3b2c30', { width: 74 }),
        txt('Amor', X, 23, 26, FONT.vibes, BLOOD),
        txt('del que deja marca', X, H - 17, 8.5, FONT.special, '#3b2c30'),
      ],
    }),
  ],
  [
    'advertencias',
    'Advertencias',
    ({ W, H, X, Y }) => {
      const list = [
        'Villano demasiado guapo',
        'Cero arrepentimientos',
        'Rosas con espinas',
        'Decisiones cuestionables',
        'Noches sin dormir',
      ]
      return {
        background: {
          draw:
            box(0, 0, W, H, '#161218') +
            box(8, 8, W - 16, H - 16, 'none', 3, `stroke="${BONE}" stroke-width=".7"`) +
            box(8, 8, W - 16, 30, BONE, 3) +
            box(8, 24, W - 16, 14, BONE) +
            line(`M18 ${H - 40}H${W - 18}`, BONE, 0.5),
        },
        layers: [
          txt('ADVERTENCIAS', X, 24, 13, FONT.special, '#161218', { width: W - 18 }),
          ...list.flatMap((t, i) => [
            img(piece('Corazón', 'amor san valentin', 20, 20, heart(10, 10, 17, BLOOD)), 20, Y - 33 + i * 15.5, 6.5),
            txt(t, 27 + (W - 38) / 2, Y - 32.6 + i * 15.5, 6.5, FONT.special, BONE, { align: 'left', width: W - 38 }),
          ]),
          txt('Continúa bajo tu responsabilidad', X, H - 24, 8.6, FONT.caveat, '#e0707c', {
            bold: true,
            width: W - 18,
          }),
        ],
      }
    },
  ],
  [
    'polilla',
    'Polilla de medianoche',
    ({ W, H, X, Y }) => ({
      background: {
        draw:
          `<defs>${fade('dusk', ['#1c1626', '#3d2a44'])}${glow('halo', '#f3dcb8', 0.5)}</defs>` +
          box(0, 0, W, H, 'url(#dusk)') +
          circle(X, Y - 10, 66, 'url(#halo)') +
          circle(X, Y - 10, 41, '#ecdcc4') +
          circle(X - 16, Y - 24, 7, '#d9c4a8') +
          circle(X + 18, Y + 6, 10, '#d9c4a8') +
          circle(X + 12, Y - 34, 4, '#d9c4a8') +
          scatter(W, H, 19, 6, (x, y, r) =>
            Math.hypot(x - X, y - Y + 10) > 50 ? star(x, y, 0.7 + r() * 1.5, '#f3dcb8', 4, 0.25) : '',
          ),
      },
      layers: [
        img(moth('#4b3444', '#6b4558', GOLD), X, Y - 8, 84),
        img(stemRose('#a11f30', '#7d1626', '#4a0a15', '#465a4c'), 20, H - 36, 26, { rot: 26 }),
        img(stemRose('#a11f30', '#7d1626', '#4a0a15', '#465a4c'), W - 20, H - 36, 26, { rot: -26, flip: true }),
        txt('Siempre hacia\nel peligro', X, H - 27, 12, FONT.playfair, '#f3dcb8', { italic: true, width: 86 }),
      ],
    }),
  ],
  [
    'cadenas',
    'Bajo llave',
    ({ W, H, X, Y }) => ({
      background: {
        draw:
          ember(W, H, '#3a1a3a') +
          [26, H - 13]
            .map(
              (y) =>
                `<g transform="rotate(${y < 50 ? -9 : 7} ${X} ${y})">${move(chain(W + 40, y, '#8f8798'), { x: -20 })}</g>`,
            )
            .join(''),
      },
      layers: [
        stick(heartLock('#b5273a', '#6d1220', '#c9c3cf'), X, Y - 2, 58, -3),
        stick(key(GOLD, BLOOD), W - 21, 48, 14, 20),
        stick(book('#241a28', '#17111a', GOLD, put(redRose, 22.7, 30, 17)), 24, 46, 27, -10),
        txt('Tuyo es el libro.\nMía, la llave.', X, H - 44, 12.5, FONT.playfair, BONE, { italic: true }),
      ],
    }),
  ],
  [
    'amuletos',
    'Amuletos oscuros',
    ({ W, H }) => {
      const set = [
        blackRose,
        silver,
        heartLock(BLOOD, DARK, '#b9b3bd'),
        key(GOLD, BLOOD),
        skull(BONE, '#c9b8a8', BLOOD, '#6d1220'),
        card(BLOOD),
        moth('#6b4558', '#8a6070', GOLD),
      ]
      const size = [20, 8, 16, 7.5, 16, 13, 22]
      return {
        background: {
          draw:
            box(0, 0, W, H, BLACK) +
            scatter(W, H, 28, 7, (x, y, r, i) => put(set[i % 7], x, y, size[i % 7], (r() - 0.5) * 60), 0.1) +
            scatter(W, H, 28, 5, (x, y, r) => star(x + 14, y + 12, 1 + r(), GOLD, 4, 0.25)),
        },
        layers: [],
      }
    },
  ],
])
