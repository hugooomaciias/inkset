import { around, art, box, circle, curve, heart, line, move, oval, piece, shape, star, times, type Art } from './kit'

/** Libro abierto visto de frente. 110 × 46. */
export const openBook = (cover: string, page: string, text: string) =>
  piece(
    'Libro abierto',
    'lectura leer paginas',
    110,
    46,
    shape('M2 10Q28 2 55 14Q82 2 108 10V42Q80 34 55 45Q30 34 2 42Z', cover),
    shape('M6 6Q32 -2 55 10V41Q32 29 6 37ZM104 6Q78 -2 55 10V41Q78 29 104 37Z', page),
    shape('M55 10V41Q50 38 45 36.3V6.6Q50 8 55 10ZM55 10V41Q60 38 65 36.3V6.6Q60 8 55 10Z', '#000', 'opacity=".07"'),
    times(5, (i) =>
      line(
        `M13 ${10.5 + i * 4.8}Q32 ${5 + i * 4.8} 48 ${12 + i * 4.8}M97 ${10.5 + i * 4.8}Q78 ${5 + i * 4.8} 62 ${12 + i * 4.8}`,
        text,
        0.8,
        'opacity=".45"',
      ),
    ),
  )

/** Libro cerrado, de pie. 44 × 60. */
export const book = (cover: string, dark: string, trim: string, emblem = heart(22.7, 30, 10, trim)) =>
  piece(
    'Libro',
    'lectura leer novela',
    44,
    60,
    box(6, 3, 36, 54, '#f5ead2', 1.5),
    line('M40 5V55M38.8 5V55', '#00000022', 0.4),
    box(2, 1, 36, 58, cover, 2),
    shape('M2 3a2 2 0 0 1 2-2h4v58H4a2 2 0 0 1-2-2Z', dark),
    box(11, 5, 23.5, 50, 'none', 1, `stroke="${trim}" stroke-width=".8"`),
    emblem,
  )

/** Pila de libros tumbados. 92 de ancho y 13 de alto por libro. */
export function stack(colors: string[], trim = '#fff6e0') {
  const shift = [0, 6, 2, 9, 4, 8, 3]
  const width = [84, 72, 78, 64, 74, 60, 70]
  return piece(
    'Pila de libros',
    'lectura leer novela biblioteca',
    92,
    colors.length * 13,
    colors
      .map((c, i) => {
        const y = (colors.length - 1 - i) * 13
        const x = shift[i % 7] + 2
        const w = width[i % 7]
        const left = i % 2 === 0
        const pages = left ? x + w - 13 : x
        const band = left ? x + 8 : x + w - 11
        return (
          box(x, y, w, 13, c, 2.4) +
          box(pages, y + 2, 13, 9, '#f8efd9') +
          line(`M${pages + 1} ${y + 5}h11m-11 3h11`, '#c9b78f', 0.5) +
          line(`M${band} ${y + 1.5}v10M${band + 3} ${y + 1.5}v10`, trim, 0.9, 'opacity=".75"') +
          box(x + 22, y + 5.4, w - 46, 2.2, trim, 1.1, 'opacity=".6"')
        )
      })
      .join(''),
  )
}

/** Humo. 30 × 30. */
export const steam = (color: string, width = 1.6) =>
  art(30, 30, line('M7 28Q1 21 7 15T7 2M15 28Q9 21 15 15T15 2M23 28Q17 21 23 15T23 2', color, width, 'opacity=".75"'))

/** Taza. 60 × 46. */
export const mug = (color: string, shade: string, drink: string, decor = '') =>
  piece(
    'Taza',
    'cafe te chocolate bebida desayuno',
    60,
    46,
    line('M44 13H50a7.5 7.5 0 0 1 0 17H43', color, 4.6),
    shape('M4 6H46V30a14 14 0 0 1-14 14H18A14 14 0 0 1 4 30Z', color),
    shape('M38 6H46V30a14 14 0 0 1-14 14H26Q38 42 38 28Z', shade),
    oval(25, 6.5, 21, 4.6, shade),
    oval(25, 7, 18.4, 3.2, drink),
    decor,
  )

/** Vela. 24 × 60. */
export const candle = (wax: string, shade: string, flame = '#f6b73c') =>
  piece(
    'Vela',
    'luz fuego',
    24,
    60,
    box(5, 22, 14, 36, wax, 2),
    box(13, 22, 6, 36, shade, 2),
    oval(12, 22, 7, 2.2, shade),
    shape('M5 24V34Q7 38 8.5 34V25Z', '#fff', 'opacity=".5"'),
    line('M12 22V17', '#4a3a33', 1),
    shape('M12 3Q18 12 12 18Q6 12 12 3Z', flame),
    shape('M12 9Q15 14 12 17.5Q9 14 12 9Z', '#fff3c4'),
  )

