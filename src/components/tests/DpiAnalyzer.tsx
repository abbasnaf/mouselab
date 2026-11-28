import { useState, useRef, useEffect } from 'react'
import { Pause, Play, RotateCcw, Ruler } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'

const DISTANCE_OPTIONS = [5, 10, 15] as const

type Phase = 'idle' | 'measuring' | 'done'

export default function DpiAnalyzer() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [distanceCm, setDistanceCm] = useState<number>(10)
  const [movementPx, setMovementPx] = useState(0)
  const [estimatedDpi, setEstimatedDpi] = useState(0)
  const movementRef = useRef(0)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (phase !== 'measuring') return

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      if (lastPosRef.current) {
        const dx = event.clientX - lastPosRef.current.x
        const dy = event.clientY - lastPosRef.current.y
        movementRef.current += Math.hypot(dx, dy)
      }
      lastPosRef.current = { x: event.clientX, y: event.clientY }
    }

    window.addEventListener('pointermove', handlePointerMove)
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [phase])

  useEffect(() => {
    if (phase !== 'measuring') return
    const id = window.setInterval(() => {
      setMovementPx(movementRef.current)
    }, 100)
    return () => window.clearInterval(id)
  }, [phase])

  const start = () => {
    movementRef.current = 0
    lastPosRef.current = null
    setMovementPx(0)
    setEstimatedDpi(0)
    setPhase('measuring')
  }

  const finish = () => {
    const px = movementRef.current
    setMovementPx(px)
    const inches = distanceCm / 2.54
    const dpi = inches > 0 ? Math.round(px / inches) : 0
    setEstimatedDpi(dpi)
    setPhase('done')
  }

  const reset = () => {
    movementRef.current = 0
    lastPosRef.current = null
    setMovementPx(0)
    setEstimatedDpi(0)
    setPhase('idle')
  }

  const confidence = movementPx < 100 ? 'Low' : movementPx < 400 ? 'Medium' : 'High'

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc2626]">Calibration</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">DPI Analyzer</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#949494]">
          Estimate DPI by moving your mouse a known physical distance. For best accuracy, disable pointer acceleration and use a ruler.
        </p>
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2a2a2a] bg-[#0d0d0d] text-[#ef4444]">
            <Ruler size={16} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-medium text-white">How to calibrate</h3>
            <p className="text-sm leading-relaxed text-[#949494]">
              Place your mouse at a start point, choose a distance, press Start, move the mouse physically that distance in a straight line, then press Finish.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-lg border border-[#262626] bg-[#111] p-1">
          {DISTANCE_OPTIONS.map((cm) => (
            <button
              key={cm}
              onClick={() => { if (phase !== 'measuring') setDistanceCm(cm) }}
              disabled={phase === 'measuring'}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors duration-200 ${
                distanceCm === cm ? 'bg-[#dc2626] text-white' : 'text-[#9a9a9a] hover:text-white'
              } disabled:opacity-50`}
            >
              {cm} cm
            </button>
          ))}
        </div>

        {phase !== 'measuring' ? (
          <button onClick={start} className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#ef4444]">
            <Play size={16} /> {phase === 'done' ? 'Measure Again' : 'Start'}
          </button>
        ) : (
          <>
            <button onClick={finish} className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#ef4444]">
              <Pause size={16} /> Finish
            </button>
          </>
        )}
        <button onClick={reset} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm font-medium text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <RotateCcw size={16} /> Reset
        </button>

        <div className={`ml-auto inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-wide ${
          phase === 'measuring' ? 'border-[rgba(220,38,38,0.4)] bg-[rgba(220,38,38,0.1)] text-[#ef4444]' : 'border-[#2a2a2a] text-[#777]'
        }`}>
          <span className={`h-1.5 w-1.5 rounded-full ${phase === 'measuring' ? 'bg-[#dc2626] animate-pulse' : 'bg-[#555]'}`} />
          {phase === 'measuring' ? 'MEASURING' : phase === 'done' ? 'DONE' : 'READY'}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Distance" value={`${distanceCm} cm`} />
        <MetricCard label="Movement" value={`${Math.round(movementPx)} px`} accent={phase === 'measuring'} />
        <MetricCard label="Estimated DPI" value={estimatedDpi > 0 ? estimatedDpi : '—'} accent={estimatedDpi > 0} />
        <MetricCard label="Confidence" value={phase === 'idle' ? '—' : confidence} />
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-4 text-sm leading-relaxed text-[#888]">
        This is a browser-based estimate. Display scaling, OS pointer acceleration, and non-linear movement can affect the result. It does not read hardware DPI from your mouse.
      </div>
    </div>
  )
}