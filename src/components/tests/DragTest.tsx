import { useState, useRef, useEffect } from 'react'
import type { DragData } from '../../types/mouse'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'

export default function DragTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [activeDrag, setActiveDrag] = useState<DragData | null>(null)
  const [allDrags, setAllDrags] = useState<DragData[]>([])
  const dragStartRef = useRef<{ x: number; y: number; timestamp: number } | null>(null)

  useEffect(() => {
    if (!isRunning) {
      dragStartRef.current = null
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || dragStartRef.current) return
      const timestamp = performance.now()
      dragStartRef.current = { x: event.clientX, y: event.clientY, timestamp }
      setActiveDrag({
        active: true,
        startTimestamp: timestamp,
        endTimestamp: 0,
        holdDurationMs: 0,
        dragDistancePx: 0,
        totalDrags: allDrags.length + 1,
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
        totalDrags: allDrags.length + 1,
      }
      dragStartRef.current = null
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
  }, [isRunning, allDrags.length])

  const reset = () => {
    dragStartRef.current = null
    setIsRunning(false)
    setActiveDrag(null)
    setAllDrags([])
  }

  const avgDuration = allDrags.length > 0 ? Math.round(allDrags.reduce((a, b) => a + b.holdDurationMs, 0) / allDrags.length) : 0
  const avgDistance = allDrags.length > 0 ? Math.round(allDrags.reduce((a, b) => a + b.dragDistancePx, 0) / allDrags.length) : 0

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc2626]">Hold & Drag</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Drag Test</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#949494]">
          Measure button hold duration and drag distance. Start the test, then press, drag, and release your mouse button.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {!isRunning ? (
          <button onClick={() => { dragStartRef.current = null; setActiveDrag(null); setIsRunning(true) }} className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#ef4444]">
            <Play size={16} /> Start
          </button>
        ) : (
          <button onClick={() => { dragStartRef.current = null; setIsRunning(false) }} className="inline-flex items-center gap-2 rounded-lg border border-[#333] bg-[#181818] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1f1f1f]">
            <Pause size={16} /> Stop
          </button>
        )}
        <button onClick={reset} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm font-medium text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <RotateCcw size={16} /> Reset
        </button>
      </div>

      <div className={`rounded-2xl border p-6 transition-colors duration-300 ${
        activeDrag?.active ? 'border-[rgba(220,38,38,0.4)] bg-[rgba(220,38,38,0.06)]' : 'border-[#222] bg-[#111]'
      }`}>
        <div className="mb-4 flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${activeDrag?.active ? 'bg-[#dc2626] animate-pulse' : 'bg-[#444]'}`} />
          <span className="text-sm text-[#bdbdbd]">{activeDrag?.active ? 'Drag in progress' : 'Waiting for drag'}</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="Hold Duration" value={activeDrag ? `${Math.round(activeDrag.holdDurationMs)} ms` : '—'} accent={!!activeDrag?.active} />
          <MetricCard label="Drag Distance" value={activeDrag ? `${Math.round(activeDrag.dragDistancePx)} px` : '—'} />
          <MetricCard label="Completed Drags" value={allDrags.length} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <MetricCard label="Avg Hold" value={avgDuration ? `${avgDuration} ms` : '—'} />
        <MetricCard label="Avg Distance" value={avgDistance ? `${avgDistance} px` : '—'} />
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-4">
        <h3 className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#888]">Recent drags</h3>
        {allDrags.length > 0 ? (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#222] text-left text-[#777]">
                  <th className="px-2 py-2 font-medium">#</th>
                  <th className="px-2 py-2 font-medium">Duration</th>
                  <th className="px-2 py-2 font-medium">Distance</th>
                </tr>
              </thead>
              <tbody>
                {allDrags.slice(-8).reverse().map((drag, idx) => (
                  <tr key={`${drag.startTimestamp}-${idx}`} className="border-b border-[#1a1a1a] text-[#cfcfcf]">
                    <td className="px-2 py-2 tabular-nums text-[#888]">{allDrags.length - idx}</td>
                    <td className="px-2 py-2 tabular-nums">{Math.round(drag.holdDurationMs)} ms</td>
                    <td className="px-2 py-2 tabular-nums">{Math.round(drag.dragDistancePx)} px</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#666]">No drags recorded yet.</p>
        )}
      </div>
    </div>
  )
}