/** Farolillo. 30 × 54. */
export const lantern = (frame: string, light: string) =>
  piece(
    'Farol',
    'luz vela',
    30,
    54,
    circle(15, 6, 4.5, 'none', `stroke="${frame}" stroke-width="1.6"`),
    shape('M6 16L15 9L24 16Z', frame),
    box(6, 17, 18, 28, light, 1),
    shape('M15 24Q20 32 15 39Q10 32 15 24Z', '#fff7dc'),
    line('M6.8 17V45M23.2 17V45M15 17V24M15 39V45', frame, 1.5),
    box(4, 15.5, 22, 3, frame, 1),
    box(4, 44, 22, 4, frame, 1),
    box(7, 48, 16, 3, frame, 1),
  )

/** Ventana con marco. El interior lo dibuja quien la usa, con medidas `w` × `h`. */
export const windowFrame = (w: number, h: number, scene: string, frame: string, shade: string) =>
  art(
    w + 14,
    h + 18,
    box(2, 2, w + 10, h + 10, shade, 2),
    `<svg x="7" y="7" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${scene}</svg>`,
    line(`M${7 + w / 2} 7V${h + 7}M7 ${7 + h * 0.42}H${w + 7}`, frame, 2.8),
    box(5.5, 5.5, w + 3, h + 3, 'none', 0, `stroke="${frame}" stroke-width="4"`),
    box(0, h + 10, w + 14, 7, frame, 1.5),
    box(0, h + 14.5, w + 14, 2.5, shade, 1),
  )

/** Sol con rayos. 60 × 60. */
export const sun = (a: string, b: string) =>
  piece(
    'Sol',
    'cielo tiempo',
    60,
    60,
    move(around(12, shape('M-2.6 -17.5L0 -29L2.6 -17.5Z', b)) + circle(0, 0, 15, a), { x: 30, y: 30 }),
  )

/** Nube. 70 × 36. */
export const cloud = (fill: string) =>
  art(70, 36, shape('M14 34a11 11 0 0 1-1-22 14 14 0 0 1 26-6 12 12 0 0 1 17 8 10 10 0 0 1 0 20Z', fill))

/** Copo de nieve, en tres dibujos. 40 × 40. */
export const snowflake = (color: string, kind = 0, width = 1.5) => {
  const arm = [
    line('M0 0V-18M0 -11L-4.5 -15.5M0 -11L4.5 -15.5M0 -6L-3.5 -9.5M0 -6L3.5 -9.5', color, width),
    line('M0 0V-16M0 -9L-5 -13M0 -9L5 -13M0 -5.5L4.8 -2.8', color, width) + circle(0, -17.6, 1.6, color),
    line('M0 0V-12M-3.5 -15L0 -12L3.5 -15M0 -18.5L3 -15M0 -18.5L-3 -15', color, width) + circle(0, -6.5, 1.5, color),
  ][kind % 3]
  return piece(
    'Copo de nieve',
    'frio navidad hielo',
    40,
    40,
    move(around(6, arm) + circle(0, 0, 1.6, color), { x: 20, y: 20 }),
  )
}

/** Mariposa. 60 × 46. */
export const butterfly = (a: string, b: string, spot: string, body = '#3b2f2a') => {
  const wing =
    shape('M0 -2C6 -20 24 -24 27 -14C29 -4 14 2 0 1Z', a) +
    shape('M0 1C12 0 22 6 19 14C15 23 3 14 0 4Z', b) +
    shape('M5 -5C10 -15 20 -18 22 -13C23 -7 13 -3 5 -3Z', spot, 'opacity=".55"') +
    circle(13, 10, 2.6, spot) +
    circle(23, -14, 1.3, '#fff') +
    circle(24.5, -10, 1, '#fff')
  return piece(
    'Mariposa',
    'insecto animal jardin',
    60,
    46,
    move(wing, { x: 30, y: 24 }),
    move(wing, { x: 30, y: 24, flip: true }),
    oval(30, 25, 1.7, 9.5, body),
    circle(30, 14.5, 2.1, body),
    line('M29.5 13Q27 6 23 4M30.5 13Q33 6 37 4', body, 0.7),
  )
}

