import type { ReactNode } from 'react'

interface SliderProps {
  label: ReactNode
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  /** Formatted value shown next to label */
  displayValue?: ReactNode
  disabled?: boolean
  className?: string
  ariaLabel?: string
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  displayValue,
  disabled = false,
  className = '',
  ariaLabel,
}: SliderProps) {
  return (
    <label
      className={[
        'flex items-center gap-3 rounded-[10px] border border-border bg-bg-elev px-3.5 py-2.5 text-sm text-muted focus-within:border-accent-border focus-within:ring-2 focus-within:ring-accent-soft',
        disabled ? 'opacity-50' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="shrink-0 text-subtle">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={typeof label === 'string' ? label : ariaLabel}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-28 min-w-16"
      />
      <span className="w-14 shrink-0 text-right font-medium tabular-nums text-text">{displayValue ?? value}</span>
    </label>
  )
}
