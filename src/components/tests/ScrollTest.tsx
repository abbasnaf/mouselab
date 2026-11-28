import { useState, useEffect } from 'react'
import { ArrowDown, ArrowUp, Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'

export default function ScrollTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [scrollData, setScrollData] = useState({
    events: 0,
    upwardMovement: 0,
    downwardMovement: 0,
    maxDelta: 0,
    avgDelta: 0,
  })
  const [recentDeltas, setRecentDeltas] = useState<number[]>([])

  useEffect(() => {
    if (!isRunning) return

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const delta = Math.abs(event.deltaY) + Math.abs(event.deltaX)
      const yDelta = Math.abs(event.deltaY)
      const downward = event.deltaY > 0 ? yDelta : 0
      const upward = event.deltaY < 0 ? yDelta : 0

      setRecentDeltas((prev) => [...prev, delta].slice(-64))
      setScrollData((previous) => {
        const events = previous.events + 1
        return {
          events,
          maxDelta: Math.max(previous.maxDelta, delta),
          avgDelta: (previous.avgDelta * previous.events + delta) / events,
          upwardMovement: previous.upwardMovement + upward,
          downwardMovement: previous.downwardMovement + downward,
        }
      })
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [isRunning])

  const reset = () => {
    setIsRunning(false)
    setRecentDeltas([])
    setScrollData({ events: 0, upwardMovement: 0, downwardMovement: 0, maxDelta: 0, avgDelta: 0 })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc2626]">Scroll Wheel</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Scroll Test</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#949494]">
          Monitor scroll direction, delta magnitude, and event consistency. Start the test and use your scroll wheel anywhere on the page.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {!isRunning ? (
          <button onClick={() => setIsRunning(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#ef4444]">
            <Play size={16} /> Start
          </button>
        ) : (
          <button onClick={() => setIsRunning(false)} className="inline-flex items-center gap-2 rounded-lg border border-[#333] bg-[#181818] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1f1f1f]">
            <Pause size={16} /> Stop
          </button>
        )}
        <button onClick={reset} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm font-medium text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <RotateCcw size={16} /> Reset
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Events" value={scrollData.events} accent={scrollData.events > 0} />
        <MetricCard label="Max Delta" value={scrollData.maxDelta ? Math.round(scrollData.maxDelta) : '—'} />
        <MetricCard label="Avg Delta" value={scrollData.avgDelta ? Math.round(scrollData.avgDelta) : '—'} />
        <MetricCard label="Upward" value={Math.round(scrollData.upwardMovement)} />
        <MetricCard label="Downward" value={Math.round(scrollData.downwardMovement)} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#222] bg-[#111] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2a2a2a] bg-[#0d0d0d] text-[#ef4444]"><ArrowUp size={18} /></div>
              <div>
                <div className="text-sm text-[#888]">Upward movement</div>
                <div className="text-2xl font-semibold tabular-nums text-white">{Math.round(scrollData.upwardMovement)}</div>
              </div>
            </div>
            <span className="text-xs text-[#666]">px</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#222] bg-[#111] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2a2a2a] bg-[#0d0d0d] text-[#ef4444]"><ArrowDown size={18} /></div>
              <div>
                <div className="text-sm text-[#888]">Downward movement</div>
                <div className="text-2xl font-semibold tabular-nums text-white">{Math.round(scrollData.downwardMovement)}</div>
              </div>
            </div>
            <span className="text-xs text-[#666]">px</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-4">
        <h3 className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#888]">Recent deltas</h3>
        <div className="flex min-h-12 flex-wrap gap-1.5">
          {recentDeltas.slice(-48).map((delta, idx) => (
            <span
              key={`${idx}-${delta}`}
              className={`rounded-md border px-2 py-1 text-xs tabular-nums ${
                delta > 100
                  ? 'border-[rgba(220,38,38,0.35)] bg-[rgba(220,38,38,0.1)] text-[#f87171]'
                  : 'border-[#2a2a2a] bg-[#161616] text-[#9a9a9a]'
              }`}
            >
              {Math.round(delta)}
            </span>
          ))}
          {recentDeltas.length === 0 && <span className="text-sm text-[#666]">No scroll events yet.</span>}
        </div>
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-4 text-sm leading-relaxed text-[#888]">
        Scroll delta units vary by browser, input device, and OS settings. Use this test to compare behavior and spot irregularities, not as an absolute physical measurement.
      </div>
    </div>
  )
}