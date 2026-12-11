import {
  FONT,
  around,
  art,
  box,
  circle,
  collection,
  crescent,
  fade,
  glow,
  hills,
  img,
  line,
  move,
  oval,
  peaks,
  piece,
  put,
  random,
  round,
  scatter,
  shape,
  star,
  times,
  txt,
} from './kit'
import { forest, grass, mushroom, sprig, tallMushroom } from './plants'
import { crown, crystalBall, moth, stick, sword } from './stickers'
import { book, candle, castle, crystal, feather, key, openBook, potion, sparkles, sunFace } from './things'
import { dragon } from './creatures'

const GOLD = '#e3b95f'
const NAVY = '#172243'
const PALE = '#f6e6c0'

const stars = (W: number, H: number, n: number, seed: number, color = PALE) => {
  const rand = random(seed)
  return times(n, (i) =>
    i % 5
      ? circle(rand() * W, rand() * H, 0.25 + rand() * 0.55, color, `opacity="${round(0.4 + rand() * 0.6)}"`)
      : star(rand() * W, rand() * H, 1 + rand() * 1.6, color, 4, 0.22),
  )
}

/** Luna de una fase: `lit` va de -1 (menguante) a 1 (creciente); 0 es llena. */
const phase = (x: number, y: number, r: number, lit: number, light: string, dark: string) => {
  if (lit === 0)
    return (
      circle(x, y, r, light) +
      circle(x - r * 0.3, y - r * 0.2, r * 0.18, dark, 'opacity=".15"') +
      circle(x + r * 0.3, y + r * 0.3, r * 0.25, dark, 'opacity=".15"')
    )
  const side = lit > 0 ? 1 : -1
  const k = Math.abs(lit)
  return (
    circle(x, y, r, dark) +
    shape(
      `M${x} ${y - r}A${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${x} ${y + r}A${round(r * Math.abs(1 - k * 2) + 0.01)} ${r} 0 0 ${k > 0.5 === side > 0 ? 1 : 0} ${x} ${y - r}Z`,
      light,
    ) +
    circle(x, y, r, 'none', `stroke="${light}" stroke-width=".4"`)
  )
}

/** Marco dorado de doble línea con adornos en las esquinas. */
const frame = (W: number, H: number, color: string) =>
  box(6, 6, W - 12, H - 12, 'none', 5, `stroke="${color}" stroke-width="1"`) +
  box(8.5, 8.5, W - 17, H - 17, 'none', 3, `stroke="${color}" stroke-width=".4"`) +
  [
    [13, 13],
    [W - 13, 13],
    [13, H - 13],
    [W - 13, H - 13],
  ]
    .map(([x, y]) => star(x, y, 3.2, color, 4, 0.3))
    .join('')

const mountain = (x: number, y: number, s: number) =>
  move(shape('M0 0L9 -15L18 0Z', '#e6cf9c') + line('M0 0L9 -15L18 0M9 -15L11.500 -8L9.500 -5L12 0', '#6b4a2c', 0.8), {
    x,
    y,
    s,
  })
const pine = (x: number, y: number) =>
  line(`M${x} ${y}v-3`, '#6b4a2c', 0.6) +
  shape(`M${x} ${y - 9}l2.600 6.500h-5.200Z`, '#8a9a68', 'stroke="#6b4a2c" stroke-width=".5"')

