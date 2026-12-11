/** Objetos y personajes de novela, pensados para usarse como pegatinas. Todos son dibujos propios. */
import { around, box, circle, crescent, heart, img, line, move, oval, piece, round, shape, star, times } from './kit'
import type { Art, ImageLayer } from './kit'
import { leaf } from './plants'

/** Añade el borde blanco y la sombra de una pegatina troquelada. `width` es lo que medirá en la página. */
export function sticker(a: Art, width: number): Art {
  const mm = a.w / width
  const pad = round(3 * mm)
  return {
    ...a,
    plain: a,
    w: a.w + pad * 2,
    h: a.h + pad * 2,
    body:
      `<filter id="sticker" x="0" y="0" width="${a.w + pad * 2}" height="${a.h + pad * 2}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">` +
      `<feGaussianBlur in="SourceAlpha" stdDeviation="${round(0.95 * mm)}"/>` +
      '<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 26 -1.6" result="edge"/>' +
      `<feGaussianBlur in="edge" stdDeviation="${round(0.45 * mm)}"/><feOffset dy="${round(0.5 * mm)}"/>` +
      '<feColorMatrix values="0 0 0 0 .12  0 0 0 0 .08  0 0 0 0 .1  0 0 0 .38 0" result="shadow"/>' +
      '<feMerge><feMergeNode in="shadow"/><feMergeNode in="edge"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      `<g filter="url(#sticker)">${move(a.body, { x: pad, y: pad })}</g>`,
  }
}

/** Pegatina en la página: `width` es el ancho del dibujo, sin contar el borde. */
export const stick = (a: Art, x: number, y: number, width: number, rot = 0, flip = false): ImageLayer => {
  const s = sticker(a, width)
  return img(s, x, y, (width * s.w) / a.w, { rot, flip })
}

// Personas --------------------------------------------------------------------------

interface Person {
  name: string
  /** Con qué se encuentra en el buscador, además del nombre. */
  tags: string
  skin: string
  hair: string
  /** Brillo del pelo. */
  shine: string
  style: 'bun' | 'long' | 'bob' | 'short' | 'messy'
  outfit: 'coat' | 'jersey' | 'suit' | 'sweater' | 'dress' | 'fur'
  color: string
  accent: string
  glasses?: boolean
}

/** Retrato de medio cuerpo, con los ojos cerrados. 70 × 84. */
export function person({ name, tags, skin, hair, shine, style, outfit, color, accent, glasses }: Person) {
  const long = style === 'long' || style === 'bob' || style === 'bun'
  const behind = {
    bun: circle(35, 8, 8, hair) + line('M31 6Q35 3 39 6', shine, 1),
    long: shape('M16 30C14 8 56 8 54 30C55 48 60 56 56 68Q35 76 14 68C10 56 15 48 16 30Z', hair),
    bob: shape('M15 30C13 8 57 8 55 30L57 48Q50 53 46 49H24Q20 53 13 48Z', hair),
    short: '',
    messy: '',
  }[style]
  const fringe = {
    bun: 'M18 32C15 10 55 10 52 32C51 24 46 19 39 17C32 21 22 22 18 32Z',
    long: 'M18 34C14 8 56 8 52 34C51 25 45 20 36 16C30 22 20 24 18 34Z',
    bob: 'M18 30C15 9 55 9 52 30Q50 24 47 23Q35 27 23 23Q20 24 18 30Z',
    short: 'M18 30C13 8 30 7 38 8C52 8 56 18 52 30Q51 23 47 20Q36 22 27 18Q20 21 18 30Z',
    messy:
      'M17 31Q12 22 17 16Q18 9 26 10Q31 4 38 8Q46 5 49 12Q56 16 53 31Q51 25 48 21L43 24L41 19L34 23L31 18L25 23Q20 24 17 31Z',
  }[style]
  const shoulders = 'M6 84C6 66 16 60 27 58H43C54 60 64 66 64 84Z'
  const clothes = {
    coat:
      shape(shoulders, '#fbfaf6') +
      shape('M28 57L35 72L42 57L40 84H30Z', color) +
      line('M27 58L33 76M43 58L37 76M18 70V84M52 70V84', '#cfd3da', 1) +
      box(46, 73, 8, 8, 'none', 1, 'stroke="#cfd3da" stroke-width="1"') +
      line('M49 71V76', accent, 1.6),
    jersey:
      shape(shoulders, color) +
      shape('M26 58Q35 68 44 58L47 59Q35 73 23 59Z', accent) +
      shape('M7 74Q10 66 15 63L20 84H6ZM63 74Q60 66 55 63L50 84H64Z', accent) +
      heart(35, 78, 8, accent),
    suit:
      shape(shoulders, color) +
      shape('M28 57L35 78L42 57Z', '#f7f5f2') +
      shape('M33 62H37L38.500 76L35 80L31.500 76Z', accent) +
      line('M27 58L34 80M43 58L36 80M27 58L24 66L29 68M43 58L46 66L41 68', '#ffffff38', 1),
    sweater:
      shape(shoulders, color) +
      shape('M26 58Q35 65 44 58L45 62Q35 70 25 62Z', accent) +
      line('M14 70V84M56 70V84', '#00000022', 1),
    dress:
      shape('M6 84C6 68 14 61 27 58H43C56 61 64 68 64 84Z', skin) +
      shape('M16 84Q15 74 20 71Q28 70 35 77Q42 70 50 71Q55 74 54 84Z', color) +
      line('M20 72L25 59M50 72L45 59', color, 1.8) +
      circle(35, 66, 1.5, accent) +
      line('M27 59Q35 69 43 59', accent, 0.7),
    fur:
      shape('M3 84C3 64 16 58 35 58S67 64 67 84Z', color) +
      times(9, (i) => circle(12 + i * 5.8, 63 + Math.abs(i - 4) * 1.5, 4.8, accent)),
  }[outfit]
  return piece(
    name,
    `persona personaje novela amor romance ${tags}`,
    70,
    84,
    behind,
    outfit === 'dress' ? '' : shape('M29 48H41V60Q35 66 29 60Z', skin),
    clothes,
    outfit === 'dress' ? shape('M29 48H41V62H29Z', skin) : '',
    shape('M29 50Q35 55 41 50V54Q35 58 29 54Z', '#00000018'),
    oval(18.5, 35, 2.6, 3.8, skin) + oval(51.5, 35, 2.6, 3.8, skin),
    shape('M19 30C19 15 51 15 51 30C51 44 44 52 35 52S19 44 19 30Z', skin),
    oval(25.5, 40, 3.2, 2, '#e5706a', 0, 'opacity=".35"') + oval(44.5, 40, 3.2, 2, '#e5706a', 0, 'opacity=".35"'),
    line('M25 34Q28 37 31 34M39 34Q42 37 45 34', '#3b2a26', 1.2),
    long ? line('M25 34L23.500 35.200M45 34L46.500 35.200', '#3b2a26', 1) : '',
    line(
      long
        ? 'M25 29.500Q28 27.500 31 29.500M39 29.500Q42 27.500 45 29.500'
        : 'M24.500 29.500L31 28.500M45.500 29.500L39 28.500',
      hair,
      long ? 0.9 : 1.7,
    ),
    line('M35 37V40.500', '#00000030', 1),
    long
      ? shape('M31.500 44.500Q33.500 43.500 35 44.300Q36.500 43.500 38.500 44.500Q35 48.500 31.500 44.500Z', '#b9434c')
      : line('M31.500 45Q35 47 38.500 44.500', '#8a4a40', 1.2),
    shape(fringe, hair),
    line('M24 18Q30 12 38 13', shine, 1.2, 'opacity=".7"'),
    glasses ? line('M23 32h9v5.500h-9ZM38 32h9v5.500h-9ZM32 34h6', '#3b2f2a', 1.1) : '',
  )
}

