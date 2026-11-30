interface MetricCardProps {
  label: string
  value: number | string
  hint?: string
  accent?: boolean
  className?: string
  /** Announce value changes to assistive tech. Opt-in to avoid spamming rapidly-updating metrics. */
  live?: boolean
}

const numberFormat = new Intl.NumberFormat()

export function MetricCard({ label, value, hint, accent = false, className = '', live = false }: MetricCardProps) {
  return (
    <div
      className={[
        'rounded-[14px] border bg-bg-elev p-4 transition-colors duration-200',
        accent ? 'border-accent-border bg-accent-soft' : 'border-border',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="label-mono text-subtle">{label}</div>
      <div
        className={[
          'mt-3 font-mono text-[28px] font-medium leading-none tabular-nums tracking-[-0.04em]',
          accent ? 'text-accent-ink' : 'text-text',
        ].join(' ')}
        aria-live={live ? 'polite' : undefined}
        aria-atomic={live ? 'true' : undefined}
      >
        {typeof value === 'number' ? numberFormat.format(Math.round(value)) : value}
      </div>
      {hint && <div className="mt-2 text-xs leading-relaxed text-subtle">{hint}</div>}
    </div>
  )
}
