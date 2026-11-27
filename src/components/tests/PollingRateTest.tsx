import React, { useState, useRef, useEffect, useCallback } from 'react'
import type { TestType } from '../../types/mouse'
import { RefreshCw, Play, Pause, Activity } from 'lucide-react'
import { calculatePollingRate, getConfidenceLevel } from '../../utils/calculations'

interface PollingStats {
  currentEstimate: number
  averageEstimate: number
  maxEstimate: number
  minEstimate: number
  samples: number
  intervalBuffer: number[]
}

const POLLING_RATES = [125, 250, 500, 1000, 2000, 4000, 8000] as const

export default function PollingRateTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [mode, setMode] = useState<'continuous' | 'timed'>('continuous')
  const [durationSeconds, setDurationSeconds] = useState(10)
  const [stats, setStats] = useState<PollingStats>({
    currentEstimate: 500,
    averageEstimate: 500,
    maxEstimate: 500,
    minEstimate: 500,
    samples: 0,
    intervalBuffer: []
  })

  const statsRef = useRef<PollingStats>(stats)
  const startTimeRef = useRef<number | null>(null)
  const lastMovementTimeRef = useRef(-50)

  useEffect(() => {
    setStats(statsRef.current)
  }, [stats])

  const handlePointerMove = useCallback((event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return

    const timestamp = performance.now()

    // Calculate interval since last movement
    let intervalMs = 0
    if (lastMovementTimeRef.current >= 0) {
      intervalMs = Math.round((timestamp - lastMovementTimeRef.current) / 2)
    }
    lastMovementTimeRef.current = timestamp

    // Update stats reference directly to avoid re-render lag
    statsRef.current.intervalBuffer.push(intervalMs)

    // Calculate polling rate estimates
    const result = calculatePollingRate(
      [...statsRef.current.intervalBuffer],
      true // Exclude large intervals
    )

    setStats(result)
  }, [])

  useEffect(() => {
    if (!isRunning && mode === 'timed') return

    const handleClick = (event: PointerEvent) => {
      // Check if this is a movement event (pointerdown can occur without movement)
      const moved = lastMovementTimeRef.current >= 0
      if (moved) {
        setStats({
          ...calculatePollingRate(
            [...statsRef.current.intervalBuffer],
            true
          ),
          intervalBuffer: statsRef.current.intervalBuffer.slice(-128).reverse() // Reverse for time display
        })

        if (!moved) {
          lastMovementTimeRef.current = performance.now()
        }
      }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: false })
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [isRunning, mode])

  const startTest = () => {
    setIsRunning(true)
    startTimeRef.current = performance.now()
    setStats({
      currentEstimate: 500,
      averageEstimate: 500,
      maxEstimate: 500,
      minEstimate: 500,
      samples: 0,
      intervalBuffer: []
    })
  }

  const stopTest = () => {
    setIsRunning(false)
    startTimeRef.current = null
    setStats(statsRef.current)
  }

  const resetTest = () => {
    setIsRunning(false)
    startTimeRef.current = null
    statsRef.current = {
      currentEstimate: 500,
      averageEstimate: 500,
      maxEstimate: 500,
      minEstimate: 500,
      samples: 0,
      intervalBuffer: []
    }
    setStats({
      currentEstimate: 500,
      averageEstimate: 500,
      maxEstimate: 500,
      minEstimate: 500,
      samples: 0,
      intervalBuffer: []
    })
  }

  const remainingTime = mode === 'timed' ? durationSeconds - ((Date.now() - startTimeRef.current) / 1000) : null

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Polling Rate Analyzer</h2>
        <p className="text-gray-400">Estimate your mouse's input polling frequency (Hz) based on movement events.</p>
      </div>

      {!isRunning && mode === 'continuous' ? (
        <button
          onClick={startTest}
          className="px-6 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition-colors flex items-center gap-2"
        >
          <Play size={18} />
          Start Test
        </button>
      ) : mode === 'continuous' && isRunning ? (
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
            Reset
          </button>
        </div>
      ) : (
        <>
          <div className="flex gap-3 mb-4">
            {(['continuous', 'timed'] as const).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-4 py-2 rounded-lg border transition-colors flex items-center gap-2 ${
                  mode === m
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    : 'bg-slate-800/60 border-white/10 text-gray-400 hover:bg-slate-700/50'
                }`}
              >
                {m === 'continuous' ? <Activity size={16} /> : <Pause size={16} />}
                {m === 'continuous' ? 'Continuous Mode' : ` ${durationSeconds}s Test`}
              </button>
            ))}

            {mode === 'timed' && (
              <select
                value={String(durationSeconds)}
                onChange={(e) => setDurationSeconds(Number(e.target.value))}
                className="px-3 py-2 rounded-md bg-slate-700/50 border border-gray-600 text-sm"
              >
                {[1, 5, 10, 30].map(s => (
                  <option key={s} value={s}>{s}s</option>
                ))}
              </select>
            )}

            <button onClick={resetTest} className="px-6 py-2 rounded-lg bg-slate-700/50 border border-white/10 text-gray-400 hover:bg-slate-700 transition-colors">
              <RefreshCw size={18} />
            </button>
          </div>

          <p className="text-sm text-gray-500 italic">
            Note: Polling rate is estimated based on browser-reported event timestamps.
            Browser scheduling and OS behavior may affect accuracy. Results are estimates only.
          </p>
        </>
      )}

      {/* Main Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="Current Rate" value={stats.currentEstimate} color="emerald" />
        <MetricCard label="Average Rate" value={stats.averageEstimate} color="cyan" />
        <MetricCard label="Max Observed" value={stats.maxEstimate} color="amber" />
        <MetricCard label="Min Observed" value={stats.minEstimate} color="purple" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
          <h3 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
            <Activity size={16} /> Samples Collected
          </h3>
          <p className={`text-2xl font-bold ${stats.samples > 50 ? 'text-emerald-400' : stats.samples > 20 ? 'text-amber-400' : 'text-red-400'}`}>
            {stats.samples}
          </p>
        </div>

        <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
          <h3 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
            <span>Confidence</span>
          </h3>
          <p className={`text-2xl font-bold ${
            getConfidenceLevel(stats.samples) === 'high' ? 'text-emerald-400' :
            getConfidenceLevel(stats.samples) === 'medium' ? 'text-amber-400' :
            'text-red-400'
          }`}>
            {getConfidenceLevel(stats.samples).toUpperCase()}
          </p>
        </div>
      </div>

      {/* Reference Markers */}
      <div className="p-6 bg-slate-800/60 rounded-lg border border-white/5">
        <h3 className="text-sm font-medium text-gray-400 mb-4">Polling Rate Reference</h3>
        <div className="flex justify-between items-center gap-2 text-xs text-gray-500">
          <span>8K Hz</span>
          <div className="h-1 flex-1 bg-gray-700 rounded"></div>
          <span>4K Hz</span>
          <div className="h-1 flex-1 bg-gray-700 rounded"></div>
          <span>2K Hz</span>
          <div className="h-1 flex-1 bg-gray-700 rounded"></div>
          <span>1K Hz</span>
          <div className="h-1 flex-1 bg-gray-700 rounded"></div>
          <span>500 Hz</span>
          <div className="h-1 flex-1 bg-gray-700 rounded"></div>
          <span>250 Hz</span>
          <div className="h-1 flex-1 bg-gray-700 rounded"></div>
          <span>125 Hz</span>
        </div>
      </div>

      {/* Event Timeline */}
      {stats.intervalBuffer.length > 0 && (
        <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Recent Intervals (ms)</h3>
          <div className="flex flex-wrap gap-1 h-24 items-center content-start overflow-hidden py-2">
            {stats.intervalBuffer.slice(-32).reverse().map((interval, idx) => (
              <span
                key={idx}
                className={`px-1.5 py-0.5 text-xs rounded ${
                  interval > 6 ? 'bg-gray-700/50 text-gray-400' :
                  interval <= 3 && Math.round(1000 / (interval / 2)) >= 2500 ? 'bg-emerald-500/30 text-emerald-400' :
                  'bg-amber-500/30 text-amber-400'
                }`}
              >
                {Math.round(interval)}ms
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-gray-500">
        Important: Browser-based measurements cannot verify actual USB polling rates.
        OS input handling and browser scheduling may affect results. Always test on your specific hardware setup for accurate calibration.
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