// Ciencia ---------------------------------------------------------------------------

/** Café para llevar con una calabaza en la funda. 50 × 74. */
export const pumpkinLatte = () =>
  piece(
    'Café de calabaza',
    'bebida latte vaso',
    50,
    74,
    shape('M8 18H42L38 70Q37 73 34 73H16Q13 73 12 70Z', '#fbf3e4'),
    shape('M10 32H40L38.200 56H11.800Z', '#c9824a'),
    oval(21, 45, 4.5, 6.5, '#e07b2e') + oval(29, 45, 4.5, 6.5, '#e07b2e') + oval(25, 45, 4.2, 7, '#f0954a'),
    shape('M24 39Q24 36 22.500 35L25.500 34.500Q27 36 26.500 39Z', '#4f6b3c'),
    box(5, 11, 40, 8, '#6d3f2b', 2.5),
    box(9, 5, 32, 7, '#7d4b34', 2.5),
    box(22, 6.5, 7, 2, '#3f231a', 1),
  )

/** Crema solar. 34 × 74. */
export const sunscreen = () =>
  piece(
    'Crema solar',
    'protector playa bote',
    34,
    74,
    shape('M3 4H31L28 58H6Z', '#f7c552'),
    box(2, 2, 30, 5, '#eab03a', 1),
    move(around(8, line('M0 -7.500V-10.500', '#fff8e6', 1.6)) + circle(0, 0, 5.4, '#fff8e6'), { x: 17, y: 25 }),
    box(10, 41, 14, 2.4, '#fff8e6', 1.2) + box(12, 46, 10, 2.4, '#fff8e6', 1.2),
    box(8, 58, 18, 13, '#e0782e', 2),
    line('M12 61V68M17 61V68M22 61V68', '#c05f1e', 1),
  )

/** Microscopio. 60 × 76. */
export const microscope = (a = '#2f5d73', b = '#1f3f52', gold = '#e0a83e') =>
  piece(
    'Microscopio',
    'ciencia laboratorio biologia',
    60,
    76,
    line('M34 22C54 26 56 52 38 64', a, 6),
    box(8, 66, 44, 8, b, 3),
    box(10, 50, 30, 4.5, b, 1.5),
    box(34, 52, 6, 15, a, 1),
    move(
      box(-6, -24, 12, 32, a, 2) + box(-4.5, -32, 9, 9, b, 2) + box(-4, 8, 8, 8, gold, 1) + box(-2.5, 16, 5, 5, b, 1),
      { x: 27, y: 28, rot: 18 },
    ),
    circle(41, 44, 4, gold),
    heart(23, 48, 6, '#d9525e'),
  )

/** Átomo con un corazón en el centro. 70 × 70. */
export const atom = (color: string, core: string) =>
  piece(
    'Átomo',
    'ciencia fisica molecula',
    70,
    70,
    [0, 60, 120].map((r) => oval(35, 35, 31, 11.5, 'none', r, `stroke="${color}" stroke-width="2.2"`)).join(''),
    heart(35, 35.5, 17, core),
    circle(66, 35, 3, color) + circle(19.5, 8.2, 3, color) + circle(19.5, 61.8, 3, color),
  )

