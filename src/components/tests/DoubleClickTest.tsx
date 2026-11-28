import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'
import { Button } from '../ui/Button'
import { Card, SectionLabel } from '../ui/Card'
import { PageHeader } from '../ui/PageHeader'
import { SegmentedControl } from '../ui/SegmentedControl'
import { Slider } from '../ui/Slider'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useConfirm } from '../../hooks/useConfirm'
import { isTrackablePointerEvent } from '../../utils/inputTargets'

type MockupMouseButton = 'left' | 'right' | 'middle'

interface DoubleClickStats {
  totalClicks: number
  anomalies: number
  lastInterval: number | null
  clickIntervals: number[]
}

function verdictForInterval(ms: number | null) {
  if (ms === null) return { label: 'No reading', tone: 'muted' as const }
  if (ms < 50) return { label: 'Suspect fault', tone: 'bad' as const }
  if (ms <= 80) return { label: 'Gray zone', tone: 'warn' as const }
  return { label: 'Normal', tone: 'ok' as const }
}

const BUTTON_NUMBERS: Record<MockupMouseButton, number> = { left: 0, right: 2, middle: 1 }

const EMPTY_STATS: DoubleClickStats = { totalClicks: 0, anomalies: 0, lastInterval: null, clickIntervals: [] }

export default function DoubleClickTest() {
  const [activeButton, setActiveButton] = useState<MockupMouseButton>('left')
  const [threshold, setThreshold] = useState(80)
  const [isRunning, setIsRunning] = useState(false)
  const clickTimesRef = useRef<Record<MockupMouseButton, number | null>>({
    left: null, right: null, middle: null,
  })
  const [stats, setStats] = useState<DoubleClickStats>(EMPTY_STATS)

  const toggleRunning = useCallback(() => setIsRunning((v) => !v), [])
  const { confirm, dialog: confirmDialog } = useConfirm()
  const stopTest = useCallback(() => setIsRunning(false), [])
  useEscapeKey(isRunning, stopTest)

  useEffect(() => {
    const handleClick = (event: PointerEvent) => {
      if (!isRunning || event.button !== BUTTON_NUMBERS[activeButton]) return
      if (!isTrackablePointerEvent(event)) return

      const now = performance.now()
      const previousClick = clickTimesRef.current[activeButton]
      const interval = previousClick === null ? null : now - previousClick
      clickTimesRef.current[activeButton] = now

      setStats((previous) => {
        const clickIntervals = interval === null ? previous.clickIntervals : [...previous.clickIntervals, interval].slice(-256)
        const anomalies = previous.anomalies + (interval !== null && interval <= threshold ? 1 : 0)
        return {
          totalClicks: previous.totalClicks + 1,
          anomalies,
          lastInterval: interval,
          clickIntervals,
        }
      })
    }

    // never let the browser right-click menu interrupt clicking
    const preventContextMenu = (event: MouseEvent) => { if (isRunning) event.preventDefault() }

    window.addEventListener('pointerdown', handleClick)
    window.addEventListener('contextmenu', preventContextMenu)
    return () => {
      window.removeEventListener('pointerdown', handleClick)
      window.removeEventListener('contextmenu', preventContextMenu)
    }
  }, [isRunning, activeButton, threshold])

  const resetTest = async () => {
    if (!(await confirm({ title: 'Reset Double Click Test?', description: 'This clears all clicks and recorded anomalies.', confirmLabel: 'Reset', tone: 'danger' }))) return
    setIsRunning(false)
    clickTimesRef.current = { left: null, right: null, middle: null }
    setStats(EMPTY_STATS)
  }

  const verdict = verdictForInterval(stats.lastInterval)
  const hasFault = stats.anomalies > 0

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Switch Health"
        title="Double Click Test"
        description="Detect switch bounce. Click slowly and deliberately; intervals under the threshold are flagged as anomalies."
      />

      <div data-test-controls className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          ariaLabel="Mouse button"
          value={activeButton}
          onChange={setActiveButton}
          options={[
            { value: 'left', label: 'Left' },
            { value: 'right', label: 'Right' },
            { value: 'middle', label: 'Middle' },
          ]}
        />

        <Slider
          label="Threshold"
          ariaLabel="Anomaly threshold in milliseconds"
          min={30}
          max={150}
          step={5}
          value={threshold}
          onChange={setThreshold}
          displayValue={`${threshold}ms`}
        />

        <Button
          variant={isRunning ? 'secondary' : 'primary'}
          onClick={toggleRunning}
          icon={isRunning ? <Pause size={16} /> : <Play size={16} />}
        >
          {isRunning ? <>Stop <kbd className="ml-1">Esc</kbd></> : 'Start'}
        </Button>

        <Button variant="ghost" onClick={resetTest} icon={<RotateCcw size={16} />}>
          Reset
        </Button>
      </div>

      <Card
        padded={false}
        className={`p-4 ${hasFault ? 'border-danger/45 bg-danger-soft' : ''}`}
        role="status"
        aria-live="polite"
        data-ignore-input
      >
        <div className="flex items-start gap-3">
          {hasFault ? (
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
          ) : (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-subtle" aria-hidden="true" />
          )}
          <div>
            <div className={`text-sm font-medium ${hasFault ? 'text-danger' : 'text-text'}`}>
              {hasFault ? `Suspected double-click fault detected on ${activeButton}` : 'No switch anomaly detected yet'}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {hasFault
                ? `An interval at or below ${threshold}ms was registered. Repeated anomalies can indicate switch contact bounce.`
                : `Click the selected button slowly. Any interval at or below ${threshold}ms will be flagged.`}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total Clicks" value={stats.totalClicks} />
        <MetricCard label="Anomalies" value={stats.anomalies} accent={stats.anomalies > 0} />
        <MetricCard label="Last Interval" value={stats.lastInterval !== null ? `${Math.round(stats.lastInterval)}\u00A0ms` : '—'} />
        <MetricCard
          label="Verdict"
          value={verdict.label}
          accent={verdict.tone === 'bad'}
          hint={stats.lastInterval !== null ? `Based on ${Math.round(stats.lastInterval)}\u00A0ms` : 'Waiting for clicks'}
        />
      </div>

      <Card padded={false} className="p-4" data-ignore-input>
        <SectionLabel className="mb-3">Click intervals</SectionLabel>
        <div className="flex min-h-12 flex-wrap gap-1.5">
          {stats.clickIntervals.slice(-48).map((interval, idx) => {
            const flagged = interval <= threshold
            return (
              <span
                key={`${idx}-${interval}`}
                className={`rounded-lg border px-2 py-1 text-xs tabular-nums ${
                  flagged
                    ? 'border-accent-border bg-accent-soft text-accent'
                    : 'border-border bg-bg-inset text-muted'
                }`}
              >
                {Math.round(interval)}ms
              </span>
            )
          })}
          {stats.clickIntervals.length === 0 && (
            <p className="text-sm text-subtle">No intervals yet. Start the test and click the selected button.</p>
          )}
        </div>
      </Card>

      <Card padded={false} className="overflow-hidden">
        <div className="border-b border-border px-4 py-3">
          <SectionLabel>Interval reference</SectionLabel>
        </div>
        <div className="divide-y divide-border text-sm">
          <div className="grid grid-cols-[140px_120px_1fr] gap-3 px-4 py-3">
            <span className="text-text">&gt; 80 ms</span><span className="text-text">Normal</span><span className="text-subtle">Typical human clicking, including fast bursts.</span>
          </div>
          <div className="grid grid-cols-[140px_120px_1fr] gap-3 px-4 py-3">
            <span className="text-text">50–80 ms</span><span className="text-warning">Gray zone</span><span className="text-subtle">Possible with jitter/butterfly; repeat with slow, deliberate clicks.</span>
          </div>
          <div className="grid grid-cols-[140px_120px_1fr] gap-3 px-4 py-3">
            <span className="text-text">&lt; 50 ms</span><span className="text-danger">Suspect fault</span><span className="text-subtle">Very unlikely from one intentional press; possible switch bounce.</span>
          </div>
        </div>
      </Card>
    {confirmDialog}
    </div>
  )
}