export const fantasyTemplates = collection('fantasia', [
  [
    'fases',
    'Fases de la luna',
    ({ W, H, X, Y }) => {
      const lit = [0.15, 0.5, 0.82, 0, -0.82, -0.5, -0.15]
      return {
        background: {
          draw:
            `<defs>${fade('night', ['#101935', '#26305c'])}</defs>` +
            box(0, 0, W, H, 'url(#night)') +
            stars(W, H, 90, 4) +
            frame(W, H, GOLD),
        },
        layers: [
          img(
            art(
              110,
              60,
              lit
                .map((l, i) => {
                  const a = ((i - 3) / 3) * 1.05
                  return phase(
                    55 + Math.sin(a) * 46,
                    52 - Math.cos(a) * 34,
                    i === 3 ? 10 : 6.2 - Math.abs(i - 3) * 0.5,
                    l,
                    PALE,
                    '#2f3a68',
                  )
                })
                .join(''),
            ),
            X,
            Y - 42,
            100,
          ),
          img(moth('#c99a4a', '#a8782f', '#fff3cf'), X, Y - 6, 44),
          img(sprig(GOLD, GOLD, { pairs: 6, size: 14, wide: 5 }), X - 29, Y + 62, 20, { rot: 62 }),
          img(sprig(GOLD, GOLD, { pairs: 6, size: 14, wide: 5 }), X + 29, Y + 62, 20, { rot: -62, flip: true }),
          txt('Leo hasta que\nsale el sol', X, Y + 32, 12.5, FONT.playfair, PALE, { italic: true }),
        ],
      }
    },
  ],
  [
    'castillo',
    'El castillo del dragón',
    ({ W, H, X }) => ({
      background: {
        draw:
          `<defs>${fade('sky', ['#2b2152', '#7a4a86', '#f09a8a'])}</defs>` +
          box(0, 0, W, H, 'url(#sky)') +
          stars(W, H * 0.45, 46, 8, '#ffe9d0') +
          circle(X + 16, 72, 27, '#ffe9d0') +
          peaks(W, H, H * 0.74, 42, 3, '#8a5590') +
          peaks(W, H, H * 0.82, 32, 9, '#5d3d78') +
          shape(
            `M${X - 44} ${H}Q${X - 34} ${H - 40} ${X - 20} ${H - 48}H${X + 22}Q${X + 38} ${H - 38} ${X + 48} ${H}Z`,
            '#33234f',
          ) +
          forest(W, H - 6, 30, 9, 6, '#241938') +
          box(0, H - 7, W, 8, '#241938'),
      },
      layers: [
        img(castle('#4c3870', '#3b2a5c', '#241938', '#f9cf6b'), X, H - 77, 62),
        img(dragon('#241938', '#463160'), X - 22, 62, 54),
        txt('Aquí hay dragones', X, 24, 13, FONT.fraunces, '#ffe9d0', { italic: true }),
      ],
    }),
  ],
  [
    'hechicera',
    'Hechicera lectora',
    ({ W, H, X, Y }) => ({
      background: {
        draw:
          `<defs>${fade('violet', ['#5d4a8c', '#33234f'])}</defs>` +
          box(0, 0, W, H, 'url(#violet)') +
          stars(W, H, 80, 12),
      },
      layers: [
        stick(crystalBall('#7a9fd0', '#e7a7d6', '#c99a4a'), X, Y - 16, 46),
        stick(potion('#4fa37a', '#a9e0c0', 2), 24, 46, 25, -10),
        stick(potion('#d9596a', '#f6a9b0', 0), W - 24, 44, 25, 9),
        stick(sword('#dfe5ec', '#b3bdca', GOLD, '#3f7d8a'), 17, Y + 34, 15, -12),
        stick(key(GOLD, '#d9596a'), W - 18, Y + 2, 13, 14),
        stick(book('#8c2f55', '#6b2040', GOLD, star(22.7, 30, 8, GOLD, 4, 0.3)), W - 24, H - 29, 25, 10),
        stick(crown(GOLD, '#a8782f', '#8c2f55'), X - 4, 32, 30, -4),
        stick(crystal('#8fd0d9', '#5fa8ba', '#c9eef0'), 42, H - 26, 25, -8),
        txt('Un hechizo más\ny me acuesto', X, Y + 29, 12, FONT.dancing, PALE, { bold: true, width: 86 }),
      ],
    }),
  ],
  [
    'dragon',
    'Ojo de dragón',
    ({ W, H, X, Y }) => {
      const s = 11
      const scales = times(Math.ceil(H / 8) + 3, (j) =>
        times(Math.ceil(W / s) + 2, (i) => {
          const [x, y] = [i * s + (j % 2 ? s / 2 : 0), H + 8 - j * 8]
          const d = Math.min(1, Math.hypot(x - X, y - Y) / (H * 0.6))
          const c = ['#2f8a72', '#277560', '#1f604f', '#184c40', '#123a32'][Math.min(4, Math.floor(d * 5))]
          return (
            shape(
              `M${round(x - s / 2 - 0.4)} ${round(y - 8)}H${round(x + s / 2 + 0.4)}Q${round(x + s / 2)} ${round(y + 2)} ${round(x)} ${round(y + 7)}Q${round(x - s / 2)} ${round(y + 2)} ${round(x - s / 2 - 0.4)} ${round(y - 8)}Z`,
              c,
              'stroke="#0d2b25" stroke-width=".6"',
            ) + line(`M${round(x)} ${round(y - 4)}v7`, '#7fd0b0', 0.5, 'opacity=".35"')
          )
        }),
      )
      const eye = piece(
        'Ojo de dragón',
        'magia criatura',
        110,
        70,
        shape('M2 38Q28 4 60 6Q92 8 108 30Q88 62 54 64Q22 64 2 38Z', '#0d2b25'),
        shape('M9 38Q32 11 60 12Q88 14 101 31Q84 56 54 58Q26 58 9 38Z', '#f2b23c'),
        shape('M9 38Q32 11 60 12Q88 14 101 31Q70 20 9 38Z', '#8a4a18', 'opacity=".45"'),
        circle(56, 35, 21, '#f7d35c'),
        circle(56, 35, 21, 'none', 'stroke="#c97a24" stroke-width="2"'),
        move(around(26, line('M0 -10V-19', '#d98a2c', 0.9)), { x: 56, y: 35 }),
        shape('M56 12Q63 35 56 58Q49 35 56 12Z', '#1a0f0a'),
        oval(49, 25, 3, 5, '#fff', 24, 'opacity=".9"'),
      )
      return { background: { draw: scales }, layers: [img(eye, X, Y, 96)] }
    },
  ],
  [
    'pociones',
    'Estantería de pociones',
    ({ W, H, X }) => {
      const list: [string, string, number, string][] = [
        ['#d9596a', '#f6a9b0', 0, 'Valor'],
        ['#4fa37a', '#a9e0c0', 1, 'Sueño'],
        ['#5f86d0', '#b5cdf3', 2, 'Olvido'],
        ['#e3a53c', '#f9dc96', 3, 'Suerte'],
        ['#8d5bb0', '#cfa8ea', 2, 'Magia'],
        ['#3fa0a8', '#a5dfe0', 0, 'Calma'],
      ]
      const shelf = (y: number) => box(6, y, W - 12, 5, '#8a5a3a', 1) + box(6, y + 3.4, W - 12, 1.6, '#5e3a26', 0.5)
      const y1 = H * 0.5
      const y2 = H * 0.84
      return {
        background: {
          draw:
            box(0, 0, W, H, '#2c2140') +
            times(Math.ceil(W / 14), (i) => line(`M${i * 14} 0V${H}`, '#221934', 1)) +
            shelf(y1) +
            shelf(y2) +
            `<defs>${glow('aura', '#c9a0e6', 0.35)}</defs>` +
            circle(X, y1 - 20, 60, 'url(#aura)') +
            circle(X, y2 - 20, 60, 'url(#aura)'),
        },
        layers: [
          ...list.flatMap(([a, b, k, name], i) => {
            const x = X + ((i % 3) - 1) * 37
            const y = i < 3 ? y1 : y2
            return [
              img(potion(a, b, k), x, y - 22, 30),
              txt(name, x, y + 10, 6.4, FONT.garamond, PALE, { italic: true, width: 36 }),
            ]
          }),
          txt('Boticaria\nde historias', X, 29, 14, FONT.fraunces, PALE, { bold: true, lh: 1.02 }),
        ],
      }
    },
  ],
  [
    'bosque',
    'Bosque encantado',
    ({ W, H, X }) => {
      const rand = random(31)
      const glowCap = (a: string, w: number) => mushroom(a, '#eafff4', '#d9f3ea', w ? '#9fe0cf' : '#c9b3f0')
      return {
        background: {
          draw:
            `<defs>${fade('deep', ['#12283a', '#1f4a55', '#3f8078'])}${glow('g', '#8ff0d0', 0.75)}${glow('v', '#c9a0f0', 0.7)}</defs>` +
            box(0, 0, W, H, 'url(#deep)') +
            forest(W, H * 0.72, 120, 17, 3, '#1f4552') +
            forest(W, H * 0.86, 130, 24, 8, '#163642') +
            hills(W, H, H - 34, 4, 2, '#10262e') +
            circle(X, H - 48, 48, 'url(#g)') +
            circle(24, H - 34, 26, 'url(#v)') +
            circle(W - 22, H - 36, 28, 'url(#v)') +
            grass(W, H - 6, 17, 4, ['#0c1c22', '#15353a', '#1f4a48']) +
            times(26, () => {
              const [x, y] = [rand() * W, H * 0.3 + rand() * H * 0.6]
              return circle(x, y, 3.6, 'url(#g)') + circle(x, y, 0.6, '#eafff4')
            }),
        },
        layers: [
          img(glowCap('#4fc0a8', 1), X, H - 38, 46),
          img(tallMushroom('#a07ad9', '#f3e8ff', '#e6d9f7', '#c9b3f0'), 24, H - 34, 22),
          img(tallMushroom('#a07ad9', '#f3e8ff', '#e6d9f7', '#c9b3f0'), W - 22, H - 36, 25, { flip: true }),
          img(glowCap('#7fd0d9', 1), X + 27, H - 22, 18),
          txt('Entra.\nEl bosque\nte recuerda.', X, 46, 16, FONT.playfair, '#dff7ee', { italic: true, lh: 1.1 }),
        ],
      }
    },
  ],
  [
    'tarot',
    'Tarot: La Lectora',
    ({ W, H, X, Y }) => ({
      background: {
        draw:
          box(0, 0, W, H, '#f3e6c8') +
          box(5, 5, W - 10, H - 10, NAVY, 5) +
          box(7, 7, W - 14, H - 14, 'none', 4, `stroke="${GOLD}" stroke-width=".8"`) +
          move(around(36, line('M0 -22V-88', GOLD, 0.5, 'opacity=".4"')), { x: X, y: Y - 8 }) +
          box(5, H - 34, W - 10, 29, NAVY, 5) +
          box(5, 5, W - 10, 22, NAVY, 5) +
          line(`M12 28H${W - 12}M12 ${H - 35}H${W - 12}`, GOLD, 0.8) +
          [
            [18, 40],
            [W - 18, 40],
            [18, H - 48],
            [W - 18, H - 48],
          ]
            .map(([x, y]) => star(x, y, 4, GOLD, 8, 0.4))
            .join(''),
      },
      layers: [
        img(sunFace(GOLD, '#6d4a1a'), X, Y - 22, 60),
        img(piece('Luna', 'noche cielo magia', 30, 30, crescent(15, 15, 12, PALE)), X - 42, Y - 8, 17, { rot: 180 }),
        img(piece('Luna', 'noche cielo magia', 30, 30, crescent(15, 15, 12, PALE)), X + 42, Y - 8, 17),
        img(openBook('#8c2f55', PALE, '#8a6a3a'), X, Y + 29, 82),
        txt('XXII', X, 18, 10, FONT.baskerville, GOLD, { bold: true }),
        txt('La Lectora', X, H - 20, 14, FONT.baskerville, GOLD, { bold: true }),
      ],
    }),
  ],
  [
    'mapa',
    'Mapa de lectura',
    ({ W, H, X, Y }) => {
      const coast = `M14 ${H - 26}C4 ${Y + 30} 26 ${Y + 8} 16 ${Y - 18}C8 ${Y - 44} 24 26 46 22C70 14 92 26 ${W - 20} 22C${W - 6} 40 ${W - 22} ${Y - 30} ${W - 12} ${Y - 6}C${W - 4} ${Y + 20} ${W - 22} ${Y + 34} ${W - 14} ${H - 40}C${W - 30} ${H - 14} ${X + 18} ${H - 30} ${X} ${H - 20}C${X - 18} ${H - 10} 34 ${H - 12} 14 ${H - 26}Z`
      const names: [string, number, number, number, number][] = [
        ['Montes Pendientes', X - 12, Y - 34, 8, -4],
        ['Bosque del\nPrimer Amor', X + 28, Y + 1, 7.4, 4],
        ['Lago de las\nLágrimas', X - 28, Y + 16, 7.2, 0],
        ['Reino del\nFinal Feliz', X + 10, H - 50, 7.6, -3],
      ]
      return {
        background: {
          draw:
            box(0, 0, W, H, '#9fb8b0') +
            times(
              5,
              (i) => `<path d="${coast}" fill="none" stroke="#6f8f88" stroke-width="${10 - i * 2}" opacity=".16"/>`,
            ) +
            shape(coast, '#ecd9ac', 'stroke="#6b4a2c" stroke-width="1"') +
            mountain(X - 42, Y - 46, 1.1) +
            mountain(X - 28, Y - 50, 1.4) +
            mountain(X - 8, Y - 46, 1.1) +
            mountain(X + 8, Y - 50, 1.25) +
            [
              [20, -14],
              [27, -17],
              [35, -14],
              [42, -18],
              [14, -10],
              [47, -12],
            ]
              .map(([dx, dy]) => pine(X + dx, Y + dy))
              .join('') +
            oval(X - 28, Y + 30, 13, 5.5, '#8fb0ac', 0, 'stroke="#6b4a2c" stroke-width=".7"') +
            line(
              `M${X - 38} ${Y - 22}Q${X - 8} ${Y - 14} ${X - 4} ${Y + 10}T${X + 24} ${H - 38}`,
              '#b5323a',
              1.2,
              'stroke-dasharray="3 3"',
            ) +
            line(`M${X + 21} ${H - 39}l7 7m0 -7l-7 7`, '#b5323a', 1.8) +
            put(castle('#c9a86c', '#a8854c', '#8c3a34', '#f6e6c0'), X + 42, H - 66, 17),
        },
        layers: [
          ...names.map(([t, x, y, s, r]) =>
            txt(t, x, y, s, FONT.garamond, '#5b3a20', { italic: true, bold: true, rot: r, width: 74, lh: 0.98 }),
          ),
          img(
            art(
              50,
              50,
              star(25, 25, 22, '#6b4a2c', 4, 0.2),
              star(25, 25, 14, '#b5323a', 4, 0.25, 45),
              circle(25, 25, 10, 'none', 'stroke="#6b4a2c" stroke-width="1"'),
            ),
            28,
            H - 38,
            21,
            { rot: 10 },
          ),
        ],
      }
    },
  ],
  [
    'cielo',
    'Cielo dorado',
    ({ W, H }) => {
      const face = sunFace(GOLD, '#6d4a1a')
      return {
        background: {
          draw:
            box(0, 0, W, H, '#24385c') +
            scatter(W, H, 34, 5, (x, y, r, i) =>
              i % 3 === 0
                ? put(face, x, y, 27, r() * 40)
                : i % 3 === 1
                  ? crescent(x, y, 8, PALE, r() * 60 - 30)
                  : star(x, y, 8, GOLD, 8, 0.36),
            ) +
            scatter(W, H, 17, 9, (x, y, r) => star(x + 8, y + 8, 0.9 + r() * 1.4, PALE, 4, 0.25)),
        },
        layers: [],
      }
    },
  ],
  [
    'libro-magico',
    'Libro mágico',
    ({ W, H, X }) => ({
      background: {
        draw:
          `<defs>${fade('teal', ['#123b4a', '#1f6270'])}${glow('magic', '#ffe6a0', 0.85)}</defs>` +
          box(0, 0, W, H, 'url(#teal)') +
          stars(W, H * 0.8, 60, 2) +
          oval(X, H - 60, 62, 62, 'url(#magic)'),
      },
      layers: [
        img(castle('#f0dcb0', '#d9ba80', '#8c3a5c', '#24505c'), X, H - 78, 50),
        img(
          art(
            80,
            30,
            put(
              {
                w: 70,
                h: 36,
                body: shape('M14 34a11 11 0 0 1-1-22 14 14 0 0 1 26-6 12 12 0 0 1 17 8 10 10 0 0 1 0 20Z', '#fff'),
              },
              22,
              16,
              40,
            ) +
              put(
                {
                  w: 70,
                  h: 36,
                  body: shape('M14 34a11 11 0 0 1-1-22 14 14 0 0 1 26-6 12 12 0 0 1 17 8 10 10 0 0 1 0 20Z', '#fff'),
                },
                56,
                17,
                46,
              ),
          ),
          X,
          H - 50,
          78,
        ),
        img(openBook('#6b2c4a', '#fff8e6', '#8a7a6a'), X, H - 31, 100),
        img(sparkles('#ffe6a0'), X + 2, H - 112, 60),
        img(feather('#f6e6c0', '#d9ba80'), W - 14, 76, 12, { rot: 30 }),
        img(candle('#f6e6c0', '#d9ba80'), 16, H - 32, 13),
        txt('Abrir\ncon cuidado', X - 4, 32, 17, FONT.fraunces, '#ffe6a0', { italic: true, lh: 1 }),
      ],
    }),
  ],
])