/** Cerebro. 70 × 58. */
export const brain = (a = '#f2a0ac', b = '#d4687c') =>
  piece(
    'Cerebro',
    'ciencia neurociencia mente',
    70,
    58,
    shape('M42 46Q50 48 50 56H42Q42 50 36 48Z', b),
    shape(
      'M12 42C2 40 2 28 8 25C5 15 14 8 22 10C27 2 40 2 45 8C56 6 66 14 63 24C70 30 66 42 56 42C50 50 38 50 33 44C26 50 16 49 12 42Z',
      a,
    ),
    line(
      'M22 10Q18 17 24 21M8 25Q15 24 17 30M45 8Q38 12 41 19Q48 20 47 27M63 24Q56 23 54 29M33 44Q31 36 37 33M26 30Q34 28 33 21M12 42Q19 42 22 37M56 42Q51 38 45 39',
      b,
      2,
    ),
  )

/** Casco de astronauta. 64 × 64. */
export const astronaut = (visor = '#4b3f7a') =>
  piece(
    'Casco de astronauta',
    'espacio nasa ciencia',
    64,
    64,
    shape('M14 50H50L54 62H10Z', '#d7dbe6'),
    circle(32, 30, 27, '#f6f6fa'),
    box(1, 23, 8, 16, '#cfd4e2', 3) + box(55, 23, 8, 16, '#cfd4e2', 3),
    box(12, 15, 40, 31, '#e0a83e', 14),
    box(14.5, 17.5, 35, 26, visor, 12),
    star(26, 27, 3.4, '#fff') + circle(38, 35, 1, '#fff') + circle(33, 23.5, 0.9, '#fff') + heart(40, 27, 6, '#f08ba0'),
    line('M19 33Q18 24 25 21', '#ffffff99', 1.8),
  )

/** Matraz pequeño que brilla, como el radio. 44 × 64. */
export const radium = () =>
  piece(
    'Matraz de radio',
    'ciencia marie curie quimica laboratorio',
    44,
    64,
    circle(22, 43, 18, '#bff4a8', 'opacity=".5"'),
    shape('M16 9V27A17 17 0 1 0 28 27V9Z', '#e8fbe0'),
    shape('M6.500 38A16.500 16.500 0 1 0 37.500 38Q30 42 22 38T6.500 38Z', '#79d66a'),
    line('M16 9V27A17 17 0 1 0 28 27V9', '#36613a', 1.8),
    box(13, 4, 18, 6, '#36613a', 2),
    star(22, 48, 6, '#f4ffe9', 4, 0.25) + circle(14, 46, 1.3, '#f4ffe9') + circle(30, 52, 1.3, '#f4ffe9'),
  )

/** Gato negro que se asoma, sentado de frente. 56 × 70. */
export const catFront = (fur: string, eye: string, collar: string) =>
  piece(
    'Gato',
    'animal mascota',
    56,
    70,
    line('M42 62C56 62 54 46 48 42', fur, 5),
    shape('M12 68C8 46 16 36 28 36S48 46 44 68Z', fur),
    shape('M10 26L9 5Q10 3 12 4.500L22 12H34L44 4.500Q46 3 47 5L46 26C46 36 38 41 28 41S10 36 10 26Z', fur),
    shape('M12.500 8L18 13L13 18ZM43.500 8L38 13L43 18Z', '#e79aa3', 'opacity=".6"'),
    oval(20, 25, 4.2, 4.6, eye) +
      oval(36, 25, 4.2, 4.6, eye) +
      oval(20, 25, 1.3, 3.8, '#15110f') +
      oval(36, 25, 1.3, 3.8, '#15110f'),
    shape('M26 30.500H30L28 33Z', '#e79aa3'),
    line(
      'M28 33Q25 36 23 34M28 33Q31 36 33 34M14 31L5 29.500M14 33.500L6 35M42 31L51 29.500M42 33.500L50 35',
      '#ffffff99',
      0.8,
    ),
    line('M15 39Q28 46 41 39', collar, 2.6),
    circle(28, 44.5, 2.4, '#e9b949'),
    line('M22 68V58M34 68V58', '#ffffff22', 1.2),
  )

/** Erizo. 64 × 44. */
export const hedgehog = () =>
  piece(
    'Erizo',
    'animal mascota',
    64,
    44,
    times(11, (i) =>
      move(shape('M-5 0L0 -13L5 0Z', i % 2 ? '#6d4c3b' : '#5a3d2f'), {
        x: 36 + Math.cos(Math.PI + (i * Math.PI) / 10) * 20,
        y: 34 + Math.sin(Math.PI + (i * Math.PI) / 10) * 19,
        rot: -90 + i * 18,
      }),
    ),
    shape('M14 38C12 18 24 12 37 12C52 12 60 24 58 38Z', '#6d4c3b'),
    line('M28 20l-2 6M36 18l-1 6M44 20l0 6M34 28l-2 6M42 29l-1 6M50 27l0 6', '#a37b62', 1.4),
    shape('M4 33C8 26 14 20 22 22C30 26 28 40 20 41H12Q5 38 4 33Z', '#f0d9bd'),
    circle(4.5, 33, 2.2, '#3b2a26') + circle(14, 29.5, 1.5, '#3b2a26'),
    oval(17, 34.5, 2.4, 1.5, '#e5706a', 0, 'opacity=".4"'),
    circle(21.5, 22, 3.6, '#d9b48f'),
    oval(22, 41, 4, 1.8, '#d9b48f') + oval(46, 40, 4, 1.8, '#d9b48f'),
  )

/** Cuña de queso. 60 × 44. */
export const cheese = () =>
  piece(
    'Queso',
    'comida',
    60,
    44,
    shape('M3 22L42 4Q57 8 57 22Z', '#fbdc7c'),
    shape('M3 22H57V41H3Z', '#f2c14e'),
    circle(16, 32, 4, '#dca12f') +
      circle(34, 29, 3, '#dca12f') +
      circle(45, 35, 4, '#dca12f') +
      circle(27, 38, 2, '#dca12f') +
      oval(40, 14, 4, 2.2, '#eec25a'),
  )

