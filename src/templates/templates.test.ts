import { describe, expect, it } from 'vitest'
import { KINDLE_MODELS, insertSizeFor } from '../data/kindleModels'
import { FONTS } from '../data/fonts'
import { assetIdsOf } from '../lib/localDb'
import type { KindleChoice } from '../lib/profile'
import { buildTemplate } from '../lib/templates'
import { bySaga, CATEGORIES } from '.'

const all = CATEGORIES.flatMap((c) => c.templates)
const kindles: KindleChoice[] = [
  ...KINDLE_MODELS.map((m) => ({ modelId: m.id })),
  { modelId: 'custom', size: { widthMm: 90, heightMm: 200, radiusMm: 5 } },
  { modelId: 'custom', size: { widthMm: 200, heightMm: 120, radiusMm: 5 } },
]

describe('plantillas', () => {
  it('no repite identificadores y cada una está en su categoría', () => {
    expect(new Set(all.map((t) => t.id)).size).toBe(all.length)
    for (const c of CATEGORIES) for (const t of c.templates) expect(t.category).toBe(c.id)
  })

  it('agrupa las destacadas por saga', () => {
    expect(bySaga(CATEGORIES[0].templates)).toHaveLength(3)
    expect(bySaga(CATEGORIES[1].templates)).toHaveLength(1)
  })

  it.each(kindles)('se adaptan a $modelId $size.widthMm', (kindle) => {
    const size = kindle.size ?? insertSizeFor(KINDLE_MODELS.find((m) => m.id === kindle.modelId)!)
    const fonts = new Set(FONTS.map((f) => f.family))
    for (const t of all) {
      const { design, drawings } = buildTemplate(t, kindle)
      expect(design.size).toEqual(size)
      expect(new Set(assetIdsOf(design))).toEqual(new Set(drawings.keys()))
      for (const { art, widthMm } of drawings.values()) {
        expect(art.body, t.id).not.toMatch(/NaN|undefined|Infinity/)
        expect(widthMm, t.id).toBeGreaterThan(0)
      }
      for (const e of design.elements) {
        expect(e.x >= 0 && e.x <= size.widthMm && e.y >= 0 && e.y <= size.heightMm, `${t.id} fuera`).toBe(true)
        if (e.type === 'text') expect(fonts, t.id).toContain(e.fontFamily)
      }
    }
  })
})
