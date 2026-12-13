/**
 * Todos los iconos de la app, de la colección gratuita de Hugeicons.
 * Para añadir uno, búscalo en https://hugeicons.com/icons y expórtalo aquí.
 */
import {
  HelpCircleIcon,
  LinkSquare02Icon,
  ArrowDown02Icon,
  ArrowDownToLineIcon,
  ArrowLeft02Icon,
  ArrowUp02Icon,
  ArrowUpToLineIcon,
  Cancel01Icon,
  CloudAlertIcon,
  CloudIcon,
  CloudOffIcon,
  ColorPickerIcon,
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
  FlipHorizontalIcon,
  FlipVerticalIcon,
  Image01Icon,
  ImageAdd02Icon,
  Layers01Icon,
  Loading03Icon,
  Logout03Icon,
  Mail01Icon,
  MaximizeScreenIcon,
  MinusSignIcon,
  MoreVerticalIcon,
  PaintBoardIcon,
  PaintBucketIcon,
  PencilEdit02Icon,
  PlusSignIcon,
  PlusSignSquareIcon,
  PrinterIcon,
  RefreshIcon,
  ShuffleIcon,
  RulerIcon,
  ScissorIcon,
  Search01Icon,
  Share03Icon,
  Share08Icon,
  SlidersHorizontalIcon,
  SquareLock02Icon,
  SquareUnlock02Icon,
  StickerIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextFontIcon,
  Tick02Icon,
  UndoIcon,
  RedoIcon,
  UserCircleIcon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'

export type Icon = (props: { className?: string }) => React.ReactNode

const icon =
  (svg: IconSvgElement): Icon =>
  ({ className }) => <HugeiconsIcon icon={svg} className={className} strokeWidth={1.8} aria-hidden />

export const AlignCenter = icon(TextAlignCenterIcon)
export const AlignLeft = icon(TextAlignLeftIcon)
export const AlignRight = icon(TextAlignRightIcon)
export const ArrowDown = icon(ArrowDown02Icon)
export const ArrowLeft = icon(ArrowLeft02Icon)
export const ArrowUp = icon(ArrowUp02Icon)
export const Check = icon(Tick02Icon)
export const Close = icon(Cancel01Icon)
export const Cloud = icon(CloudIcon)
export const CloudAlert = icon(CloudAlertIcon)
export const CloudOff = icon(CloudOffIcon)
export const Copy = icon(Copy01Icon)
export const Download = icon(Download01Icon)
export const Eyedropper = icon(ColorPickerIcon)
export const Help = icon(HelpCircleIcon)
export const OpenLink = icon(LinkSquare02Icon)
export const FitScreen = icon(MaximizeScreenIcon)
export const FlipX = icon(FlipHorizontalIcon)
export const FlipY = icon(FlipVerticalIcon)
export const ImageAdd = icon(ImageAdd02Icon)
export const ImageIcon = icon(Image01Icon)
export const IosShare = icon(Share03Icon)
export const Layers = icon(Layers01Icon)
export const Lock = icon(SquareLock02Icon)
export const LogOut = icon(Logout03Icon)
export const Mail = icon(Mail01Icon)
export const Minus = icon(MinusSignIcon)
export const MoreVertical = icon(MoreVerticalIcon)
export const PaintBucket = icon(PaintBucketIcon)
export const Palette = icon(PaintBoardIcon)
export const Pencil = icon(PencilEdit02Icon)
export const Plus = icon(PlusSignIcon)
export const PlusSquare = icon(PlusSignSquareIcon)
export const Printer = icon(PrinterIcon)
export const Redo = icon(RedoIcon)
export const Refresh = icon(RefreshIcon)
export const Shuffle = icon(ShuffleIcon)
export const Ruler = icon(RulerIcon)
export const Scissors = icon(ScissorIcon)
export const Search = icon(Search01Icon)
export const Share = icon(Share08Icon)
export const Sliders = icon(SlidersHorizontalIcon)
export const Spinner = icon(Loading03Icon)
export const Sticker = icon(StickerIcon)
export const ToBack = icon(ArrowDownToLineIcon)
export const ToFront = icon(ArrowUpToLineIcon)
export const Trash = icon(Delete02Icon)
export const Type = icon(TextFontIcon)
export const Undo = icon(UndoIcon)
export const Unlock = icon(SquareUnlock02Icon)
export const User = icon(UserCircleIcon)
