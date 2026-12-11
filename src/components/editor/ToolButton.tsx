import type { Icon } from '../ui/icons'
import type { ButtonHTMLAttributes } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: Icon
  label: string
  active?: boolean
}

export function ToolButton({ icon: Icon, label, active, ...props }: Props) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`flex h-14 min-w-13 flex-1 shrink-0 flex-col items-center justify-center gap-0.5 rounded-control px-1.5 text-xs font-medium disabled:pointer-events-none disabled:opacity-35 ${active ? 'bg-wine/12 text-wine' : 'hover:bg-ink/8'}`}
      {...props}
    >
      <Icon className="size-6" />
      <span className="whitespace-nowrap">{label}</span>
    </button>
  )
}