/** Abeja. 40 × 34. */
export const bee = () =>
  piece(
    'Abeja',
    'insecto animal jardin',
    40,
    34,
    oval(17, 9, 6, 9, '#fff', -24, 'opacity=".85"'),
    oval(26, 9, 5.4, 8, '#fff', 20, 'opacity=".7"'),
    oval(21, 21, 14, 9.6, '#f2b134'),
    shape('M15 12.7Q12.5 21 15 29.3L19 30.5Q16.5 21 19 11.6ZM23.5 11.6Q22 21 23.5 30.5L28 29Q27 21 28 13Z', '#3b2f2a'),
    circle(9.5, 19, 1.3, '#3b2f2a'),
    line('M8 14Q5 10 3 10M10.5 12.5Q9 8 7 7', '#3b2f2a', 0.9),
    shape('M34.5 19L39 21L34.5 23Z', '#3b2f2a'),
  )

/** Polo. 36 × 80. */
export const popsicle = (a: string, b: string, c: string) =>
  piece(
    'Polo',
    'helado playa comida postre',
    36,
    80,
    box(14.5, 54, 7, 25, '#d9b98a', 3.5),
    '<clipPath id="pop"><rect x="3" y="2" width="30" height="58" rx="13"/></clipPath><g clip-path="url(#pop)">',
    box(0, 0, 36, 24, a),
    shape('M0 20Q9 26 18 20T36 20V44H0Z', b),
    shape('M0 40Q9 46 18 40T36 40V62H0Z', c),
    box(8, 8, 3.4, 44, '#fff', 1.7, 'opacity=".3"'),
    '</g>',
  )

/** Cucurucho. 50 de ancho; la primera bola es la de abajo. */
export const cone = (scoops: string[]) => {
  const base = scoops.length * 20 + 14
  const ball = (c: string, i: number) => {
    const y = base - 10 - i * 20
    return (
      circle(25, y, 16, c) +
      shape(
        `M9 ${y + 3}Q11 ${y + 15} 17 ${y + 10}Q21 ${y + 18} 26 ${y + 11}Q31 ${y + 18} 35 ${y + 10}Q40 ${y + 14} 41 ${y + 3}Z`,
        c,
      ) +
      oval(18, y - 7, 4, 2.6, '#fff', -32, 'opacity=".4"')
    )
  }
  const wafer =
    shape('M9 0H41L25 44Z', '#d99a54') +
    line('M15 3L29 31M25 3L35 17M35 3L20 30M25 3L14 14', '#b5763a', 1) +
    box(7, -3, 36, 6, '#e3ab66', 2.5)
  return piece(
    'Helado',
    'cucurucho playa comida postre',
    50,
    base + 46,
    move(wafer, { y: base }),
    scoops.map(ball).join(''),
  )
}

/** Sandía. 60 × 40. */
export const watermelon = () =>
  piece(
    'Sandía',
    'fruta comida playa',
    60,
    40,
    shape('M2 6A28 28 0 0 0 58 6Z', '#3f7d5a'),
    shape('M5 6A25 25 0 0 0 55 6Z', '#e9f1cf'),
    shape('M8 6A22 22 0 0 0 52 6Z', '#ee6a5f'),
    [
      [18, 12, 20],
      [26, 19, 6],
      [35, 19, -6],
      [43, 12, -20],
      [30, 11, 0],
    ]
      .map(([x, y, r]) => oval(x, y, 1.2, 2, '#3b2f2a', r))
      .join(''),
  )

/** Concha. 50 × 46. */
export const shell = (a: string, b: string) =>
  piece(
    'Concha',
    'mar playa',
    50,
    46,
    shape('M18 38H32L33 45H17Z', b),
    shape('M25 42C10 38 1 26 4 14Q9 9 12 8Q16 2 21 3Q25 0 29 3Q34 2 38 8Q41 9 46 14C49 26 40 38 25 42Z', a),
    line('M25 41V5M25 41Q15 24 13 10M25 41Q35 24 37 10M25 41Q11 32 5.5 17M25 41Q39 32 44.5 17', b, 1.2),
  )

/** Estrella de mar. 50 × 50. */
export const starfish = (a: string, b: string) =>
  piece(
    'Estrella de mar',
    'playa animal',
    50,
    50,
    move(
      around(5, shape('M-7 2Q-5 -12 0 -22Q5 -12 7 2Z', a)) +
        circle(0, 0, 7.5, a) +
        around(
          5,
          times(4, (i) => circle(0, -5 - i * 4, 1 - i * 0.12, b)),
        ) +
        circle(0, 0, 1.4, b),
      { x: 25, y: 27 },
    ),
  )

