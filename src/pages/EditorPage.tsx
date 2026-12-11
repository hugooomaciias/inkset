import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Layers,
  PaintBucket,
  Printer,
  Redo2,
  Ruler,
  SlidersHorizontal,
  Sticker,
  Type,
  Undo2,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { BackgroundPanel } from '../components/editor/BackgroundPanel'
import { CutoutDialog } from '../components/editor/CutoutDialog'
import { EditorCanvas } from '../components/editor/EditorCanvas'
import { ElementActions } from '../components/editor/ElementActions'
import { ElementPanel } from '../components/editor/ElementPanel'
import { ExportDialog } from '../components/editor/ExportDialog'
import { LayersPanel } from '../components/editor/LayersPanel'
import { StickersPanel } from '../components/editor/StickersPanel'
import { SizePanel } from '../components/editor/SizePanel'
import { ToolButton } from '../components/editor/ToolButton'
import { BottomSheet } from '../components/ui/BottomSheet'
import { Button, IconButton } from '../components/ui/Button'
import { modelName } from '../data/kindleModels'
import { useAutosave } from '../hooks/useAutosave'
import { useIsDesktop } from '../hooks/useMediaQuery'
import { useShortcuts } from '../hooks/useShortcuts'
import { createImageElement, createTextElement } from '../lib/designFactory'
import { ACCEPTED_IMAGES, importImage } from '../lib/images'
import { getAsset, getDesign, putAsset } from '../lib/localDb'
import type { Cutout } from '../lib/removeBackground'
import { cropPlacement } from '../lib/trim'
import { useAccount } from '../store/accountStore'
import { useEditor, useSelectedElement } from '../store/editorStore'
import type { ImageElement } from '../types/design'

type Panel = 'background' | 'stickers' | 'layers' | 'size' | 'element'

const PANEL_TITLES: Record<Panel, string> = {
  background: 'Fondo',
  stickers: 'Mis stickers',
  layers: 'Capas',
  size: 'Tamaño',
  element: 'Editar',
}

const PENDING_LABEL = 'Guardado en este dispositivo'
const SAVE_LABELS = { saved: 'Guardado', saving: 'Guardando…', error: 'No se ha podido guardar' }

export function EditorPage() {
  const { id } = useParams()
  const design = useEditor((s) => s.design)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    let alive = true
    setMissing(false)
    getDesign(id!).then(
      (stored) => {
        if (!alive) return
        if (stored) useEditor.getState().open(stored.design)
        else setMissing(true)
      },
      () => alive && setMissing(true),
    )
    return () => {
      alive = false
      useEditor.getState().close()
    }
  }, [id])

  if (missing) {
    return (
      <main className="grid h-full place-items-center p-6 text-center">
        <div>
          <h1 className="mb-2 text-3xl">No encontramos este diseño</h1>
          <p className="mb-6">Puede que se borrara o que esté guardado en otro dispositivo.</p>
          <Link to="/" className="font-bold text-wine underline">
            Volver a mis diseños
          </Link>
        </div>
      </main>
    )
  }
  return design ? <Editor /> : null
}

