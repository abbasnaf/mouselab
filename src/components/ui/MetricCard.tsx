interface MetricCardProps {
  label: string
  value: number | string
  hint?: string
  accent?: boolean
  className?: string
}

export function MetricCard({ label, value, hint, accent = false, className = '' }: MetricCardProps) {
  return (
    <div
      className={`group relative overflow-hidden rounded-xl border bg-[#111111] p-4 transition-all duration-300 hover:border-[#3a3a3a] hover:-translate-y-0.5 ${
        accent ? 'border-[rgba(220,38,38,0.35)]' : 'border-[#222222]'
      } ${className}`}
    >
      <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8a8a8a]">{label}</div>
      <div className={`mt-2 text-2xl font-semibold tabular-nums tracking-tight ${accent ? 'text-[#ef4444]' : 'text-[#f5f5f5]'}`}>
        {typeof value === 'number' ? Math.round(value).toLocaleString() : value}
      </div>
      {hint && <div className="mt-1 text-xs text-[#6b6b6b]">{hint}</div>}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-transparent to-transparent transition-all duration-300 group-hover:via-[rgba(220,38,38,0.35)]" />
    </div>
  )
}