/** Matraz. 60 × 80. */
export const flask = (liquid: string, light: string, edge = '#3b2f2a', inside = '') =>
  piece(
    'Matraz',
    'ciencia quimica laboratorio',
    60,
    80,
    shape('M23 8V30L5 66Q1 77 13 77H47Q59 77 55 66L37 30V8Z', '#fff', 'opacity=".6"'),
    shape('M14.5 48L5.8 66Q2.5 76 13 76H47Q57.5 76 54.2 66L45.5 48Q38 52 30 48T14.5 48Z', liquid),
    shape('M14.5 48Q22 52 30 48T45.5 48L47 51Q38 55 30 51T13 51Z', light),
    inside,
    line('M23 8V30L5 66Q1 77 13 77H47Q59 77 55 66L37 30V8', edge, 1.8),
    box(19, 3, 22, 5.5, edge, 2.5),
    line('M13 64L21 47', '#fff', 2, 'opacity=".6"'),
  )

/** Tubo de ensayo. 20 × 70. */
export const tube = (liquid: string, edge = '#3b2f2a') =>
  piece(
    'Tubo de ensayo',
    'ciencia quimica laboratorio probeta',
    20,
    70,
    shape('M4 8V59a6 6 0 0 0 12 0V8Z', '#fff', 'opacity=".6"'),
    shape('M4 30V59a6 6 0 0 0 12 0V30Q10 34 4 30Z', liquid),
    line('M4 8V59a6 6 0 0 0 12 0V8', edge, 1.5),
    box(1.5, 3, 17, 5, edge, 2),
    line('M7.5 36V56', '#fff', 1.2, 'opacity=".6"'),
  )

/** Gafas. 70 × 28. */
export const glasses = (color: string, lens = '#ffffff55') =>
  piece(
    'Gafas',
    'leer lectura',
    70,
    28,
    box(4, 5, 26, 19, lens, 8, `stroke="${color}" stroke-width="2.8"`),
    box(40, 5, 26, 19, lens, 8, `stroke="${color}" stroke-width="2.8"`),
    line('M30 11Q35 7 40 11M4 10L1.500 7M66 10L68.500 7', color, 2.6),
    line('M9 15L14 9M45 15L50 9', '#fff', 1.4, 'opacity=".8"'),
  )

/** Sobre cerrado con un corazón. 70 × 50. */
export const envelope = (paper: string, fold: string, seal: string) =>
  piece(
    'Carta de amor',
    'sobre corazon correo san valentin',
    70,
    50,
    box(1, 1, 68, 48, paper, 3),
    line('M2 48L27 25M68 48L43 25', fold, 1),
    shape('M1 4Q1 1 4 1H66Q69 1 69 4L37 30Q35 31.5 33 30Z', fold),
    heart(35, 27, 15, seal),
  )

/** Cerezas. 40 × 46. */
export const cherries = (a: string, light: string, green: string) =>
  piece(
    'Cerezas',
    'fruta comida',
    40,
    46,
    line('M11 32Q14 14 27 4Q28 18 29 30', green, 1.4),
    shape('M27 4Q36 -1 39 8Q31 11 27 4Z', green),
    circle(11, 35, 9, a),
    circle(29, 33, 9, a),
    oval(8, 31, 1.8, 2.8, light, 30),
    oval(26, 29, 1.8, 2.8, light, 30),
  )

/** Tarro con luciérnagas. 60 × 84. */
export const jar = (glass: string, lid: string, light: string) =>
  piece(
    'Tarro de luciérnagas',
    'noche luz bote',
    60,
    84,
    `<radialGradient id="jar"><stop stop-color="${light}" stop-opacity=".9"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>`,
    box(5, 16, 50, 66, glass, 11, 'opacity=".28"'),
    [
      [18, 64, 11],
      [38, 70, 12],
      [30, 48, 10],
      [43, 44, 9],
      [17, 38, 9],
      [33, 30, 8],
    ]
      .map(([x, y, r]) => circle(x, y, r, 'url(#jar)') + circle(x, y, 1.5, '#fffbe0'))
      .join(''),
    box(5, 16, 50, 66, 'none', 11, `stroke="${glass}" stroke-width="1.5" opacity=".8"`),
    line('M11 30V64', '#fff', 2.2, 'opacity=".5"'),
    box(13, 13, 34, 4, glass, 1, 'opacity=".5"'),
    box(10, 4, 40, 10, lid, 2.5),
    line('M10 9H50', '#00000030', 0.8),
  )

