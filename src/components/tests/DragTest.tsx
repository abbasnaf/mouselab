import { useCallback, useEffect, useRef, useState } from 'react'
import type { DragData } from '../../types/mouse'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'
import { Button } from '../ui/Button'
import { Card, SectionLabel } from '../ui/Card'
import { PageHeader } from '../ui/PageHeader'
import { StatusPill } from '../ui/StatusPill'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useConfirm } from '../../hooks/useConfirm'
import { isTrackablePointerEvent } from '../../utils/inputTargets'

export default function DragTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [activeDrag, setActiveDrag] = useState<DragData | null>(null)
  const [allDrags, setAllDrags] = useState<DragData[]>([])
  const dragStartRef = useRef<{ x: number; y: number; timestamp: number } | null>(null)
  const allDragsRef = useRef<DragData[]>([])

  // keep ref in sync so listeners don't need to re-attach
  useEffect(() => {
    allDragsRef.current = allDrags
  }, [allDrags])

  const { confirm, dialog: confirmDialog } = useConfirm()

  const stopTest = useCallback(() => {
    dragStartRef.current = null
    document.body.style.userSelect = ''
    setActiveDrag((prev) => (prev?.active ? { ...prev, active: false } : prev))
    setIsRunning(false)
  }, [])
  useEscapeKey(isRunning, stopTest)

  useEffect(() => {
    if (!isRunning) {
      dragStartRef.current = null
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (dragStartRef.current) return
      if (!isTrackablePointerEvent(event)) return
      const timestamp = performance.now()
      dragStartRef.current = { x: event.clientX, y: event.clientY, timestamp }
      document.body.style.userSelect = 'none'
      setActiveDrag({
        active: true,
        startTimestamp: timestamp,
        endTimestamp: 0,
        holdDurationMs: 0,
        dragDistancePx: 0,
        totalDrags: allDragsRef.current.length + 1,
      })
    }

    const handlePointerMove = (event: PointerEvent) => {
      const start = dragStartRef.current
      if (!start) return
      const now = performance.now()
      setActiveDrag((previous) => previous ? {
        ...previous,
        holdDurationMs: Math.round(now - start.timestamp),
        dragDistancePx: Math.hypot(event.clientX - start.x, event.clientY - start.y),
      } : previous)
    }

    const finishDrag = (event: PointerEvent) => {
      const start = dragStartRef.current
      if (!start) return
      const endTimestamp = performance.now()
      const completedDrag: DragData = {
        active: false,
        startTimestamp: start.timestamp,
        endTimestamp,
        holdDurationMs: Math.round(endTimestamp - start.timestamp),
        dragDistancePx: Math.hypot(event.clientX - start.x, event.clientY - start.y),
        totalDrags: allDragsRef.current.length + 1,
      }
      dragStartRef.current = null
      document.body.style.userSelect = ''
      setActiveDrag(completedDrag)
      setAllDrags((previous) => [...previous, completedDrag])
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', finishDrag)
    window.addEventListener('pointercancel', finishDrag)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', finishDrag)
      window.removeEventListener('pointercancel', finishDrag)
    }
  }, [isRunning])

  const reset = async () => {
    if (!(await confirm({ title: 'Reset Drag Test?', description: 'This clears all recorded drags.', confirmLabel: 'Reset', tone: 'danger' }))) return
    dragStartRef.current = null
    setIsRunning(false)
    setActiveDrag(null)
    setAllDrags([])
  }

  const avgDuration = allDrags.length > 0 ? Math.round(allDrags.reduce((a, b) => a + b.holdDurationMs, 0) / allDrags.length) : 0
  const avgDistance = allDrags.length > 0 ? Math.round(allDrags.reduce((a, b) => a + b.dragDistancePx, 0) / allDrags.length) : 0

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Hold & Drag"
        title="Drag Test"
        description="Measure hold time and drag distance. Start, then press, drag, and release."
      />

      <div data-test-controls className="flex flex-wrap items-center gap-3">
        {!isRunning ? (
          <Button
            variant="primary"
            onClick={() => { dragStartRef.current = null; setActiveDrag(null); setIsRunning(true) }}
            icon={<Play size={16} />}
          >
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
          <StatusPill tone={activeDrag?.active ? 'accent' : 'neutral'} dot pulse={!!activeDrag?.active}>
            {activeDrag?.active ? 'Drag in progress' : isRunning ? 'Waiting for drag' : 'Idle'}
          </StatusPill>
        </div>
      </div>

      <Card padded={false} className={`p-6 transition-colors duration-300 ${activeDrag?.active ? 'border-accent-border bg-accent-soft' : ''}`}>
        <div className="mb-4 flex items-center gap-2">
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${activeDrag?.active ? 'bg-accent animate-pulse' : 'bg-border-strong'}`} />
          <span className="text-sm text-muted">{activeDrag?.active ? 'Drag in progress' : 'Waiting for drag'}</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="Hold Duration" value={activeDrag ? `${Math.round(activeDrag.holdDurationMs)}\u00A0ms` : '—'} accent={!!activeDrag?.active} />
          <MetricCard label="Drag Distance" value={activeDrag ? `${Math.round(activeDrag.dragDistancePx)}\u00A0px` : '—'} />
          <MetricCard label="Completed Drags" value={allDrags.length} />
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <MetricCard label="Avg Hold" value={avgDuration ? `${avgDuration}\u00A0ms` : '—'} />
        <MetricCard label="Avg Distance" value={avgDistance ? `${avgDistance}\u00A0px` : '—'} />
      </div>

      <Card padded={false} className="p-4">
        <SectionLabel className="mb-3">Recent drags</SectionLabel>
        {allDrags.length > 0 ? (
          <div data-scroll-ignore className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-subtle">
                  <th className="px-2 py-2 font-medium">#</th>
                  <th className="px-2 py-2 font-medium">Duration</th>
                  <th className="px-2 py-2 font-medium">Distance</th>
                </tr>
              </thead>
              <tbody>
                {allDrags.slice(-8).reverse().map((drag, idx) => (
                  <tr key={`${drag.startTimestamp}-${idx}`} className="border-b border-border text-muted">
                    <td className="px-2 py-2 tabular-nums text-subtle">{allDrags.length - idx}</td>
                    <td className="px-2 py-2 tabular-nums">{Math.round(drag.holdDurationMs)} ms</td>
                    <td className="px-2 py-2 tabular-nums">{Math.round(drag.dragDistancePx)} px</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-subtle">No drags recorded yet.</p>
        )}
      </Card>
    {confirmDialog}
    </div>
  )
}
