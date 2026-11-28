import { useCallback, useEffect, useRef, useState } from 'react'
import { Gauge, Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Note } from '../ui/Note'
import { PageHeader } from '../ui/PageHeader'
import { StatusPill } from '../ui/StatusPill'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useConfirm } from '../../hooks/useConfirm'

const STALE_AFTER_MS = 1200
const COMMON_RATES = [125, 250, 500, 1000, 2000, 4000, 8000]

function nearestCommonRate(hz: number) {
  if (hz <= 0) return null
  let best = COMMON_RATES[0]
  let bestDiff = Math.abs(hz - best)
  for (const rate of COMMON_RATES) {
    const diff = Math.abs(hz - rate)
    if (diff < bestDiff) {
      best = rate
      bestDiff = diff
    }
  }
  return bestDiff / best <= 0.2 ? best : null
}

export default function PollingRateTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [currentHz, setCurrentHz] = useState(0)
  const [peakHz, setPeakHz] = useState(0)
  const [avgHz, setAvgHz] = useState(0)
  const [sampleCount, setSampleCount] = useState(0)
  const [isStale, setIsStale] = useState(false)
  const timestampsRef = useRef<number[]>([])
  const hzSamplesRef = useRef<number[]>([])
  const lastTimestampRef = useRef<number | null>(null)
  const lastSampleAtRef = useRef<number | null>(null)

  const stopTest = useCallback(() => setIsRunning(false), [])
  const { confirm, dialog: confirmDialog } = useConfirm()
  useEscapeKey(isRunning, stopTest)

  useEffect(() => {
    if (!isRunning) return

    const pushTimestamp = (ts: number) => {
      const last = lastTimestampRef.current
      if (last !== null && ts <= last) return
      lastTimestampRef.current = ts
      const timestamps = timestampsRef.current
      timestamps.push(ts)
      if (timestamps.length > 240) timestamps.shift()
    }

    const handlePointerEvent = (event: PointerEvent) => {
      // polling rate measures raw event frequency; count every mouse sample regardless of target
      if (event.pointerType !== 'mouse') return

      const coalesced =
        typeof event.getCoalescedEvents === 'function' ? event.getCoalescedEvents() : []
      const events = coalesced.length > 0 ? coalesced : [event]

      for (const e of events) pushTimestamp(e.timeStamp)

      const timestamps = timestampsRef.current
      const intervals: number[] = []
      for (let i = 1; i < timestamps.length; i++) {
        const interval = timestamps[i] - timestamps[i - 1]
        if (interval > 0 && interval <= 20) intervals.push(interval)
      }

      lastSampleAtRef.current = performance.now()
      setIsStale(false)

      if (intervals.length < 8) {
        setSampleCount(intervals.length)
        return
      }

      const sorted = [...intervals].sort((a, b) => a - b)
      const median = sorted[Math.floor(sorted.length / 2)]
      const hz = median ? Math.round(1000 / median) : 0

      if (hz > 0) {
        const hzSamples = hzSamplesRef.current
        hzSamples.push(hz)
        if (hzSamples.length > 240) hzSamples.shift()
        const avg = Math.round(hzSamples.reduce((a, b) => a + b, 0) / hzSamples.length)
        setAvgHz(avg)
        setPeakHz((prev) => Math.max(prev, hz))
      }

      setCurrentHz(hz)
      setSampleCount(intervals.length)
    }

    const supportsRawUpdate = 'onpointerrawupdate' in window
    const eventName = supportsRawUpdate ? 'pointerrawupdate' : 'pointermove'

    window.addEventListener(eventName, handlePointerEvent as EventListener)
    if (eventName !== 'pointermove') {
      window.addEventListener('pointermove', handlePointerEvent as EventListener)
    }

    const staleTimer = window.setInterval(() => {
      const lastSampleAt = lastSampleAtRef.current
      if (lastSampleAt === null) return
      if (performance.now() - lastSampleAt > STALE_AFTER_MS) {
        setIsStale(true)
        setCurrentHz(0)
        setSampleCount(0)
        timestampsRef.current = []
        lastTimestampRef.current = null
      }
    }, 250)

    return () => {
      window.removeEventListener(eventName, handlePointerEvent as EventListener)
      if (eventName !== 'pointermove') {
        window.removeEventListener('pointermove', handlePointerEvent as EventListener)
      }
      window.clearInterval(staleTimer)
    }
  }, [isRunning])

  const resetState = () => {
    timestampsRef.current = []
    hzSamplesRef.current = []
    lastTimestampRef.current = null
    lastSampleAtRef.current = null
    setSampleCount(0)
    setCurrentHz(0)
    setPeakHz(0)
    setAvgHz(0)
    setIsStale(false)
  }

  const startTest = () => {
    resetState()
    setIsRunning(true)
  }

  const reset = async () => {
    if (!(await confirm({ title: 'Reset Polling Rate Test?', description: 'This clears all sampled readings.', confirmLabel: 'Reset', tone: 'danger' }))) return
    stopTest()
    resetState()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Frequency"
        title="Polling Rate Test"
        description="Estimate polling rate from high-frequency browser events. Move continuously for live readings."
      />

      <Card padded={false} tone="inset" className="relative overflow-hidden p-6 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,var(--color-accent-soft),transparent_60%)]" />
        <div className="relative flex flex-col items-center text-center">
          <StatusPill
            className="mb-4"
            tone={isRunning ? (isStale ? 'neutral' : 'accent') : 'neutral'}
            dot
            pulse={isRunning && !isStale}
          >
            {isRunning ? (isStale ? 'Waiting for movement' : 'Sampling') : 'Ready'}
          </StatusPill>

          <div className="flex items-end gap-3">
            <span className="text-6xl font-semibold tabular-nums tracking-tight text-text sm:text-7xl" aria-live="polite" aria-atomic="true">
              {currentHz || '—'}
            </span>
            <span className="mb-2 text-lg text-subtle">Hz</span>
          </div>
          {nearestCommonRate(currentHz) && (
            <div className="mt-2 inline-flex rounded-full border border-accent-border bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
              ~{nearestCommonRate(currentHz)} Hz class
            </div>
          )}
          <p className="mt-3 text-sm text-subtle">
            {isRunning && isStale ? 'Move your mouse to capture a live polling rate.' : `${sampleCount} valid intervals collected`}
          </p>

          <div data-test-controls className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {!isRunning ? (
              <Button variant="primary" size="lg" onClick={startTest} icon={<Play size={16} />}>
                Start Test
              </Button>
            ) : (
              <Button variant="secondary" size="lg" onClick={stopTest} icon={<Pause size={16} />}>
                Stop <kbd className="ml-1">Esc</kbd>
              </Button>
            )}
            <Button variant="secondary" size="lg" onClick={reset} icon={<RotateCcw size={16} />}>
              Reset
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Current" value={currentHz || '—'} hint={isStale ? 'Move mouse to refresh' : 'Median-based estimate'} accent={currentHz > 0} />
        <MetricCard label="Average" value={avgHz || '—'} hint="Across sampled readings" />
        <MetricCard label="Peak" value={peakHz || '—'} hint="Highest observed estimate" />
      </div>

      <Note icon={<Gauge size={16} />}>
        Browsers only receive pointer movement events when the mouse moves, so a live polling rate cannot be measured while stationary. This test uses <code translate="no" className="rounded bg-bg-elev-2 px-1.5 py-0.5 font-mono text-xs text-text">pointerrawupdate</code> and coalesced events for high-frequency capture while moving; when idle, the live reading clears instead of showing a stale value.
      </Note>
    {confirmDialog}
    </div>
  )
}
