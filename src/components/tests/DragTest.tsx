import React, { useState, useRef, useEffect } from 'react'
import type { TestType, DragData } from '../../types/mouse'
import { RefreshCw, Play, Pause } from 'lucide-react'

export default function DragTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [activeDrag, setActiveDrag] = useState<DragData | null>(null)
  const [allDrags, setAllDrags] = useState<DragData[]>([])

  useEffect(() => {
    if (activeDrag && allDrags.length === 0) {
      setAllDrags([activeDrag])
    } else {
      setAllDrags(prev => [...prev, activeDrag ? {...activeDrag} : null]).filter(Boolean) as DragData[]
    }
  }, [activeDrag])

  const startDrag = (event: PointerEvent, button: number) => {
    if (!isRunning || event.pointerType !== 'mouse') return
    setActiveDrag({
      active: true,
      startTimestamp: performance.now(),
      endTimestamp: 0,
      holdDurationMs: 0,
      dragDistancePx: 0,
      totalDrags: allDrags.length + 1
    })

    // Setup listeners for this drag only
    const stopDrag = (event: PointerEvent) => {
      const distanceMoved = Math.sqrt(
        Math.pow(event.clientX - event.clientXStart, 2) +
        Math.pow(event.clientY - event.clientYStart, 2)
      )

      setActiveDrag(prev => ({
        ...prev!,
        endTimestamp: performance.now(),
        holdDurationMs: Math.round(performance.now() - prev!.startTimestamp),
        dragDistancePx: distanceMoved
      }))
    }

    const releaseDrag = (event: PointerEvent) => {
      event.preventDefault()
      stopDrag(event)
      setIsRunning(false)
    }

    event.pointerElements.forEach(element => {
      element.addEventListener('pointermove', stopDrag, { passive: false })
      element.addEventListener('pointerup', releaseDrag, { passive: false })
      element.addEventListener('pointercancel', releaseDrag, { passive: false })
    })
  }

  // For buttons that don't have pointer elements
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (isRunning && event.pointerType === 'mouse' && !activeDrag) {
        setActiveDrag({
          active: true,
          startTimestamp: performance.now(),
          endTimestamp: 0,
          holdDurationMs: 0,
          dragDistancePx: 0,
          totalDrags: allDrags.length + 1
        })

        const stopDrag = (event: PointerEvent) => {
          setActiveDrag(prev => ({
            ...prev!,
            endTimestamp: performance.now(),
            holdDurationMs: Math.round(performance.now() - prev!.startTimestamp),
            dragDistancePx: Math.sqrt(Math.pow(event.clientX - event.clientXStart, 2) + Math.pow(event.clientY - event.clientYStart, 2))
          }))
        }

        const release = (event: PointerEvent) => {
          event.preventDefault()
          stopDrag(event)
          setIsRunning(false)
          setAllDrags(prev => [...prev, {...activeDrag!}])
          setActiveDrag(null)
        }

        window.addEventListener('pointermove', stopDrag, { passive: false })
        window.addEventListener('pointerup', release, { passive: false })
        window.addEventListener('pointercancel', release, { passive: false })

        return () => {
          window.removeEventListener('pointermove', stopDrag)
          window.removeEventListener('pointerup', release)
          window.removeEventListener('pointercancel', release)
        }
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    return () => window.removeEventListener('pointerdown', handlePointerDown)
  }, [isRunning, activeDrag, allDrags.length])

  const startTest = () => {
    setIsRunning(true)
    setActiveDrag(null)
  }

  const stopTest = () => {
    setIsRunning(false)
  }

  const resetTest = () => {
    setIsRunning(false)
    setActiveDrag(null)
    setAllDrags([])
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Drag & Hold Test</h2>
        <p className="text-gray-400">Measure button hold duration and drag distance in real-time.</p>
      </div>

      {!isRunning ? (
        <button
          onClick={startTest}
          className="px-6 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition-colors flex items-center gap-2"
        >
          <Play size={18} />
          Start Test
        </button>
      ) : (
        <div className="flex gap-3">
          <button
            onClick={() => setIsRunning(false)}
            className="px-6 py-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-colors flex items-center gap-2"
          >
            <Pause size={18} />
            Stop Test
          </button>

          <button onClick={resetTest} className="px-6 py-2 rounded-lg bg-slate-700/50 border border-white/10 text-gray-400 hover:bg-slate-700 transition-colors">
            <RefreshCw size={18} />
          </button>
        </div>
      )}

      {/* Active Drag Display */}
      {activeDrag && (
        <div className="p-6 bg-emerald-500/20 border border-emerald-500/30 rounded-lg">
          <h3 className="text-lg font-semibold text-emerald-400 mb-4 flex items-center gap-2">
            <Activity size={20} /> Active Drag Detected
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
            <MetricCard label="Hold Duration" value={`${Math.round(activeDrag.holdDurationMs)} ms`} color="emerald" />
            <MetricCard label="Drag Distance" value={Math.round(activeDrag.dragDistancePx)} color="cyan" />
            <MetricCard label="Mouse Position" value={`${activeDrag.dragDistancePx > 50 ? Math.round(activeDrag.dragDistancePx) + ' px' : '--'}`} color="amber" />
          </div>

          {/* Visual timer */}
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>Started at: {new Date(activeDrag.startTimestamp).toLocaleTimeString()}</span>
            <span>•</span>
            <span>Ended at: {new Date(activeDrag.endTimestamp).toLocaleTimeString()}</span>
          </div>

          {/* Visual button press indicator */}
          <div className="mt-4 p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
            <p className="text-sm text-emerald-400 mb-2">Drag path visualized below</p>
            {/* Simple mock visualization */}
            <div className="h-16 bg-emerald-500/10 rounded border border-emerald-500/20 flex items-center justify-center">
              <span className="text-xs text-emerald-400 opacity-70">Drag path area - mouse movement tracked</span>
            </div>
          </div>
        </div>
      )}

      {/* Completed Drags Summary */}
      {allDrags.length > 0 && (
        <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Completed Drags ({allDrags.length})</h3>

          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-400 border-b border-gray-700">
              <tr>
                <th className="px-3 py-2">Duration</th>
                <th className="px-3 py-2">Distance</th>
                <th className="px-3 py-2">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {allDrags.slice(-5).map((drag, idx) => (
                <tr key={idx} className="border-b border-gray-700/50">
                  <td className="px-3 py-2 text-gray-300">{Math.round(drag.holdDurationMs)} ms</td>
                  <td className="px-3 py-2 text-gray-300">{Math.round(drag.dragDistancePx)} px</td>
                  <td className="px-3 py-2 text-gray-500">{new Date(drag.startTimestamp).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Average stats */}
          {allDrags.length > 0 && (
            <div className="mt-4 pt-3 border-t border-gray-700/50">
              <p className="text-xs text-gray-500 mb-2">Summary Statistics</p>
              <div className="flex gap-4">
                <span className="text-sm text-gray-400">Avg Duration: {Math.round(allDrags.reduce((a, b) => a + b.holdDurationMs, 0) / allDrags.length)} ms</span>
                <span className="text-sm text-gray-400">Avg Distance: {Math.round(allDrags.reduce((a, b) => a + b.dragDistancePx, 0) / allDrags.length)} px</span>
              </div>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-gray-500">
        Note: Accidental releases may cause premature end events. Inconsistent button behavior may affect measurements.
        Results are subject to system latency and OS input handling delays.
      </p>
    </div>
  )
}

interface MetricCardProps {
  label: string
  value: number | string
  color: 'emerald' | 'cyan' | 'amber' | 'purple'
}

function MetricCard({ label, value, color }: MetricCardProps) {
  const colorClasses = {
    emerald: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    cyan: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
    amber: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    purple: 'text-purple-400 border-purple-500/30 bg-purple-500/10'
  }

  return (
    <div className="p-4 bg-[#2d3f5e] rounded-lg border border-gray-700">
      <h3 className="text-sm font-medium text-gray-400 mb-2">{label}</h3>
      <p className={`text-2xl font-bold ${colorClasses[color].split(' ')[1]}`}>
        {typeof value === 'number' ? Math.round(value) : value}
      </p>
    </div>
  )
}
