import { useState, useRef, useEffect, useCallback } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'

interface MovementStats {
  totalDistancePx: number
  horizontalDistance: number
  verticalDistance: number
  maxSpeed: number
  avgSpeed: number
}

export default function MovementTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [stats, setStats] = useState<MovementStats>({
    totalDistancePx: 0, horizontalDistance: 0, verticalDistance: 0, maxSpeed: 0, avgSpeed: 0,
  })

  const statsRef = useRef<MovementStats>(stats)
  const startTimeRef = useRef<number | null>(null)
  const lastTimestampRef = useRef<number | null>(null)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)
  const trailRef = useRef<Array<{ x: number; y: number }>>([])
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    const width = Math.max(1, Math.floor(rect.width * dpr))
    const height = Math.max(1, Math.floor(rect.height * dpr))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }, [])

  useEffect(() => {
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    return () => window.removeEventListener('resize', resizeCanvas)
  }, [resizeCanvas])

  useEffect(() => {
    if (!isRunning) return

    const canvas = canvasRef.current
    if (!canvas) return

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = canvas.getBoundingClientRect()
      const inside =
        event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom
      if (!inside) {
        lastPosRef.current = null
        return
      }

      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const now = performance.now()

      if (lastPosRef.current) {
        const dx = x - lastPosRef.current.x
        const dy = y - lastPosRef.current.y
        const distance = Math.hypot(dx, dy)
        const elapsedSeconds = Math.max(0.001, (now - (startTimeRef.current ?? now)) / 1000)
        const prevTs = lastTimestampRef.current ?? now
        const deltaSeconds = Math.max(0.001, (now - prevTs) / 1000)
        lastTimestampRef.current = now

        statsRef.current.totalDistancePx += distance
        statsRef.current.horizontalDistance += Math.abs(dx)
        statsRef.current.verticalDistance += Math.abs(dy)
        statsRef.current.maxSpeed = Math.max(statsRef.current.maxSpeed, distance / deltaSeconds)
        statsRef.current.avgSpeed = statsRef.current.totalDistancePx / elapsedSeconds
      } else {
        lastTimestampRef.current = now
      }

      lastPosRef.current = { x, y }
      trailRef.current.push({ x, y })
      if (trailRef.current.length > 120) trailRef.current.shift()
    }

    window.addEventListener('pointermove', handlePointerMove)
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [isRunning])

  useEffect(() => {
    if (!isRunning) return
    const id = window.setInterval(() => setStats({ ...statsRef.current }), 150)
    return () => window.clearInterval(id)
  }, [isRunning])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = () => {
      resizeCanvas()
      const rect = canvas.getBoundingClientRect()
      ctx.save()
      ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0)
      ctx.clearRect(0, 0, rect.width, rect.height)

      // subtle grid
      ctx.strokeStyle = 'rgba(255,255,255,0.04)'
      ctx.lineWidth = 1
      const grid = 40
      for (let x = 0; x <= rect.width; x += grid) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, rect.height); ctx.stroke()
      }
      for (let y = 0; y <= rect.height; y += grid) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(rect.width, y); ctx.stroke()
      }

      const points = trailRef.current
      if (points.length > 1) {
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        for (let i = 1; i < points.length; i++) {
          const alpha = i / points.length
          ctx.beginPath()
          ctx.moveTo(points[i - 1].x, points[i - 1].y)
          ctx.lineTo(points[i].x, points[i].y)
          ctx.strokeStyle = `rgba(220, 38, 38, ${0.15 + alpha * 0.85})`
          ctx.lineWidth = 1.5 + alpha * 1.5
          ctx.stroke()
        }
        const last = points[points.length - 1]
        ctx.fillStyle = '#ef4444'
        ctx.beginPath()
        ctx.arc(last.x, last.y, 4, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.restore()
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [resizeCanvas])

  const startTest = () => {
    const next: MovementStats = { totalDistancePx: 0, horizontalDistance: 0, verticalDistance: 0, maxSpeed: 0, avgSpeed: 0 }
    statsRef.current = next
    setStats(next)
    trailRef.current = []
    lastPosRef.current = null
    startTimeRef.current = performance.now()
    lastTimestampRef.current = startTimeRef.current
    setIsRunning(true)
  }

  const stopTest = () => {
    setIsRunning(false)
    setStats({ ...statsRef.current })
  }

  const resetTest = () => {
    setIsRunning(false)
    const next: MovementStats = { totalDistancePx: 0, horizontalDistance: 0, verticalDistance: 0, maxSpeed: 0, avgSpeed: 0 }
    statsRef.current = next
    setStats(next)
    trailRef.current = []
    lastPosRef.current = null
    startTimeRef.current = null
    lastTimestampRef.current = null
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc2626]">Tracking</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Movement Test</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#949494]">
          Visualize cursor path, distance, and speed. Start the test and move your mouse inside the tracking area.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {!isRunning ? (
          <button onClick={startTest} className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#ef4444]">
            <Play size={16} /> Start
          </button>
        ) : (
          <button onClick={stopTest} className="inline-flex items-center gap-2 rounded-lg border border-[#333] bg-[#181818] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1f1f1f]">
            <Pause size={16} /> Stop
          </button>
        )}
        <button onClick={resetTest} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm font-medium text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <RotateCcw size={16} /> Reset
        </button>
        <div className={`ml-auto inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-wide ${
          isRunning ? 'border-[rgba(220,38,38,0.4)] bg-[rgba(220,38,38,0.1)] text-[#ef4444]' : 'border-[#2a2a2a] text-[#777]'
        }`}>
          <span className={`h-1.5 w-1.5 rounded-full ${isRunning ? 'bg-[#dc2626] animate-pulse' : 'bg-[#555]'}`} />
          {isRunning ? 'TRACKING' : 'IDLE'}
        </div>
      </div>

      <div className="rounded-xl border border-[#222] bg-[#0b0b0b] p-2">
        <canvas
          ref={canvasRef}
          className="h-[55vh] w-full rounded-lg bg-[#080808]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total Distance" value={`${Math.round(stats.totalDistancePx)} px`} accent={stats.totalDistancePx > 0} />
        <MetricCard label="Avg Speed" value={stats.avgSpeed > 0 ? `${Math.round(stats.avgSpeed)} px/s` : '—'} />
        <MetricCard label="Max Speed" value={stats.maxSpeed > 0 ? `${Math.round(stats.maxSpeed)} px/s` : '—'} />
        <MetricCard label="Horizontal" value={`${Math.round(stats.horizontalDistance)} px`} />
        <MetricCard label="Vertical" value={`${Math.round(stats.verticalDistance)} px`} />
      </div>
    </div>
  )
}