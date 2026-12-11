/**
 * Plantillas inspiradas en sagas concretas. Los dibujos y las frases son propios: no se copian
 * portadas, logotipos, ilustraciones ni citas de los libros.
 */
import {
  FONT,
  box,
  circle,
  collection,
  fade,
  heart,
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
import type { Page, Template, TextLayer } from './kit'
import { forest, rose } from './plants'
import {
  astronaut,
  atom,
  brain,
  card,
  catFront,
  chalkboard,
  cheese,
  dice,
  domes,
  guitar,
  hedgehog,
  heartLock,
  heel,
  hockeySticks,
  jersey,
  lipstick,
  martini,
  matryoshka,
  microphone,
  microscope,
  notes,
  pennant,
  perfume,
  person,
  phone,
  pizza,
  pumpkinLatte,
  radium,
  redCup,
  ring,
  skate,
  stick,
  sunscreen,
  wine,
} from './stickers'
import { book, flask, glasses, snowflake, tube } from './things'

const FAIR = '#f4d0b4'
const TAN = '#e6b48e'
const coat = (color: string, accent: string) => ({ outfit: 'coat', color, accent }) as const
const team = { outfit: 'jersey', color: '#23355c', accent: '#f1ebdd' } as const

// La hipótesis, la química y la teoría del amor
const olive = person({
  name: 'Olive',
  tags: 'hipotesis ciencia',
  skin: FAIR,
  hair: '#7a4a32',
  shine: '#a06a4a',
  style: 'bun',
  ...coat('#8fb39a', '#d9525e'),
})
const adam = person({
  name: 'Adam',
  tags: 'hipotesis ciencia profesor',
  skin: '#efc6a6',
  hair: '#2b2320',
  shine: '#54443c',
  style: 'messy',
  outfit: 'sweater',
  color: '#2f3a4c',
  accent: '#46536b',
})
const bee = person({
  name: 'Bee',
  tags: 'quimica ciencia neurociencia',
  skin: '#f6d8c2',
  hair: '#8d5bb0',
  shine: '#c9a0e6',
  style: 'bob',
  ...coat('#3b3350', '#8d5bb0'),
})
const levi = person({
  name: 'Levi',
  tags: 'quimica ciencia nasa ingeniero',
  skin: '#efc6a6',
  hair: '#33261f',
  shine: '#5f4a3e',
  style: 'short',
  outfit: 'sweater',
  color: '#3f6f63',
  accent: '#588a7c',
})
const elsie = person({
  name: 'Elsie',
  tags: 'teoria ciencia fisica',
  skin: FAIR,
  hair: '#5f3b2a',
  shine: '#8f6248',
  style: 'long',
  outfit: 'sweater',
  color: '#c9596a',
  accent: '#e08a92',
})
const jack = person({
  name: 'Jack',
  tags: 'teoria ciencia fisica',
  skin: '#efc6a6',
  hair: '#b98a52',
  shine: '#dcb67e',
  style: 'messy',
  outfit: 'sweater',
  color: '#3d4f6b',
  accent: '#5a6f90',
})

// Off Campus
const hannah = person({
  name: 'Hannah',
  tags: 'musica universidad',
  skin: FAIR,
  hair: '#4f3226',
  shine: '#7d5644',
  style: 'long',
  outfit: 'sweater',
  color: '#b8283a',
  accent: '#d9606c',
})
const garrett = person({
  name: 'Garrett',
  tags: 'hockey deporte universidad',
  skin: '#efc6a6',
  hair: '#33241e',
  shine: '#5c453a',
  style: 'messy',
  ...team,
})
const logan = person({
  name: 'Logan',
  tags: 'hockey deporte universidad',
  skin: '#eec3a2',
  hair: '#241d1c',
  shine: '#4a3d3a',
  style: 'short',
  ...team,
})
const grace = person({
  name: 'Grace',
  tags: 'universidad',
  skin: '#f6d8c2',
  hair: '#8a5a3a',
  shine: '#b58660',
  style: 'bob',
  outfit: 'sweater',
  color: '#6f9bb5',
  accent: '#93b8cd',
})
const dean = person({
  name: 'Dean',
  tags: 'hockey deporte universidad',
  skin: '#f3ccae',
  hair: '#dcb25e',
  shine: '#f3d794',
  style: 'messy',
  ...team,
})
const allie = person({
  name: 'Allie',
  tags: 'universidad',
  skin: '#f8dcc8',
  hair: '#ecc987',
  shine: '#fff0c8',
  style: 'long',
  outfit: 'dress',
  color: '#8d5bb0',
  accent: '#e9b949',
})
const tucker = person({
  name: 'Tucker',
  tags: 'hockey deporte universidad',
  skin: '#f3ccae',
  hair: '#8f4a2a',
  shine: '#b8704a',
  style: 'short',
  ...team,
})
const sabrina = person({
  name: 'Sabrina',
  tags: 'universidad',
  skin: TAN,
  hair: '#241a1a',
  shine: '#4f3d3d',
  style: 'long',
  outfit: 'dress',
  color: '#23355c',
  accent: '#e9b949',
})

// El olvido más dulce, La locura más ardiente y La tentación más oscura
const suit = (accent: string) => ({ outfit: 'suit', color: '#1b1820', accent }) as const
const elena = person({
  name: 'Elena',
  tags: 'mafia dark vestido',
  skin: '#f0c8a6',
  hair: '#2b1d1a',
  shine: '#5c4038',
  style: 'long',
  outfit: 'dress',
  color: '#f3e3d0',
  accent: '#d9ab4a',
})
const nico = person({
  name: 'Nico',
  tags: 'mafia dark traje',
  skin: TAN,
  hair: '#1f1917',
  shine: '#453a36',
  style: 'short',
  ...suit('#3b3540'),
})
const gianna = person({
  name: 'Gianna',
  tags: 'mafia dark vestido',
  skin: TAN,
  hair: '#33211c',
  shine: '#6b463a',
  style: 'long',
  outfit: 'dress',
  color: '#c9283e',
  accent: '#e9b949',
})
const christian = person({
  name: 'Christian',
  tags: 'mafia dark traje',
  skin: '#f3ccae',
  hair: '#4a362a',
  shine: '#735644',
  style: 'short',
  ...suit('#5f86a0'),
})
const mila = person({
  name: 'Mila',
  tags: 'mafia dark rusia',
  skin: '#f8dcc8',
  hair: '#ecc987',
  shine: '#fff0c8',
  style: 'long',
  outfit: 'fur',
  color: '#7a2233',
  accent: '#f3ebe2',
})
const ronan = person({
  name: 'Ronan',
  tags: 'mafia dark rusia traje',
  skin: '#efc6a6',
  hair: '#17131a',
  shine: '#3d343f',
  style: 'short',
  ...suit('#8c1f2e'),
})

const tag = (text: string, x: number, y: number, size: number, color: string, more: Partial<TextLayer> = {}) =>
  txt(text, x, y, size, FONT.caveat, color, { bold: true, width: 60, ...more })

const graph = (W: number, H: number, paper: string, ink: string, step = 6) =>
  box(0, 0, W, H, paper) +
  times(Math.ceil(W / step), (i) => line(`M${i * step} 0V${H}`, ink, 0.22, `opacity="${i % 5 ? 0.4 : 0.9}"`)) +
  times(Math.ceil(H / step), (i) => line(`M0 ${i * step}H${W}`, ink, 0.22, `opacity="${i % 5 ? 0.4 : 0.9}"`))

const rink = (W: number, H: number) => {
  const Y = H / 2
  const spot = (x: number, y: number) =>
    circle(x, y, 8.5, 'none', 'stroke="#d0485a" stroke-width=".8"') + circle(x, y, 1.6, '#d0485a')
  return (
    box(0, 0, W, H, '#eaf3f8') +
    times(40, (i) => line(`M${(i * 37) % W} ${(i * 53) % H}q8 ${(i % 5) * 2 - 4} 18 2`, '#fff', 0.7)) +
    box(0, Y - 1.4, W, 2.8, '#d0485a') +
    box(0, Y - 34, W, 2.6, '#4a78b5') +
    box(0, Y + 31.4, W, 2.6, '#4a78b5') +
    circle(W / 2, Y, 19, 'none', 'stroke="#4a78b5" stroke-width="1"') +
    spot(24, 25) +
    spot(W - 24, 25) +
    spot(24, H - 25) +
    spot(W - 24, H - 25) +
    line(`M0 12H${W}M0 ${H - 12}H${W}`, '#d0485a', 0.8)
  )
}

const skyline = (W: number, y: number, seed: number, fill: string, light: string, tall: number) => {
  const rand = random(seed)
  let x = -4
  let out = ''
  while (x < W) {
    const w = 9 + rand() * 9
    const h = tall * (0.4 + rand() * 0.6)
    out +=
      box(x, y - h, w, h + 60, fill) +
      (rand() > 0.6
        ? shape(`M${x + w * 0.2} ${y - h}L${x + w / 2} ${y - h - 12}L${x + w * 0.8} ${y - h}Z`, fill) +
          line(`M${x + w / 2} ${y - h - 12}v-7`, fill, 0.8)
        : '')
    for (let wy = y - h + 4; wy < y + 30; wy += 4.6)
      for (let wx = x + 1.8; wx < x + w - 2; wx += 3.2)
        if (rand() > 0.55) out += box(wx, wy, 1.3, 2, light, 0, `opacity="${rand() > 0.5 ? 0.9 : 0.5}"`)
    x += w + 0.4
  }
  return out
}

const redRose = rose('#b5273a', '#8c1a2a', '#540d18')

const ALI = 'La hipótesis, la química y la teoría del amor'
const CAMPUS = 'Off Campus'
const MADE = 'El olvido más dulce, La locura más ardiente y La tentación más oscura'

/** Para encontrar sus stickers buscando por la autora. */
export const SAGA_AUTHORS: Record<string, string> = {
  [ALI]: 'Ali Hazelwood',
  [CAMPUS]: 'Elle Kennedy',
  [MADE]: 'Danielle Lori Made',
}

const saga = (
  name: string,
  items: [id: string, title: string, draw: (p: Page) => ReturnType<Template['draw']>][],
): Template[] => collection('destacados', items).map((t) => ({ ...t, saga: name }))

export const featuredTemplates: Template[] = [
  ...saga(ALI, [
    [
      'hipotesis',
      'La hipótesis del amor',
      ({ W, H, X, Y }) => ({
        background: { draw: graph(W, H, '#fdf1e3', '#e0a98f') },
        layers: [
          stick(olive, X - 22, Y + 8, 44, -3),
          stick(adam, X + 23, Y + 5, 46, 3),
          stick(pumpkinLatte(), 22, H - 35, 25, -8),
          stick(sunscreen(), W - 20, H - 37, 18, 10),
          stick(microscope(), X + 18, H - 31, 30, 3),
          stick(phone('#cfe3ef', '#d9525e'), X - 13, H - 30, 17, -6),
          txt('Hipótesis:', X, 23, 13, FONT.special, '#7d2f48'),
          txt('fingir no\ncuenta como amor', X, 46, 13.5, FONT.caveat, '#b8384c', { bold: true, lh: 0.98 }),
        ],
      }),
    ],
    [
      'quimica',
      'La química del amor',
      ({ W, H, X, Y }) => {
        const rand = random(12)
        return {
          background: {
            draw:
              `<defs>${fade('space', ['#2a2350', '#5d4a94', '#b07ab8'])}</defs>` +
              box(0, 0, W, H, 'url(#space)') +
              times(90, (i) =>
                i % 6
                  ? circle(rand() * W, rand() * H, 0.3 + rand() * 0.6, '#fff', 'opacity=".8"')
                  : star(rand() * W, rand() * H, 1 + rand() * 1.5, '#ffe9a8', 4, 0.25),
              ),
          },
          layers: [
            stick(bee, X - 23, Y + 10, 45, -3),
            stick(levi, X + 23, Y + 7, 46, 3),
            stick(astronaut(), W - 25, 58, 28, 12),
            stick(brain(), 25, 60, 29, -8),
            stick(catFront('#2a2428', '#b7d36a', '#c9a0e6'), X + 3, H - 30, 30, 2),
            stick(radium(), 20, H - 30, 20, -10),
            stick(flask('#f08ba0', '#fbc3cc', '#3b2f52'), W - 21, H - 31, 24, 10),
            txt('Rivales en la Tierra,\npareja en órbita', X, 26, 10.5, FONT.quicksand, '#ffe9f3', {
              bold: true,
              width: W - 10,
            }),
          ],
        }
      },
    ],
    [
      'teoria',
      'La teoría del amor',
      ({ W, H, X, Y }) => ({
        background: {
          draw:
            box(0, 0, W, H, '#2f5d5a') +
            scatter(
              W,
              H,
              30,
              3,
              (x, y, r, i) =>
                `<g opacity=".16">${i % 2 ? put(atom('#fff', '#fff'), x, y, 18, r() * 60) : line(`M${x - 8} ${y}q4 -8 8 0t8 0`, '#fff', 0.8)}</g>`,
            ),
        },
        layers: [
          stick(elsie, X - 23, Y + 6, 45, -3),
          stick(jack, X + 23, Y + 3, 46, 3),
          stick(hedgehog(), 28, H - 28, 36, -4),
          stick(cheese(), W - 27, H - 30, 32, 8),
          stick(atom('#2f5d73', '#d9525e'), X + 1, H - 28, 24, 0),
          stick(chalkboard(), X, 52, 42, -2),
          txt('En teoría, no me gustas', X, 22, 13, FONT.caveat, '#f7e3b8', { bold: true }),
        ],
      }),
    ],
    [
      'cuaderno',
      'Cuaderno de Olive',
      ({ W, H, X, Y }) => ({
        background: {
          draw: graph(W, H, '#fffaf0', '#8fb8c9', 5) + box(0, 0, 13, H, '#b8384c') + box(13, 0, 1.2, H, '#8c2536'),
        },
        layers: [
          txt('Experimento n.º 1', X + 7, 25, 10.6, FONT.special, '#b8384c', { width: W - 24 }),
          ...(
            [
              ['Hipótesis', 'me gustas un poco'],
              ['Método', 'tres cafés y un beso'],
              ['Resultado', 'me gustas muchísimo'],
              ['Conclusión', 'repetir a diario'],
            ] as const
          ).flatMap(([a, b], i) => [
            txt(a, 20 + (W - 26) / 2, Y - 37 + i * 25, 6.6, FONT.special, '#4a6b7a', { align: 'left', width: W - 26 }),
            txt(b, 20 + (W - 26) / 2, Y - 27 + i * 25, 11.5, FONT.caveat, '#33303e', {
              align: 'left',
              width: W - 26,
              bold: true,
            }),
          ]),
          img(flask('#e2596c', '#f08d99', '#33303e'), W - 22, H - 28, 25, { rot: 8 }),
          img(piece('Corazón', 'amor san valentin', 30, 30, heart(15, 15, 26, '#e2596c')), W - 17, H - 56, 8, {
            rot: -14,
          }),
        ],
      }),
    ],
    [
      'laboratorio',
      'Amor de laboratorio',
      ({ W, H }) => {
        const set = [
          flask('#e2596c', '#f08d99', '#2c4a5c'),
          atom('#2c4a5c', '#e2596c'),
          brain(),
          tube('#f0a24a', '#2c4a5c'),
          microscope(),
          glasses('#2c4a5c'),
          pumpkinLatte(),
        ]
        const size = [17, 20, 18, 7, 17, 21, 14]
        return {
          background: {
            draw:
              box(0, 0, W, H, '#bcdad6') +
              scatter(W, H, 28, 4, (x, y, r, i) => put(set[i % 7], x, y, size[i % 7], (r() - 0.5) * 50), 0.1) +
              scatter(W, H, 28, 8, (x, y, r, i) =>
                i % 2 ? heart(x + 14, y + 12, 3.6, '#e2596c', r() * 40 - 20) : circle(x + 14, y + 12, 1, '#2c4a5c'),
              ),
          },
          layers: [],
        }
      },
    ],
  ]),
  ...saga(CAMPUS, [
    [
      'trato',
      'Hannah y Garrett',
      ({ W, H, X, Y }) => ({
        background: {
          draw:
            box(0, 0, W, H, '#dbe7ee') +
            times(Math.ceil(W / 22) + 8, (i) => line(`M${i * 22 - 90} ${H}L${i * 22 + 10} 0`, '#c9dae4', 9)),
        },
        layers: [
          stick(hannah, X - 22, Y + 4, 45, -3),
          stick(garrett, X + 23, Y + 1, 47, 3),
          stick(guitar('#c98541', '#5b3222'), 18, H - 46, 22, -14),
          stick(notes('#b8283a'), 24, 52, 21, -8),
          stick(book('#23355c', '#162340', '#f1ebdd'), X - 4, H - 33, 24, -5),
          stick(skate('#f7f5f0', '#23355c', '#b8283a'), W - 27, H - 32, 36, 6),
          stick(pennant('#b8283a', '#f1ebdd'), W - 27, 54, 34, 8),
          txt('Trato hecho', X, 27, 20, FONT.pacifico, '#23355c'),
        ],
      }),
    ],
    [
      'parejas',
      'Las cuatro parejas',
      ({ W, H, X }) => {
        const couples: [typeof hannah, typeof hannah, string][] = [
          [garrett, hannah, 'Garrett y Hannah'],
          [logan, grace, 'Logan y Grace'],
          [dean, allie, 'Dean y Allie'],
          [tucker, sabrina, 'Tucker y Sabrina'],
        ]
        return {
          background: {
            draw:
              box(0, 0, W, H, '#23355c') +
              times(5, (i) => box(0, 8 + i * 1.8, W, 0.6, '#f1ebdd', 0, 'opacity=".35"')) +
              scatter(W, H, 16, 5, (x, y, _, i) => (i % 3 ? '' : heart(x, y, 3, '#3a4f7d'))),
          },
          layers: [
            txt('Off Campus', X, 28, 18, FONT.pacifico, '#f7e3b8'),
            ...couples.flatMap(([a, b, name], i) => {
              const x = X + (i % 2 ? 30 : -30)
              const y = H * (i < 2 ? 0.39 : 0.72)
              return [stick(b, x + 11, y, 27, 3), stick(a, x - 11, y + 1, 27, -3), tag(name, x, y + 25, 8, '#f7e3b8')]
            }),
            tag('y todo el campus mirando', X, H - 10, 7.5, '#a9bdd9', { width: W - 14 }),
          ],
        }
      },
    ],
    [
      'partido',
      'Noche de partido',
      ({ W, H, X, Y }) => ({
        background: {
          draw:
            `<defs>${fade('arena', ['#b8283a', '#6d1526'])}</defs>` +
            box(0, 0, W, H, 'url(#arena)') +
            times(9, (i) => shape(`M${X} -30L${i * 22 - 40} ${H}H${i * 22 - 29}Z`, '#fff', 'opacity=".05"')),
        },
        layers: [
          stick(jersey('#23355c', '#f1ebdd', '#b8283a'), X, Y - 4, 58, -3),
          stick(hockeySticks('#d9a05c', '#23355c'), 28, H - 34, 42, 0),
          stick(redCup(), W - 24, H - 36, 25, 9),
          stick(pizza(), W - 24, Y + 10, 26, 18),
          stick(skate('#f7f5f0', '#23355c', '#b8283a'), 21, Y - 12, 25, -10),
          stick(microphone('#23355c'), X + 8, H - 28, 17, 6),
          txt('Noche\nde partido', X, 33, 19, FONT.abril, '#fbeedb', { lh: 1 }),
        ],
      }),
    ],
    [
      'pista',
      'La pista',
      ({ W, H, X, Y }) => ({
        background: { draw: rink(W, H) },
        layers: [
          img(hockeySticks('#c98f54', '#23355c'), X, Y - 1, 46),
          txt('Yo, a la grada', X, Y - 43, 13, FONT.abril, '#23355c'),
          txt('con mi libro, gracias', X, Y + 43, 13, FONT.caveat, '#b8283a', { bold: true }),
        ],
      }),
    ],
    [
      'camiseta',
      'Tu camiseta',
      ({ W, H, X, Y }) => {
        const stripe = (y: number) => box(0, y, W, 13, '#f1ebdd') + box(0, y + 3, W, 7, '#b8283a')
        return {
          background: {
            draw:
              `<defs><pattern id="mesh" width="2.400" height="2.400" patternUnits="userSpaceOnUse"><circle cx="1.200" cy="1.200" r=".45" fill="#000" opacity=".2"/></pattern></defs>` +
              box(0, 0, W, H, '#23355c') +
              stripe(H - 34) +
              shape(`M${X - 32} 0Q${X} 22 ${X + 32} 0Z`, '#f1ebdd') +
              shape(`M${X - 25} 0Q${X} 15 ${X + 25} 0Z`, '#162340') +
              box(0, 0, W, H, 'url(#mesh)'),
          },
          layers: [
            txt('LECTORA', X, 46, 19, FONT.abril, '#f1ebdd'),
            txt('24', X, Y + 12, 88, FONT.abril, '#f1ebdd', { lh: 1 }),
          ],
        }
      },
    ],
    [
      'hielo',
      'Corazones sobre hielo',
      ({ W, H }) => {
        const set = [
          skate('#f7f5f0', '#23355c', '#b8283a'),
          jersey('#b8283a', '#f1ebdd', '#23355c'),
          hockeySticks('#c98f54', '#23355c'),
          guitar('#c98541', '#5b3222'),
          pennant('#23355c', '#f1ebdd'),
        ]
        const size = [20, 20, 21, 12, 22]
        return {
          background: {
            draw:
              box(0, 0, W, H, '#a9cbe0') +
              scatter(W, H, 29, 2, (x, y, r, i) => put(set[i % 5], x, y, size[i % 5], (r() - 0.5) * 40), 0.1) +
              scatter(W, H, 29, 9, (x, y, r, i) =>
                i % 2
                  ? heart(x + 14, y + 12, 4, '#b8283a', r() * 40 - 20)
                  : put(snowflake('#fff', i), x + 14, y + 12, 7),
              ),
          },
          layers: [],
        }
      },
    ],
  ]),
  ...saga(MADE, [
    [
      'olvido',
      'El olvido más dulce',
      ({ W, H, X, Y }) => ({
        background: {
          draw:
            `<defs>${fade('dusk', ['#3d2340', '#a8506a', '#f3b08c'])}</defs>` +
            box(0, 0, W, H, 'url(#dusk)') +
            skyline(W, H * 0.72, 5, '#6d3550', '#f7c98a', 62) +
            skyline(W, H * 0.9, 8, '#33203a', '#f9d98a', 58),
        },
        layers: [
          stick(elena, X - 22, Y + 12, 45, -3),
          stick(nico, X + 23, Y + 9, 47, 3),
          stick(ring('#e0b04e'), X, 64, 19, 6),
          stick(redRose, 22, H - 26, 27, -10),
          stick(wine('#8c1228'), W - 21, H - 33, 21, 8),
          stick(card('#b3202e'), X + 4, H - 28, 23, 8),
          txt('Dulce, dicen.\nNo la conocen.', X, 31, 14, FONT.playfair, '#ffe6cf', { italic: true, bold: true }),
        ],
      }),
    ],
    [
      'locura',
      'La locura más ardiente',
      ({ W, H, X, Y }) => ({
        background: {
          draw:
            `<defs>${fade('hot', ['#f0a24a', '#d9435a', '#7d1a48'])}</defs>` +
            box(0, 0, W, H, 'url(#hot)') +
            scatter(W, H, 15, 6, (x, y, r) =>
              star(x, y, 0.8 + r() * 2, '#ffe3a8', 4, 0.22).replace(
                '<path',
                `<path opacity="${(0.3 + r() * 0.6).toFixed(2)}"`,
              ),
            ),
        },
        layers: [
          stick(gianna, X - 22, Y + 9, 45, -3),
          stick(christian, X + 23, Y + 6, 47, 3),
          stick(heel('#2c1a26', '#170c14'), 30, H - 27, 38, -6),
          stick(martini('#f9c9b0'), W - 21, H - 34, 24, 8),
          stick(lipstick('#c9283e'), X + 8, H - 29, 14, 12),
          stick(perfume('#f3a9bc', '#d9ab4a'), 21, 61, 20, -8),
          stick(dice('#2c1a26'), W - 23, 60, 28, 8),
          txt('Siempre en tacones.\nNunca en calma.', X, 29, 12, FONT.abril, '#fff3dc'),
        ],
      }),
    ],
    [
      'tentacion',
      'La tentación más oscura',
      ({ W, H, X, Y }) => {
        const rand = random(19)
        return {
          background: {
            draw:
              `<defs>${fade('cold', ['#111a2c', '#2c3f5c', '#8095ad'])}</defs>` +
              box(0, 0, W, H, 'url(#cold)') +
              forest(W, H * 0.8, 46, 9, 4, '#1d2c42') +
              box(0, H * 0.79, W, H, '#dbe5ee') +
              times(120, () => circle(rand() * W, rand() * H, 0.3 + rand() * 0.9, '#fff', 'opacity=".8"')),
          },
          layers: [
            stick(domes(), X, 62, 48, 0),
            stick(mila, X - 23, Y + 22, 44, -3),
            stick(ronan, X + 23, Y + 19, 46, 3),
            stick(matryoshka('#b3303f', '#f5e3c6', '#b3303f'), 19, H - 29, 19, -6),
            stick(heartLock('#a11f30', '#5e0f1c', '#b9b3bd'), W - 21, H - 27, 23, 8),
            stick(snowflake('#8fb8d9', 0, 2.4), 20, 48, 17, 8),
            stick(redRose, W - 20, 50, 18, 10),
            txt('Moscú no perdona', X, 21, 14, FONT.playfair, '#eaf2f8', { italic: true }),
          ],
        }
      },
    ],
    [
      'ciudad',
      'La ciudad de noche',
      ({ W, H, X }) => ({
        background: {
          draw:
            `<defs>${fade('night', ['#17111f', '#3a1c36', '#7d2a44'])}</defs>` +
            box(0, 0, W, H, 'url(#night)') +
            circle(W - 26, 66, 10, '#f7dcc0') +
            skyline(W, H * 0.76, 3, '#4a2340', '#d98a6a', 70) +
            skyline(W, H * 0.92, 14, '#1d1224', '#f3c15a', 66),
        },
        layers: [
          img(redRose, X, H - 25, 32),
          txt('Cuidado\ncon la familia', X, 34, 14.5, FONT.playfair, '#f7dcc0', { italic: true, bold: true }),
        ],
      }),
    ],
    [
      'lujo',
      'Rosas y as de corazones',
      ({ W, H }) => {
        const set = [
          redRose,
          card('#b3202e'),
          ring('#e0b04e'),
          heel('#b8283a', '#7a1724'),
          martini('#f3c9cf'),
          lipstick('#b8283a'),
          dice('#b8283a'),
        ]
        const size = [22, 14, 12, 20, 13, 8, 18]
        return {
          background: {
            draw:
              box(0, 0, W, H, '#1b1520') +
              scatter(W, H, 28, 6, (x, y, r, i) => put(set[i % 7], x, y, size[i % 7], (r() - 0.5) * 50), 0.1) +
              scatter(W, H, 28, 3, (x, y, r) => star(x + 14, y + 12, 0.9 + r() * 1.2, '#e0b04e', 4, 0.22)),
          },
          layers: [],
        }
      },
    ],
  ]),
]
