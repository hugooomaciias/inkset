/**
 * Muelles con los dos parámetros que usa Apple, más fáciles de imaginar que masa y rigidez:
 * `damping` 1 no rebota y menos de 1 sí; `response` es lo que tarda en acercarse, en segundos.
 */
export interface SpringConfig {
  damping?: number
  response?: number
}

export interface SpringState {
  value: number
  velocity: number
}

const STEP_S = 1 / 240

export function stepSpring(
  state: SpringState,
  target: number,
  seconds: number,
  config: SpringConfig = {},
): SpringState {
  const { damping = 1, response = 0.35 } = config
  const omega = (2 * Math.PI) / response
  let { value, velocity } = state
  for (let left = seconds; left > 1e-9; left -= STEP_S) {
    const dt = Math.min(left, STEP_S)
    velocity += (-omega * omega * (value - target) - 2 * damping * omega * velocity) * dt
    value += velocity * dt
  }
  return { value, velocity }
}

interface SpringOptions extends SpringConfig {
  from: number[]
  to: number[]
  /** Unidades por segundo, para continuar el gesto o la animación anterior sin tirones. */
  velocity?: number[]
  /** A esta distancia del destino se da por terminada. */
  precision?: number[]
  onUpdate: (values: number[]) => void
  onDone?: () => void
}

export interface SpringAnimation {
  /** Se puede interrumpir en cualquier momento. Devuelve la velocidad que llevaba. */
  stop: () => number[]
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function animateSpring({
  from,
  to,
  velocity,
  precision,
  onUpdate,
  onDone,
  ...config
}: SpringOptions): SpringAnimation {
  if (prefersReducedMotion()) {
    onUpdate(to)
    onDone?.()
    return { stop: () => to.map(() => 0) }
  }
  let states = from.map((value, i) => ({ value, velocity: velocity?.[i] ?? 0 }))
  let last = performance.now()
  let frame = requestAnimationFrame(tick)

  function tick(now: number) {
    // Tras un parón largo (cambio de pestaña), continúa en vez de dar un salto.
    const seconds = Math.min(Math.max(0, now - last) / 1000, 1 / 20)
    last = now
    states = states.map((s, i) => stepSpring(s, to[i], seconds, config))
    const settled = states.every((s, i) => {
      const near = precision?.[i] ?? 0.2
      return Math.abs(s.value - to[i]) < near && Math.abs(s.velocity) < near * 20
    })
    if (settled) {
      onUpdate(to)
      onDone?.()
      return
    }
    onUpdate(states.map((s) => s.value))
    frame = requestAnimationFrame(tick)
  }

  return {
    stop: () => {
      cancelAnimationFrame(frame)
      return states.map((s) => s.velocity)
    },
  }
}

/** Hasta dónde llegaría algo lanzado a esta velocidad (px/s), como al deslizar una lista. */
export function projectMomentum(velocity: number, decelerationRate = 0.998) {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate)
}

/** Resistencia al tirar más allá del límite: cuanto más lejos, menos sigue al dedo. */
export function rubberband(overshoot: number, dimension: number, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot))
}
