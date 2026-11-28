import { useState, useEffect, useRef } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'

interface ClickStats {
  totalClicks: number
  leftClicks: number
  rightClicks: number
  middleClicks: number
  averageInterval: number
  fastestInterval: number
  slowestInterval: number
  intervals: number[]
}

const CLICK_TEST_DURATIONS = [5, 10, 30, 60] as const

export default function ClickTest() {
  const [stats, setStats] = useState<ClickStats>({
    totalClicks: 0,
    leftClicks: 0,
    rightClicks: 0,
    middleClicks: 0,
    averageInterval: 0,
    fastestInterval: 0,
    slowestInterval: 0,
    intervals: [],
  })
  const [isRunning, setIsRunning] = useState(false)
  const [durationSeconds, setDurationSeconds] = useState<(typeof CLICK_TEST_DURATIONS)[number]>(10)
  const [timeLeft, setTimeLeft] = useState(10)
  const [cps, setCps] = useState(0)

  const clickDataRef = useRef({ total: 0, lastTime: null as number | null })
  const startTimeRef = useRef(0)

  useEffect(() => {
    if (!isRunning) return

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || ![0, 1, 2].includes(event.button)) return

      const now = performance.now()
      const interval = clickDataRef.current.lastTime === null ? null : now - clickDataRef.current.lastTime
      clickDataRef.current.total += 1
      clickDataRef.current.lastTime = now

      setStats((previous) => {
        const intervals = interval === null ? previous.intervals : [...previous.intervals, interval].slice(-256)
        return {
          totalClicks: previous.totalClicks + 1,
          leftClicks: previous.leftClicks + (event.button === 0 ? 1 : 0),
          rightClicks: previous.rightClicks + (event.button === 2 ? 1 : 0),
          middleClicks: previous.middleClicks + (event.button === 1 ? 1 : 0),
          averageInterval: intervals.length > 0 ? intervals.reduce((sum, value) => sum + value, 0) / intervals.length : 0,
          fastestInterval: intervals.length > 0 ? Math.min(...intervals) : 0,
          slowestInterval: intervals.length > 0 ? Math.max(...intervals) : 0,
          intervals,
        }
      })
    }

    window.addEventListener('pointerdown', handlePointerDown)
    return () => window.removeEventListener('pointerdown', handlePointerDown)
  }, [isRunning])

  useEffect(() => {
    if (!isRunning) return

    const timer = window.setInterval(() => {
      const elapsedSeconds = (performance.now() - startTimeRef.current) / 1000
      const remaining = Math.max(0, durationSeconds - elapsedSeconds)
      setTimeLeft(Math.ceil(remaining))
      setCps(elapsedSeconds > 0 ? Math.round((clickDataRef.current.total / elapsedSeconds) * 100) / 100 : 0)
      if (remaining <= 0) setIsRunning(false)
    }, 100)

    return () => window.clearInterval(timer)
  }, [isRunning, durationSeconds])

  const startTest = () => {
    clickDataRef.current = { total: 0, lastTime: null }
    startTimeRef.current = performance.now()
    setTimeLeft(durationSeconds)
    setStats({
      totalClicks: 0, leftClicks: 0, rightClicks: 0, middleClicks: 0,
      averageInterval: 0, fastestInterval: 0, slowestInterval: 0, intervals: [],
    })
    setCps(0)
    setIsRunning(true)
  }

  const stopTest = () => setIsRunning(false)

  const resetTest = () => {
    setIsRunning(false)
    setTimeLeft(durationSeconds)
    setStats({
      totalClicks: 0, leftClicks: 0, rightClicks: 0, middleClicks: 0,
      averageInterval: 0, fastestInterval: 0, slowestInterval: 0, intervals: [],
    })
    clickDataRef.current = { total: 0, lastTime: null }
    setCps(0)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc2626]">Speed</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Click Test</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#949494]">
          Measure click speed and interval consistency. Choose a duration, start the test, and click anywhere on the page.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-lg border border-[#262626] bg-[#111] p-1">
          {CLICK_TEST_DURATIONS.map((secs) => (
            <button
              key={secs}
              onClick={() => { if (!isRunning) { setDurationSeconds(secs); setTimeLeft(secs) } }}
              disabled={isRunning}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors duration-200 ${
                durationSeconds === secs ? 'bg-[#dc2626] text-white' : 'text-[#9a9a9a] hover:text-white'
              } disabled:opacity-50`}
            >
              {secs}s
            </button>
          ))}
        </div>

        {!isRunning ? (
          <button onClick={startTest} className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#ef4444]">
            <Play size={16} /> Start
          </button>
        ) : (
          <button onClick={stopTest} className="inline-flex items-center gap-2 rounded-lg border border-[#333] bg-[#181818] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1f1f1f]">
            <Pause size={16} /> Stop
          </button>
        )}
        <button onClick={resetTest} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm font-medium text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <RotateCcw size={16} /> Reset
        </button>
      </div>

      <div className="rounded-2xl border border-[#222] bg-[#111] p-6 sm:p-8">
        <div className="flex flex-col items-center justify-center gap-2 text-center">
          <div className={`text-[11px] font-medium uppercase tracking-[0.2em] ${isRunning ? 'text-[#ef4444]' : 'text-[#777]'}`}>
            {isRunning ? `${timeLeft}s remaining` : 'Click anywhere when running'}
          </div>
          <div className="flex items-end gap-2">
            <span className="text-6xl font-semibold tabular-nums tracking-tight text-white">{stats.totalClicks}</span>
            <span className="mb-2 text-[#888]">clicks</span>
          </div>
          <div className="text-sm text-[#949494]">
            <span className="font-medium text-white tabular-nums">{cps.toFixed(2)}</span> CPS
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Left" value={stats.leftClicks} />
        <MetricCard label="Right" value={stats.rightClicks} />
        <MetricCard label="Middle" value={stats.middleClicks} />
        <MetricCard label="Avg Interval" value={stats.averageInterval > 0 ? `${Math.round(stats.averageInterval)} ms` : '—'} accent />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <MetricCard label="Fastest Interval" value={stats.fastestInterval > 0 ? `${Math.round(stats.fastestInterval)} ms` : '—'} />
        <MetricCard label="Slowest Interval" value={stats.slowestInterval > 0 ? `${Math.round(stats.slowestInterval)} ms` : '—'} />
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-4">
        <h3 className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#888]">Recent intervals</h3>
        <div className="flex min-h-12 flex-wrap gap-1.5">
          {stats.intervals.slice(-40).map((interval, idx) => (
            <span
              key={`${idx}-${interval}`}
              className={`rounded-md border px-2 py-1 text-xs tabular-nums ${
                interval < 120
                  ? 'border-[rgba(220,38,38,0.35)] bg-[rgba(220,38,38,0.1)] text-[#f87171]'
                  : 'border-[#2a2a2a] bg-[#161616] text-[#9a9a9a]'
              }`}
            >
              {Math.round(interval)}ms
            </span>
          ))}
          {stats.intervals.length === 0 && <span className="text-sm text-[#666]">No clicks recorded yet.</span>}
        </div>
      </div>
    </div>
  )
}