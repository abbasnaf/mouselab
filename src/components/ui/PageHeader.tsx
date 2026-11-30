import type { ReactNode } from 'react'

interface PageHeaderProps {
  /** Short label, e.g. "Frequency" */
  eyebrow?: string
  title: string
  description?: ReactNode
  icon?: ReactNode
  /** Right-aligned actions */
  actions?: ReactNode
  className?: string
}

export function PageHeader({ eyebrow, title, description, icon, actions, className = '' }: PageHeaderProps) {
  return (
    <header
      className={['flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-border pb-5', className].join(' ')}
    >
      <div className="min-w-0 max-w-3xl">
        {eyebrow && (
          <p className="label-mono mb-2 flex items-center gap-2 text-subtle">
            <span aria-hidden="true" className="h-px w-4 bg-accent" />
            {eyebrow}
          </p>
        )}
        <h1 className="flex items-center gap-3 text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.035em] text-text sm:text-[2.25rem] lg:text-[2.75rem]">
          {icon && <span aria-hidden="true" className="text-accent-ink">{icon}</span>}
          {title}
        </h1>
        {description && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
