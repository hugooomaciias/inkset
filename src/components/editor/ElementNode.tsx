import type Konva from 'konva'
import { memo, useEffect, useMemo, type RefObject } from 'react'
import { Group, Image, Rect, Text } from 'react-konva'
import { useAssetImage } from '../../hooks/useAssetImage'
import { ensureFont, useFontVersion } from '../../lib/fontLoader'
import { imageConfig, textConfig } from '../../lib/konvaConfig'
import { useEditor, type ElementPatch } from '../../store/editorStore'
import type { DesignElement, ImageElement, TextElement } from '../../types/design'

interface Props {
  el: DesignElement
  gesture: RefObject<{ moved: boolean; pinched: boolean }>
  onEdit: (id: string) => void
}

const MIN_SIZE_MM = 3

export const ElementNode = memo(function ElementNode({ el, gesture, onEdit }: Props) {
  const select = useEditor((s) => s.select)
  const update = useEditor((s) => s.updateElement)

  const tap = () => {
    if (!gesture.current.moved) select(el.id)
  }
  const edit = () => {
    if (!gesture.current.moved) onEdit(el.id)
  }

  /** Pasa a medidas reales la escala que aplica el Transformer. */
  const applyTransform = (node: Konva.Node) => {
    const sx = Math.abs(node.scaleX())
    const sy = Math.abs(node.scaleY())
    node.scale({ x: 1, y: 1 })
    if (gesture.current.pinched) {
      node.setAttrs({ x: el.x, y: el.y, rotation: el.rotation })
      return
    }
    const patch: ElementPatch = { x: node.x(), y: node.y(), rotation: node.rotation() }
    patch.width = Math.max(MIN_SIZE_MM, el.width * sx)
    if (el.type === 'image') patch.height = Math.max(MIN_SIZE_MM, el.height * sy)
    // Los tiradores laterales solo cambian el ancho; los de las esquinas escalan también la letra.
    else if (Math.abs(sy - 1) > 0.001) patch.fontSize = el.fontSize * sy
    update(el.id, patch)
  }

  return (
    <Group
      id={el.id}
      x={el.x}
      y={el.y}
      rotation={el.rotation}
      draggable={!el.locked}
      onClick={tap}
      onTap={tap}
      onDblClick={edit}
      onDblTap={edit}
      onDragStart={(e) => {
        if (gesture.current.pinched) e.target.stopDrag()
        else select(el.id)
      }}
      onDragEnd={(e) => {
        if (gesture.current.pinched) e.target.position({ x: el.x, y: el.y })
        else update(el.id, { x: e.target.x(), y: e.target.y() })
      }}
      onTransformEnd={(e) => applyTransform(e.currentTarget)}
    >
      {el.type === 'image' ? <ImageContent el={el} /> : <TextContent el={el} />}
    </Group>
  )
})

function ImageContent({ el }: { el: ImageElement }) {
  const image = useAssetImage(el.assetId)
  const config = imageConfig(el)
  if (image) return <Image image={image} {...config} />
  return <Rect {...config} fill="#3b2f2a" opacity={0.08} />
}

function TextContent({ el }: { el: TextElement }) {
  const version = useFontVersion((s) => s.version)
  const { fontFamily, bold, italic } = el
  useEffect(() => void ensureFont({ fontFamily, bold, italic }), [fontFamily, bold, italic])
  // `version` obliga a medir de nuevo cuando la fuente termina de cargar.
  const config = useMemo(() => textConfig(el), [el, version])
  return <Text key={version} {...config} />
}