function Editor() {
  const design = useEditor((s) => s.design)!
  const { undo, redo, rename, select, addElement, setBackground } = useEditor.getState()
  const canUndo = useEditor((s) => s.past.length > 0)
  const canRedo = useEditor((s) => s.future.length > 0)
  const selected = useSelectedElement()
  const desktop = useIsDesktop()
  const status = useAutosave()
  const userId = useAccount((s) => s.userId)
  const sync = useAccount((s) => s.sync)
  const saveLabel =
    status !== 'saved'
      ? SAVE_LABELS[status]
      : !userId
        ? 'Solo en este dispositivo'
        : { idle: 'Guardado en tu cuenta', syncing: 'Guardando…', offline: PENDING_LABEL, error: PENDING_LABEL }[sync]
  useShortcuts()

  const [panel, setPanel] = useState<Panel | null>(null)
  const [exporting, setExporting] = useState(false)
  const [sheetHeight, setSheetHeight] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [cutting, setCutting] = useState<{ el: ImageElement; photo: Blob } | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const fileTarget = useRef<'element' | 'background'>('element')

  const hasSelection = selected !== null
  useEffect(() => {
    if (!hasSelection) setPanel((p) => (p === 'element' ? null : p))
  }, [hasSelection])

  const editElement = useCallback((elementId: string) => {
    useEditor.getState().select(elementId)
    setPanel('element')
  }, [])

  const pickImage = (target: 'element' | 'background') => {
    fileTarget.current = target
    fileInput.current!.multiple = target === 'element'
    fileInput.current!.click()
  }

  const onFiles = async (files: File[]) => {
    const target = fileTarget.current
    setError(null)
    for (const file of files) {
      try {
        const asset = await importImage(file)
        const current = useEditor.getState().design
        if (current?.id !== design.id) return
        if (target === 'background') {
          setBackground({ type: 'image', assetId: asset.id, zoom: 1, focusX: 0.5, focusY: 0.5 })
        } else addElement(createImageElement(current.size, asset))
      } catch {
        setError(`No se ha podido añadir «${file.name}». Prueba con una imagen PNG, JPG o WebP.`)
      }
    }
  }

  const addText = () => {
    addElement(createTextElement(design.size))
    setPanel('element')
  }

  const startCutOut = async (el: ImageElement) => {
    const asset = await getAsset(el.assetId).catch(() => undefined)
    if (asset) setCutting({ el, photo: asset.blob })
    else setError('Esa imagen todavía no se ha descargado. Inténtalo en un momento.')
  }

  const applyCutOut = async (el: ImageElement, { asset, crop }: Cutout) => {
    setCutting(null)
    try {
      await putAsset(asset)
      useEditor.getState().updateElement(el.id, { assetId: asset.id, ...cropPlacement(el, crop) })
    } catch {
      setError('No se ha podido guardar la imagen recortada.')
    }
  }

  const toggle = (p: Panel) => setPanel((current) => (current === p && !desktop ? null : p))

  const renderPanel = (p: Panel) => {
    if (p === 'background') return <BackgroundPanel design={design} onPickImage={() => pickImage('background')} />
    if (p === 'stickers') return <StickersPanel design={design} onError={setError} />
    if (p === 'layers') return <LayersPanel design={design} />
    if (p === 'size') return <SizePanel design={design} />
    return selected && <ElementPanel key={selected.id} el={selected} />
  }

  const leftPanel = panel && panel !== 'element' ? panel : 'background'
  const activePanel = desktop ? leftPanel : panel

  const tools = (
    <>
      <ToolButton
        icon={PaintBucket}
        label="Fondo"
        active={activePanel === 'background'}
        onClick={() => toggle('background')}
      />
      <ToolButton icon={ImageIcon} label="Imagen" onClick={() => pickImage('element')} />
      <ToolButton
        icon={Sticker}
        label="Stickers"
        active={activePanel === 'stickers'}
        onClick={() => toggle('stickers')}
      />
      <ToolButton icon={Type} label="Texto" onClick={addText} />
      <ToolButton icon={Layers} label="Capas" active={activePanel === 'layers'} onClick={() => toggle('layers')} />
      <ToolButton icon={Ruler} label="Tamaño" active={activePanel === 'size'} onClick={() => toggle('size')} />
    </>
  )

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex items-center gap-1 border-b border-line bg-paper px-2 pt-[max(0.375rem,env(safe-area-inset-top))] pb-1.5">
        <Link
          to="/"
          aria-label="Volver a mis diseños"
          className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-cream-dark"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <input
            aria-label="Nombre del diseño"
            className="w-full max-w-sm truncate rounded-lg bg-transparent px-1.5 text-base font-bold"
            value={design.name}
            maxLength={80}
            onChange={(e) => rename(e.target.value)}
          />
          <p
            role="status"
            className={`truncate px-1.5 text-xs ${status === 'error' ? 'font-bold text-wine' : 'text-ink-soft'}`}
          >
            {saveLabel}
            <span className="hidden sm:inline"> · {modelName(design.modelId)}</span>
          </p>
        </div>
        <IconButton label="Deshacer" disabled={!canUndo} onClick={undo}>
          <Undo2 />
        </IconButton>
        <IconButton label="Rehacer" disabled={!canRedo} onClick={redo}>
          <Redo2 />
        </IconButton>
        <Button variant="primary" className="min-h-11! px-4!" onClick={() => setExporting(true)}>
          <Printer /> <span className="max-sm:sr-only">Exportar</span>
        </Button>
      </header>

      <div className="flex min-h-0 flex-1">
        {desktop && (
          <aside className="flex w-96 shrink-0 border-r border-line bg-paper">
            <nav
              aria-label="Herramientas"
              className="flex w-20 shrink-0 flex-col gap-1 border-r border-line p-1.5 [&>button]:flex-none"
            >
              {tools}
            </nav>
            <section aria-label={PANEL_TITLES[leftPanel]} className="min-w-0 flex-1 overflow-y-auto p-5">
              <h2 className="mb-4 text-xl">{PANEL_TITLES[leftPanel]}</h2>
              {renderPanel(leftPanel)}
            </section>
          </aside>
        )}

        <main className="relative min-w-0 flex-1 overflow-hidden">
          <EditorCanvas design={design} bottomInset={sheetHeight} onEdit={editElement} />
          {error && (
            <div
              role="alert"
              className="absolute inset-x-3 top-3 z-20 mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-wine bg-paper p-2 pl-4 shadow-soft"
            >
              <p className="flex-1 text-sm">{error}</p>
              <Button variant="ghost" className="px-3!" onClick={() => setError(null)}>
                Entendido
              </Button>
            </div>
          )}
          {!desktop && panel && (panel !== 'element' || selected) && (
            <BottomSheet title={PANEL_TITLES[panel]} onClose={() => setPanel(null)} onHeight={setSheetHeight}>
              {renderPanel(panel)}
            </BottomSheet>
          )}
        </main>

        {desktop && (
          <aside className="w-80 shrink-0 overflow-y-auto border-l border-line bg-paper p-5">
            {selected ? (
              <>
                <h2 className="mb-4 text-xl">{selected.type === 'text' ? 'Texto' : 'Imagen'}</h2>
                <div className="mb-5 grid grid-cols-3 gap-1">
                  <ElementActions el={selected} design={design} onCutOut={startCutOut} />
                </div>
                <ElementPanel key={selected.id} el={selected} />
              </>
            ) : (
              <>
                <h2 className="mb-2 text-xl">Nada seleccionado</h2>
                <p className="text-ink-soft">
                  Pulsa una imagen o un texto del lienzo para cambiarlo. Acerca y aleja con la rueda del ratón, y arrastra
                  el fondo para moverte.
                </p>
              </>
            )}
          </aside>
        )}
      </div>

      {!desktop && (
        <nav
          aria-label={selected ? 'Acciones del elemento' : 'Herramientas'}
          key={selected ? 'element' : 'tools'}
          className="z-20 flex gap-1 overflow-x-auto border-t border-line bg-paper px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
        >
          {selected ? (
            <>
              <ToolButton icon={Check} label="Listo" onClick={() => select(null)} />
              <ToolButton
                icon={SlidersHorizontal}
                label="Editar"
                active={panel === 'element'}
                onClick={() => toggle('element')}
              />
              <ElementActions el={selected} design={design} onCutOut={startCutOut} />
            </>
          ) : (
            tools
          )}
        </nav>
      )}

      <input
        ref={fileInput}
        type="file"
        accept={ACCEPTED_IMAGES}
        className="hidden"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])]
          e.target.value = ''
          void onFiles(files)
        }}
      />
      {cutting && (
        <CutoutDialog
          photo={cutting.photo}
          keepLabel="Dejarla como está"
          useLabel="Usar sin fondo"
          onKeep={() => setCutting(null)}
          onUse={(cutout) => void applyCutOut(cutting.el, cutout)}
        />
      )}
      {exporting && <ExportDialog design={design} onClose={() => setExporting(false)} />}
    </div>
  )
}
