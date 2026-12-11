import Konva from 'konva'
import { FitScreen, Minus, Plus } from '../ui/icons'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Group, Layer, Rect, Shape, Stage, Transformer } from 'react-konva'
import { SAFE_MARGIN_MM } from '../../data/kindleModels'
import { useAssetImage } from '../../hooks/useAssetImage'
import { useIsTouch } from '../../hooks/useMediaQuery'
import { useViewport } from '../../hooks/useViewport'
import { useFontVersion } from '../../lib/fontLoader'
import { effectiveRadius, traceInsert } from '../../lib/geometry'
import { backgroundConfig, textConfig } from '../../lib/konvaConfig'
import { useEditor, useSelectedElement } from '../../store/editorStore'
import type { Design, InsertSize } from '../../types/design'
import { IconButton } from '../ui/Button'
import { ElementNode } from './ElementNode'

// El botón central del ratón se reserva para desplazar el lienzo.
Konva.dragButtons = [0]

const IMAGE_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right']
const TEXT_ANCHORS = [...IMAGE_ANCHORS, 'middle-left', 'middle-right']
/** En un texto bajito los tiradores se pisarían: uno para escalar y otro para el ancho. */
const SMALL_TEXT_ANCHORS = ['top-left', 'middle-right']
const ACCENT = '#8c2f39'

interface Props {
  design: Design
  /** Lo que tapan la cabecera y, en el móvil, la barra y el panel inferiores. */
  topInset: number
  bottomInset: number
  zoomBar: boolean
  onEdit: (id: string) => void
}

