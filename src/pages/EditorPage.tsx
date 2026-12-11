import {
  ArrowLeft,
  Check,
  Layers,
  PaintBucket,
  Palette,
  Printer,
  Redo,
  Sliders,
  Sticker,
  Type,
  Undo,
} from '../components/ui/icons'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { BackgroundPanel } from '../components/editor/BackgroundPanel'
import { ColorsPanel } from '../components/editor/ColorsPanel'
import { CutoutDialog } from '../components/editor/CutoutDialog'
import { EditorCanvas } from '../components/editor/EditorCanvas'
import { ElementActions } from '../components/editor/ElementActions'
import { ElementPanel } from '../components/editor/ElementPanel'
import { ExportDialog } from '../components/editor/ExportDialog'
import { RealSizeCheck } from '../components/editor/RealSizeCheck'
import { LayersPanel } from '../components/editor/LayersPanel'
import { StickersPanel } from '../components/editor/StickersPanel'
import { SizePanel } from '../components/editor/SizePanel'
import { ToolButton } from '../components/editor/ToolButton'
import { BottomSheet } from '../components/ui/BottomSheet'
import { Button, IconButton } from '../components/ui/Button'
import { Presence } from '../components/ui/Presence'
import { modelName } from '../data/kindleModels'
import { useAutosave } from '../hooks/useAutosave'
import { useHeight } from '../hooks/useHeight'
import { useIsDesktop } from '../hooks/useMediaQuery'
import { useShortcuts } from '../hooks/useShortcuts'
import { createTextElement } from '../lib/designFactory'
import { ACCEPTED_IMAGES, importImage } from '../lib/images'
import { getAsset, getDesign, putAsset } from '../lib/localDb'
import type { Cutout } from '../lib/removeBackground'
import { cropPlacement } from '../lib/trim'
import { useAccount } from '../store/accountStore'
import { useEditor, useSelectedElement } from '../store/editorStore'
import type { ImageElement } from '../types/design'

/** A «size» se llega desde la cabecera o al exportar: se elige al crear el diseño y apenas se toca. */
type Panel = 'background' | 'stickers' | 'layers' | 'colors' | 'size' | 'element'

