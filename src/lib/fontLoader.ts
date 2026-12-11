import { create } from 'zustand'
import type { TextElement } from '../types/design'

/** Aumenta cada vez que termina de cargar una fuente, para volver a medir los textos del lienzo. */
export const useFontVersion = create<{ version: number }>(() => ({ version: 0 }))

type FontSpec = Pick<TextElement, 'fontFamily' | 'bold' | 'italic'>

const loaded = new Map<string, Promise<unknown>>()

export function ensureFont({ fontFamily, bold, italic }: FontSpec): Promise<unknown> {
  const spec = `${italic ? 'italic ' : ''}${bold ? 700 : 400} 16px "${fontFamily}"`
  let p = loaded.get(spec)
  if (!p) {
    p = document.fonts.load(spec).then(
      () => useFontVersion.setState((s) => ({ version: s.version + 1 })),
      () => void loaded.delete(spec),
    )
    loaded.set(spec, p)
  }
  return p
}
