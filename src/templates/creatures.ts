import { box, circle, curve, heart, line, oval, piece, shape, times } from './kit'

/** Gato sentado de espaldas, con la cola hacia la derecha. 60 × 80. */
export const catBack = (fur: string, stripe: string) =>
  piece(
    'Gato de espaldas',
    'animal mascota',
    60,
    80,
    line('M36 73C56 75 60 58 50 48C44 42 52 34 56 40', fur, 5.6),
    shape('M8 78C4 56 12 38 25 36C38 38 46 56 42 78Z', fur),
    shape('M12 24L11 8Q12 6 14 7L22 14H28L36 7Q38 6 39 8L38 24A13.4 13.4 0 0 1 12 24Z', fur),
    oval(25, 25, 14.2, 12, fur),
    line('M21 15V19M25 14V19.5M29 15V19', stripe, 1.4),
    line('M18 50Q25 53 32 50M16 59Q25 62.5 34 59M15 68Q25 71.5 35 68', stripe, 1.5, 'opacity=".75"'),
  )

/** Gato dormido, hecho un ovillo. 90 × 44. */
export const catSleep = (fur: string, light: string, dark: string) =>
  piece(
    'Gato dormido',
    'animal mascota siesta',
    90,
    44,
    shape('M12 42C0 26 18 8 46 8C74 8 90 24 82 42Z', fur),
    line('M80 36C70 43 46 42 36 39', dark, 6.5),
    shape('M8 22L8 9L17 15H27L36 9L36 23C36 34 29 40 22 40S8 34 8 22Z', fur),
    shape('M15 30Q22 25 29 30Q28 39 22 39Q16 39 15 30Z', light),
    line('M11.5 25Q14.5 28 17.5 25M26.5 25Q29.5 28 32.5 25', dark, 1.2),
    shape('M20.3 30H23.7L22 32.2Z', dark),
    line('M50 10V17M58 10.5V17.5M66 13V19', dark, 2, 'opacity=".55"'),
  )

/** Zorro dormido. 100 × 62. */
export const fox = (fur: string, dark: string, cream: string) =>
  piece(
    'Zorro',
    'animal bosque',
    100,
    62,
    shape(
      curve(
        [
          [14, 40],
          [22, 18],
          [48, 8],
          [76, 14],
          [90, 34],
          [82, 52],
          [48, 58],
          [20, 54],
        ],
        true,
      ),
      fur,
    ),
    shape('M92 28C102 48 82 62 54 61C36 60 30 52 38 47C56 52 74 46 82 30Z', dark),
    shape('M54 61C36 60 30 52 38 47Q46 49.5 52 49Q48 54 54 61Z', cream),
    shape('M4 36L6 16L17 25H29L40 16L42 36C42 46 32 54 23 57C14 54 4 46 4 36Z', fur),
    shape('M8.5 21L16 27L9 31ZM37.5 21L30 27L37 31Z', dark),
    shape('M4 37C12 38 18 44 23 50C28 44 34 38 42 37C42 46 32 54 23 57C14 54 4 46 4 37Z', cream),
    line('M11 37Q14.5 40.5 18 37M28 37Q31.5 40.5 35 37', '#3b2f2a', 1.4),
    oval(23, 52, 2.7, 2, '#3b2f2a'),
  )

/** Pingüino leyendo, con bufanda. 60 × 80. */
export const penguin = (coat: string, scarf: string, cover: string) =>
  piece(
    'Pingüino',
    'animal libro bufanda frio',
    60,
    80,
    oval(21, 77, 8, 3, '#e89a3c'),
    oval(39, 77, 8, 3, '#e89a3c'),
    shape('M30 3C46 3 47 17 48 28C55 42 54 76 30 76S5 42 12 28C13 17 14 3 30 3Z', coat),
    shape('M30 30C43 30 46 44 44 58C43 70 37 74 30 74S17 70 16 58C14 44 17 30 30 30Z', '#fdf6ea'),
    shape('M30 12C36 6 44 12 42 20C41 27 36 29 30 29S19 27 18 20C16 12 24 6 30 12Z', '#fdf6ea'),
    circle(24, 18, 1.7, '#2a2430'),
    circle(36, 18, 1.7, '#2a2430'),
    shape('M26.5 21H33.5L30 25.5Z', '#e89a3c'),
    circle(20.5, 23, 2, '#f0a59c', 'opacity=".7"'),
    circle(39.5, 23, 2, '#f0a59c', 'opacity=".7"'),
    shape('M12 28Q30 37 48 28L49 34Q30 43 11 34Z', scarf),
    shape('M39 35L46 33L49 50L41 51Z', scarf),
    line('M41.5 47.5L48 46.5', '#fff', 1.4, 'opacity=".7"'),
    shape('M13 46L30 50L47 46V63L30 67L13 63Z', cover),
    line('M30 50V67', '#00000040', 1),
    heart(21.5, 56.5, 5.5, '#fff6e0', 12),
    shape('M11 40Q4 50 12 59Q17 57 16 52Q13 48 14 42ZM49 40Q56 50 48 59Q43 57 44 52Q47 48 46 42Z', coat),
  )

