import { around, box, circle, curve, line, move, oval, piece, polygon, random, round, shape, times } from './kit'

type Point = [x: number, y: number]

/** Hoja con la base en el origen, hacia arriba. */
export const leaf = (length: number, width: number, fill: string, vein?: string) =>
  shape(
    `M0 0C${width * 0.75} ${-length * 0.22} ${width * 0.55} ${-length * 0.72} 0 ${-length}C${-width * 0.55} ${-length * 0.72} ${-width * 0.75} ${-length * 0.22} 0 0Z`,
    fill,
  ) + (vein ? line(`M0 0V${-length * 0.82}`, vein, length * 0.035) : '')

/** Rama con hojas a los lados. 40 × 100. */
export const sprig = (
  leafColor: string,
  stem: string,
  { pairs = 6, size = 17, wide = 7, vein }: { pairs?: number; size?: number; wide?: number; vein?: string } = {},
) => {
  const at = (t: number): Point => [19 + Math.sin(t * 2.6) * 4, 98 - t * 80]
  return piece(
    'Ramita',
    'hojas planta campo',
    40,
    100,
    line(curve(Array.from({ length: 9 }, (_, i) => at(i / 8))), stem, 1.1),
    times(pairs, (i) => {
      const [x, y] = at(0.14 + (i / pairs) * 0.82)
      const k = 1 - (i / pairs) * 0.45
      const one = leaf(size * k, wide * k, leafColor, vein)
      return move(one, { x, y, rot: 52 }) + move(one, { x, y: y - 3, rot: -52 })
    }),
    move(leaf(size * 0.7, wide * 0.6, leafColor, vein), { x: at(1)[0], y: at(1)[1], rot: 4 }),
  )
}

/** Eucalipto: hojas redondas. 40 × 100. */
export const eucalyptus = (a: string, b: string, stem: string) =>
  piece(
    'Eucalipto',
    'hojas planta ramita',
    40,
    100,
    line('M20 99Q25 50 19 8', stem, 1),
    times(7, (i) => {
      const y = 88 - i * 12
      const r = round(7.4 - i * 0.6)
      const x = 20 + Math.sin(((99 - y) / 91) * 3.1) * 2.6
      return (
        oval(x - r * 1.05, y - 3, r, round(r * 0.82), i % 2 ? a : b, 24) +
        oval(x + r * 1.05, y - 6, r, round(r * 0.82), i % 2 ? b : a, -24)
      )
    }),
    oval(19, 6, 3, 4.4, a),
  )

/** Ramita de bayas. 40 × 70. */
export const berries = (color: string, stem: string, shine = '#fff') =>
  piece(
    'Bayas',
    'frutos planta ramita campo',
    40,
    70,
    line('M20 69Q22 40 20 12M21 50Q10 44 8 34M21.5 42Q32 36 33 25M20.5 28Q12 24 11 15M20.5 24Q27 19 28 12', stem, 1.1),
    [
      [20, 9],
      [8, 31],
      [33, 22],
      [11, 12],
      [28, 8],
      [14, 24],
    ]
      .map(([x, y]) => circle(x, y, 4.4, color) + circle(x - 1.4, y - 1.5, 1, shine, 'opacity=".55"'))
      .join(''),
  )

/** Margarita. 40 × 40. */
export const daisy = (petal: string, center: string) =>
  piece(
    'Margarita',
    'flor campo',
    40,
    40,
    move(
      around(13, oval(0, -12.5, 3.5, 7.3, petal)) +
        around(13, line('M0 -8V-13', '#00000014', 0.5)) +
        circle(0, 0, 5.6, center) +
        circle(-1.2, -1.2, 3.4, '#ffffff', 'opacity=".18"'),
      { x: 20, y: 20 },
    ),
  )