export function EditorCanvas({ design, topInset, bottomInset, zoomBar, onEdit }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<Konva.Stage>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const select = useEditor((s) => s.select)
  const selected = useSelectedElement()
  const fontVersion = useFontVersion((s) => s.version)
  const touch = useIsTouch()
  const { size, background, elements } = design

  const cancelDrag = useCallback(() => {
    transformerRef.current?.stopTransform()
    transformerRef.current?.nodes().forEach((n) => n.stopDrag())
  }, [])

  const { viewport, container, fit, zoomCenter, gesture, panning } = useViewport({
    containerRef,
    stageRef,
    size,
    topInset,
    bottomInset,
    zoomBar,
    onPinchStart: cancelDrag,
  })

  const backgroundImage = useAssetImage(background.type === 'image' ? background.assetId : null)

  const ready = container.width > 0
  const selectedId = selected?.id
  useEffect(() => {
    const node = selectedId ? stageRef.current?.findOne((n: Konva.Node) => n.id() === selectedId) : undefined
    transformerRef.current?.nodes(node ? [node] : [])
  }, [selectedId, ready])

  // El Transformer no se entera de los cambios dentro del grupo (texto, fuente, tamaño).
  useEffect(() => {
    transformerRef.current?.forceUpdate()
    transformerRef.current?.getLayer()?.batchDraw()
  }, [selected, fontVersion, viewport])

  const anchorSize = touch ? 18 : 12
  const anchors = useMemo(() => {
    if (!selected || selected.locked) return []
    if (selected.type === 'image') return IMAGE_ANCHORS
    const { offsetY = 0, scaleY = 1 } = textConfig(selected)
    const heightPx = offsetY * 2 * Math.abs(scaleY) * viewport.scale
    return heightPx < anchorSize * 3 ? SMALL_TEXT_ANCHORS : TEXT_ANCHORS
  }, [selected, fontVersion, viewport.scale, anchorSize])

  const deselect = () => {
    if (!gesture.current.moved) select(null)
  }

  const world = { x: viewport.x, y: viewport.y, scaleX: viewport.scale, scaleY: viewport.scale }
  const clip = useCallback((ctx: Konva.Context) => traceInsert(ctx, size), [size])
  const safeSize = {
    widthMm: size.widthMm - SAFE_MARGIN_MM * 2,
    heightMm: size.heightMm - SAFE_MARGIN_MM * 2,
    radiusMm: Math.max(0, effectiveRadius(size) - SAFE_MARGIN_MM),
  }

  return (
    <div className="absolute inset-0">
      <div
        ref={containerRef}
        className={`absolute inset-0 touch-none overflow-hidden select-none ${panning ? 'cursor-grabbing' : ''}`}
      >
        {ready && (
          <Stage
            ref={stageRef}
            width={container.width}
            height={container.height}
            onClick={(e) => e.target === e.target.getStage() && deselect()}
            onTap={(e) => e.target === e.target.getStage() && deselect()}
          >
            <Layer>
              <Group {...world}>
                <Shape
                  listening={false}
                  sceneFunc={(ctx, shape) => {
                    traceInsert(ctx, size)
                    ctx.fillStrokeShape(shape)
                  }}
                  fill="#ffffff"
                  shadowColor="#3b2f2a"
                  shadowOpacity={0.22}
                  shadowBlur={24}
                  shadowOffsetY={8}
                />
                <Group clipFunc={clip}>
                  <Rect
                    {...backgroundConfig(background, size, backgroundImage, true)}
                    onClick={deselect}
                    onTap={deselect}
                  />
                  {elements.map((el) => (
                    <ElementNode key={el.id} el={el} gesture={gesture} onEdit={onEdit} />
                  ))}
                </Group>
              </Group>
            </Layer>
            <Layer>
              <Group {...world} listening={false}>
                <Outline size={size} stroke="#3b2f2a" opacity={0.45} width={1.25} />
                <Group x={SAFE_MARGIN_MM} y={SAFE_MARGIN_MM}>
                  {/* Doble trazo para que se vea sobre fondos claros y oscuros. */}
                  <Outline size={safeSize} stroke="#ffffff" opacity={0.75} width={2.5} dash={[6, 6]} />
                  <Outline size={safeSize} stroke="#3b2f2a" opacity={0.6} width={1} dash={[6, 6]} />
                </Group>
              </Group>
              <Transformer
                ref={transformerRef}
                flipEnabled={false}
                enabledAnchors={anchors}
                rotateEnabled={!selected?.locked}
                rotationSnaps={[-180, -135, -90, -45, 0, 45, 90, 135, 180]}
                rotationSnapTolerance={4}
                rotateAnchorOffset={touch ? 34 : 26}
                anchorSize={anchorSize}
                anchorCornerRadius={9}
                anchorStroke={ACCENT}
                anchorStrokeWidth={1.5}
                anchorFill="#fffaf0"
                borderStroke={ACCENT}
                borderStrokeWidth={1.5}
                borderDash={selected?.locked ? [4, 4] : undefined}
                anchorStyleFunc={(anchor) => anchor.hitStrokeWidth(touch ? 26 : 12)}
                boundBoxFunc={(before, after) =>
                  Math.abs(after.width) < 14 || Math.abs(after.height) < 8 ? before : after
                }
              />
            </Layer>
          </Stage>
        )}
      </div>
      <div
        inert={!zoomBar}
        style={{ bottom: zoomBar ? bottomInset + 12 : 12 }}
        className={`material absolute left-1/2 flex -translate-x-1/2 gap-1 rounded-card p-1 shadow-float transition-opacity duration-200 ${zoomBar ? '' : 'opacity-0'}`}
      >
        <IconButton label="Alejar" onClick={() => zoomCenter(1 / 1.3)}>
          <Minus />
        </IconButton>
        <IconButton label="Acercar" onClick={() => zoomCenter(1.3)}>
          <Plus />
        </IconButton>
        <IconButton label="Ajustar a la pantalla" onClick={() => fit()}>
          <FitScreen />
        </IconButton>
      </div>
    </div>
  )
}

interface OutlineProps {
  size: InsertSize
  stroke: string
  opacity: number
  width: number
  dash?: number[]
}

function Outline({ size, stroke, opacity, width, dash }: OutlineProps) {
  return (
    <Shape
      sceneFunc={(ctx, shape) => {
        traceInsert(ctx, size)
        ctx.strokeShape(shape)
      }}
      stroke={stroke}
      strokeWidth={width}
      strokeScaleEnabled={false}
      opacity={opacity}
      dash={dash}
    />
  )
}