/** Pizarra con ecuaciones. 80 × 56. */
export const chalkboard = () =>
  piece(
    'Pizarra',
    'ciencia fisica clase universidad formulas',
    80,
    56,
    box(1, 1, 78, 52, '#b07a48', 2.5),
    box(5, 5, 70, 44, '#2f5548', 1),
    line('M12 15H24M18 11V19M30 12Q34 10 33 15Q32 19 29 19H35M41 13H47M41 17H47', '#f2f4ea', 1.3),
    heart(58, 15, 9, '#f5b5bd'),
    line('M12 43V26M12 43H36M13 41Q22 40 25 32T36 27', '#f2f4ea', 1.2),
    line('M46 29H68M46 35H62M46 41H66', '#f2f4ea', 1.1, 'opacity=".6"'),
    box(30, 49, 12, 2.5, '#fff', 1),
  )

/** Móvil con un mensaje. 36 × 66. */
export const phone = (screen: string, bubble: string) =>
  piece(
    'Móvil',
    'telefono mensaje chat',
    36,
    66,
    box(1, 1, 34, 64, '#2c2730', 6),
    box(3.5, 4, 29, 58, screen, 4),
    box(7, 12, 18, 9, '#ffffff', 4) + line('M11 16.500H21', '#b9b3c2', 1.4),
    box(12, 25, 17, 9, bubble, 4) + heart(20.5, 29.7, 6, '#fff'),
    box(7, 38, 20, 9, '#ffffff', 4) + line('M11 42.500H23', '#b9b3c2', 1.4),
    box(7, 53, 22, 5, '#ffffff', 2.5, 'opacity=".7"'),
    box(13, 6, 10, 2, '#2c2730', 1),
  )

// Hockey y universidad ---------------------------------------------------------------

/** Patín de hielo. 66 × 70. */
export const skate = (boot: string, dark: string, lace: string) =>
  piece(
    'Patín',
    'hockey hielo deporte',
    66,
    70,
    shape('M12 4H34V26Q36 34 48 36Q60 38 60 48V52H10Z', boot),
    shape('M12 4H18V52H10Z', dark) + box(11, 2, 24, 5, dark, 2),
    box(8, 51, 54, 4, dark, 1.5),
    line('M18 55V62M50 55V62', '#8e99a8', 3),
    shape('M6 62H58Q64 62 64 57L66 58Q66 67 58 67H6Z', '#c6d0dc'),
    line('M24 12H35M24 18H35M25 24H36M27 30L38 28M33 35L42 32', lace, 1.8),
  )

/** Palos de hockey cruzados con el disco. 80 × 76. */
export const hockeySticks = (shaft: string, tape: string) => {
  const one = (flip: boolean) =>
    move(line('M0 -36L0 26Q0 32 6 32H20', shaft, 4.6) + line('M8 32H20', tape, 5.4) + line('M0 -36V-26', tape, 5.2), {
      x: 40,
      y: 38,
      rot: flip ? 34 : -34,
      flip,
    })
  return piece(
    'Palos de hockey',
    'hielo deporte stick disco',
    80,
    76,
    one(false),
    one(true),
    oval(40, 66, 11, 4, '#26262c') + box(29, 62, 22, 4, '#26262c') + oval(40, 62, 11, 4, '#3c3c46'),
  )
}

/** Camiseta de hockey. 76 × 72. */
export const jersey = (a: string, b: string, c: string) =>
  piece(
    'Camiseta de hockey',
    'deporte equipo ropa',
    76,
    72,
    shape('M26 4L4 16L2 50L16 52L18 34V69H58V34L60 52L74 50L72 16L50 4Q38 12 26 4Z', a),
    shape('M2.800 40L2 50L16 52L16.800 42ZM73.200 40L74 50L60 52L59.200 42ZM18 56H58V63H18Z', b),
    shape('M26 4Q38 12 50 4L53 5.600Q38 17 23 5.600Z', b),
    line('M35 11L41 18M41 11L35 18', c, 1.2),
    heart(38, 37, 22, c),
    heart(38, 37, 14, b),
  )

/** Banderín. 80 × 44. */
export const pennant = (a: string, b: string) =>
  piece(
    'Banderín',
    'hockey deporte equipo universidad',
    80,
    44,
    box(1, 1, 4, 42, '#b98a5a', 2),
    shape('M5 3L78 22L5 41Z', a),
    shape('M5 3L13 5V39L5 41Z', b),
    heart(32, 22, 17, b),
    star(51, 22, 4.5, b, 5, 0.45),
  )

/** Guitarra. 50 × 110. */
export const guitar = (body: string, dark: string) =>
  piece(
    'Guitarra',
    'musica instrumento cancion',
    50,
    110,
    box(22, 12, 6, 50, '#6b4632', 1),
    box(19.5, 1, 11, 14, '#4e3225', 2),
    line('M18 4H15M18 8H15M18 12H15M32 4H35M32 8H35M32 12H35', '#d8c9a8', 1.8),
    shape(
      'M25 52C36 50 41 58 37 66C36 72 47 76 46 90C45 104 36 108 25 108S5 104 4 90C3 76 14 72 13 66C9 58 14 50 25 52Z',
      body,
    ),
    circle(25, 72, 7, dark) + circle(25, 72, 8.5, 'none', `stroke="#fff3d6" stroke-width="1"`),
    box(16, 92, 18, 4, dark, 1.5),
    line('M23.500 14V92M25 14V92M26.500 14V92', '#f5ead2', 0.4),
    times(6, (i) => line(`M22 ${20 + i * 6}h6`, '#d8c9a8', 0.6)),
    heart(36, 98, 6, '#fff3d6', -14),
  )

