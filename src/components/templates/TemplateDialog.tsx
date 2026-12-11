import { useState } from 'react'
import { buildTemplate, saveTemplate } from '../../lib/templates'
import { kindleSize, type KindleChoice } from '../../lib/profile'
import type { Template } from '../../templates/kit'
import type { Design } from '../../types/design'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { Pencil, Printer, Spinner } from '../ui/icons'
import { TemplatePreview } from './TemplatePreview'

interface TemplateDialogProps {
  template: Template
  kindle: KindleChoice
  userId: string | null
  onClose: () => void
  onCustomize: (design: Design) => void
  onUse: (design: Design) => void
}

/** La plantilla en grande, con las dos formas de usarla. */
export function TemplateDialog({ template, kindle, userId, onClose, onCustomize, onUse }: TemplateDialogProps) {
  const [busy, setBusy] = useState<'customize' | 'use' | null>(null)
  const [error, setError] = useState(false)

  const save = async (action: 'customize' | 'use') => {
    setBusy(action)
    setError(false)
    try {
      const built = buildTemplate(template, kindle)
      await saveTemplate(built, userId)
      ;(action === 'customize' ? onCustomize : onUse)(built.design)
    } catch {
      setBusy(null)
      setError(true)
    }
  }

  const { widthMm, heightMm } = kindleSize(kindle)
  return (
    <Dialog title={template.name} onClose={() => !busy && onClose()}>
      <div className="flex justify-center">
        <div style={{ width: `min(100%, 17rem, calc((100dvh - 19rem) * ${widthMm / heightMm}))`, minWidth: '9rem' }}>
          <TemplatePreview template={template} kindle={kindle} widthPx={800} />
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-5 font-semibold text-wine">
          No se ha podido guardar. Puede que no quede espacio en el dispositivo.
        </p>
      )}
      <div className="mt-6 grid gap-2">
        <Button variant="primary" disabled={busy !== null} onClick={() => void save('customize')}>
          {busy === 'customize' ? <Spinner className="animate-spin" /> : <Pencil />} Personalizar
        </Button>
        <Button disabled={busy !== null} onClick={() => void save('use')}>
          {busy === 'use' ? <Spinner className="animate-spin" /> : <Printer />} Usar tal cual
        </Button>
      </div>
      <p role="status" className="sr-only">
        {busy && 'Guardando la plantilla en tus diseños…'}
      </p>
    </Dialog>
  )
}