const POTIONS = [
  'M15 14V24A16 16 0 1 0 25 24V14Z',
  'M14 14V22L5 34V52Q5 57 10 57H30Q35 57 35 52V34L26 22V14Z',
  'M15 14V24L3 50Q1 57 8 57H32Q39 57 37 50L25 24V14Z',
  'M13 14V20Q5 22 5 28V52Q5 57 10 57H30Q35 57 35 52V28Q35 22 27 20V14Z',
]

/** Frasco de poción. `kind` (0 a 3) elige la forma. 40 × 60. */
export const potion = (liquid: string, light: string, kind = 0, extra = '') =>
  piece(
    'Poción',
    'magia bruja hechizo frasco',
    40,
    60,
    `<clipPath id="pot"><path d="${POTIONS[kind]}"/></clipPath>`,
    shape(POTIONS[kind], '#fff', 'opacity=".22"'),
    '<g clip-path="url(#pot)">',
    shape('M0 33Q10 37 20 33T40 33V60H0Z', liquid),
    shape('M0 33Q10 37 20 33T40 33V36Q30 40 20 36T0 36Z', light),
    circle(14, 46, 1.6, light) + circle(25, 42, 1.2, light) + circle(22, 51, 2, light),
    '</g>',
    extra,
    line(POTIONS[kind], '#f4e8ff', 1.1, 'opacity=".75"'),
    box(13, 5, 14, 8, '#b98a5a', 1.5),
    box(12, 12, 16, 3, '#f4e8ff', 1.2, 'opacity=".8"'),
    line('M10 40Q9 47 12 51', '#fff', 1.5, 'opacity=".6"'),
  )

/** Cristales. 50 × 50. */
export const crystal = (a: string, b: string, c: string) =>
  piece(
    'Cristales',
    'magia gema mineral',
    50,
    50,
    shape('M18 46L14 14L24 2L34 14L32 46Z', a),
    shape('M24 2L34 14L32 46H25Z', b),
    shape('M14 14H34L24 2Z', c),
    shape('M14 46L3 30L7 20L14 24L20 46Z', b),
    shape('M7 20L14 24L20 46L12 34Z', a),
    shape('M31 46L37 24L44 19L48 29L40 46Z', a),
    shape('M44 19L48 29L40 46L41 30Z', c),
  )

/** Castillo. 100 × 110. */
export const castle = (wall: string, shade: string, roof: string, light: string) => {
  const tower = (x: number, y: number, w: number, top: number) => {
    const c = x + w / 2
    return (
      box(x, y, w, 110 - y, wall) +
      box(x + w * 0.62, y, w * 0.38, 110 - y, shade) +
      shape(`M${x - 2} ${y}L${c} ${y - top}L${x + w + 2} ${y}Z`, roof) +
      shape(`M${c} ${y - top}L${x + w + 2} ${y}H${x + w * 0.6}Z`, '#000', 'opacity=".16"') +
      line(`M${c} ${y - top}v-5`, shade, 0.8) +
      shape(`M${c} ${y - top - 5}l6 1.5l-6 1.5Z`, light)
    )
  }
  const slit = (x: number, y: number, s = 1) =>
    shape(`M${x - 1.6 * s} ${y + 3 * s}V${y}a${1.6 * s} ${1.6 * s} 0 0 1 ${3.2 * s} 0V${y + 3 * s}Z`, light)
  return piece(
    'Castillo',
    'magia princesa reino cuento',
    100,
    110,
    tower(40, 36, 18, 24),
    tower(14, 52, 13, 19),
    tower(72, 46, 13, 21),
    tower(28, 62, 10, 15),
    box(8, 74, 84, 36, wall),
    box(8, 74, 84, 4, shade, 0, 'opacity=".5"'),
    times(17, (i) => box(8 + i * 5, 71, 3, 4, wall)),
    tower(1, 70, 12, 17),
    tower(87, 66, 12, 18),
    shape('M41 110V96a9 9 0 0 1 18 0V110Z', shade),
    shape('M44 110V97a6 6 0 0 1 12 0V110Z', light, 'opacity=".75"'),
    slit(49, 44, 1.3) + slit(49, 56, 1.3),
    [
      [20.5, 60],
      [78.5, 54],
      [33, 70],
      [7, 80],
      [93, 76],
      [24, 88],
      [76, 88],
      [33, 88],
      [67, 88],
    ]
      .map(([x, y]) => slit(x, y))
      .join(''),
  )
}