/** Micrófono. 40 × 84. */
export const microphone = (color: string) =>
  piece(
    'Micrófono',
    'musica cantar cancion',
    40,
    84,
    move(
      shape('M-5 14H5L3 60H-3Z', '#2c2730') +
        box(-8, 8, 16, 7, color, 2) +
        circle(0, -3, 12.5, '#c9ccd6') +
        line('M-11 -8L9 -11M-12 -2L12 -6M-11 4L12 1M-6 -14L-4 9M1 -15L3 9M7 -13L8 6', '#8a8fa0', 0.8) +
        box(-2, 24, 4, 7, color, 1.5),
      { x: 24, y: 20, rot: 18 },
    ),
  )

/** Notas musicales. 50 × 44. */
export const notes = (color: string) =>
  piece(
    'Notas musicales',
    'musica cancion',
    50,
    44,
    line('M14 34V8L40 4V30', color, 2.6),
    shape('M13 7L41 3V10L13 14Z', color),
    oval(9.5, 35, 6, 4.5, color, -18),
    oval(35.5, 31, 6, 4.5, color, -18),
  )

/** Vaso de fiesta. 44 × 56. */
export const redCup = () =>
  piece(
    'Vaso rojo',
    'fiesta bebida universidad',
    44,
    56,
    shape('M4 8H40L35 54H9Z', '#d63a3f'),
    oval(22, 8, 18, 4, '#fff'),
    oval(22, 8.6, 15, 2.6, '#f3c15a'),
    line('M6.500 22H37.500M7.800 33H36.200', '#b32a30', 1.4),
    line('M10 14L12 48', '#ffffff66', 2),
  )

/** Porción de pizza. 54 × 62. */
export const pizza = () =>
  piece(
    'Pizza',
    'comida fiesta',
    54,
    62,
    shape('M4 12Q27 0 50 12L27 60Z', '#f6c65b'),
    shape('M1 11Q27 -5 53 11Q53 18 49 17Q27 6 5 17Q1 18 1 11Z', '#c98541'),
    circle(20, 23, 5, '#cf4a3a') + circle(34, 24, 5, '#cf4a3a') + circle(27, 40, 4.6, '#cf4a3a'),
    leaf(0, 0, 'none'),
    line('M27 30l3 2M14 18l3 1M30 50l-2 2', '#4f7d46', 1.8),
  )

// Mafia y dark romance -----------------------------------------------------------------

/** Zapato de tacón. 70 × 56. */
export const heel = (color: string, dark: string) =>
  piece(
    'Tacón',
    'zapato moda glamour',
    70,
    56,
    shape('M6 8Q14 6 18 14Q26 32 44 38Q60 40 67 48Q68 53 62 53H44Q30 50 20 36L15 30L13 53H9.500Z', color),
    shape('M44 38Q60 40 67 48Q68 53 62 53H44Q52 50 44 38Z', dark),
    line('M9 12Q15 22 14 31', dark, 1.4),
    line('M22 25Q33 35 46 39', '#ffffff66', 1.4),
  )

/** Copa con aceituna. 50 × 76. */
export const martini = (drink: string) =>
  piece(
    'Martini',
    'copa coctel bebida fiesta',
    50,
    76,
    shape('M8 14H42L25 36Z', drink, 'opacity=".9"'),
    line('M3 6H47L25 37ZM25 37V68M12 70Q25 65 38 70', '#f4ecec', 2),
    line('M16 25L38 3', '#c9a24a', 1.2),
    circle(25, 16, 4.2, '#7c9a4b') + circle(26.3, 15, 1.3, '#c93c3c'),
    line('M3 6H47L25 37ZM25 37V68M12 70Q25 65 38 70', '#8f8794', 0.6),
  )

/** Copa de vino. 40 × 76. */
export const wine = (drink: string) =>
  piece(
    'Copa de vino',
    'bebida fiesta',
    40,
    76,
    shape('M6 6H34Q38 34 20 38Q2 34 6 6Z', '#ffffff', 'opacity=".35"'),
    shape('M5 19Q12 22 20 19T35 19Q35 35 20 38Q5 35 5 19Z', drink),
    line('M6 6H34Q38 34 20 38Q2 34 6 6ZM20 38V69M9 71Q20 66 31 71', '#d9cfd6', 1.8),
    line('M10 12Q9 22 12 28', '#fff', 1.4, 'opacity=".7"'),
  )

/** Anillo de compromiso. 46 × 60. */
export const ring = (gold: string) =>
  piece(
    'Anillo',
    'boda compromiso joya diamante amor',
    46,
    60,
    circle(23, 39, 16.5, 'none', `stroke="${gold}" stroke-width="5"`),
    shape('M11 9L16 3H30L35 9L23 23Z', '#dff1f7'),
    shape('M16 3L19 9H27L30 3ZM19 9L23 23L27 9Z', '#a9d6e6'),
    line('M11 9H35', '#7fb8cc', 0.8),
    shape('M18 20L23 25L28 20L27 26H19Z', gold),
    line('M12 33Q14 28 19 26', '#fff', 1.4, 'opacity=".7"'),
  )

/** Pintalabios. 28 × 66. */
export const lipstick = (color: string, metal = '#d5ab55') =>
  piece(
    'Pintalabios',
    'maquillaje beso moda glamour',
    28,
    66,
    shape('M8 28V12Q10 3 20 3V28Z', color),
    shape('M15 28V5Q17 3 20 3V28Z', '#000', 'opacity=".14"'),
    box(6, 26, 16, 12, metal, 1),
    box(3, 37, 22, 27, '#231b22', 2),
    box(3, 42, 22, 2, metal),
    line('M7 48V60', '#ffffff44', 1.6),
  )

