import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { PageHeader } from '../ui/PageHeader'
import { StatusPill } from '../ui/StatusPill'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useConfirm } from '../../hooks/useConfirm'

interface MovementStats {
  totalDistancePx: number
  horizontalDistance: number
  verticalDistance: number
  maxSpeed: number
  avgSpeed: number
}

const TARGET_RADIUS = 18

const EMPTY_STATS: MovementStats = { totalDistancePx: 0, horizontalDistance: 0, verticalDistance: 0, maxSpeed: 0, avgSpeed: 0 }

export default function MovementTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [stats, setStats] = useState<MovementStats>(EMPTY_STATS)

  const statsRef = useRef<MovementStats>({ ...EMPTY_STATS })
  const startTimeRef = useRef<number | null>(null)
  const lastTimestampRef = useRef<number | null>(null)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)
  const trailRef = useRef<Array<{ x: number; y: number }>>([])
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const targetRef = useRef<{ x: number; y: number; vx: number; vy: number }>({ x: 0, y: 0, vx: 90, vy: 70 })
  const lastFrameRef = useRef(0)
  const reducedMotionRef = useRef(false)

  const { confirm, dialog: confirmDialog } = useConfirm()

  const stopTest = useCallback(() => {
    setIsRunning(false)
    setStats({ ...statsRef.current })
  }, [])
  useEscapeKey(isRunning, stopTest)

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
    // (re)seed moving target inside bounds
    const t = targetRef.current
    if (t.x === 0 && t.y === 0) { t.x = rect.width / 2; t.y = rect.height / 2 }
    t.x = Math.min(Math.max(t.x, TARGET_RADIUS), Math.max(TARGET_RADIUS, rect.width - TARGET_RADIUS))
    t.y = Math.min(Math.max(t.y, TARGET_RADIUS), Math.max(TARGET_RADIUS, rect.height - TARGET_RADIUS))
  }, [])

  useEffect(() => {
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    return () => window.removeEventListener('resize', resizeCanvas)
  }, [resizeCanvas])

  // honor reduced-motion for the moving target
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = mq.matches
    const onChange = () => { reducedMotionRef.current = mq.matches }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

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
      const styles = getComputedStyle(canvas)
      const accent = styles.getPropertyValue('--color-accent-ink').trim() || '#ff6b5e'
      const gridColor = styles.getPropertyValue('--color-border').trim() || '#282e39'

      ctx.save()
      ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0)
      ctx.clearRect(0, 0, rect.width, rect.height)

      // subtle grid
      ctx.strokeStyle = gridColor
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
        ctx.strokeStyle = accent
        for (let i = 1; i < points.length; i++) {
          const alpha = i / points.length
          ctx.beginPath()
          ctx.moveTo(points[i - 1].x, points[i - 1].y)
          ctx.lineTo(points[i].x, points[i].y)
          ctx.globalAlpha = 0.15 + alpha * 0.85
          ctx.lineWidth = 1.5 + alpha * 1.5
          ctx.stroke()
        }
        ctx.globalAlpha = 1
        const last = points[points.length - 1]
        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.arc(last.x, last.y, 4, 0, Math.PI * 2)
        ctx.fill()
      }

      // moving circular target to track with the cursor
      const frameNow = performance.now()
      const dt = lastFrameRef.current ? Math.min(0.05, (frameNow - lastFrameRef.current) / 1000) : 0
      lastFrameRef.current = frameNow
      const t = targetRef.current
      if (!reducedMotionRef.current) {
        t.x += t.vx * dt
        t.y += t.vy * dt
        if (t.x <= TARGET_RADIUS) { t.x = TARGET_RADIUS; t.vx = Math.abs(t.vx) }
        if (t.x >= rect.width - TARGET_RADIUS) { t.x = rect.width - TARGET_RADIUS; t.vx = -Math.abs(t.vx) }
        if (t.y <= TARGET_RADIUS) { t.y = TARGET_RADIUS; t.vy = Math.abs(t.vy) }
        if (t.y >= rect.height - TARGET_RADIUS) { t.y = rect.height - TARGET_RADIUS; t.vy = -Math.abs(t.vy) }
      }
      // draw target ring + pulse
      ctx.globalAlpha = 1
      ctx.strokeStyle = accent
      ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(t.x, t.y, TARGET_RADIUS, 0, Math.PI * 2); ctx.stroke()
      ctx.globalAlpha = 0.12
      ctx.fillStyle = accent
      ctx.beginPath(); ctx.arc(t.x, t.y, TARGET_RADIUS, 0, Math.PI * 2); ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = accent
      ctx.beginPath(); ctx.arc(t.x, t.y, 3, 0, Math.PI * 2); ctx.fill()

      ctx.restore()
      rafRef.current = requestAnimationFrame(draw)
    }

    rafRef.current = requestAnimationFrame(draw)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [resizeCanvas])

  const startTest = () => {
    statsRef.current = { ...EMPTY_STATS }
    setStats({ ...EMPTY_STATS })
    trailRef.current = []
    lastPosRef.current = null
    startTimeRef.current = performance.now()
    lastTimestampRef.current = startTimeRef.current
    setIsRunning(true)
  }

  const resetTest = async () => {
    if (!(await confirm({ title: 'Reset Movement Test?', description: 'This clears the tracked path and distance stats.', confirmLabel: 'Reset', tone: 'danger' }))) return
    setIsRunning(false)
    statsRef.current = { ...EMPTY_STATS }
    setStats({ ...EMPTY_STATS })
    trailRef.current = []
    lastPosRef.current = null
    startTimeRef.current = null
    lastTimestampRef.current = null
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tracking"
        title="Movement Test"
        description="See your cursor path, distance, and speed. Start and move inside the tracking area; a moving target appears for you to track."
      />

      <div data-test-controls className="flex flex-wrap items-center gap-3">
        {!isRunning ? (
          <Button variant="primary" onClick={startTest} icon={<Play size={16} />}>
            Start
          </Button>
        ) : (
          <Button variant="secondary" onClick={stopTest} icon={<Pause size={16} />}>
            Stop <kbd className="ml-1">Esc</kbd>
          </Button>
        )}
        <Button variant="ghost" onClick={resetTest} icon={<RotateCcw size={16} />}>
          Reset
        </Button>
        <div className="ml-auto">
          <StatusPill tone={isRunning ? 'accent' : 'neutral'} dot pulse={isRunning}>
            {isRunning ? 'Tracking' : 'Idle'}
          </StatusPill>
        </div>
      </div>

      <Card padded={false} tone="inset" className="p-2">
        <canvas
          ref={canvasRef}
          className="h-[55vh] min-h-[320px] w-full rounded-xl"
          role="img"
          aria-label="Cursor movement tracking area with a moving circular target to track."
        />
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total Distance" value={`${Math.round(stats.totalDistancePx)}\u00A0px`} accent={stats.totalDistancePx > 0} />
        <MetricCard label="Avg Speed" value={stats.avgSpeed > 0 ? `${Math.round(stats.avgSpeed)}\u00A0px/s` : '—'} />
        <MetricCard label="Max Speed" value={stats.maxSpeed > 0 ? `${Math.round(stats.maxSpeed)}\u00A0px/s` : '—'} />
        <MetricCard label="Horizontal" value={`${Math.round(stats.horizontalDistance)}\u00A0px`} />
        <MetricCard label="Vertical" value={`${Math.round(stats.verticalDistance)}\u00A0px`} />
      </div>
    {confirmDialog}
    </div>
  )
}
