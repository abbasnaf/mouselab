import { useEffect, useRef, useState } from 'react'
import { Gauge, Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'

export default function PollingRateTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [currentHz, setCurrentHz] = useState(0)
  const [peakHz, setPeakHz] = useState(0)
  const [avgHz, setAvgHz] = useState(0)
  const [sampleCount, setSampleCount] = useState(0)
  const timestampsRef = useRef<number[]>([])
  const hzSamplesRef = useRef<number[]>([])

  useEffect(() => {
    if (!isRunning) return

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      const now = performance.now()
      const timestamps = timestampsRef.current
      timestamps.push(now)
      if (timestamps.length > 140) timestamps.shift()

      const intervals = timestamps
        .slice(1)
        .map((timestamp, index) => timestamp - timestamps[index])
        .filter((interval) => interval > 0 && interval <= 20)

      if (intervals.length < 5) {
        setSampleCount(intervals.length)
        return
      }

      const sorted = [...intervals].sort((a, b) => a - b)
      const median = sorted[Math.floor(sorted.length / 2)]
      const hz = median ? Math.round(1000 / median) : 0

      if (hz > 0) {
        hzSamplesRef.current.push(hz)
        if (hzSamplesRef.current.length > 200) hzSamplesRef.current.shift()
        const samples = hzSamplesRef.current
        const avg = Math.round(samples.reduce((a, b) => a + b, 0) / samples.length)
        setAvgHz(avg)
        setPeakHz((prev) => Math.max(prev, hz))
      }

      setCurrentHz(hz)
      setSampleCount(intervals.length)
    }

    window.addEventListener('pointermove', handlePointerMove)
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [isRunning])

  const startTest = () => {
    timestampsRef.current = []
    hzSamplesRef.current = []
    setSampleCount(0)
    setCurrentHz(0)
    setPeakHz(0)
    setAvgHz(0)
    setIsRunning(true)
  }

  const stopTest = () => setIsRunning(false)

  const reset = () => {
    stopTest()
    timestampsRef.current = []
    hzSamplesRef.current = []
    setSampleCount(0)
    setCurrentHz(0)
    setPeakHz(0)
    setAvgHz(0)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc2626]">Frequency</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Polling Rate Test</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#949494]">
          Estimate how often your browser receives mouse movement events. Move your mouse continuously in circles for the most stable reading.
        </p>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[#222] bg-[#111] p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(220,38,38,0.08),transparent_60%)]" />
        <div className="relative flex flex-col items-center text-center">
          <div className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-wide ${
            isRunning ? 'border-[rgba(220,38,38,0.4)] bg-[rgba(220,38,38,0.1)] text-[#ef4444]' : 'border-[#2a2a2a] text-[#888]'
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${isRunning ? 'bg-[#dc2626] animate-pulse' : 'bg-[#555]'}`} />
            {isRunning ? 'SAMPLING' : 'READY'}
          </div>

          <div className="flex items-end gap-3">
            <span className="text-6xl font-semibold tabular-nums tracking-tight text-white sm:text-7xl">
              {currentHz || '—'}
            </span>
            <span className="mb-2 text-lg text-[#888]">Hz</span>
          </div>
          <p className="mt-3 text-sm text-[#888]">{sampleCount} valid intervals collected</p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {!isRunning ? (
              <button
                onClick={startTest}
                className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#ef4444] hover:shadow-[0_0_0_4px_rgba(220,38,38,0.12)]"
              >
                <Play size={16} /> Start Test
              </button>
            ) : (
              <button
                onClick={stopTest}
                className="inline-flex items-center gap-2 rounded-lg border border-[#333] bg-[#181818] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:border-[#444] hover:bg-[#1e1e1e]"
              >
                <Pause size={16} /> Stop
              </button>
            )}
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-5 py-2.5 text-sm font-medium text-[#bdbdbd] transition-colors duration-200 hover:border-[#3a3a3a] hover:text-white"
            >
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Current" value={currentHz || '—'} hint="Median-based estimate" accent={currentHz > 0} />
        <MetricCard label="Average" value={avgHz || '—'} hint="Across sampled readings" />
        <MetricCard label="Peak" value={peakHz || '—'} hint="Highest observed estimate" />
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-4 text-sm text-[#888]">
        <div className="flex items-start gap-3">
          <Gauge size={16} className="mt-0.5 shrink-0 text-[#dc2626]" />
          <p className="leading-relaxed">
            Browser event timing is not a direct USB polling-rate measurement. OS scheduling, browser throttling, and display refresh can affect the estimate.
          </p>
        </div>
      </div>
    </div>
  )
}