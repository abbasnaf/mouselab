import { useState, useRef, useEffect } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'

type MockupMouseButton = 'left' | 'right' | 'middle'

interface DoubleClickStats {
  totalClicks: number
  potentialDoubleClicks: number
  doubleClickPercentage: number
  clickIntervals: number[]
}

export default function DoubleClickTest() {
  const [activeButton, setActiveButton] = useState<MockupMouseButton>('left')
  const [threshold, setThreshold] = useState(200)
  const [isRunning, setIsRunning] = useState(false)
  const clickTimesRef = useRef<Record<MockupMouseButton, number | null>>({
    left: null, right: null, middle: null,
  })
  const [stats, setStats] = useState<DoubleClickStats>({
    totalClicks: 0, potentialDoubleClicks: 0, doubleClickPercentage: 0, clickIntervals: [],
  })

  const buttonNumbers: Record<MockupMouseButton, number> = { left: 0, right: 2, middle: 1 }

  useEffect(() => {
    const handleClick = (event: PointerEvent) => {
      if (!isRunning || event.button !== buttonNumbers[activeButton]) return

      const now = performance.now()
      const previousClick = clickTimesRef.current[activeButton]
      const interval = previousClick === null ? null : now - previousClick
      clickTimesRef.current[activeButton] = now

      setStats((previous) => {
        const clickIntervals = interval === null ? previous.clickIntervals : [...previous.clickIntervals, interval].slice(-256)
        const potentialDoubleClicks = previous.potentialDoubleClicks + (interval !== null && interval <= threshold ? 1 : 0)
        const comparisons = clickIntervals.length
        return {
          totalClicks: previous.totalClicks + 1,
          potentialDoubleClicks,
          doubleClickPercentage: comparisons > 0 ? (potentialDoubleClicks / comparisons) * 100 : 0,
          clickIntervals,
        }
      })
    }

    window.addEventListener('pointerdown', handleClick)
    return () => window.removeEventListener('pointerdown', handleClick)
  }, [isRunning, activeButton, threshold])

  const resetTest = () => {
    setIsRunning(false)
    clickTimesRef.current = { left: null, right: null, middle: null }
    setStats({ totalClicks: 0, potentialDoubleClicks: 0, doubleClickPercentage: 0, clickIntervals: [] })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc2626]">Switch Health</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Double Click Test</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#949494]">
          Detect unintended rapid clicks. Select a button, set a threshold, and click normally to see if switch bounce is creating extra activations.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-lg border border-[#262626] bg-[#111] p-1">
          {(['left', 'right', 'middle'] as MockupMouseButton[]).map((btn) => (
            <button
              key={btn}
              onClick={() => setActiveButton(btn)}
              className={`rounded-md px-3 py-1.5 text-sm capitalize transition-colors duration-200 ${
                activeButton === btn ? 'bg-[#dc2626] text-white' : 'text-[#9a9a9a] hover:text-white'
              }`}
            >
              {btn}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 rounded-lg border border-[#262626] bg-[#111] px-3 py-2 text-sm text-[#bdbdbd]">
          <span className="text-[#888]">Threshold</span>
          <input
            type="range"
            min={50}
            max={300}
            step={10}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-28 accent-[#dc2626]"
          />
          <span className="w-14 tabular-nums text-white">{threshold}ms</span>
        </label>

        <button
          onClick={() => setIsRunning((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
            isRunning
              ? 'border border-[#333] bg-[#181818] text-white hover:bg-[#1f1f1f]'
              : 'bg-[#dc2626] text-white hover:bg-[#ef4444]'
          }`}
        >
          {isRunning ? <><Pause size={16} /> Stop</> : <><Play size={16} /> Start</>}
        </button>

        <button onClick={resetTest} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm font-medium text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <RotateCcw size={16} /> Reset
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Clicks" value={stats.totalClicks} />
        <MetricCard label="Flagged Doubles" value={stats.potentialDoubleClicks} accent={stats.potentialDoubleClicks > 0} />
        <MetricCard label="Threshold" value={`${threshold} ms`} />
        <MetricCard label="Double Rate" value={stats.clickIntervals.length > 0 ? `${stats.doubleClickPercentage.toFixed(1)}%` : '—'} />
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#888]">Click intervals</h3>
          <span className="text-xs text-[#666]">Intervals at or below threshold are flagged</span>
        </div>
        <div className="flex min-h-12 flex-wrap gap-1.5">
          {stats.clickIntervals.slice(-48).map((interval, idx) => {
            const flagged = interval <= threshold
            return (
              <span
                key={`${idx}-${interval}`}
                className={`rounded-md border px-2 py-1 text-xs tabular-nums ${
                  flagged
                    ? 'border-[rgba(220,38,38,0.4)] bg-[rgba(220,38,38,0.12)] text-[#f87171]'
                    : 'border-[#2a2a2a] bg-[#161616] text-[#9a9a9a]'
                }`}
              >
                {Math.round(interval)}ms
              </span>
            )
          })}
          {stats.clickIntervals.length === 0 && <span className="text-sm text-[#666]">No intervals yet. Start the test and click the selected button.</span>}
        </div>
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-4 text-sm leading-relaxed text-[#888]">
        Fast pairs below your threshold may indicate switch bounce, but they can also be intentional. Use this as a diagnostic signal, not a definitive hardware verdict.
      </div>
    </div>
  )
}