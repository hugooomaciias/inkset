import { useDeferredValue, useMemo, useState } from 'react'
import { createImageElement } from '../../lib/designFactory'
import {
  importSticker,
  searchStickers,
  stickerUrl,
  templateOf,
  templateStickers,
  type CatalogSticker,
} from '../../lib/stickerCatalog'
import { useEditor } from '../../store/editorStore'
import type { Design } from '../../types/design'
import { Close, Search } from '../ui/icons'
import { IconButton } from '../ui/Button'

const IDEAS = [
  'Otoño',
  'Invierno',
  'Verano',
  'Primavera',
  'Amor',
  'Fantasía',
  'Dark romance',
  'Libros',
  'Animales',
  'Flores',
  'Comida',
  'Ciencia',
  'Hockey',
  'Personajes',
]

interface Props {
  design: Design
  onError: (message: string) => void
}

/** Stickers de las plantillas: un buscador y los de la plantilla de este diseño. */
export default function CatalogStickers({ design, onError }: Props) {
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query)
  const results = useMemo(() => searchStickers(deferred), [deferred])
  const template = templateOf(design)
  const own = useMemo(() => (template ? templateStickers(template) : []), [template])

  const use = async (s: CatalogSticker) => {
    try {
      const { asset, widthMm } = await importSticker(s, design.size)
      const height = (widthMm * asset.height) / asset.width
      useEditor.getState().addElement({ ...createImageElement(design.size, asset), width: widthMm, height })
    } catch {
      onError('No se ha podido añadir el sticker.')
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            aria-label="Buscar stickers"
            placeholder="Buscar stickers"
            enterKeyHint="search"
            autoComplete="off"
            className="input pr-12! pl-11! [&::-webkit-search-cancel-button]:hidden"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            // Cierra el teclado del móvil, que tapa los resultados.
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          {query && (
            <IconButton label="Borrar la búsqueda" className="absolute! top-0.5 right-0.5" onClick={() => setQuery('')}>
              <Close />
            </IconButton>
          )}
        </div>
        <div role="group" aria-label="Ideas" className="shelf -mx-5 mt-2 gap-1.5 px-5 py-1">
          {IDEAS.map((idea) => {
            const current = query === idea
            return (
              <button
                key={idea}
                type="button"
                aria-pressed={current}
                onClick={() => setQuery(current ? '' : idea)}
                className={`min-h-11 rounded-control px-3.5 text-sm font-medium ${current ? 'bg-ink text-paper' : 'tonal bg-ink/8 hover:bg-ink/12'}`}
              >
                {idea}
              </button>
            )
          })}
        </div>
      </div>

      {deferred.trim() ? (
        <section>
          <p role="status" className="mb-3 text-sm text-ink-soft">
            {results.length === 0
              ? `No hay stickers de «${deferred.trim()}». Prueba con otra palabra.`
              : `${results.length} ${results.length === 1 ? 'sticker' : 'stickers'}`}
          </p>
          <StickerGrid stickers={results} onUse={use} />
        </section>
      ) : (
        own.length > 0 && (
          <section>
            <h3 className="mb-3">De esta plantilla</h3>
            <StickerGrid stickers={own} onUse={use} />
          </section>
        )
      )}
    </div>
  )
}

function StickerGrid({ stickers, onUse }: { stickers: CatalogSticker[]; onUse: (s: CatalogSticker) => void }) {
  return (
    <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-3">
      {stickers.map((s) => (
        <li key={s.key}>
          <button
            type="button"
            aria-label={`Añadir ${s.name}`}
            title={s.name}
            onClick={() => onUse(s)}
            className="press-soft grid aspect-square w-full place-items-center rounded-control bg-cream-dark p-1.5"
          >
            <img
              src={stickerUrl(s.art)}
              alt=""
              loading="lazy"
              draggable={false}
              className="size-full min-h-0 object-contain"
            />
          </button>
        </li>
      ))}
    </ul>
  )
}
