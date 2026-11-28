import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  iconRight?: ReactNode
  /** Stretch to fill container */
  fullWidth?: boolean
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-accent text-white shadow-[0_1px_2px_rgba(0,0,0,0.25)] hover:bg-accent-hover active:scale-[0.97] ' +
    'disabled:opacity-50 disabled:pointer-events-none',
  secondary:
    'border border-border-strong bg-bg-elev text-text hover:bg-bg-elev-2 hover:border-subtle active:scale-[0.97] ' +
    'disabled:opacity-50 disabled:pointer-events-none',
  ghost:
    'text-muted hover:text-text hover:bg-bg-elev-2 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none',
  danger:
    'border border-danger/40 bg-danger-soft text-danger hover:bg-danger/20 active:scale-[0.97] ' +
    'disabled:opacity-50 disabled:pointer-events-none',
}

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-base gap-2.5 rounded-xl',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconRight,
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex select-none items-center justify-center font-medium transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150',
        'cursor-pointer disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  )
}