/** Daga con la punta hacia abajo. 40 × 150. */
export const dagger = (blade: string, shade: string, gold: string, gem: string) =>
  piece(
    'Daga',
    'arma cuchillo puñal espada',
    40,
    150,
    shape('M14 46H26L24 118L20 146L16 118Z', blade),
    shape('M20 46H26L24 118L20 146Z', shade),
    line('M20 52V112', gold, 0.7, 'opacity=".6"'),
    box(16.5, 12, 7, 30, gold, 2),
    times(6, (i) => line(`M16.5 ${18 + i * 4}l7 -3`, shade, 0.9)),
    shape('M20 38Q32 40 38 34Q38 46 28 47H12Q2 46 2 34Q8 40 20 38Z', gold),
    circle(20, 8, 6.4, gold),
    circle(20, 8, 3.6, gem),
    shape('M20 39L23.5 43L20 47L16.5 43Z', gem),
    circle(18.8, 6.8, 1, '#fff', 'opacity=".7"'),
  )

/** Llave antigua. 30 × 90. */
export const key = (gold: string, gem: string) =>
  piece(
    'Llave',
    'secreto misterio',
    30,
    90,
    circle(15, 13, 10, 'none', `stroke="${gold}" stroke-width="3"`),
    heart(15, 13.5, 9, gem),
    box(13.2, 23, 3.6, 62, gold, 1.4),
    box(11, 27, 8, 3, gold, 1),
    box(16, 70, 9, 4, gold, 1),
    box(16, 77, 7, 5, gold, 1),
  )

/** Sol con cara. 80 × 80. */
export const sunFace = (gold: string, dark: string) =>
  piece(
    'Sol con cara',
    'astrologia tarot cielo magia',
    80,
    80,
    move(
      around(8, shape('M-5 -20Q-1 -28 -3 -38Q6 -30 5 -20Z', gold)) +
        around(8, shape('M-2.5 -20L0 -32L2.5 -20Z', gold), 22.5) +
        circle(0, 0, 19, gold) +
        circle(0, 0, 16.5, 'none', `stroke="${dark}" stroke-width=".7" opacity=".6"`) +
        line('M-9 -4Q-6 -7 -3 -4M3 -4Q6 -7 9 -4M-5 7Q0 11 5 7M0 -3L-1.5 3H1', dark, 1.1) +
        circle(-9, 3, 2.4, dark, 'opacity=".14"') +
        circle(9, 3, 2.4, dark, 'opacity=".14"'),
      { x: 40, y: 40 },
    ),
  )

/** Pluma. 30 × 90. */
export const feather = (a: string, b: string) =>
  piece(
    'Pluma',
    'escribir',
    30,
    90,
    shape('M15 80Q0 50 6 22Q10 8 20 2Q28 26 24 48Q21 66 15 80Z', a),
    shape('M15 80Q14 40 20 2Q28 26 24 48Q21 66 15 80Z', b),
    line('M14 89Q14 40 19 8', '#00000055', 0.8),
  )

/** Guirnalda de luces, de `w` de ancho. */
export const lights = (w: number, drop: number, n: number, wire: string, colors: string[]): Art => {
  const y = (t: number) => 2 + Math.abs(Math.sin(t * Math.PI * 2)) * drop
  return piece(
    'Guirnalda de luces',
    'navidad bombillas',
    w,
    drop + 12,
    line(curve(Array.from({ length: 41 }, (_, i): [number, number] => [(w * i) / 40, y(i / 40)])), wire, 0.7),
    times(n, (i) => {
      const t = (i + 0.5) / n
      const color = colors[i % colors.length]
      return (
        circle(w * t, y(t) + 4.6, 5.4, color, 'opacity=".25"') +
        box(w * t - 1, y(t), 2, 2.4, wire, 0.5) +
        oval(w * t, y(t) + 4.6, 2, 2.8, color)
      )
    }),
  )
}

/** Destellos. 100 × 60. */
export const sparkles = (color: string) =>
  piece(
    'Destellos',
    'estrellas brillo magia',
    100,
    60,
    star(50, 18, 13, color, 4, 0.2),
    star(20, 36, 7, color, 4, 0.2),
    star(80, 40, 8, color, 4, 0.2),
    [
      [34, 12],
      [66, 48],
      [8, 16],
      [92, 18],
      [46, 50],
    ]
      .map(([x, y]) => circle(x, y, 1.3, color))
      .join(''),
  )
