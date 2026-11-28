import type { ReactNode } from 'react'

interface PageHeaderProps {
  /** Short accent eyebrow, e.g. "Speed" */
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
    <div className={['flex flex-wrap items-start justify-between gap-4', className].join(' ')}>
      <div className="min-w-0 space-y-1.5">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
        )}
        <h1 className="flex items-center gap-2.5 text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          {icon && <span aria-hidden="true" className="text-accent">{icon}</span>}
          {title}
        </h1>
        {description && <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
