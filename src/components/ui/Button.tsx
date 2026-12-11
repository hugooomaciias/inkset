import type { ButtonHTMLAttributes, ReactNode } from 'react'

const VARIANTS = {
  primary: 'bg-wine text-paper hover:bg-wine-dark',
  secondary: 'border border-line bg-paper hover:bg-cream-dark',
  ghost: 'hover:bg-cream-dark',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
}

/** Para que un enlace se vea como un botón. */
export const buttonClass = (variant: keyof typeof VARIANTS = 'secondary', className = '') =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold transition-colors disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-5 [&_svg]:shrink-0 ${VARIANTS[variant]} ${className}`

export function Button({ variant = 'secondary', className = '', ...props }: ButtonProps) {
  return (
    <button type="button" className={buttonClass(variant, className)} {...props} />
  )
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
      className={`grid size-11 shrink-0 place-items-center rounded-xl transition-colors disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-5 ${active ? 'bg-wine text-paper' : 'hover:bg-cream-dark'} ${className}`}
      {...props}
    />
  )
}
