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
        'rounded-2xl border bg-bg-elev p-4 shadow-card transition-[border-color,box-shadow] duration-200',
        accent ? 'border-accent-border' : 'border-border',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">{label}</div>
      <div
        className={['mt-1.5 text-2xl font-semibold tabular-nums tracking-tight', accent ? 'text-accent' : 'text-text'].join(' ')}
        aria-live={live ? 'polite' : undefined}
        aria-atomic={live ? 'true' : undefined}
      >
        {typeof value === 'number' ? numberFormat.format(Math.round(value)) : value}
      </div>
      {hint && <div className="mt-1 text-xs text-subtle">{hint}</div>}
    </div>
  )
}
