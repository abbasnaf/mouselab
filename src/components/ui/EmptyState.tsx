import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title?: string
  description?: string
  className?: string
}

export function EmptyState({ icon, title, description, className = '' }: EmptyStateProps) {
  return (
    <div className={['flex flex-col items-center justify-center gap-2 px-4 py-8 text-center', className].join(' ')}>
      {icon && (
        <span aria-hidden="true" className="mb-1 flex h-10 w-10 items-center justify-center rounded-[10px] border border-border bg-bg-inset text-subtle">
          {icon}
        </span>
      )}
      {title && <p className="text-sm font-medium text-muted">{title}</p>}
      {description && <p className="max-w-sm text-xs leading-relaxed text-subtle">{description}</p>}
    </div>
  )
}
