import React, { useState, useRef, useEffect, useCallback } from 'react'
import type { TestType } from '../../types/mouse'
import { RefreshCw, Play, Pause } from 'lucide-react'

interface MovementStats {
  totalDistancePx: number
  horizontalDistance: number
  verticalDistance: number
  maxSpeed: number
  avgSpeed: number
}

const TRAIL_PERSISTENCE = 20 // Frames to keep
const DRAW_SPEED_DIVISOR = 1667 // ~6 FPS for performance

export default function MovementTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [trailThickness, setTrailThickness] = useState(3)
  const [heatmapEnabled, setHeatmapEnabled] = useState(false)

  const statsRef = useRef<MovementStats>({
    totalDistancePx: 0,
    horizontalDistance: 0,
    verticalDistance: 0,
    maxSpeed: 0,
    avgSpeed: 0
  })
  const startTimeRef = useRef<number | null>(null)
  const lastPosRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
  const positionsRef = useRef<[{ x: number; y: number; time: number }][]>([])
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    setStats(statsRef.current)
  }, [statsRef.current])

  useEffect(() => {
    if (!isRunning) return

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      const now = performance.now()

      // Update positions for trail
      const currentPos = { x: event.clientX, y: event.clientY }
      positionsRef.current.push(currentPos)

      // Keep only last TRAIL_PERSISTENCE positions
      if (positionsRef.current.length > TRAIL_PERSISTENCE) {
        positionsRef.current.shift()
      }

      // Calculate movement delta
      const dx = currentPos.x - lastPosRef.current.x
      const dy = currentPos.y - lastPosRef.current.y
      const distance = Math.sqrt(dx * dx + dy * dy)

      lastPosRef.current = currentPos

      // Update stats directly
      statsRef.current.totalDistancePx += distance
      statsRef.current.horizontalDistance += Math.abs(dx)
      statsRef.current.verticalDistance += Math.abs(dy)

      const timeSinceStart = now - (startTimeRef.current || now) / 1000
      const speed = distance / timeSinceStart // px per second
      statsRef.current.maxSpeed = Math.max(statsRef.current.maxSpeed, speed)

      // Update average speed over last minute (60 seconds worth of movement)
      const avgDistanceOverMinute = Math.min(
        statsRef.current.totalDistancePx,
        statsRef.current.totalDistancePx / (timeSinceStart / 60 * TRAIL_PERSISTENCE_DIVISOR)
      )
      statsRef.current.avgSpeed = avgDistanceOverMinute / 60
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: false })

    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [isRunning])

  useEffect(() => {
    const interval = setInterval(() => {
      setStats({ ...statsRef.current })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Canvas drawing logic
  useEffect(() => {
    let animationFrameId: number

    if (!canvasRef.current || positionsRef.current.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    function draw() {
      // Clear canvas
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const positions = positionsRef.current
      const now = performance.now()

      // Calculate speeds for this frame
      let totalDistance = 0
      let maxSpeed = 0
      let totalTime = 0

      for (let i = 1; i < positions.length; i++) {
        const x0 = positions[i - 1].x
        const y0 = positions[i - 1].y
        const x1 = positions[i].x
        const y1 = positions[i].y
        const time = positions[i].time

        if (i === positions.length - 1) {
          const dx = x1 - x0
          const dy = y1 - y0
          totalDistance += Math.sqrt(dx * dx + dy * dy)
          maxSpeed = Math.max(maxSpeed, totalDistance / time)
        }
      }

      // Draw trail
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      for (let i = 1; i < positions.length; i++) {
        const x0 = positions[i - 1].x
        const y0 = positions[i - 1].y
        const x1 = positions[i].x
        const y1 = positions[i].y
        const time = positions[i].time

        if (i === positions.length - 1) {
          ctx.strokeStyle = `hsla(160, 80%, ${50 + i * 2}%, 0.8)`
          ctx.lineWidth = trailThickness
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.lineTo(x1, y1)
          ctx.stroke()

          // Draw current cursor position
          const now = performance.now()
          statsRef.current.totalDistancePx += Math.sqrt(Math.pow(x1 - x0, 2) + Math.pow(y1 - y0, 2))

          lastPosRef.current = { x: x1, y: y1 }

          statsRef.current.maxSpeed = Math.max(statsRef.current.maxSpeed, Math.sqrt(Math.pow(x1 - x0, 2) + Math.pow(y1 - y0, 2)) / time)
        }
      }

      animationFrameId = requestAnimationFrame(draw)
    }

    draw()

    return () => cancelAnimationFrame(animationFrameId)
  }, [trailThickness])

  const startTest = () => {
    setIsRunning(true)
    startTimeRef.current = performance.now()
    positionsRef.current = []
    statsRef.current = {
      totalDistancePx: 0,
      horizontalDistance: 0,
      verticalDistance: 0,
      maxSpeed: 0,
      avgSpeed: 0
    }
    lastPosRef.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  }

  const stopTest = () => {
    setIsRunning(false)
    positionsRef.current = []
  }

  const resetTest = () => {
    setIsRunning(false)
    startTimeRef.current = null
    lastPosRef.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    statsRef.current = {
      totalDistancePx: 0,
      horizontalDistance: 0,
      verticalDistance: 0,
      maxSpeed: 0,
      avgSpeed: 0
    }
    positionsRef.current = []
  }

  // Initialize canvas size
  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Mouse Movement Visualizer</h2>
        <p className="text-gray-400">Track cursor movement in real-time with distance and speed analysis.</p>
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

          <div className="flex flex-col gap-2">
            <button onClick={() => setTrailThickness(t => Math.max(1, t - 1))} className="px-3 py-1.5 rounded-md bg-slate-700/50 border border-gray-600 text-xs hover:bg-slate-700 transition-colors">
              Trail: {trailThickness}px
            </button>

            <button onClick={() => setHeatmapEnabled(!heatmapEnabled)} className="px-3 py-1.5 rounded-md bg-slate-700/50 border border-gray-600 text-xs hover:bg-slate-700 transition-colors">
              {heatmapEnabled ? 'Hide Heatmap' : 'Show Heatmap'}
            </button>

            <button onClick={resetTest} className="px-3 py-1.5 rounded-md bg-slate-700/50 border border-gray-600 text-xs hover:bg-slate-700 transition-colors">
              <RefreshCw size={14} /> Reset
            </button>
          </div>
        </div>
      )}

      {/* Movement Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-[60vh] bg-black rounded-lg border border-gray-800 cursor-crosshair"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <MetricCard label="Total Distance" value={statsRef.current.totalDistancePx} color="emerald" />
        <MetricCard label="Max Speed" value={statsRef.current.maxSpeed > 0 ? Math.round(statsRef.current.maxSpeed) + ' px/s' : '--'} color="cyan" />
        <MetricCard label="Avg Speed" value={statsRef.current.avgSpeed > 0 ? Math.round(statsRef.current.avgSpeed) + ' px/s' : '--'} color="amber" />
        <MetricCard label="Horiz. Dist." value={Math.round(statsRef.current.horizontalDistance)} color="purple" />
        <MetricCard label="Vert. Dist." value={Math.round(statsRef.current.verticalDistance)} color="emerald" />
      </div>

      {/* Distance Visualization */}
      {statsRef.current.totalDistancePx > 0 && (
        <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Movement Visualization</h3>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-16 h-8 bg-emerald-500/20 border border-emerald-500/30 rounded"></div>
              <span className="text-sm text-gray-400">X Axis (Horiz.)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-16 h-8 bg-cyan-500/20 border border-cyan-500/30 rounded"></div>
              <span className="text-sm text-gray-400">Y Axis (Vert.)</span>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-gray-500">
        Note: Movement distance is calculated based on screen coordinates. For accurate physical movement measurements,
        account for display scaling and device pixel ratio in future implementations.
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