/** Flor de cerezo. 40 × 40. */
export const blossom = (petal: string, heartColor: string, stamen: string) =>
  piece(
    'Flor de cerezo',
    'sakura japon flor',
    40,
    40,
    move(
      around(5, shape('M0 1C-9 -4 -9.5 -15 -3.5 -18.5L0 -15.8 3.5 -18.5C9.5 -15 9 -4 0 1Z', petal)) +
        circle(0, 0, 5, heartColor, 'opacity=".5"') +
        around(10, line('M0 0V-7', stamen, 0.5) + circle(0, -7.4, 0.9, stamen), 18) +
        circle(0, 0, 1.6, stamen),
      { x: 20, y: 20 },
    ),
  )

/** Tulipán con tallo. 40 × 110. */
export const tulip = (petal: string, dark: string, light: string, green: string, deep: string) =>
  piece(
    'Tulipán',
    'flor jardin',
    40,
    110,
    line('M20 110Q22 70 20 34', green, 2.2),
    shape('M21 108C4 98 4 74 8 58C16 72 21 86 21 108Z', green),
    shape('M21 109C36 100 37 80 34 66C26 76 21 90 21 109Z', deep),
    shape('M20 38C6 38 4 22 9 6L16 12 20 3 24 12 31 6C36 22 34 38 20 38Z', petal),
    shape('M20 38C13 34 11 18 20 3C29 18 27 34 20 38Z', light),
    shape('M20 38C8 38 4 24 9 6C9 22 12 32 20 38Z', dark),
  )

/** Lavanda. 24 × 110. */
export const lavender = (a: string, b: string, green: string) =>
  piece(
    'Lavanda',
    'flor campo morado',
    24,
    110,
    line('M12 110Q13 70 12 30', green, 1.2),
    move(leaf(26, 3, green), { x: 12.5, y: 92, rot: 26 }),
    move(leaf(24, 3, green), { x: 12.5, y: 84, rot: -24 }),
    times(8, (i) => {
      const y = 50 - i * 5.6
      const k = 1 - Math.abs(i - 2.5) * 0.09
      const [rx, ry] = [round(3.6 * k), round(2.7 * k)]
      return (
        oval(12 - 4 * k, y, rx, ry, i % 2 ? a : b, 28) +
        oval(12 + 4 * k, y, rx, ry, i % 2 ? b : a, -28) +
        oval(12, y - 2, round(2.6 * k), round(3 * k), a)
      )
    }),
    oval(12, 5, 2, 3.4, b),
  )

/** Amapola con tallo. 40 × 100. */
export const poppy = (petal: string, dark: string, green: string) =>
  piece(
    'Amapola',
    'flor campo',
    40,
    100,
    line('M20 100Q15 66 20 22', green, 1.4),
    move(leaf(26, 6, green), { x: 18, y: 84, rot: 48 }),
    move(leaf(22, 5, green), { x: 17.5, y: 74, rot: -52 }),
    oval(11, 20, 10, 11, dark, -20),
    oval(29, 20, 10, 11, dark, 20),
    oval(20, 13, 13, 10, petal),
    shape('M4 22Q20 10 36 22Q34 36 20 36Q6 36 4 22Z', petal),
    circle(20, 22, 4.2, '#2c2226'),
    move(around(11, circle(0, -6.6, 0.8, '#2c2226')), { x: 20, y: 22 }),
  )

/** Girasol. 60 × 60. */
export const sunflower = (petal: string, dark: string, center: string) =>
  piece(
    'Girasol',
    'flor campo amarillo sol',
    60,
    60,
    move(
      around(16, leaf(28, 8, dark), 11) +
        around(16, leaf(27, 7.6, petal)) +
        circle(0, 0, 12, center) +
        times(46, (i) => {
          const r = Math.sqrt(i + 0.5) * 1.55
          const a = i * 2.39996
          return circle(Math.cos(a) * r, Math.sin(a) * r, 0.75, petal, 'opacity=".55"')
        }),
      { x: 30, y: 30 },
    ),
  )

