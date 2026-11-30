import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>
  variant?: Variant
  size?: Size
  icon?: ReactNode
  iconRight?: ReactNode
  /** Stretch to fill container */
  fullWidth?: boolean
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-accent text-on-accent hover:bg-accent-hover disabled:opacity-50 disabled:pointer-events-none',
  secondary:
    'border border-border-strong bg-bg-elev text-text hover:border-subtle hover:bg-bg-elev-2 ' +
    'disabled:opacity-50 disabled:pointer-events-none',
  ghost:
    'text-muted hover:bg-bg-elev-2 hover:text-text disabled:opacity-50 disabled:pointer-events-none',
  danger:
    'border border-danger/40 bg-danger-soft text-danger hover:bg-danger/20 ' +
    'disabled:opacity-50 disabled:pointer-events-none',
}

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'h-8 gap-1.5 rounded-[10px] px-3 text-xs',
  md: 'h-10 gap-2 rounded-[10px] px-4 text-sm',
  lg: 'h-12 gap-2.5 rounded-[10px] px-6 text-base',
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
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={[
        'pressable inline-flex select-none items-center justify-center font-medium',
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