/** Naipe de corazones. 46 × 64. */
export const card = (color = '#b3202e') =>
  piece(
    'As de corazones',
    'carta poker naipe amor juego',
    46,
    64,
    box(1, 1, 44, 62, '#fdf8ef', 5),
    heart(23, 33, 22, color),
    `<text x="5.500" y="14" font-family="Georgia,serif" font-size="11" font-weight="700" fill="${color}">A</text>`,
    heart(9.3, 19.5, 6, color),
    move(`<text x="0" y="0" font-family="Georgia,serif" font-size="11" font-weight="700" fill="${color}">A</text>`, {
      x: 40.5,
      y: 50,
      rot: 180,
    }),
    heart(36.7, 44.5, 6, color, 180),
  )

/** Par de dados. 64 × 44. */
export const dice = (color: string) => {
  const die = (dots: number[][]) =>
    box(-13, -13, 26, 26, color, 5) + dots.map(([x, y]) => circle(x, y, 2.3, '#fff')).join('')
  return piece(
    'Dados',
    'juego casino apuesta',
    64,
    44,
    move(
      die([
        [-6, -6],
        [6, 6],
        [0, 0],
        [-6, 6],
        [6, -6],
      ]),
      { x: 19, y: 20, rot: -14 },
    ),
    move(
      die([
        [-6, -6],
        [6, 6],
        [0, 0],
      ]),
      { x: 45, y: 25, rot: 16 },
    ),
  )
}

/** Frasco de perfume. 44 × 58. */
export const perfume = (liquid: string, metal: string) =>
  piece(
    'Perfume',
    'moda glamour frasco',
    44,
    58,
    box(16, 2, 12, 10, metal, 2),
    box(13, 11, 18, 5, metal, 1),
    box(4, 16, 36, 40, '#fff', 7, 'opacity=".5"'),
    box(7, 26, 30, 27, liquid, 5),
    box(4, 16, 36, 40, 'none', 7, `stroke="${metal}" stroke-width="1.600"`),
    box(13, 32, 18, 14, '#fff8ee', 1.5),
    heart(22, 39.5, 8, liquid),
  )

/** Cúpulas de Moscú. 84 × 100. */
export const domes = () => {
  const dome = (x: number, y: number, w: number, a: string, b: string, h: number) =>
    box(x - w * 0.32, y, w * 0.64, 100 - y, '#e8d9c6') +
    box(x + w * 0.1, y, w * 0.22, 100 - y, '#00000018') +
    shape(
      `M${x - w * 0.32} ${y}C${x - w * 0.78} ${y - h * 0.35} ${x - w * 0.3} ${y - h * 0.66} ${x} ${y - h}C${x + w * 0.3} ${y - h * 0.66} ${x + w * 0.78} ${y - h * 0.35} ${x + w * 0.32} ${y}Z`,
      a,
    ) +
    line(
      `M${x} ${y - h}Q${x - w * 0.38} ${y - h * 0.4} ${x - w * 0.12} ${y}M${x} ${y - h}Q${x + w * 0.38} ${y - h * 0.4} ${x + w * 0.12} ${y}`,
      b,
      w * 0.085,
    ) +
    line(`M${x} ${y - h}v-7M${x - 2} ${y - h - 4.5}h4`, '#d8a83f', 1.2) +
    box(x - w * 0.06, y + 8, w * 0.12, 8, '#5b3b4b', w * 0.06)
  return piece(
    'San Basilio',
    'moscu rusia catedral ciudad',
    84,
    100,
    dome(42, 42, 26, '#b3303f', '#f0c14e', 28),
    dome(16, 62, 20, '#2f7d78', '#f3ead8', 22),
    dome(68, 60, 20, '#33518f', '#f0c14e', 22),
    dome(29, 74, 15, '#e0a23c', '#b3303f', 17),
    dome(55, 74, 15, '#7c4a8d', '#f3ead8', 17),
    box(6, 88, 72, 12, '#b3303f'),
    times(9, (i) => shape(`M${7 + i * 8} 88v-3l3.500 -3.500l3.500 3.500v3Z`, '#b3303f')),
    shape('M36 100V94a6 6 0 0 1 12 0V100Z', '#5b2233'),
  )
}

/** Matrioska. 46 × 74. */
export const matryoshka = (a: string, b: string, flower: string) =>
  piece(
    'Matrioska',
    'muñeca rusia moscu',
    46,
    74,
    shape('M23 2C35 2 38 14 35 24C45 34 47 64 37 72H9C-1 64 1 34 11 24C8 14 11 2 23 2Z', a),
    circle(23, 17, 9.5, '#f7dcc4'),
    shape('M13.500 17C13 6 33 6 32.500 17Q29 10 23 10Q17 10 13.500 17Z', '#4a2c25'),
    line('M18.500 17.500Q20 19 21.500 17.500M24.500 17.500Q26 19 27.500 17.500', '#3b2a26', 0.9) +
      circle(17.5, 20.5, 1.5, '#e5706a', 'opacity=".6"') +
      circle(28.5, 20.5, 1.5, '#e5706a', 'opacity=".6"') +
      line('M21.500 22Q23 23.200 24.500 22', '#b3303f', 1),
    oval(23, 50, 14, 17, b),
    move(around(5, oval(0, -5, 3.4, 4.6, flower)) + circle(0, 0, 2.4, '#f0c14e'), { x: 23, y: 47 }),
    move(leaf(9, 4, '#4f7d46'), { x: 22, y: 55, rot: 125 }) + move(leaf(9, 4, '#4f7d46'), { x: 24, y: 55, rot: -125 }),
    shape('M16 27Q23 32 30 27L28 34L23 30L18 34Z', b),
  )

