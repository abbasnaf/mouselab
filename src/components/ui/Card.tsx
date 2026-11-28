import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Padding preset */
  padded?: boolean
  /** Surface elevation */
  tone?: 'elev' | 'inset'
  /** Interactive hover styling */
  interactive?: boolean
  children?: ReactNode
}

export function Card({
  padded = true,
  tone = 'elev',
  interactive = false,
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={[
        'rounded-2xl border border-border shadow-card transition-[border-color,box-shadow,transform,background-color] duration-200',
        tone === 'elev' ? 'bg-bg-elev' : 'bg-bg-inset',
        padded ? 'p-5 sm:p-6' : '',
        interactive ? 'hover:-translate-y-0.5 hover:border-border-strong hover:shadow-pop' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}

/** Small uppercase section label */
export function SectionLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={['text-[11px] font-semibold uppercase tracking-[0.16em] text-subtle', className].join(' ')}>
      {children}
    </div>
  )
}
