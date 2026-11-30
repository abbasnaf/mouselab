import { useEffect, useRef, useState } from 'react'

const MAX_SAMPLES = 160
const STALE_AFTER_MS = 1500
const READOUT_TICK_MS = 120
const MAX_PLOT_HZ = 2000

interface Readout {
  hz: number | null
  interval: number | null
  x: number | null
  y: number | null
}

const EMPTY_READOUT: Readout = { hz: null, interval: null, x: null, y: null }

/**
 * Live pointer-signal module for the overview hero.
 * Samples raw mouse `pointermove` events, plots the recent rate trace on a
 * canvas well, and prints interval / rate / position readouts. Display-only:
 * it never feeds any test's measurement state.
 */
export function SignalModule() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const samplesRef = useRef<number[]>([])
  const lastTsRef = useRef<number | null>(null)
  const lastEventAtRef = useRef<number>(0)
  const posRef = useRef<{ x: number; y: number } | null>(null)
  const sizeRef = useRef({ width: 0, height: 0 })
  const scheduleRef = useRef<(() => void) | null>(null)
  const rafRef = useRef<number | null>(null)

  const [readout, setReadout] = useState<Readout>(EMPTY_READOUT)
  const [active, setActive] = useState(false)

  // draw pipeline (declared first so later effects can schedule redraws)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = (): void => {
      rafRef.current = null
      const { width, height } = sizeRef.current
      if (width < 1 || height < 1) return

      const styles = getComputedStyle(canvas)
      const gridColor = styles.getPropertyValue('--color-border-strong').trim() || '#3c4452'
      const traceColor = styles.getPropertyValue('--color-accent-ink').trim() || '#ff6b5e'
      const fillColor = styles.getPropertyValue('--color-accent-soft').trim() || 'rgba(255,90,77,0.13)'

      const dpr = window.devicePixelRatio || 1
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // graticule
      ctx.globalAlpha = 0.5
      ctx.strokeStyle = gridColor
      ctx.lineWidth = 1
      for (let i = 1; i <= 3; i++) {
        const y = Math.round((height / 4) * i) + 0.5
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      const samples = samplesRef.current
      if (samples.length > 1) {
        const step = width / (MAX_SAMPLES - 1)
        const x0 = width - (samples.length - 1) * step
        const yFor = (hz: number): number =>
          height - (Math.min(hz, MAX_PLOT_HZ) / MAX_PLOT_HZ) * (height - 12) - 6
        const pointX = (index: number): number => x0 + index * step

        // signal area
        ctx.beginPath()
        ctx.moveTo(pointX(0), height)
        for (let i = 0; i < samples.length; i++) ctx.lineTo(pointX(i), yFor(samples[i]))
        ctx.lineTo(pointX(samples.length - 1), height)
        ctx.closePath()
        const fill = ctx.createLinearGradient(0, 0, 0, height)
        fill.addColorStop(0, fillColor)
        fill.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = fill
        ctx.fill()

        // trace
        ctx.beginPath()
        for (let i = 0; i < samples.length; i++) {
          const x = pointX(i)
          const y = yFor(samples[i])
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = traceColor
        ctx.lineWidth = 2
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'
        ctx.stroke()

        // live head
        const lastIndex = samples.length - 1
        ctx.fillStyle = traceColor
        ctx.beginPath()
        ctx.arc(pointX(lastIndex), yFor(samples[lastIndex]), 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const schedule = (): void => {
      if (rafRef.current === null) rafRef.current = requestAnimationFrame(draw)
    }
    scheduleRef.current = schedule
    schedule()

    return () => {
      scheduleRef.current = null
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  // canvas sizing (resize listener, no layout reads during render)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const measure = (): void => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const width = Math.max(1, Math.round(rect.width * dpr))
      const height = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      sizeRef.current = { width: rect.width, height: rect.height }
      scheduleRef.current?.()
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // sample raw mouse movement
  useEffect(() => {
    const handlePointerMove = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse') return
      const ts = event.timeStamp
      const last = lastTsRef.current
      lastTsRef.current = ts
      lastEventAtRef.current = performance.now()
      posRef.current = { x: Math.round(event.clientX), y: Math.round(event.clientY) }
      if (last !== null) {
        const dt = ts - last
        if (dt > 0 && dt <= 25) {
          const samples = samplesRef.current
          samples.push(1000 / dt)
          if (samples.length > MAX_SAMPLES) samples.shift()
        }
      }
      scheduleRef.current?.()
    }
    window.addEventListener('pointermove', handlePointerMove)
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [])

  // throttled readout ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      const lastEventAt = lastEventAtRef.current
      if (lastEventAt === 0 || performance.now() - lastEventAt > STALE_AFTER_MS) {
        setActive(false)
        setReadout((prev) => (prev.hz === null ? prev : EMPTY_READOUT))
        return
      }
      setActive(true)
      const recent = samplesRef.current.slice(-40)
      if (recent.length === 0) return
      const sorted = [...recent].sort((a, b) => a - b)
      const median = sorted[Math.floor(sorted.length / 2)]
      const pos = posRef.current
      setReadout((prev) => {
        const next: Readout = {
          hz: Math.round(median),
          interval: median,
          x: pos?.x ?? null,
          y: pos?.y ?? null,
        }
        return prev.hz === next.hz &&
          prev.interval === next.interval &&
          prev.x === next.x &&
          prev.y === next.y
          ? prev
          : next
      })
    }, READOUT_TICK_MS)
    return () => window.clearInterval(id)
  }, [])

  const intervalLabel = readout.interval !== null ? `${readout.interval.toFixed(1)} ms` : '—'
  const rateLabel = readout.hz !== null ? `${readout.hz} Hz` : '—'
  const positionLabel =
    readout.x !== null && readout.y !== null ? `${readout.x}, ${readout.y}` : '—'

  return (
    <section
      aria-label="Live pointer signal"
      className="overflow-hidden rounded-[14px] border border-border bg-bg-elev shadow-card"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <span className="label-mono flex items-center gap-2 text-muted">
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-accent' : 'bg-subtle'}`} />
          Live pointer signal
        </span>
        <span className="label-mono text-subtle">pointermove · mouse</span>
      </div>

      <div className="m-3 overflow-hidden rounded-[10px] border border-border bg-bg-inset">
        <div className="relative">
          <canvas ref={canvasRef} aria-hidden="true" className="block h-[168px] w-full" />
          {!active && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center label-mono text-subtle">
              Move the mouse to sample
            </p>
          )}
        </div>

        <dl className="grid grid-cols-3 border-t border-border">
          <div className="px-3 py-2.5">
            <dt className="label-mono text-[10px] text-subtle">interval</dt>
            <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-text">{intervalLabel}</dd>
          </div>
          <div className="border-l border-border px-3 py-2.5">
            <dt className="label-mono text-[10px] text-subtle">rate</dt>
            <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-text">{rateLabel}</dd>
          </div>
          <div className="border-l border-border px-3 py-2.5">
            <dt className="label-mono text-[10px] text-subtle">position</dt>
            <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-text">{positionLabel}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
