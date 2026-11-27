import React, { useState, useEffect, useCallback } from 'react'
import { Zap, ArrowLeft, ArrowRight, RefreshCw, Play, Pause } from 'lucide-react'
import type { TestType } from '../../types/mouse'

interface ClickStats {
  totalClicks: number
  leftClicks: number
  rightClicks: number
  middleClicks: number
  averageInterval: number
  fastestInterval: number
  slowestInterval: number
  clickRate?: number
  maxClickRate?: number
}

interface ClickTestData {
  clicks: number[]
  lastClickTime: number | null
  intervalBuffer: number[]
}

const CLICK_TEST_DURATIONS = [5, 10, 30, 60] as const

export default function ClickTest() {
  // We'll track data directly since each test has its own state
  const [stats, setStats] = useState<ClickStats>({
    totalClicks: 0,
    leftClicks: 0,
    rightClicks: 0,
    middleClicks: 0,
    averageInterval: 0,
    fastestInterval: 0,
    slowestInterval: 0,
    clickRate: undefined,
    maxClickRate: undefined
  })

  const [isRunning, setIsRunning] = useState(false)
  const [durationSeconds, setDurationSeconds] = useState(10)
  const [testEndTime, setTestEndTime] = useState<number | null>(null)
  const [cps, setCps] = useState(0)

  // Store clicks in a ref for performance
  const clickDataRef = useRef<{
    total: number
    left: number
    right: number
    middle: number
    intervals: number[]
    lastTime: number | null
  }>({
    total: 0,
    left: 0,
    right: 0,
    middle: 0,
    intervals: [],
    lastTime: null
  })

  useEffect(() => {
    setStats(calculateClickStats(clickDataRef.current))
  }, [clickDataRef.current])

  const handlePointerDown = useCallback((event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return

    if (!isRunning && durationSeconds === 10) return // Skip clicks before start

    const timestamp = performance.now()

    // Track intervals between clicks
    if (clickDataRef.current.lastTime !== null) {
      const interval = Math.round((timestamp - clickDataRef.current.lastTime) / 10)
      clickDataRef.current.intervals.push(interval)

      if (clickDataRef.current.intervals.length > 256) {
        clickDataRef.current.intervals.shift() // Keep last 256 intervals
      }
    }

    // Track clicks by button
    if (event.button === 0) { // Left click
      setStats(prev => ({ ...prev, leftClicks: prev.leftClicks + 1 }))
    } else if (event.button === 2) { // Right click
      setStats(prev => ({ ...prev, rightClicks: prev.rightClicks + 1 }))
    } else if (event.button === 1) { // Middle click
      setStats(prev => ({ ...prev, middleClicks: prev.middleClicks + 1 }))
    }

    setStats(prev => ({ ...prev, totalClicks: prev.totalClicks + 1 }))
  }, [isRunning])

  useEffect(() => {
    if (isRunning && testEndTime) {
      const interval = setInterval(() => {
        const currentCPS = calculateCPS(
          clickDataRef.current.total,
          durationSeconds - (performance.now() - testEndTime! / 1000)
        )
        setCps(currentCPS)
      }, 500)

      return () => clearInterval(interval)
    }
  }, [isRunning, testEndTime, durationSeconds])

  const startTest = () => {
    setDurationSeconds(durationSeconds === 10 ? 30 : 10)
    setTestEndTime(performance.now())
    setIsRunning(true)
    setStats({
      totalClicks: 0,
      leftClicks: 0,
      rightClicks: 0,
      middleClicks: 0,
      averageInterval: 0,
      fastestInterval: 0,
      slowestInterval: 0,
      clickRate: undefined,
      maxClickRate: undefined
    })
    setCps(0)
    window.removeEventListener('pointerdown', handlePointerDown)
  }

  const stopTest = () => {
    setIsRunning(false)
    setTestEndTime(null)
    window.removeEventListener('pointerdown', handlePointerDown)
  }

  const resetTest = () => {
    setIsRunning(false)
    setTestEndTime(null)
    setStats({
      totalClicks: 0,
      leftClicks: 0,
      rightClicks: 0,
      middleClicks: 0,
      averageInterval: 0,
      fastestInterval: 0,
      slowestInterval: 0,
      clickRate: undefined,
      maxClickRate: undefined
    })
    setCps(0)
    setDurationSeconds(10)
    window.removeEventListener('pointerdown', handlePointerDown)
  }

  const calculateCPS = (clicks: number, seconds: number): number => {
    return Math.round((clicks / seconds) * 100) / 100
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Click Activity Monitor</h2>
        <p className="text-gray-400">Track click frequency, timing, and button activity in real-time.</p>
      </div>

      {!isRunning ? (
        <div className="flex gap-3">
          {CLICK_TEST_DURATIONS.map(secs => (
            <button
              key={secs}
              onClick={() => setDurationSeconds(secs)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                durationSeconds === secs
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                  : 'bg-slate-800/60 border-white/10 text-gray-400 hover:bg-slate-700/50'
              }`}
            >
              {secs}s Test
            </button>
          ))}

          <button
            onClick={startTest}
            disabled={!isRunning && !testEndTime}
            className="px-6 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Play size={18} />
            Start Test
          </button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button
            onClick={stopTest}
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
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="Total Clicks" value={stats.totalClicks} color="emerald" />
        <MetricCard label="Left Clicks" value={stats.leftClicks} color="cyan" />
        <MetricCard label="Right Clicks" value={stats.rightClicks} color="amber" />
        <MetricCard label="Middle Clicks" value={stats.middleClicks} color="purple" />
      </div>

      {isRunning && (
        <>
          <MetricCard label="Click Rate (CPS)" value={cps || '--'} color="emerald" subtitle={`${durationSeconds}s remaining`} />

          <MetricCard label="Average Interval" value={stats.averageInterval > 0 ? `${Math.round(stats.averageInterval)}ms` : '--'} color="cyan" />
          <MetricCard label="Fastest Interval" value={stats.fastestInterval > 0 ? `${Math.round(stats.fastestInterval)}ms` : '--'} color="amber" />
          <MetricCard label="Slowest Interval" value={stats.slowestInterval > 0 ? `${Math.round(stats.slowestInterval)}ms` : '--'} color="purple" />

          <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Click Timeline</h3>
            <div className="flex flex-wrap gap-1 h-24 items-center content-start overflow-hidden py-2">
              {stats.intervals.slice(-32).map((interval, idx) => (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 text-xs rounded ${
                    interval < 150
                      ? 'bg-emerald-500/30 text-emerald-400'
                      : 'bg-slate-700/50 text-gray-400'
                  }`}
                >
                  {Math.round(interval)}ms
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      <p className="text-xs text-gray-500">
        Note: Click rate is calculated in clicks per second (CPS). Intervals are measured in milliseconds between consecutive clicks.
      </p>
    </div>
  )
}

interface MetricCardProps {
  label: string
  value: number | string
  color: 'emerald' | 'cyan' | 'amber' | 'purple'
  subtitle?: string
}

function MetricCard({ label, value, color, subtitle }: MetricCardProps) {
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
      {subtitle && (
        <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
      )}
    </div>
  )
}
