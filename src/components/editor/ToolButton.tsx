import type { LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon
  label: string
  active?: boolean
}

export function ToolButton({ icon: Icon, label, active, ...props }: Props) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`flex h-14 min-w-13 flex-1 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 text-xs font-bold transition-colors disabled:pointer-events-none disabled:opacity-35 ${active ? 'bg-wine text-paper' : 'hover:bg-cream-dark'}`}
      {...props}
    >
      <Icon className="size-6" strokeWidth={1.75} />
      <span className="whitespace-nowrap">{label}</span>
    </button>
  )
}
