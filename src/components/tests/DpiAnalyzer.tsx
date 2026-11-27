import React, { useState, useRef, useEffect } from 'react'
import type { TestType, DpiData } from '../../types/mouse'
import { RefreshCw, Play, Pause, Ruler } from 'lucide-react'

const DISTANCE_OPTIONS = [5, 10, 15] as const

export default function DpiAnalyzer() {
  const [activeDistance, setActiveDistance] = useState(10)
  const [isRunning, setIsRunning] = useState(false)
  const [isMeasuring, setIsMeasuring] = useState(false)

  const startTimestampRef = useRef<number | null>(null)
  const endTimestampRef = useRef<number | null>(null)
  const lastPositionRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 })

  useEffect(() => {
    if (isMeasuring) return

    const handlePointerMove = (event: PointerEvent) => {
      // Only measure when pointer moves
      if (!startTimestampRef.current || !isMeasuring) return

      const now = performance.now()
      const dx = event.clientX - lastPositionRef.current.x
      const dy = event.clientY - lastPositionRef.current.y
      const distanceMoved = Math.sqrt(dx * dx + dy * dy)

      // Accumulate total movement
      statsRef.current.totalMovement += distanceMoved

      // Update last position for delta tracking
      lastPositionRef.current = { x: event.clientX, y: event.clientY }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: false })

    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [isMeasuring])

  useEffect(() => {
    // Update display stats periodically
    const interval = setInterval(() => {
      setStats(statsRef.current)
    }, 500)

    return () => clearInterval(interval)
  }, [])

  const startCalibration = () => {
    setIsRunning(true)
    setIsMeasuring(true)
    startTimestampRef.current = performance.now()
    endTimestampRef.current = null
    statsRef.current = {
      movementPixels: 0,
      physicalDistanceCm: activeDistance
    }
    lastPositionRef.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  }

  const finishCalibration = () => {
    setIsRunning(false)
    setIsMeasuring(false)
    endTimestampRef.current = performance.now()
    statsRef.current.movementPixels = Math.round(statsRef.current.totalMovement)

    // Calculate estimated DPI
    const movementInInches = statsRef.current.movementPixels / (window.devicePixelRatio * 75)
    const dpi = Math.round((movementInInches * 2.54) / (statsRef.current.physicalDistanceCm / 100))

    setStats(stats => ({
      ...stats,
      estimatedDpi: dpi > 0 ? dpi : 0,
      confidence: statsRef.current.totalMovement > 500 ? 'high' : statsRef.current.totalMovement > 100 ? 'medium' : 'low'
    }))

    // Clear movement stats
    statsRef.current.totalMovement = 0
  }

  const resetCalibration = () => {
    setIsRunning(false)
    setIsMeasuring(false)
    startTimestampRef.current = null
    endTimestampRef.current = null
    lastPositionRef.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    statsRef.current = {
      movementPixels: 0,
      physicalDistanceCm: activeDistance
    }
  }

  const statsRef = useRef<{
    totalMovement: number
    movementPixels: number
    physicalDistanceCm: number
    estimatedDpi: number
    confidence: 'low' | 'medium' | 'high'
  }>({
    totalMovement: 0,
    movementPixels: 0,
    physicalDistanceCm: 10,
    estimatedDpi: 0,
    confidence: 'low'
  })

  // Setup event listeners for calibration
  useEffect(() => {
    if (!isMeasuring) return

    const handleClick = (event: PointerEvent) => {
      // Simulate a click event
      statsRef.current.totalMovement += Math.sqrt(
        Math.pow(event.clientX - lastPositionRef.current.x, 2) +
        Math.pow(event.clientY - lastPositionRef.current.y, 2)
      )
    }

    window.addEventListener('pointermove', handleClick, { passive: false })

    return () => window.removeEventListener('pointermove', handleClick)
  }, [isMeasuring])

  const handleFinish = () => {
    finishCalibration()
    // Update the last position to the current mouse position
    lastPositionRef.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">DPI Analyzer</h2>
        <p className="text-gray-400">Estimate your mouse DPI by measuring cursor movement over a known physical distance.</p>
      </div>

      {/* Instructions */}
      <div className={`p-4 rounded-lg border ${
        isMeasuring ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-slate-800/60 border-white/10'
      }`}>
        {!isMeasuring && !isRunning ? (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
              <Ruler size={16} /> Calibration Instructions
            </h3>
            <ol className="text-sm text-gray-400 space-y-2 list-decimal list-inside">
              <li>Rubber tape your mouse at the starting position</li>
              <li>Press Start to begin measurement</li>
              <li>Move your mouse physically across the marked distance</li>
              <li>Press Finish when you reach the end point</li>
            </ol>
          </div>
        ) : isRunning && !isMeasuring ? (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
              <Ruler size={16} /> Moving...
            </h3>
            <p className="text-sm text-gray-400">Track your movement and press Finish when you reach the endpoint.</p>
          </div>
        ) : (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
              <Ruler size={16} /> Calibrating...
            </h3>
            <p className="text-sm text-emerald-400">Processing your movement data...</p>
          </div>
        )}
      </div>

      {!isRunning && !isMeasuring ? (
        <div className="flex gap-2 flex-wrap">
          {DISTANCE_OPTIONS.map(dist => (
            <button
              key={dist}
              onClick={() => setActiveDistance(dist)}
              className={`px-4 py-2 rounded-lg border transition-colors flex items-center gap-2 ${
                activeDistance === dist
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                  : 'bg-slate-800/60 border-white/10 text-gray-400 hover:bg-slate-700/50'
              }`}
            >
              {dist} cm
            </button>
          ))}

          <select
            value={String(activeDistance)}
            onChange={(e) => setActiveDistance(Number(e.target.value))}
            className="px-3 py-2 rounded-md bg-slate-700/50 border border-gray-600 text-sm ml-auto"
          >
            {DISTANCE_OPTIONS.map(d => (
              <option key={d} value={d}>{d} cm</option>
            ))}
          </select>

          <button
            onClick={startCalibration}
            className="px-6 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition-colors flex items-center gap-2"
          >
            <Play size={18} />
            Start
          </button>
        </div>
      ) : (
        <>
          <button
            onClick={() => {
              setIsRunning(!isRunning)
              if (!isRunning && !isMeasuring) setIsMeasuring(true)
            }}
            className="px-6 py-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-colors flex items-center gap-2"
          >
            {isRunning ? <><Pause size={18} /> Stop</> : <><Play size={18} /> Start Calibration</>}
          </button>

          <button onClick={handleFinish} disabled={!isMeasuring || isRunning} className="px-6 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition-colors flex items-center gap-2">
            <Play size={18} /> Finish
          </button>

          <button onClick={resetCalibration} className="px-6 py-2 rounded-lg bg-slate-700/50 border border-white/10 text-gray-400 hover:bg-slate-700 transition-colors">
            <RefreshCw size={18} /> Reset
          </button>
        </>
      )}

      {/* Measurement Display */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <MetricCard label="Distance Selected" value={statsRef.current.physicalDistanceCm} color="emerald" />
        <MetricCard label="Movement Pixels" value={statsRef.current.movementPixels > 0 ? Math.round(statsRef.current.movementPixels) : '--'} color="cyan" />
        <MetricCard label="Estimated DPI" value={statsRef.current.estimatedDpi > 0 ? Math.round(statsRef.current.estimatedDpi) : '--'} color="amber" />
      </div>

      {/* Confidence Level */}
      <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
        <h3 className="text-sm font-medium text-gray-400 mb-2 flex items-center gap-2">
          <Ruler size={16} /> Confidence Level
        </h3>
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-500">Low (< 100 pixels)</span>
          <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden flex">
            <div
              style={{
                width: `${Math.min(100, (statsRef.current.totalMovement / 10) * 20)}%`
              }}
              className={`h-full transition-colors ${
                statsRef.current.estimatedDpi > 0 ? 'bg-emerald-500/30' : 'bg-gray-500/30'
              }`}
            />
          </div>
          <span className="text-xs text-gray-500">High (≥100 pixels)</span>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
        <h3 className="text-sm font-medium text-yellow-400 mb-2 flex items-center gap-2">
          ⚠️ Important Notes
        </h3>
        <ul className="text-xs text-yellow-300/80 space-y-1 list-disc list-inside">
          <li>This is an estimation based on cursor movement, not actual hardware DPI</li>
          <li>Display scaling (scaling factor) can affect measurement accuracy</li>
          <li>Browser zoom and device pixel ratio impact results</li>
          <li>Operating system pointer acceleration may affect calculations</li>
        </ul>
      </div>

      <p className="text-xs text-gray-500">
        To get the most accurate estimate, perform calibration on your actual use case:
        measure the physical distance you typically move your mouse for in-game scenarios.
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
