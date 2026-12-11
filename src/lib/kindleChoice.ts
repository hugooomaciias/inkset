import { CUSTOM_LIMITS, CUSTOM_MODEL_ID, insertSizeFor, KINDLE_MODELS } from '../data/kindleModels'
import type { InsertSize } from '../types/design'

/** El Kindle de una cuenta. Las medidas solo se guardan si son a mano: las de los modelos salen de la lista. */
export interface KindleChoice {
  modelId: string
  size?: InsertSize
}

const within = (n: unknown, min: number, max: number) => typeof n === 'number' && n >= min && n <= max

/** Lee el Kindle de los datos de la cuenta. `null` si no hay ninguno o ya no se entiende. */
export function readKindle(metadata: unknown): KindleChoice | null {
  const kindle = (metadata as { kindle?: Partial<KindleChoice> | null } | null | undefined)?.kindle
  if (!kindle) return null
  if (KINDLE_MODELS.some((m) => m.id === kindle.modelId)) return { modelId: kindle.modelId! }
  if (kindle.modelId !== CUSTOM_MODEL_ID || !kindle.size) return null
  const { widthMm, heightMm, radiusMm } = kindle.size
  const { minMm, maxMm, maxRadiusMm } = CUSTOM_LIMITS
  const valid = within(widthMm, minMm, maxMm) && within(heightMm, minMm, maxMm) && within(radiusMm, 0, maxRadiusMm)
  return valid ? { modelId: CUSTOM_MODEL_ID, size: { widthMm, heightMm, radiusMm } } : null
}

export function kindleSize({ modelId, size }: KindleChoice): InsertSize {
  return size ?? insertSizeFor(KINDLE_MODELS.find((m) => m.id === modelId)!)
}
