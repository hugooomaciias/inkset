import type { ReactNode } from 'react'

const WINE = '#8c2f39'
const INK = '#3b2f2a'
const LINE = '#decfb6'

/** Lámina de 126 × 175 (las medidas de un Paperwhite) dentro de una carcasa transparente. */
function Cased({ transform, children }: { transform: string; children: ReactNode }) {
  return (
    <g transform={transform}>
      <rect x="-4" y="-4" width="134" height="183" rx="13" fill="#fffaf0" filter="url(#landing-shadow)" />
      <g clipPath="url(#landing-insert)">
        {children}
        <path d="M-10 70 80-10h22L-10 90zM-10 102 115-10h6L-10 108z" fill="#fff" opacity="0.13" />
      </g>
      <rect
        x="-4"
        y="-4"
        width="134"
        height="183"
        rx="13"
        fill="none"
        stroke={INK}
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />
    </g>
  )
}

const STARS = [
  [22, 24, 1.2],
  [44, 46, 0.8],
  [30, 70, 1],
  [104, 76, 1.2],
  [68, 20, 0.9],
  [112, 26, 0.8],
  [16, 98, 0.8],
  [58, 84, 0.7],
  [110, 104, 0.9],
]

function Night() {
  return (
    <>
      <rect width="126" height="175" fill="url(#landing-night)" />
      {STARS.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fbe7b5" />
      ))}
      <path d="M90 31a17 17 0 1 0 12 27 14 14 0 0 1-12-27z" fill="#fbe7b5" />
      <text textAnchor="middle" fill="#fffaf0" fontFamily="Playfair Display" fontStyle="italic" fontSize="16.5">
        <tspan x="63" y="112">
          Un capítulo
        </tspan>
        <tspan x="63" y="131">
          más…
        </tspan>
      </text>
      <path d="M0 160q32-13 63 0 31-13 63 0v15H0z" fill="#fffaf0" opacity="0.92" />
      <path d="M63 160v15" stroke="#26405a" strokeOpacity="0.4" />
    </>
  )
}

function Sprig({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d="M0 0Q5-30 0-62" fill="none" stroke="#2f5d50" strokeWidth="1.4" strokeLinecap="round" />
      {[10, 22, 34, 46].map((y) => (
        <g key={y} fill={y % 4 ? '#7d9270' : '#2f5d50'}>
          <path d={`M2-${y}q12-3 15-13-13 0-15 13z`} />
          <path d={`M2-${y + 5}q-12-3-15-13 13 0 15 13z`} />
        </g>
      ))}
      <circle cx="0" cy="-65" r="4.5" fill="#d98c8c" />
    </g>
  )
}

function Garden() {
  return (
    <>
      <rect width="126" height="175" fill="#f7f0e3" />
      <Sprig transform="translate(28 178) rotate(-10) scale(1.2)" />
      <Sprig transform="translate(63 182) scale(1.45)" />
      <Sprig transform="translate(98 178) rotate(10) scale(1.2)" />
      <text x="51" y="46" textAnchor="middle" fill={INK} fontFamily="Dancing Script" fontWeight="700" fontSize="17.5">
        Entre páginas
      </text>
    </>
  )
}

const BOOKS: [x: number, y: number, width: number, color: string][] = [
  [22, 146, 82, '#8c2f39'],
  [29, 131, 70, '#d9a441'],
  [25, 116, 76, '#2f5d50'],
  [34, 101, 60, '#5f86a0'],
]

function Books() {
  return (
    <>
      <rect width="126" height="175" fill="#f3d9d0" />
      <text textAnchor="middle" fill={WINE} fontFamily="Abril Fatface" fontSize="15.5">
        <tspan x="74" y="34">
          Solo cinco
        </tspan>
        <tspan x="74" y="52">
          minutos
        </tspan>
      </text>
      {BOOKS.map(([x, y, width, color]) => (
        <g key={y}>
          <rect x={x} y={y} width={width} height="14" rx="2" fill={color} />
          <path
            d={`M${x + 8} ${y}v14M${x + width - 8} ${y}v14`}
            stroke="#fffaf0"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
        </g>
      ))}
      <path d="M50 79h24v14a7 7 0 0 1-7 7H57a7 7 0 0 1-7-7z" fill="#fffaf0" />
      <path d="M74 83h3a5 5 0 0 1 0 10h-3" fill="none" stroke="#fffaf0" strokeWidth="2.6" />
      <path
        d="M58 74q-3-4 0-7M66 74q-3-4 0-7"
        fill="none"
        stroke={WINE}
        strokeOpacity="0.5"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </>
  )
}

