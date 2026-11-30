import type { ReactNode } from 'react'

export type StatusTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'

interface StatusPillProps {
  children: ReactNode
  tone?: StatusTone
  /** Show a leading dot */
  dot?: boolean
  /** Pulse the dot (active/live) */
  pulse?: boolean
  className?: string
}

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'border-border-strong bg-bg-elev-2 text-muted',
  accent: 'border-accent-border bg-accent-soft text-accent',
  success: 'border-success/30 bg-success-soft text-success',
  warning: 'border-warning/30 bg-warning-soft text-warning',
  danger: 'border-danger/40 bg-danger-soft text-danger',
  info: 'border-info/30 bg-info-soft text-info',
}

const DOT_CLASSES: Record<StatusTone, string> = {
  neutral: 'bg-subtle',
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
}

export function StatusPill({ children, tone = 'neutral', dot = false, pulse = false, className = '' }: StatusPillProps) {
  return (
    <span
      role="status"
      className={[
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-medium tracking-[0.03em]',
        TONE_CLASSES[tone],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={['h-1.5 w-1.5 rounded-full', DOT_CLASSES[tone], pulse ? 'animate-pulse' : ''].filter(Boolean).join(' ')}
        />
      )}
      {children}
    </span>
  )
}
