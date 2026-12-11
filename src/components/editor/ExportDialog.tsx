import { Download, LoaderCircle, Printer, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { exportPng } from '../../lib/export/png'
import { canShare, downloadFile, fileName, shareFile } from '../../lib/export/saveFile'
import { formatMm } from '../../lib/units'
import type { Design } from '../../types/design'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'
import { Segmented } from '../ui/fields'

type Format = 'pdf' | 'png'

export function ExportDialog({ design, onClose }: { design: Design; onClose: () => void }) {
  const [format, setFormat] = useState<Format>('pdf')
  const [cutLine, setCutLine] = useState(true)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  // El archivo se prepara antes de pulsar: compartir exige que el toque sea inmediato.
  useEffect(() => {
    let alive = true
    setFile(null)
    setError(null)
    const job =
      format === 'pdf'
        ? import('../../lib/export/pdf').then((m) => m.exportPdf(design, { cutLine }))
        : exportPng(design)
    job.then(
      (blob) => alive && setFile(new File([blob], fileName(design.name, format), { type: blob.type })),
      () => alive && setError('No se ha podido preparar el archivo. Cierra esta ventana y vuelve a intentarlo.'),
    )
    return () => {
      alive = false
    }
  }, [design, format, cutLine])

  const { widthMm, heightMm } = design.size
  return (
    <Dialog title="Exportar" onClose={onClose}>
      <div className="space-y-5">
        <Segmented
          label="Formato"
          value={format}
          onChange={setFormat}
          options={[
            { value: 'pdf', label: 'PDF para imprimir' },
            { value: 'png', label: 'Imagen PNG' },
          ]}
        />
        {format === 'pdf' ? (
          <label className="flex min-h-12 items-center gap-3">
            <input
              type="checkbox"
              className="size-6 shrink-0 accent-wine"
              checked={cutLine}
              onChange={(e) => setCutLine(e.target.checked)}
            />
            Dibujar una línea fina por donde recortar
          </label>
        ) : (
          <p className="flex min-h-12 items-center">Con las esquinas redondeadas y transparentes, a 300 ppp.</p>
        )}
        <div className="flex gap-3 rounded-2xl bg-cream-dark p-4">
          <Printer className="mt-0.5 size-6 shrink-0 text-wine" />
          <div>
            <p className="font-bold">Imprime al 100 % («tamaño real»)</p>
            <p className="text-sm">
              Desactiva «ajustar a la página» en la impresora. Si lo mides con una regla, el insert debe dar{' '}
              {formatMm(widthMm)} × {formatMm(heightMm)} mm.
            </p>
          </div>
        </div>
        {error && (
          <p role="alert" className="font-bold text-wine">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button variant="primary" className="flex-1" disabled={!file} onClick={() => file && downloadFile(file)}>
            {file || error ? <Download /> : <LoaderCircle className="animate-spin" />}
            {file || error ? 'Descargar' : 'Preparando…'}
          </Button>
          {file && canShare(file) && (
            <Button
              className="flex-1"
              onClick={() =>
                shareFile(file).catch(() => setError('No se ha podido compartir. Prueba a descargarlo.'))
              }
            >
              <Share2 /> Compartir
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  )
}