/** Calavera con una rosa. 60 × 64. */
export const skull = (bone: string, shade: string, flower: string, dark: string) =>
  piece(
    'Calavera',
    'muerte halloween gotico rosa',
    60,
    64,
    shape('M30 4C50 4 56 18 54 32Q53 40 45 43V54Q45 58 41 58H19Q15 58 15 54V43Q7 40 6 32C4 18 10 4 30 4Z', bone),
    shape('M44 8C56 16 56 30 53 36Q51 41 45 43V54Q45 58 41 58H36Q42 44 46 34Q50 20 44 8Z', shade),
    oval(19.5, 30, 6.6, 7.4, '#241a22', 8) + oval(40.5, 30, 6.6, 7.4, '#241a22', -8),
    shape('M30 37L26.500 44H33.500Z', '#241a22'),
    line('M22 50V58M27 50V58M33 50V58M38 50V58', '#241a22', 1.2),
    move(
      around(5, oval(0, -6, 6.4, 5.6, flower)) + around(5, oval(0, -3.6, 4.4, 3.8, dark), 36) + circle(0, 0, 3, flower),
      { x: 13, y: 12 },
    ),
    move(leaf(12, 6, '#3f5a41'), { x: 21, y: 8, rot: 70 }) + move(leaf(11, 6, '#3f5a41'), { x: 8, y: 20, rot: 190 }),
  )

/** Candado en forma de corazón con cadena. 64 × 70. */
export const heartLock = (a: string, b: string, metal: string) =>
  piece(
    'Candado de corazón',
    'amor llave secreto',
    64,
    70,
    line('M20 30V17a12 12 0 0 1 24 0V30', metal, 5.5),
    heart(32, 46, 48, b),
    heart(31, 45, 43, a),
    circle(32, 42, 4.4, '#1d1419') + shape('M30 43H34L35.500 53H28.500Z', '#1d1419'),
    line('M15 36Q16 30 21 29.500', '#fff', 2, 'opacity=".55"'),
  )

/** Serpiente enroscada en una rosa. 60 × 110. */
export const snakeRose = (snake: string, belly: string, petal: string, dark: string, green: string) =>
  piece(
    'Serpiente y rosa',
    'flor animal veneno gotico',
    60,
    110,
    line('M30 108Q28 70 30 32', green, 2.2),
    move(leaf(20, 10, green, '#ffffff22'), { x: 30, y: 84, rot: 64 }) +
      move(leaf(20, 10, green, '#ffffff22'), { x: 29, y: 62, rot: -64 }),
    move(
      around(5, oval(0, -9.5, 10, 8.6, petal)) +
        around(5, oval(0, -7, 7.6, 6.4, dark), 36) +
        around(4, oval(0, -4.4, 5.6, 4.6, petal), 10) +
        circle(0, 0, 4.6, dark) +
        line('M-2.600 .6A2.800 2.800 0 1 1 2 2A4.400 4.400 0 0 1 -4.600 1.600', petal, 1),
      { x: 30, y: 20 },
    ),
    line('M34 106C12 106 10 94 28 90C50 86 50 74 30 71C10 68 12 55 30 53C46 51 50 44 46 38', snake, 6),
    line(
      'M34 106C12 106 10 94 28 90C50 86 50 74 30 71C10 68 12 55 30 53C46 51 50 44 46 38',
      belly,
      1.4,
      'stroke-dasharray="1.500 3.500"',
    ),
    move(
      shape('M-5 6Q-7 -4 0 -9Q7 -4 5 6Q0 9 -5 6Z', snake) +
        circle(-2.8, -1, 1, '#f3d35c') +
        circle(2.8, -1, 1, '#f3d35c') +
        line('M0 -9V-14M0 -14L-2 -17M0 -14L2 -17', '#d0343f', 0.9),
      { x: 45.5, y: 33, rot: 14 },
    ),
  )

/** Cuervo. 70 × 56. */
export const raven = (a: string, b: string, eye: string) =>
  piece(
    'Cuervo',
    'animal pajaro gotico',
    70,
    56,
    shape('M4 48L26 34L30 42Z', b),
    shape('M18 40C18 22 32 12 44 10C50 5 60 8 60 16C60 34 46 46 32 46Q20 46 18 40Z', a),
    shape('M57 11L69 17Q62 20 57 19Z', '#4a4650'),
    shape('M20 40C22 26 36 20 46 24C42 38 30 46 16 46Z', b),
    line('M24 40Q32 36 38 28M28 42Q36 38 41 31', '#ffffff2a', 1),
    circle(53, 13.5, 1.7, eye),
    line('M34 45V53M40 43V52M31 54H37M37 53H43', '#4a4650', 1.6),
  )

/** Antifaz de baile. 80 × 46. */
export const mask = (a: string, gold: string, jewel: string) =>
  piece(
    'Antifaz',
    'mascara baile fiesta carnaval',
    80,
    46,
    shape(
      'M3 14Q20 4 40 14Q60 4 77 14Q80 34 60 40Q48 40 40 30Q32 40 20 40Q0 34 3 14Z',
      a,
      `stroke="${gold}" stroke-width="1.800"`,
    ),
    shape('M13 22Q22 14 33 23Q24 32 13 22ZM67 22Q58 14 47 23Q56 32 67 22Z', '#120c10'),
    line('M13 22Q22 14 33 23M67 22Q58 14 47 23M40 14V4M34 13Q30 6 25 4M46 13Q50 6 55 4', gold, 1.3),
    circle(40, 16, 2.6, jewel) + circle(40, 3, 1.8, gold) + circle(24, 3.5, 1.6, gold) + circle(56, 3.5, 1.6, gold),
  )