/** Pájaro posado, mirando a la derecha. 50 × 40. */
export const bird = (body: string, wing: string, belly: string) =>
  piece(
    'Pájaro',
    'animal',
    50,
    40,
    shape('M3 26L16 22L14 29Z', wing),
    shape('M12 26C12 12 22 6 30 7C39 6 42 12 41 18C41 30 32 35 24 34C17 34 12 31 12 26Z', body),
    shape('M41 18C41 30 32 35 24 34C28 30 30 20 41 18Z', belly),
    shape('M14 25C18 15 27 16 31 20C28 29 20 30 14 25Z', wing),
    shape('M41 12L47.5 14.5L41 17Z', '#e0a03c'),
    circle(36, 12.5, 1.4, '#2c2226'),
    line('M24 34V39M28 34V39', '#8a5a34', 1),
  )

/** Dragón volando, en silueta. 120 × 80. */
export const dragon = (fill: string, wing: string) =>
  piece(
    'Dragón',
    'animal magia criatura',
    120,
    80,
    shape('M62 40C66 18 84 6 108 2C102 10 102 16 106 24C98 24 94 28 94 36C86 34 80 38 78 46Z', wing),
    shape(
      curve(
        [
          [4, 60],
          [14, 66],
          [28, 62],
          [40, 52],
          [54, 42],
          [70, 38],
          [82, 40],
          [92, 34],
          [98, 27],
          [106, 26],
          [116, 31],
          [114, 35],
          [104, 37],
          [96, 44],
          [86, 52],
          [72, 54],
          [58, 54],
          [44, 62],
          [30, 72],
          [14, 73],
        ],
        true,
      ),
      fill,
    ),
    shape('M4 60L-1 50L9 56ZM100 27L94 17L106 25Z', fill),
    shape('M60 46C50 26 34 14 12 12C20 20 20 26 16 34C26 32 31 36 32 44C40 41 46 45 49 53Z', wing),
    line('M60 46C50 28 34 16 12 12M60 46C44 34 30 32 16 34M60 46C48 40 40 41 32 44', fill, 1.3),
    line('M62 40C66 20 84 8 108 2M64 40C74 24 90 22 106 24', fill, 1.2),
    shape('M66 52L62 64L68 61L72 65L73 53ZM82 50L82 61L87 58L91 61L90 47Z', fill),
    times(5, (i) => shape(`M${62 + i * 6} ${39 - i * 0.4}l3 -5l2.5 5Z`, fill)),
  )

/** Cabaña con nieve en el tejado. 80 × 62. */
export const cabin = (wall: string, dark: string, snow: string, light: string) =>
  piece(
    'Cabaña',
    'casa nieve montaña',
    80,
    62,
    box(56, 6, 8, 18, dark),
    box(54.5, 3, 11, 5, snow, 2.5),
    box(12, 32, 56, 30, wall),
    times(5, (i) => line(`M12 ${37 + i * 5.4}H68`, dark, 0.8, 'opacity=".6"')),
    shape('M40 8L76 36H4Z', dark),
    shape(
      'M40 4L79 33Q80 38 74 37Q70 41 65 36Q60 41 55 35Q50 39 45 33Q40 38 35 33Q30 39 25 35Q20 41 15 36Q10 41 6 37Q0 38 1 33Z',
      snow,
    ),
    box(19, 42, 14, 12, light, 1),
    line('M26 42V54M19 48H33', dark, 1.1),
    box(46, 42, 13, 20, dark, 1),
    circle(52.5, 47, 2.4, light),
    circle(49, 54, 0.9, light),
  )