/** Rosa vista de frente. 40 × 40. */
export const rose = (a: string, b: string, c: string) =>
  piece(
    'Rosa',
    'flor amor san valentin',
    40,
    40,
    move(
      around(5, oval(0, -9.5, 10, 8.6, a)) +
        around(5, oval(0, -7, 7.6, 6.4, b), 36) +
        around(4, oval(0, -4.4, 5.6, 4.6, a), 10) +
        circle(0, 0, 4.8, b) +
        line(
          'M-2.6 .6A2.8 2.8 0 1 1 2 2A4.4 4.4 0 0 1 -4.6 1.6M4.8 -3A6 6 0 0 1 4.4 4.6M-6.8 -2A7.4 7.4 0 0 1 1 -7.6M-6 6A8.6 8.6 0 0 0 6.4 6.4',
          c,
          0.8,
        ),
      { x: 20, y: 20 },
    ),
  )

/** Peonía. 50 × 50. */
export const peony = (a: string, b: string, c: string, center: string) =>
  piece(
    'Peonía',
    'flor jardin',
    50,
    50,
    move(
      around(9, oval(0, -14, 8, 9.5, a)) +
        around(8, oval(0, -10, 6.6, 8, b), 20) +
        around(6, oval(0, -6, 5, 6, c)) +
        around(9, circle(0, -3.2, 0.9, center)) +
        circle(0, 0, 2.2, center),
      { x: 25, y: 25 },
    ),
  )

/** Hibisco. 50 × 50. */
export const hibiscus = (petal: string, dark: string, pistil: string) =>
  piece(
    'Hibisco',
    'flor tropical playa',
    50,
    50,
    move(
      around(
        5,
        shape('M0 0C-15 -8 -13 -23 -4 -24Q0 -21 4 -24C13 -23 15 -8 0 0Z', petal) +
          line('M0 -4V-18M-2 -5Q-6 -11 -6.5 -17M2 -5Q6 -11 6.5 -17', dark, 0.7, 'opacity=".5"'),
      ) +
        circle(0, 0, 4.6, dark) +
        move(
          line('M0 0Q2 -8 0 -15', pistil, 1.6) + times(4, (i) => circle(-1.5 + (i % 2) * 3, -15 + i * 1.8, 1, pistil)),
          {
            rot: 48,
          },
        ),
      { x: 25, y: 25 },
    ),
  )

/** Monstera. 70 × 80. */
export const monstera = (fill: string, vein: string) => {
  const cuts = [
    [10, 25, 62],
    [6, 40, 78],
    [10, 55, 100],
    [22, 68, 124],
  ]
  const holes = [
    [25, 27, 60],
    [24, 41, 76],
  ]
  const both = (x: number, y: number, rot: number, rx: number, ry: number) =>
    oval(x, y, rx, ry, '#000', rot) + oval(70 - x, y, rx, ry, '#000', -rot)
  return piece(
    'Monstera',
    'hoja tropical planta selva',
    70,
    80,
    `<mask id="monstera"><rect width="70" height="80" fill="#fff"/>${cuts.map(([x, y, r]) => both(x, y, r, 2.6, 12)).join('')}${holes.map(([x, y, r]) => both(x, y, r, 1.4, 3.4)).join('')}</mask>`,
    `<g mask="url(#monstera)">${shape('M35 14C28 2 6 4 3 28C0 52 20 70 35 78C50 70 70 52 67 28C64 4 42 2 35 14Z', fill)}</g>`,
    line(
      'M35 0V72M35 22Q24 18 17 14M35 22Q46 18 53 14M35 34Q22 31 14 32M35 34Q48 31 56 32M35 47Q25 46 16 47M35 47Q45 46 54 47M35 59Q29 59 24 62M35 59Q41 59 46 62',
      vein,
      0.9,
    ),
  )
}

/** Hoja de palmera. 60 × 110. */
export const palm = (a: string, b: string) =>
  piece(
    'Hoja de palmera',
    'tropical planta selva playa',
    60,
    110,
    times(15, (i) => {
      const t = i / 14
      const y = 92 - t * 76
      const l = round(15 + Math.sin(t * Math.PI * 0.9 + 0.25) * 17)
      return (
        move(leaf(l, 4.6, i % 2 ? a : b), { x: 30, y, rot: 62 - t * 40 }) +
        move(leaf(l, 4.6, i % 2 ? b : a), { x: 30, y, rot: -62 + t * 40 })
      )
    }),
    move(leaf(16, 4.6, a), { x: 30, y: 18 }),
    line('M30 110V16', b, 1.3),
  )