/** Polilla con la luna. 70 × 52. */
export const moth = (a: string, b: string, gold: string) => {
  const wing =
    shape('M0 -2C8 -20 26 -26 33 -18C34 -6 22 4 0 3Z', a) +
    shape('M0 2C14 2 25 8 21 18C15 26 4 18 0 8Z', b) +
    line('M4 -4Q16 -10 30 -15M4 -1Q16 -2 28 -8', gold, 0.7) +
    circle(17, -10, 3, gold) +
    circle(17, -10, 1.4, a) +
    circle(12, 11, 2.2, gold)
  return piece(
    'Polilla',
    'insecto animal mariposa noche',
    70,
    52,
    move(wing, { x: 35, y: 28 }) + move(wing, { x: 35, y: 28, flip: true }),
    oval(35, 31, 3, 12, b) + oval(35, 22, 3.4, 5, gold),
    line('M33.500 17Q30 8 25 8M36.500 17Q40 8 45 8', gold, 1),
    crescent(35, 31, 2.2, gold),
  )
}

/** Labios. 60 × 34. */
export const lips = (a: string, b: string) =>
  piece(
    'Labios',
    'beso amor boca',
    60,
    34,
    shape('M2 14Q18 0 30 8Q42 0 58 14Q44 33 30 33Q16 33 2 14Z', a),
    shape('M2 14Q18 12 30 15Q42 12 58 14Q42 20 30 19Q18 20 2 14Z', b),
    oval(22, 26, 6, 1.8, '#fff', 10, 'opacity=".4"'),
  )

/** Corona. 70 × 48. */
export const crown = (gold: string, dark: string, gem: string) =>
  piece(
    'Corona',
    'reina rey princesa magia joya',
    70,
    48,
    shape('M6 40L2 12L20 26L35 4L50 26L68 12L64 40Z', gold),
    shape('M35 4L50 26L68 12L64 40H35Z', dark, 'opacity=".35"'),
    box(5, 37, 60, 8, gold, 2),
    circle(35, 41, 2.6, gem) +
      circle(19, 41, 2, gem) +
      circle(51, 41, 2, gem) +
      circle(2.5, 11, 2.5, gold) +
      circle(35, 3.5, 3, gold) +
      circle(67.5, 11, 2.5, gold),
  )

// Romance y lectura -------------------------------------------------------------------

/** Foto instantánea con una puesta de sol. 50 × 58. */
export const polaroid = () =>
  piece(
    'Foto instantánea',
    'polaroid recuerdo camara',
    50,
    58,
    box(1, 1, 48, 56, '#fffdf7', 1.5),
    box(5, 5, 40, 38, '#f5b08c'),
    circle(25, 29, 9, '#fbe3a4'),
    box(5, 30, 40, 13, '#b2637a'),
    line('M17 35H33M20 39H30', '#fbe3a4', 1.2),
    heart(25, 50, 6, '#c93c4a'),
  )

/** Marcapáginas con borla. 24 × 84. */
export const bookmark = (a: string, b: string) =>
  piece(
    'Marcapáginas',
    'libro lectura leer',
    24,
    84,
    box(4, 22, 16, 60, a, 2),
    heart(12, 46, 9, b),
    line('M8 60H16M8 65H16M8 70H16', b, 1),
    circle(12, 27, 2, '#fff'),
    line('M12 27Q10 16 12 11', b, 1.3),
    circle(12, 9, 3, b) + shape('M9.500 10H14.500L16 20H8Z', b, 'transform="translate(0 -9)"'),
  )

/** Palomitas. 48 × 64. */
export const popcorn = () =>
  piece(
    'Palomitas',
    'cine comida pelicula',
    48,
    64,
    [
      [12, 14],
      [22, 8],
      [33, 10],
      [39, 17],
      [28, 17],
      [17, 19],
      [8, 20],
    ]
      .map(
        ([x, y]) =>
          circle(x - 3, y, 5, '#fff3cf') + circle(x + 3, y - 1, 5, '#fbe7b0') + circle(x, y - 4, 4.4, '#fff8e3'),
      )
      .join(''),
    shape('M4 22H44L39 62H9Z', '#fffaf2'),
    shape('M4 22H12L15 62H9ZM20 22H28L27 62H21ZM36 22H44L39 62H33Z', '#d9525e'),
  )

/** Espada. 34 × 130. */
export const sword = (blade: string, shade: string, gold: string, gem: string) =>
  piece(
    'Espada',
    'arma caballero',
    34,
    130,
    shape('M17 1L22 10V92H12V10Z', blade),
    shape('M17 1L22 10V92H17Z', shade),
    line('M17 14V84', gold, 0.8, 'opacity=".6"'),
    shape('M2 90Q8 96 17 92Q26 96 32 90Q33 99 24 100H10Q1 99 2 90Z', gold),
    box(14, 99, 6, 20, '#5b3a2c', 1.5),
    line('M14 104L20 101M14 109L20 106M14 114L20 111', gold, 0.9),
    circle(17, 123, 5.4, gold) + circle(17, 123, 2.6, gem),
    circle(17, 95.5, 2.2, gem),
  )

/** Bola de cristal. 60 × 70. */
export const crystalBall = (a: string, b: string, gold: string) =>
  piece(
    'Bola de cristal',
    'magia bruja futuro tarot',
    60,
    70,
    shape('M14 58H46L50 68H10Z', gold),
    box(12, 54, 36, 5, gold, 2.5),
    circle(30, 30, 27, a),
    circle(30, 30, 27, b, 'opacity=".35"'),
    oval(34, 38, 18, 13, b, -16, 'opacity=".5"'),
    star(26, 27, 8, '#fff', 4, 0.22) +
      star(40, 20, 4, '#fff', 4, 0.22) +
      star(38, 40, 5, '#fff', 4, 0.22) +
      crescent(18, 40, 5, '#fff'),
    line('M10 24Q13 14 21 10', '#fff', 2.2, 'opacity=".7"'),
  )
