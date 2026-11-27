import React, { useState, useRef, useEffect, useCallback } from 'react'
import type { TestType } from '../../types/mouse'

interface DoubleClickStats {
  totalClicks: number
  potentialDoubleClicks: number
  doubleClickPercentage: number
  intervalThreshold: number
  clickIntervals: number[]
}

export default function DoubleClickTest() {
  const [activeButton, setActiveButton] = useState<MockupMouseButton>('left')
  const [threshold, setThreshold] = useState(200)
  const [isRunning, setIsRunning] = useState(false)

  const clickTimesRef = useRef<number[]>([])
  const statsRef = useRef<DoubleClickStats>({
    totalClicks: 0,
    potentialDoubleClicks: 0,
    doubleClickPercentage: 0,
    intervalThreshold: 200,
    clickIntervals: []
  })

  type MockupMouseButton = 'left' | 'right' | 'middle'
  const buttonNameToButtonNumber: Record<MockupMouseButton, number> = {
    left: 0,
    right: 2,
    middle: 1
  }

  useEffect(() => {
    const handleClick = (event: PointerEvent) => {
      if (!isRunning && activeButton === 'left') return

      if (clickTimesRef.current.length > 0) {
        const lastClick = clickTimesRef.current[clickTimesRef.current.length - 1]
        const interval = performance.now() - lastClick

        // Store interval for analysis
        statsRef.current.clickIntervals.push(interval)

        // Keep last 256 intervals
        if (statsRef.current.clickIntervals.length > 256) {
          statsRef.current.clickIntervals.shift()
        }

        // Check for double-click based on threshold
        if (interval <= threshold * 1.001) { // Allow small tolerance
          statsRef.current.potentialDoubleClicks++
          console.log(`Potential double-click detected: ${Math.round(interval)}ms`)
        }
      } else {
        clickTimesRef.current.push(performance.now())
      }

      if (!isRunning && activeButton === 'left') return

      // Update state for display updates
      const currentTotal = statsRef.current.totalClicks + 1
      setStats(currentTotal)
    }

    window.addEventListener('pointerdown', handleClick, { passive: false })

    return () => window.removeEventListener('pointerdown', handleClick)
  }, [isRunning, activeButton, threshold])

  const startTest = () => {
    setIsRunning(true)
    setStats({ ...statsRef.current })
  }

  const stopTest = () => {
    setIsRunning(false)
    setStats(statsRef.current)
  }

  const resetTest = () => {
    setIsRunning(false)
    statsRef.current = {
      totalClicks: 0,
      potentialDoubleClicks: 0,
      doubleClickPercentage: 0,
      intervalThreshold: 200,
      clickIntervals: []
    }
    setStats(statsRef.current)
  }

  const setStats = (newStats: DoubleClickStats) => {
    statsRef.current = newStats
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Double Click Detector</h2>
        <p className="text-gray-400">Monitor for unintended double-click behavior and analyze click intervals.</p>
      </div>

      <div className="flex gap-3">
        {(['left', 'right', 'middle'] as MockupMouseButton[]).map(btn => (
          <button
            key={btn}
            onClick={() => setActiveButton(btn)}
            className={`px-4 py-2 rounded-lg border transition-colors flex items-center gap-2 ${
              activeButton === btn
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                : 'bg-slate-800/60 border-white/10 text-gray-400 hover:bg-slate-700/50'
            }`}
          >
            <span>Button {btn.charAt(0).toUpperCase() + btn.slice(1)}</span>
          </button>
        ))}

        <div className="ml-auto">
          <label className="text-xs text-gray-400 block mb-1">Detection Threshold (ms)</label>
          <input
            type="range"
            min={50}
            max={300}
            step={10}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-32 accent-emerald-500"
          />
        </div>

        <button
          onClick={isRunning ? stopTest : startTest}
          disabled={!isRunning}
          className={`px-6 py-2 rounded-lg border transition-colors flex items-center gap-2 ${
            isRunning
              ? 'bg-red-500/20 border-red-500/30 text-red-400 hover:bg-red-500/30'
              : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30'
          }`}
        >
          {isRunning ? <><Pause size={18} /> Stop</> : <><Play size={18} /> Start Test</>}
        </button>

        <button onClick={resetTest} className="px-6 py-2 rounded-lg bg-slate-700/50 border border-white/10 text-gray-400 hover:bg-slate-700 transition-colors">
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="Total Clicks" value={statsRef.current.totalClicks} color="emerald" />
        <MetricCard label="Potential Double-Clicks" value={statsRef.current.potentialDoubleClicks} color="amber" />
        <MetricCard label="Detection Threshold" value={`${threshold}ms`} color="cyan" />
        <MetricCard label="Double-Click %" value={
          statsRef.current.clickIntervals.length > 0
            ? `${((statsRef.current.potentialDoubleClicks / statsRef.current.clickIntervals.length) * 100).toFixed(1)}%`
            : '--'} color="purple" />
      </div>

      <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
        <h3 className="text-sm font-medium text-gray-400 mb-3">Click Intervals (last 32)</h3>
        <div className="flex flex-wrap gap-1 h-24 items-center content-start overflow-hidden py-2">
          {statsRef.current.clickIntervals.slice(-32).map((interval, idx) => {
            const thresholdPercent = interval / (threshold * 1.001)
            if (thresholdPercent <= 1) {
              return (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 text-xs rounded flex items-center justify-center ${
                    thresholdPercent <= 0.6 ? 'bg-emerald-500/30 text-emerald-400' :
                    thresholdPercent <= 0.8 ? 'bg-amber-500/30 text-amber-400' :
                    'bg-slate-700/50 text-gray-400'
                  }`}
                >
                  {Math.round(interval)}ms
                </span>
              )
            }
            return null
          })}
        </div>
      </div>

      <p className="text-xs text-gray-500">
        Note: Double-click detection is based on click interval thresholds. Rapid pairs may be caused by switch bounce or intentional clicks. Results are estimates only.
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
