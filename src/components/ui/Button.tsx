import type { ButtonHTMLAttributes, ReactNode } from 'react'

const VARIANTS = {
  primary: 'bg-wine text-paper hover:bg-wine-dark',
  secondary: 'tonal bg-ink/8 hover:bg-ink/12',
  ghost: 'hover:bg-ink/8',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
}

/** Para que un enlace se vea como un botón. */
export const buttonClass = (variant: keyof typeof VARIANTS = 'secondary', className = '') =>
  `pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 font-semibold disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-5 [&_svg]:shrink-0 ${VARIANTS[variant]} ${className}`

export function Button({ variant = 'secondary', className = '', ...props }: ButtonProps) {
  return <button type="button" className={buttonClass(variant, className)} {...props} />
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  active?: boolean
  children: ReactNode
}

export function IconButton({ label, active, className = '', ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`grid size-11 shrink-0 place-items-center rounded-control disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-5 ${active ? 'bg-wine/12 text-wine' : 'hover:bg-ink/8'} ${className}`}
      {...props}
    />
  )
}