const PANEL_TITLES: Record<Panel, string> = {
  background: 'Fondo',
  stickers: 'Stickers',
  layers: 'Capas',
  colors: 'Colores',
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
          <h1 className="mb-2 text-large">No encontramos este diseño</h1>
          <p className="mb-6">Puede que se borrara o que esté guardado en otro dispositivo.</p>
          <Link to="/" className="font-semibold text-wine underline">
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
  const [checking, setChecking] = useState(false)
  const [headerRef, headerHeight] = useHeight()
  const [toolbarRef, toolbarHeight] = useHeight()
  const [sheetHeight, setSheetHeight] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [cutting, setCutting] = useState<{ el: ImageElement; photo: Blob } | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const hasSelection = selected !== null
  useEffect(() => {
    if (!hasSelection) setPanel((p) => (p === 'element' ? null : p))
  }, [hasSelection])

  const editElement = useCallback((elementId: string) => {
    useEditor.getState().select(elementId)
    setPanel('element')
  }, [])

  const setPhoto = async (file: File) => {
    setError(null)
    try {
      const asset = await importImage(file)
      if (useEditor.getState().design?.id !== design.id) return
      setBackground({ type: 'image', assetId: asset.id, zoom: 1, focusX: 0.5, focusY: 0.5 })
    } catch {
      setError(`No se ha podido añadir «${file.name}». Prueba con una imagen PNG, JPG o WebP.`)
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
    if (p === 'background') return <BackgroundPanel design={design} onPickImage={() => fileInput.current!.click()} />
    if (p === 'stickers') return <StickersPanel design={design} onError={setError} />
    if (p === 'layers') return <LayersPanel design={design} />
    if (p === 'colors') return <ColorsPanel design={design} />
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
      <ToolButton
        icon={Sticker}
        label="Stickers"
        active={activePanel === 'stickers'}
        onClick={() => toggle('stickers')}
      />
      <ToolButton icon={Type} label="Texto" onClick={addText} />
      <ToolButton icon={Layers} label="Capas" active={activePanel === 'layers'} onClick={() => toggle('layers')} />
      <ToolButton icon={Palette} label="Colores" active={activePanel === 'colors'} onClick={() => toggle('colors')} />
    </>
  )

  const sheetOpen = !desktop && panel !== null && (panel !== 'element' || selected !== null)

  return (
    <div className="relative flex h-dvh overflow-hidden">
      <header
        ref={headerRef}
        className="material absolute inset-x-0 top-0 z-30 flex items-center gap-1 px-2 pt-[max(0.375rem,env(safe-area-inset-top))] pb-1.5"
      >
        <Link
          to="/"
          aria-label="Volver a mis diseños"
          className="pressable grid size-11 shrink-0 place-items-center rounded-control hover:bg-ink/8"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <input
            aria-label="Nombre del diseño"
            className="w-full max-w-sm truncate rounded-inner bg-transparent px-1.5 text-base font-semibold"
            value={design.name}
            maxLength={80}
            onChange={(e) => rename(e.target.value)}
          />
          <div className="flex gap-1 truncate px-1.5 text-xs text-ink-soft">
            <p role="status" className={`truncate ${status === 'error' ? 'font-semibold text-wine' : ''}`}>
              {saveLabel}
            </p>
            <span className="hidden sm:inline">·</span>
            <button
              type="button"
              title="Cambiar el tamaño"
              className="hidden rounded-inner underline-offset-2 hover:underline sm:inline"
              onClick={() => setPanel('size')}
            >
              {modelName(design.modelId)}
            </button>
          </div>
        </div>
        <IconButton label="Deshacer" disabled={!canUndo} onClick={undo}>
          <Undo />
        </IconButton>
        <IconButton label="Rehacer" disabled={!canRedo} onClick={redo}>
          <Redo />
        </IconButton>
        <Button variant="primary" className="min-h-11! px-4!" onClick={() => setExporting(true)}>
          <Printer /> <span className="max-sm:sr-only">Exportar</span>
        </Button>
      </header>

      {desktop && (
        <aside className="z-10 flex w-96 shrink-0 bg-paper shadow-card">
          <nav
            aria-label="Herramientas"
            style={{ paddingTop: headerHeight + 6 }}
            className="flex w-20 shrink-0 flex-col gap-1 overflow-y-auto bg-ink/4 p-1.5 [&>button]:flex-none"
          >
            {tools}
          </nav>
          <section
            aria-label={PANEL_TITLES[leftPanel]}
            style={{ paddingTop: headerHeight + 20 }}
            className="min-w-0 flex-1 overflow-y-auto p-5"
          >
            <h2 className="mb-4 text-title">{PANEL_TITLES[leftPanel]}</h2>
            {renderPanel(leftPanel)}
          </section>
        </aside>
      )}

      <main className="relative min-w-0 flex-1 overflow-hidden">
        <EditorCanvas
          design={design}
          topInset={headerHeight}
          bottomInset={desktop ? 0 : toolbarHeight + sheetHeight}
          zoomBar={!sheetOpen}
          onEdit={editElement}
        />
        {error && (
          <div
            role="alert"
            style={{ top: headerHeight + 12 }}
            className="drop-in absolute inset-x-3 z-20 mx-auto flex max-w-md items-center gap-2 rounded-card bg-paper p-2 pl-4 shadow-float"
          >
            <p className="flex-1 text-sm">{error}</p>
            <Button variant="ghost" className="px-3!" onClick={() => setError(null)}>
              Entendido
            </Button>
          </div>
        )}
        <Presence>
          {sheetOpen && (
            <BottomSheet
              title={PANEL_TITLES[panel]}
              bottom={toolbarHeight}
              onClose={() => setPanel(null)}
              onHeight={setSheetHeight}
            >
              {renderPanel(panel)}
            </BottomSheet>
          )}
        </Presence>
      </main>

      {desktop && (
        <aside
          style={{ paddingTop: headerHeight + 20 }}
          className="z-10 w-80 shrink-0 overflow-y-auto bg-paper p-5 shadow-card"
        >
          {selected ? (
            <>
              <h2 className="mb-4 text-title">{selected.type === 'text' ? 'Texto' : 'Imagen'}</h2>
              <div className="mb-5 grid grid-cols-3 gap-1">
                <ElementActions el={selected} design={design} onCutOut={startCutOut} />
              </div>
              <ElementPanel key={selected.id} el={selected} />
            </>
          ) : (
            <>
              <h2 className="mb-2 text-title">Nada seleccionado</h2>
              <p className="text-ink-soft">
                Pulsa una imagen o un texto del lienzo para cambiarlo. Acerca y aleja con la rueda del ratón, y arrastra
                el fondo para moverte.
              </p>
            </>
          )}
        </aside>
      )}

      {!desktop && (
        <nav
          aria-label={selected ? 'Acciones del elemento' : 'Herramientas'}
          ref={toolbarRef}
          key={selected ? 'element' : 'tools'}
          className="material absolute inset-x-0 bottom-0 z-20 flex gap-1 overflow-x-auto [scrollbar-width:none] px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
        >
          {selected ? (
            <>
              <ToolButton icon={Check} label="Listo" onClick={() => select(null)} />
              <ToolButton
                icon={Sliders}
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
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) void setPhoto(file)
        }}
      />
      <Presence>
        {cutting && (
          <CutoutDialog
            photo={cutting.photo}
            onKeep={() => setCutting(null)}
            onUse={(cutout) => void applyCutOut(cutting.el, cutout)}
          />
        )}
      </Presence>
      <Presence>
        {exporting && (
          <ExportDialog
            design={design}
            onClose={() => setExporting(false)}
            onCheckSize={() => {
              setExporting(false)
              setChecking(true)
            }}
            onResize={() => {
              setExporting(false)
              setPanel('size')
            }}
          />
        )}
      </Presence>
      {checking && <RealSizeCheck design={design} onClose={() => setChecking(false)} />}
    </div>
  )
}