export function HeroArt() {
  return (
    <svg
      viewBox="-20 12 370 250"
      role="img"
      aria-label="Tres carcasas transparentes con láminas ilustradas dentro"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="landing-night" x2="0" y2="1">
          <stop stopColor="#5f86a0" />
          <stop offset="1" stopColor="#1d2b45" />
        </linearGradient>
        <clipPath id="landing-insert">
          <rect width="126" height="175" rx="9" />
        </clipPath>
        <filter id="landing-shadow" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dy="5" stdDeviation="6" floodColor={INK} floodOpacity="0.22" />
        </filter>
      </defs>
      <Cased transform="translate(2 55) rotate(-9 63 88)">
        <Garden />
      </Cased>
      <Cased transform="translate(202 55) rotate(9 63 88)">
        <Books />
      </Cased>
      <Cased transform="translate(102 32)">
        <Night />
      </Cased>
    </svg>
  )
}

const STEP_VIEW = '0 0 200 120'
const STEP_CLASS = 'h-auto w-full rounded-card bg-cream-dark'

export function ChooseArt() {
  return (
    <svg viewBox={STEP_VIEW} className={STEP_CLASS} aria-hidden>
      {[
        [30, 44, 36, 52],
        [146, 36, 48, 60],
      ].map(([x, y, w, h]) => (
        <rect key={x} x={x - 8} y={y} width={w} height={h} rx="4" fill="#fffaf0" stroke={LINE} strokeWidth="1.5" />
      ))}
      <rect x="74" y="26" width="50" height="70" rx="5" fill="#fffaf0" stroke={WINE} strokeWidth="2.5" />
      <g stroke={INK} strokeWidth="0.9">
        <path d="M74 17h50M74 14v6M124 14v6" />
      </g>
      <text x="99" y="11.5" textAnchor="middle" fontSize="8" fontWeight="600" fill={INK}>
        126,1 mm
      </text>
      <circle cx="124" cy="96" r="9" fill={WINE} />
      <path
        d="m120 96 3 3 5-6"
        fill="none"
        stroke="#fffaf0"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DesignArt() {
  return (
    <svg viewBox={STEP_VIEW} className={STEP_CLASS} aria-hidden>
      <rect x="64" y="10" width="72" height="100" rx="6" fill="#f3d9d0" />
      <path d="M100 50c-5-9-19-6-18 5 1 9 12 14 18 20 6-6 17-11 18-20 1-11-13-14-18-5z" fill={WINE} />
      <rect x="77" y="41" width="46" height="39" fill="none" stroke={INK} strokeWidth="1.2" />
      {[
        [77, 41],
        [123, 41],
        [77, 80],
        [123, 80],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#fffaf0" stroke={INK} strokeWidth="1.2" />
      ))}
      <text x="100" y="99" textAnchor="middle" fontFamily="Pacifico" fontSize="10" fill={INK}>
        para ti
      </text>
      {['#d9a441', '#7d9270', '#5f86a0'].map((color, i) => (
        <circle key={color} cx="160" cy={38 + i * 22} r="7.5" fill={color} stroke="#fffaf0" strokeWidth="2" />
      ))}
      <text x="39" y="69" textAnchor="middle" fontFamily="Playfair Display" fontSize="26" fill={INK}>
        Aa
      </text>
    </svg>
  )
}

export function PrintArt() {
  return (
    <svg viewBox={STEP_VIEW} className={STEP_CLASS} aria-hidden>
      <rect x="30" y="12" width="140" height="97" fill="#fff" />
      {[
        [44, '#5f86a0'],
        [104, '#d98c8c'],
      ].map(([x, color]) => {
        const [left, right] = [Number(x), Number(x) + 52]
        return (
          <g key={x}>
            <rect x={left} y="24" width="52" height="73" rx="4" fill={String(color)} />
            {[left, right].map((cx, i) =>
              [24, 97].map((cy, j) => (
                <path
                  key={`${cx}-${cy}`}
                  d={`M${cx + (i ? 1 : -1)} ${cy}h${i ? 3 : -3}M${cx} ${cy + (j ? 1.5 : -1.5)}v${j ? 5 : -5}`}
                  stroke={INK}
                  strokeWidth="0.9"
                />
              )),
            )}
          </g>
        )
      })}
    </svg>
  )
}