const MAPLE: Point[] = [
  [0, -50],
  [9, -33],
  [18, -37],
  [13, -12],
  [27, -26],
  [30, -19],
  [44, -22],
  [39, -8],
  [45, -4],
  [21, 15],
  [24, 23],
  [2, 20],
]

/** Hoja de arce. 100 × 110. */
export const maple = (fill: string, vein: string) =>
  piece(
    'Hoja de arce',
    'hojas otoño bosque',
    100,
    110,
    move(
      shape(
        polygon([...MAPLE, ...MAPLE.map(([x, y]): Point => [-x, y]).reverse()]),
        fill,
        `stroke="${fill}" stroke-width="4" stroke-linejoin="round"`,
      ) + line('M0 48V-36M0 14L32 -12M0 14L-32 -12M0 -4L10 -20M0 -4L-10 -20', vein, 1.8),
      { x: 50, y: 56 },
    ),
  )

/** Hoja de roble. 50 × 100. */
export const oak = (fill: string, vein: string) => {
  const side = Array.from({ length: 25 }, (_, i): Point => {
    const t = i / 24
    const wave = 1 + 0.36 * Math.sin(t * Math.PI * 8 - 1)
    return [Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.06)) * 17 * wave + 0.6, 84 - t * 78]
  })
  const outline = [...side.map(([x, y]): Point => [25 + x, y]), ...side.map(([x, y]): Point => [25 - x, y]).reverse()]
  return piece(
    'Hoja de roble',
    'hojas otoño bosque',
    50,
    100,
    shape(curve(outline, true), fill),
    line('M25 99V14', vein, 1.5),
    times(4, (i) => line(`M25 ${72 - i * 15}l${11 - i} -8M25 ${72 - i * 15}l${-11 + i} -8`, vein, 0.9)),
  )
}

/** Ginkgo. 70 × 80. */
export const ginkgo = (fill: string, vein: string) =>
  piece(
    'Hoja de ginkgo',
    'hojas otoño',
    70,
    80,
    shape('M35 52C24 46 8 42 3 28C6 12 18 6 31 5Q34 14 35 18Q36 14 39 5C52 6 64 12 67 28C62 42 46 46 35 52Z', fill),
    line('M35 79Q37 64 35 50', vein, 1.8),
    times(7, (i) =>
      line(
        `M35 49Q${35 + (i - 3) * 4} 36 ${35 + (i - 3) * 9} ${round(14 + Math.abs(i - 3) * 2.6)}`,
        vein,
        0.55,
        'opacity=".6"',
      ),
    ),
  )

/** Seta baja. 50 × 60. */
export const mushroom = (cap: string, dots: string, stem: string, gill: string) =>
  piece(
    'Seta',
    'bosque hongo',
    50,
    60,
    shape('M18 57Q21 44 19 28H31Q29 44 33 57Q25 61 18 57Z', stem),
    shape('M17 32Q25 40 33 32L32 37Q25 43 18 37Z', gill),
    oval(25, 29.5, 20, 4.4, gill),
    shape('M2 29Q4 4 25 3Q46 4 48 29Q25 36 2 29Z', cap),
    [
      [16, 16, 3.4],
      [30, 11, 2.6],
      [37, 22, 3.2],
      [24, 25, 2.2],
      [9, 25, 1.8],
    ]
      .map(([x, y, r]) => circle(x, y, r, dots))
      .join(''),
  )

