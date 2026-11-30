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
        'pressable rounded-[14px] border border-border shadow-card',
        tone === 'elev' ? 'bg-bg-elev' : 'bg-bg-inset',
        padded ? 'p-5 sm:p-6' : '',
        interactive ? 'hover:border-border-strong hover:shadow-pop' : '',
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

/** Small mono section label */
export function SectionLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={['label-mono text-subtle', className].join(' ')}>
      {children}
    </div>
  )
}
