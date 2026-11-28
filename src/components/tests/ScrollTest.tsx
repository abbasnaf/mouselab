import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'
import { Button } from '../ui/Button'
import { Card, SectionLabel } from '../ui/Card'
import { Note } from '../ui/Note'
import { PageHeader } from '../ui/PageHeader'
import { StatusPill } from '../ui/StatusPill'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useConfirm } from '../../hooks/useConfirm'
import { isAppChromeTarget } from '../../utils/inputTargets'

interface ScrollData {
  events: number
  upwardMovement: number
  downwardMovement: number
  maxDelta: number
  avgDelta: number
}

const EMPTY_DATA: ScrollData = { events: 0, upwardMovement: 0, downwardMovement: 0, maxDelta: 0, avgDelta: 0 }

export default function ScrollTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [scrollData, setScrollData] = useState<ScrollData>(EMPTY_DATA)
  const [recentDeltas, setRecentDeltas] = useState<number[]>([])

  const stopTest = useCallback(() => setIsRunning(false), [])
  const { confirm, dialog: confirmDialog } = useConfirm()
  useEscapeKey(isRunning, stopTest)

  useEffect(() => {
    if (!isRunning) return

    const handleWheel = (event: WheelEvent) => {
      if (isAppChromeTarget(event.target)) return
      if (event.target instanceof Element && event.target.closest('[data-scroll-ignore]')) return

      // keep page from scrolling while measuring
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

  const reset = async () => {
    if (!(await confirm({ title: 'Reset Scroll Test?', description: 'This clears all scroll event stats.', confirmLabel: 'Reset', tone: 'danger' }))) return
    setIsRunning(false)
    setRecentDeltas([])
    setScrollData(EMPTY_DATA)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Scroll Wheel"
        title="Scroll Test"
        description="Check scroll direction, delta, and consistency. Start and use your wheel anywhere on the page."
      />

      <div data-test-controls className="flex flex-wrap items-center gap-3">
        {!isRunning ? (
          <Button variant="primary" onClick={() => setIsRunning(true)} icon={<Play size={16} />}>
            Start
          </Button>
        ) : (
          <Button variant="secondary" onClick={stopTest} icon={<Pause size={16} />}>
            Stop <kbd className="ml-1">Esc</kbd>
          </Button>
        )}
        <Button variant="ghost" onClick={reset} icon={<RotateCcw size={16} />}>
          Reset
        </Button>
        <div className="ml-auto">
          <StatusPill tone={isRunning ? 'accent' : 'neutral'} dot pulse={isRunning}>
            {isRunning ? 'Listening' : 'Ready'}
          </StatusPill>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Events" value={scrollData.events} accent={scrollData.events > 0} />
        <MetricCard label="Max Delta" value={scrollData.maxDelta ? Math.round(scrollData.maxDelta) : '—'} />
        <MetricCard label="Avg Delta" value={scrollData.avgDelta ? Math.round(scrollData.avgDelta) : '—'} />
        <MetricCard label="Upward" value={Math.round(scrollData.upwardMovement)} />
        <MetricCard label="Downward" value={Math.round(scrollData.downwardMovement)} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-bg-inset text-accent"><ArrowUp size={18} /></span>
              <div>
                <div className="text-sm text-muted">Upward movement</div>
                <div className="text-2xl font-semibold tabular-nums text-text" aria-live="polite">{Math.round(scrollData.upwardMovement)}</div>
              </div>
            </div>
            <span className="text-xs text-subtle">px</span>
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-bg-inset text-accent"><ArrowDown size={18} /></span>
              <div>
                <div className="text-sm text-muted">Downward movement</div>
                <div className="text-2xl font-semibold tabular-nums text-text" aria-live="polite">{Math.round(scrollData.downwardMovement)}</div>
              </div>
            </div>
            <span className="text-xs text-subtle">px</span>
          </div>
        </Card>
      </div>

      <Card padded={false} className="p-4">
        <SectionLabel className="mb-3">Recent deltas</SectionLabel>
        <div className="flex min-h-12 flex-wrap gap-1.5">
          {recentDeltas.slice(-48).map((delta, idx) => (
            <span
              key={`${idx}-${delta}`}
              className={`rounded-lg border px-2 py-1 text-xs tabular-nums ${
                delta > 100
                  ? 'border-accent-border bg-accent-soft text-accent'
                  : 'border-border bg-bg-inset text-muted'
              }`}
            >
              {Math.round(delta)}
            </span>
          ))}
          {recentDeltas.length === 0 && <p className="text-sm text-subtle">No scroll events yet.</p>}
        </div>
      </Card>

      <Note>
        Scroll delta units vary by browser, input device, and OS settings. Use this test to compare behavior and spot irregularities, not as an absolute physical measurement.
      </Note>
    {confirmDialog}
    </div>
  )
}