/** Seta alta y estrecha. 40 × 70. */
export const tallMushroom = (cap: string, dots: string, stem: string, gill: string) =>
  piece(
    'Seta alta',
    'bosque hongo',
    40,
    70,
    shape('M17 70Q20 46 17 26H24Q23 46 26 70Z', stem),
    oval(20.5, 27, 13, 3, gill),
    shape('M4 28Q8 4 20 2Q33 4 37 28Q20 32 4 28Z', cap),
    [
      [16, 16, 2.2],
      [26, 12, 1.7],
      [28, 22, 2.2],
      [11, 24, 1.4],
    ]
      .map(([x, y, r]) => circle(x, y, r, dots))
      .join(''),
  )

/** Bellota. 36 × 50. */
export const acorn = (nut: string, cap: string, light: string) =>
  piece(
    'Bellota',
    'bosque otoño',
    36,
    50,
    line('M18 10Q18 4 22 2', cap, 2.6),
    shape('M6 20H30Q31 38 18 48Q5 38 6 20Z', nut),
    line('M10 25Q9 34 15 41', light, 2.2, 'opacity=".55"'),
    shape('M3 21Q4 8 18 8Q32 8 33 21Q18 26 3 21Z', cap),
    times(5, (i) => line(`M${8 + i * 5.2} 12l-2 8`, light, 0.6, 'opacity=".4"')),
  )

/** Calabaza. 80 × 66. */
export const pumpkin = (a: string, b: string, c: string, stem: string) =>
  piece(
    'Calabaza',
    'halloween cosecha',
    80,
    66,
    shape('M37 14Q36 6 30 3L36 0Q44 4 44 14Z', stem),
    oval(18, 38, 16, 23, c),
    oval(62, 38, 16, 23, c),
    oval(27, 38, 15, 25, b),
    oval(53, 38, 15, 25, b),
    oval(40, 38, 13, 26, a),
  )

/** Árbol redondo. 50 × 80. */
export const tree = (crown: string, shade: string, trunk: string) =>
  piece(
    'Árbol',
    'bosque',
    50,
    80,
    shape('M22 80L23.5 46H26.5L28 80Z', trunk),
    oval(25, 29, 21, 27, crown),
    shape('M25 2C42 4 48 20 45 36C42 50 34 56 25 56C38 46 40 18 25 2Z', shade),
    line('M25 66V30M25 52L33 42M25 58L17 47', trunk, 1.3),
  )

/** Abeto. 60 × 100. Con nieve si se pasa su color. */
export const fir = (a: string, b: string, trunk: string, snow?: string) =>
  piece(
    'Abeto',
    'navidad bosque arbol',
    60,
    100,
    box(26.5, 86, 7, 14, trunk),
    [
      [88, 28, 34],
      [66, 23, 30],
      [46, 17.5, 27],
      [28, 12, 25],
    ]
      .map(([y, w, h], i) => {
        const p = (dx: number, dy: number) => `${round(30 + w * dx)} ${round(y - h * dy)}`
        const tier = `M30 ${y - h}Q${p(0.45, 0.35)} ${p(1, 0)}Q${p(0.5, -0.1)} 30 ${y}Q${p(-0.5, -0.1)} ${p(-1, 0)}Q${p(-0.45, 0.35)} 30 ${y - h}Z`
        const cover = `M30 ${y - h}Q${p(0.36, 0.45)} ${p(0.72, 0.18)}Q${p(0.5, 0.14)} ${p(0.36, 0.34)}Q${p(0.16, 0.06)} ${p(0, 0.36)}Q${p(-0.2, 0.06)} ${p(-0.36, 0.32)}Q${p(-0.5, 0.12)} ${p(-0.72, 0.18)}Q${p(-0.36, 0.45)} 30 ${y - h}Z`
        return shape(tier, i % 2 ? a : b) + (snow ? shape(cover, snow) : '')
      })
      .join(''),
  )

/** Silueta de abeto para bosques lejanos, con la punta en el origen. */
export const firShape = (height: number, fill: string) => {
  const right: Point[] = [[0, 0]]
  for (let i = 0; i < 4; i++) {
    const y = height * (0.22 + i * 0.22)
    right.push([height * 0.075 * (i + 1.2), y], [height * 0.04 * (i + 1), y - height * 0.015])
  }
  right.push([height * 0.03, height * 0.88], [height * 0.03, height])
  return shape(polygon([...right, ...right.map(([x, y]): Point => [-x, y]).reverse()]), fill)
}

