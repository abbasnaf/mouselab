import React, { useState, useRef, useEffect } from 'react'
import type { TestType } from '../../types/mouse'
import { RefreshCw, Play, Pause, ArrowUp, ArrowDown, Activity } from 'lucide-react'

export default function ScrollTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [scrollData, setScrollData] = useState({
    events: 0,
    upwardMovement: 0,
    downwardMovement: 0,
    maxDelta: 0,
    avgDelta: 0,
    currentDelta: 0
  })

  const scrollDeltasRef = useRef<number[]>([])
  const lastScrollTimeRef = useRef(0)

  useEffect(() => {
    setScrollData({ ...scrollData })
  }, [scrollData])

  // Non-passive wheel listener to prevent default behavior during test
  useEffect(() => {
    if (!isRunning || scrollData.events > 0 && lastScrollTimeRef.current === 0) return

    const handleWheel = (event: WheelEvent) => {
      if (event.pointerType !== 'mouse') return

      // Prevent scrolling for a dedicated test area
      // In a real app, this would use pointer-events-none overlay
      event.preventDefault()

      const now = performance.now()
      const delta = Math.abs(event.deltaY ?? 0) + Math.abs(event.deltaX ?? 0)

      if (delta > 1 || delta === 0 && now > lastScrollTimeRef.current + 100) {
        // Count as scroll event
        setScrollData(prev => ({
          ...prev,
          events: prev.events + 1,
          maxDelta: Math.max(prev.maxDelta, delta),
          avgDelta: delta
        }))

        scrollDeltasRef.current.push(delta)
      }

      lastScrollTimeRef.current = now
    }

    window.addEventListener('wheel', handleWheel, { passive: false })

    return () => window.removeEventListener('wheel', handleWheel)
  }, [isRunning, scrollData.events])

  const startTest = () => {
    setIsRunning(true)
    setScrollData({
      events: 0,
      upwardMovement: 0,
      downwardMovement: 0,
      maxDelta: 0,
      avgDelta: 0,
      currentDelta: 0
    })
    scrollDeltasRef.current = []
    lastScrollTimeRef.current = 0
  }

  const stopTest = () => {
    setIsRunning(false)
    setScrollData({ ...scrollData })
    scrollDeltasRef.current = []
  }

  const resetTest = () => {
    setIsRunning(false)
    setScrollData({
      events: 0,
      upwardMovement: 0,
      downwardMovement: 0,
      maxDelta: 0,
      avgDelta: 0,
      currentDelta: 0
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Scroll Wheel Analyzer</h2>
        <p className="text-gray-400">Monitor scroll wheel input for direction, delta values, and frequency.</p>
      </div>

      {!isRunning && (
        <button
          onClick={startTest}
          className="px-6 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition-colors flex items-center gap-2"
        >
          <Play size={18} />
          Start Test
        </button>
      )}

      {isRunning && (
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

      {/* Scroll Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <MetricCard label="Total Events" value={scrollData.events} color="emerald" />
        <MetricCard label="Max Delta" value={Math.round(scrollData.maxDelta)} color="cyan" />
        <MetricCard label="Avg Delta" value={Math.round(scrollData.avgDelta)} color="amber" />
        <MetricCard label="Upward Pixels" value={scrollData.upwardMovement} color="purple" />
        <MetricCard label="Downward Pixels" value={scrollData.downwardMovement} color="emerald" />
      </div>

      {/* Delta Visualization */}
      {scrollDeltasRef.current.length > 0 && (
        <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
          <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
            <Activity size={16} /> Recent Scroll Deltas (pixels)
          </h3>
          <div className="flex flex-wrap gap-1 h-24 items-center content-start overflow-hidden py-2">
            {scrollDeltasRef.current.slice(-32).reverse().map((delta, idx) => (
              <span
                key={idx}
                className={`px-1.5 py-0.5 text-xs rounded flex items-center justify-center ${
                  Math.round(delta) > 100
                    ? 'bg-emerald-500/30 text-emerald-400'
                    : Math.round(delta) > 50
                    ? 'bg-cyan-500/30 text-cyan-400'
                    : 'bg-gray-700/50 text-gray-400'
                }`}
              >
                {Math.round(delta)}px
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Scroll Indicator */}
      <div className="flex items-center justify-between p-4 bg-slate-800/60 rounded-lg border border-white/5">
        <button
          onClick={() => {
            setScrollData(prev => ({
              ...prev,
              downwardMovement: prev.downwardMovement + 10,
              maxDelta: Math.max(prev.maxDelta, 10),
              avgDelta: Math.max(prev.avgDelta, 10)
            }))
          }}
          className={`p-3 rounded-lg transition-colors ${
            scrollData.downwardMovement > 0
              ? 'bg-emerald-500/20 border border-emerald-500/30'
              : 'bg-gray-700/30 border border-gray-600 opacity-40'
          }`}
        >
          <ArrowDown size={24} />
        </button>

        <div className="flex flex-col items-center gap-1">
          <span className={`text-sm font-medium ${scrollData.downwardMovement > 0 ? 'text-emerald-400' : 'text-gray-500'}`}>
            {Math.round(scrollData.downwardMovement)} px
          </span>
        </div>

        <button
          onClick={() => {
            setScrollData(prev => ({
              ...prev,
              upwardMovement: prev.upwardMovement + 10,
              maxDelta: Math.max(prev.maxDelta, 10),
              avgDelta: Math.max(prev.avgDelta, 10)
            }))
          }}
          className={`p-3 rounded-lg transition-colors ${
            scrollData.upwardMovement > 0
              ? 'bg-cyan-500/20 border border-cyan-500/30'
              : 'bg-gray-700/30 border border-gray-600 opacity-40'
          }`}
        >
          <ArrowUp size={24} />
        </button>
      </div>

      <p className="text-xs text-gray-500">
        Note: Scroll delta values are reported in the native coordinate system of the device.
        Cross-device delta consistency may vary. Browser scrolling behavior can affect measurements.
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
