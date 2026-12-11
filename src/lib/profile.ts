import { CUSTOM_LIMITS, CUSTOM_MODEL_ID, insertSizeFor, KINDLE_MODELS, modelName } from '../data/kindleModels'
import type { Design, InsertSize } from '../types/design'

/** El Kindle de una cuenta. Las medidas solo se guardan si son a mano: las de los modelos salen de la lista. */
export interface KindleChoice {
  modelId: string
  size?: InsertSize
}

/** Lo que una persona cuenta de sí misma al entrar por primera vez. */
export interface Profile {
  name: string | null
  kindle: KindleChoice | null
}

export const EMPTY_PROFILE: Profile = { name: null, kindle: null }
export const MAX_NAME_LENGTH = 40

export const isComplete = (p: Profile) => p.name !== null && p.kindle !== null

export const cleanName = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH).trim()

const within = (n: unknown, min: number, max: number) => typeof n === 'number' && n >= min && n <= max

function readKindle(kindle: Partial<KindleChoice> | null | undefined): KindleChoice | null {
  if (!kindle) return null
  if (KINDLE_MODELS.some((m) => m.id === kindle.modelId)) return { modelId: kindle.modelId! }
  if (kindle.modelId !== CUSTOM_MODEL_ID || !kindle.size) return null
  const { widthMm, heightMm, radiusMm } = kindle.size
  const { minMm, maxMm, maxRadiusMm } = CUSTOM_LIMITS
  const valid = within(widthMm, minMm, maxMm) && within(heightMm, minMm, maxMm) && within(radiusMm, 0, maxRadiusMm)
  return valid ? { modelId: CUSTOM_MODEL_ID, size: { widthMm, heightMm, radiusMm } } : null
}

/**
 * Datos guardados en la cuenta. Los Kindle van en una lista para poder tener varios más adelante:
 * por ahora solo se usa el primero. `kindle` es el formato de las primeras cuentas.
 */
interface Metadata {
  name?: unknown
  kindles?: Partial<KindleChoice>[] | null
  kindle?: Partial<KindleChoice> | null
}

/** Lee los datos de la cuenta. Lo que falte o ya no se entienda queda en `null`, y se vuelve a preguntar. */
export function readProfile(metadata: unknown): Profile {
  const data = (metadata ?? {}) as Metadata
  return {
    name: typeof data.name === 'string' ? cleanName(data.name) || null : null,
    kindle: readKindle(Array.isArray(data.kindles) ? data.kindles[0] : data.kindle),
  }
}

/** Solo lo que cambia, en el formato en que se guarda en la cuenta. */
export function writeProfile({ name, kindle }: Partial<Profile>) {
  return { ...(name && { name: cleanName(name) }), ...(kindle && { kindles: [kindle], kindle: null }) }
}

export function kindleSize({ modelId, size }: KindleChoice): InsertSize {
  return size ?? insertSizeFor(KINDLE_MODELS.find((m) => m.id === modelId)!)
}

/** «Kindle de Hugo», o el modelo si no se sabe el nombre. */
export const kindleLabel = (name: string | null, kindle: KindleChoice) =>
  name ? `Kindle de ${name}` : modelName(kindle.modelId)

/** Para quién es un diseño: el Kindle de la cuenta si tiene sus medidas, o el modelo con el que se hizo. */
export function designLabel({ modelId, size }: Design, { name, kindle }: Profile): string {
  if (!name || !kindle || kindle.modelId !== modelId) return modelName(modelId)
  const own = kindleSize(kindle)
  return own.widthMm === size.widthMm && own.heightMm === size.heightMm ? kindleLabel(name, kindle) : modelName(modelId)
}