/** Hilera de abetos a lo ancho. Los troncos quedan por debajo de `y`, tapados por el suelo. */
export function forest(W: number, y: number, size: number, gap: number, seed: number, fill: string) {
  const rand = random(seed)
  return times(Math.ceil(W / gap) + 2, (i) => {
    const h = size * (0.65 + rand() * 0.5)
    return move(firShape(h, fill), { x: (i - 0.5) * gap + (rand() - 0.5) * gap * 0.6, y: y - h * 0.88 })
  })
}

/** Acebo con bayas. 60 × 46. */
export const holly = (green: string, dark: string, berry: string) => {
  const one =
    shape('M0 0Q7 -2 8 -8Q13 -6 17 -11Q21 -7 27 -10Q28 -4 35 0Q28 4 27 10Q21 7 17 11Q13 6 8 8Q7 2 0 0Z', green) +
    line('M2 0H30', dark, 0.8)
  return piece(
    'Acebo',
    'navidad planta',
    60,
    46,
    move(one, { x: 31, y: 24, rot: -28, s: 0.86 }),
    move(one, { x: 29, y: 24, rot: -152, s: 0.86 }),
    [
      [27, 24],
      [34, 25],
      [30.5, 31],
    ]
      .map(([x, y]) => circle(x, y, 4.3, berry) + circle(x - 1.3, y - 1.4, 1.1, '#fff', 'opacity=".6"'))
      .join(''),
  )
}

/** Limón con hoja. 50 × 44. */
export const lemon = (skin: string, shade: string, green: string) =>
  piece(
    'Limón',
    'fruta comida',
    50,
    44,
    move(leaf(20, 10, green, '#ffffff55'), { x: 13, y: 14, rot: 62 }),
    move(
      oval(0, 0, 18, 13.5, skin) +
        shape('M14 -7Q22 -3 22 0Q22 3 14 7ZM-14 -7Q-20 -3 -20 0Q-20 3 -14 7Z', skin) +
        shape('M-16.500 5Q-2 13 16.500 5Q10 14 0 13.500Q-11 13.500 -16.500 5Z', shade) +
        oval(-5, -6, 5, 2, '#fff', -14, 'opacity=".4"'),
      { x: 26, y: 25, rot: 24 },
    ),
  )

/** Rodaja de cítrico. 40 × 40. */
export const slice = (rind: string, pith: string, flesh: string) =>
  piece(
    'Rodaja de limón',
    'fruta comida',
    40,
    40,
    circle(20, 20, 19, rind),
    circle(20, 20, 16.6, pith),
    move(around(8, shape('M0 -1.5L5.2 -13.4Q0 -16.5 -5.2 -13.4Z', flesh)), { x: 20, y: 20 }),
  )

/** Corona, hueca por dentro. `pieces` son trozos de SVG dibujados desde el origen hacia arriba. 120 × 120. */
export function wreath(radius: number, pieces: string[], count: number, seed: number) {
  const rand = random(seed)
  return piece(
    'Corona de hojas',
    'planta puerta',
    120,
    120,
    times(count, (i) =>
      move(move(pieces[i % pieces.length], { y: -radius + (rand() - 0.5) * 4, rot: 70 + (rand() - 0.5) * 60 }), {
        x: 60,
        y: 60,
        rot: (360 / count) * i,
      }),
    ),
  )
}

/** Hierba a lo ancho. */
export function grass(W: number, y: number, height: number, seed: number, colors: string[]) {
  const rand = random(seed)
  return times(Math.ceil(W / 1.9), (i) => {
    const h = round(height * (0.5 + rand() * 0.7))
    return move(leaf(h, 1.9, colors[i % colors.length]), { x: i * 1.9 + rand(), y: y + 1, rot: (rand() - 0.5) * 34 })
  })
}
