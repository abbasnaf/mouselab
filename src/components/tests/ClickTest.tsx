import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'
import { Button } from '../ui/Button'
import { Card, SectionLabel } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { PageHeader } from '../ui/PageHeader'
import { SegmentedControl } from '../ui/SegmentedControl'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useConfirm } from '../../hooks/useConfirm'
import { isTrackablePointerEvent } from '../../utils/inputTargets'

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

const EMPTY_STATS: ClickStats = {
  totalClicks: 0,
  leftClicks: 0,
  rightClicks: 0,
  middleClicks: 0,
  averageInterval: 0,
  fastestInterval: 0,
  slowestInterval: 0,
  intervals: [],
}

export default function ClickTest() {
  const [stats, setStats] = useState<ClickStats>(EMPTY_STATS)
  const [isRunning, setIsRunning] = useState(false)
  const [durationSeconds, setDurationSeconds] = useState<(typeof CLICK_TEST_DURATIONS)[number]>(10)
  const [timeLeft, setTimeLeft] = useState(10)
  const [cps, setCps] = useState(0)

  const clickDataRef = useRef({ total: 0, lastTime: null as number | null })
  const startTimeRef = useRef(0)

  const stopTest = useCallback(() => setIsRunning(false), [])
  const { confirm, dialog: confirmDialog } = useConfirm()
  useEscapeKey(isRunning, stopTest)

  useEffect(() => {
    if (!isRunning) return

    const handlePointerDown = (event: PointerEvent) => {
      if (![0, 1, 2].includes(event.button)) return
      if (!isTrackablePointerEvent(event)) return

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

    // let users test right-click without the browser menu getting in the way
    // never let the browser right-click menu interrupt clicking
    const preventContextMenu = (event: MouseEvent) => event.preventDefault()

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('contextmenu', preventContextMenu)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('contextmenu', preventContextMenu)
    }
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
    setStats(EMPTY_STATS)
    setCps(0)
    setIsRunning(true)
  }

  const resetTest = async () => {
    if (!(await confirm({ title: 'Reset Click Test?', description: 'This clears all recorded clicks and intervals.', confirmLabel: 'Reset', tone: 'danger' }))) return
    setIsRunning(false)
    setTimeLeft(durationSeconds)
    setStats(EMPTY_STATS)
    clickDataRef.current = { total: 0, lastTime: null }
    setCps(0)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Speed"
        title="Click Test"
        description="Measure click speed and consistency. Pick a duration, start, and click anywhere in the test area."
      />

      <div data-test-controls className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          ariaLabel="Test duration"
          value={durationSeconds}
          disabled={isRunning}
          onChange={(secs) => { setDurationSeconds(secs); setTimeLeft(secs) }}
          options={CLICK_TEST_DURATIONS.map((secs) => ({ value: secs, label: `${secs}s` }))}
        />

        {!isRunning ? (
          <Button variant="primary" onClick={startTest} icon={<Play size={16} />}>
            Start
          </Button>
        ) : (
          <Button variant="secondary" onClick={stopTest} icon={<Pause size={16} />}>
            Stop <kbd className="ml-1">Esc</kbd>
          </Button>
        )}
        <Button variant="ghost" onClick={resetTest} icon={<RotateCcw size={16} />}>
          Reset
        </Button>
      </div>

      <Card padded={false} className="p-6 sm:p-8">
        <div className="flex flex-col items-center justify-center gap-2 text-center">
          <div
            role="status"
            aria-live="polite"
            className={`text-[11px] font-medium uppercase tracking-[0.2em] ${isRunning ? 'text-accent' : 'text-subtle'}`}
          >
            {isRunning ? `${timeLeft}s remaining` : 'Click anywhere when running'}
          </div>
          <div className="flex items-end gap-2">
            <span className="text-6xl font-semibold tabular-nums tracking-tight text-text">{stats.totalClicks}</span>
            <span className="mb-2 text-muted">clicks</span>
          </div>
          <div className="text-sm text-muted">
            <span className="font-medium tabular-nums text-text">{cps.toFixed(2)}</span> CPS
          </div>
          {isRunning && (
            <div className="mt-1 h-1 w-full max-w-xs overflow-hidden rounded-full bg-border" aria-hidden="true">
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-100"
                style={{ width: `${Math.min(100, Math.max(0, ((durationSeconds - timeLeft) / durationSeconds) * 100))}%` }}
              />
            </div>
          )}
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Left" value={stats.leftClicks} />
        <MetricCard label="Right" value={stats.rightClicks} />
        <MetricCard label="Middle" value={stats.middleClicks} />
        <MetricCard label="Avg Interval" value={stats.averageInterval > 0 ? `${Math.round(stats.averageInterval)}\u00A0ms` : '—'} accent />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <MetricCard label="Fastest Interval" value={stats.fastestInterval > 0 ? `${Math.round(stats.fastestInterval)}\u00A0ms` : '—'} />
        <MetricCard label="Slowest Interval" value={stats.slowestInterval > 0 ? `${Math.round(stats.slowestInterval)}\u00A0ms` : '—'} />
      </div>

      <Card padded={false} className="p-4">
        <SectionLabel className="mb-3">Recent intervals</SectionLabel>
        <div className="flex min-h-12 flex-wrap gap-1.5">
          {stats.intervals.slice(-40).map((interval, idx) => (
            <span
              key={`${idx}-${interval}`}
              className={`rounded-lg border px-2 py-1 text-xs tabular-nums ${
                interval < 120
                  ? 'border-accent-border bg-accent-soft text-accent'
                  : 'border-border bg-bg-inset text-muted'
              }`}
            >
              {Math.round(interval)}ms
            </span>
          ))}
          {stats.intervals.length === 0 && (
            <EmptyState title="No clicks recorded yet." className="w-full py-4" />
          )}
        </div>
      </Card>
    {confirmDialog}
    </div>
  )
}
