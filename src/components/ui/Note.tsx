import type { ReactNode } from 'react'

interface NoteProps {
  icon?: ReactNode
  children: ReactNode
  className?: string
}

/** Subtle informational note, e.g. measurement caveats */
export function Note({ icon, children, className = '' }: NoteProps) {
  return (
    <div
      role="note"
      className={[
        'flex items-start gap-3 rounded-[14px] border border-border bg-bg-inset p-4 text-sm leading-relaxed text-muted',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon && <span aria-hidden="true" className="mt-0.5 shrink-0 text-accent">{icon}</span>}
      <div className="min-w-0">{children}</div>
    </div>
  )
}
