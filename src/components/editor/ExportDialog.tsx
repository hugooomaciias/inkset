import { Download, Printer, Share, Spinner } from '../ui/icons'
import { useEffect, useState } from 'react'
import { exportPng } from '../../lib/export/png'
import { canShare, downloadFile, fileName, shareFile } from '../../lib/export/saveFile'
import { formatMm } from '../../lib/units'
import type { Design } from '../../types/design'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { Segmented } from '../ui/fields'
import { defaultChoice, SheetPicker, type SheetChoice } from './SheetPicker'

type Format = 'pdf' | 'a4' | 'png'

const PREPARE_DELAY_MS = 250

interface Props {
  design: Design
  onClose: () => void
  /** Solo desde el editor, que es donde se puede cambiar. */
  onResize?: () => void
}

export function ExportDialog({ design, onClose, onResize }: Props) {
  const [format, setFormat] = useState<Format>('pdf')
  const [cutLine, setCutLine] = useState(true)
  const [choices, setChoices] = useState<SheetChoice[]>(() => defaultChoice(design))
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  // El archivo se prepara antes de pulsar: compartir exige que el toque sea inmediato.
  useEffect(() => {
    let alive = true
    setFile(null)
    setError(null)
    if (format === 'a4' && choices.length === 0) return
    const prepare = async () => {
      if (format === 'png')
        return new File([await exportPng(design)], fileName(design.name, 'png'), { type: 'image/png' })
      const pdf = await import('../../lib/export/pdf')
      const blob = await (format === 'pdf'
        ? pdf.exportPdf(design, { cutLine })
        : pdf.exportSheetsPdf(choices, { cutLine }))
      const name = format === 'pdf' ? design.name : choices.length === 1 ? `${choices[0].design.name} a4` : 'inkset a4'
      return new File([blob], fileName(name, 'pdf'), { type: blob.type })
    }
    // Espera un momento: al elegir copias se pulsa varias veces seguidas.
    const timer = setTimeout(() => {
      prepare().then(
        (f) => alive && setFile(f),
        () => alive && setError('No se ha podido preparar el archivo. Cierra esta ventana y vuelve a intentarlo.'),
      )
    }, PREPARE_DELAY_MS)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [design, format, cutLine, choices])

  const { widthMm, heightMm } = design.size
  const preparing = !file && !error && !(format === 'a4' && choices.length === 0)
  return (
    <Dialog title="Exportar" onClose={onClose}>
      <div className="space-y-5">
        <Segmented
          label="Formato"
          value={format}
          onChange={setFormat}
          options={[
            { value: 'pdf', label: 'PDF' },
            { value: 'a4', label: 'Hoja A4' },
            { value: 'png', label: 'PNG' },
          ]}
        />
        {format === 'a4' && <SheetPicker current={design} choices={choices} onChange={setChoices} />}
        {format !== 'png' ? (
          <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4">
            Dibujar una línea fina por donde recortar
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={cutLine}
              onChange={(e) => setCutLine(e.target.checked)}
            />
          </label>
        ) : (
          <p className="flex min-h-12 items-center">Con las esquinas redondeadas y transparentes, a 300 ppp.</p>
        )}
        <div className="flex gap-3 rounded-card bg-cream-dark p-4">
          <Printer className="mt-0.5 size-6 shrink-0 text-wine" />
          <div>
            <p className="font-semibold">Imprime al 100 % («tamaño real»)</p>
            <p className="text-sm">
              Desactiva «ajustar a la página» en la impresora. Al medir{' '}
              {format === 'a4' ? `«${design.name}»` : 'el insert'} con una regla, debe dar {formatMm(widthMm)} ×{' '}
              {formatMm(heightMm)} mm.
            </p>
            {onResize && (
              <button type="button" className="min-h-11 text-sm font-semibold text-wine underline" onClick={onResize}>
                Cambiar el tamaño
              </button>
            )}
          </div>
        </div>
        {error && (
          <p role="alert" className="font-semibold text-wine">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button variant="primary" className="flex-1" disabled={!file} onClick={() => file && downloadFile(file)}>
            {preparing ? <Spinner className="animate-spin" /> : <Download />}
            {preparing ? 'Preparando…' : 'Descargar'}
          </Button>
          {file && canShare(file) && (
            <Button
              className="flex-1"
              onClick={() => shareFile(file).catch(() => setError('No se ha podido compartir. Prueba a descargarlo.'))}
            >
              <Share /> Compartir
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  )
}
