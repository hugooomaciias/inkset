import { useEffect, useRef, useState } from 'react'
import { canvasToBlob } from '../../lib/images'
import { kindleSize, type KindleChoice } from '../../lib/profile'
import { buildTemplate, renderTemplate } from '../../lib/templates'
import type { Template } from '../../templates/kit'

/** Suficiente para una tarjeta en una pantalla de alta densidad. */
const CARD_PX = 400

/** Vistas previas ya dibujadas, para que volver a la biblioteca sea inmediato. */
const ready = new Map<string, string>()
const keyOf = (template: Template, kindle: KindleChoice, widthPx: number) =>
  [template.id, widthPx, ...Object.values(kindleSize(kindle))].join(' ')

/** Se dibujan de una en una, para que la página no se atasque al desplazarla. */
let queue: Promise<unknown> = Promise.resolve()

function draw(template: Template, kindle: KindleChoice, widthPx: number, wanted: () => boolean) {
  const key = keyOf(template, kindle, widthPx)
  const job = queue.then(async () => {
    if (ready.has(key)) return ready.get(key)!
    if (!wanted()) return null
    const canvas = await renderTemplate(buildTemplate(template, kindle), widthPx)
    const url = URL.createObjectURL(await canvasToBlob(canvas, 'image/webp', 0.9))
    canvas.width = canvas.height = 0
    ready.set(key, url)
    return url
  })
  queue = job.catch(() => undefined)
  return job
}

interface PreviewProps {
  template: Template
  kindle: KindleChoice
  widthPx?: number
  className?: string
}

/** Miniatura de una plantilla con la forma del Kindle. Se dibuja cuando está a punto de verse. */
export function TemplatePreview({ template, kindle, widthPx = CARD_PX, className = '' }: PreviewProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const key = keyOf(template, kindle, widthPx)
  const [url, setUrl] = useState(() => ready.get(key))

  useEffect(() => {
    setUrl(ready.get(key))
    if (ready.has(key)) return
    let visible = false
    let alive = true
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (!visible) return
        draw(template, kindle, widthPx, () => alive && visible).then(
          (u) => {
            if (!alive || !u) return
            setUrl(u)
            observer.disconnect()
          },
          () => undefined,
        )
      },
      { rootMargin: '300px' },
    )
    observer.observe(ref.current!)
    return () => {
      alive = false
      observer.disconnect()
    }
  }, [key, template, kindle, widthPx])

  const { widthMm, heightMm, radiusMm } = kindleSize(kindle)
  // Mientras se dibuja la grande, sirve la pequeña.
  const shown = url ?? ready.get(keyOf(template, kindle, CARD_PX))
  return (
    <span
      ref={ref}
      className={`block overflow-hidden bg-ink/8 shadow-[0_4px_16px_rgb(59_47_42/0.18)] ${className}`}
      style={{
        aspectRatio: `${widthMm} / ${heightMm}`,
        borderRadius: `${(radiusMm / widthMm) * 100}% / ${(radiusMm / heightMm) * 100}%`,
      }}
    >
      {shown && <img src={shown} alt="" className="fade-in size-full" />}
    </span>
  )
}
