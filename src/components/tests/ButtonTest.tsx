import { useCallback, useEffect, useRef, useState } from 'react'
import type { MouseButton } from '../../types/mouse'
import { Play, RotateCcw, Square } from 'lucide-react'
import { Button } from '../ui/Button'
import { Card, SectionLabel } from '../ui/Card'
import { PageHeader } from '../ui/PageHeader'
import { StatusPill } from '../ui/StatusPill'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useConfirm } from '../../hooks/useConfirm'
import { isAppChromeTarget, isTrackablePointerEvent } from '../../utils/inputTargets'

interface LogEntry {
  id: number
  text: string
  time: string
  kind: 'down' | 'up' | 'system'
}

const BUTTONS: { id: MouseButton; label: string }[] = [
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'middle', label: 'Middle' },
  { id: 'side1', label: 'Side 1' },
  { id: 'side2', label: 'Side 2' },
]

function MouseVisual({
  active,
  counts,
  scrollCounts,
}: {
  active: Record<MouseButton, boolean>
  counts: Record<MouseButton, number>
  scrollCounts: { up: number; down: number }
}) {
  const base = 'var(--color-bg-elev-2)'
  const stroke = 'var(--color-border-strong)'
  const activeFill = 'var(--color-accent-soft)'
  const activeStroke = 'var(--color-accent)'

  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <svg viewBox="0 0 320 460" className="w-full drop-shadow-[0_20px_50px_rgba(0,0,0,0.45)]" role="img" aria-label="Interactive mouse diagram lighting up pressed buttons">
        <defs>
          <linearGradient id="mouseBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-bg-elev-2)" />
            <stop offset="100%" stopColor="var(--color-bg-inset)" />
          </linearGradient>
        </defs>

        {/* body */}
        <path
          d="M160 28 C98 28 58 68 58 126 V318 C58 388 102 432 160 432 C218 432 262 388 262 318 V126 C262 68 222 28 160 28 Z"
          fill="url(#mouseBody)"
          stroke="var(--color-border-strong)"
          strokeWidth="3"
        />

        {/* left button */}
        <path
          d="M160 34 C110 34 72 69 66 120 V210 H160 V34 Z"
          fill={active.left ? activeFill : base}
          stroke={active.left ? activeStroke : stroke}
          strokeWidth="2.5"
          className="transition-[fill,stroke,transform] duration-150"
        />
        {/* right button */}
        <path
          d="M160 34 C210 34 248 69 254 120 V210 H160 V34 Z"
          fill={active.right ? activeFill : base}
          stroke={active.right ? activeStroke : stroke}
          strokeWidth="2.5"
          className="transition-[fill,stroke,transform] duration-150"
        />
        {/* middle divider */}
        <rect x="156" y="34" width="8" height="176" fill="var(--color-bg-inset)" />

        {/* scroll wheel */}
        <rect
          x="142"
          y="92"
          width="36"
          height="74"
          rx="18"
          fill={active.middle ? 'var(--color-accent-border)' : 'var(--color-bg-inset)'}
          stroke={active.middle ? activeStroke : 'var(--color-border-strong)'}
          strokeWidth="2.5"
          className="transition-[fill,stroke,transform] duration-150"
        />
        <rect x="156" y="108" width="8" height="18" rx="4" fill={active.middle ? 'var(--color-accent-ink)' : 'var(--color-subtle)'} />

        {/* side buttons */}
        <rect
          x="43"
          y="220"
          width="22"
          height="52"
          rx="8"
          fill={active.side2 ? activeFill : 'var(--color-bg-elev-2)'}
          stroke={active.side2 ? activeStroke : 'var(--color-border-strong)'}
          strokeWidth="2"
          className="transition-[fill,stroke,transform] duration-150"
        />
        <rect
          x="43"
          y="282"
          width="22"
          height="52"
          rx="8"
          fill={active.side1 ? activeFill : 'var(--color-bg-elev-2)'}
          stroke={active.side1 ? activeStroke : 'var(--color-border-strong)'}
          strokeWidth="2"
          className="transition-[fill,stroke,transform] duration-150"
        />

        {/* labels/counts */}
        <text x="110" y="150" textAnchor="middle" fill={active.left ? 'var(--color-accent-ink)' : 'var(--color-muted)'} fontSize="14" fontWeight="600">L</text>
        <text x="110" y="172" textAnchor="middle" fill="var(--color-subtle)" fontSize="12">{counts.left}</text>

        <text x="210" y="150" textAnchor="middle" fill={active.right ? 'var(--color-accent-ink)' : 'var(--color-muted)'} fontSize="14" fontWeight="600">R</text>
        <text x="210" y="172" textAnchor="middle" fill="var(--color-subtle)" fontSize="12">{counts.right}</text>

        <text x="160" y="196" textAnchor="middle" fill={active.middle ? 'var(--color-accent-ink)' : 'var(--color-muted)'} fontSize="12" fontWeight="600">M {counts.middle}</text>

        <text x="24" y="252" textAnchor="middle" fill={active.side2 ? 'var(--color-accent-ink)' : 'var(--color-subtle)'} fontSize="10" fontWeight="600">S2</text>
        <text x="24" y="266" textAnchor="middle" fill="var(--color-subtle)" fontSize="10">{counts.side2}</text>
        <text x="24" y="314" textAnchor="middle" fill={active.side1 ? 'var(--color-accent-ink)' : 'var(--color-subtle)'} fontSize="10" fontWeight="600">S1</text>
        <text x="24" y="328" textAnchor="middle" fill="var(--color-subtle)" fontSize="10">{counts.side1}</text>
      </svg>

      <div className="mt-3 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl border border-border bg-bg-inset px-3 py-2">
          <div className="label-mono text-subtle">Scroll up</div>
          <div className="text-sm font-semibold tabular-nums text-text">{scrollCounts.up}</div>
        </div>
        <div className="rounded-xl border border-border bg-bg-inset px-3 py-2">
          <div className="label-mono text-subtle">Scroll down</div>
          <div className="text-sm font-semibold tabular-nums text-text">{scrollCounts.down}</div>
        </div>
      </div>
    
    </div>
  )
}

export default function ButtonTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [buttonStates, setButtonStates] = useState<Record<MouseButton, boolean>>({
    left: false, right: false, middle: false, side1: false, side2: false,
  })
  const [counts, setCounts] = useState<Record<MouseButton, number>>({
    left: 0, right: 0, middle: 0, side1: 0, side2: 0,
  })
  const [scrollCounts, setScrollCounts] = useState({ up: 0, down: 0 })
  const [log, setLog] = useState<LogEntry[]>([{ id: 0, text: 'Ready. Start the test to capture button events.', time: '', kind: 'system' }])
  const logIdRef = useRef(1)

  const stopTest = useCallback(() => setIsRunning(false), [])
  const { confirm, dialog: confirmDialog } = useConfirm()
  useEscapeKey(isRunning, stopTest)

  const pushLog = (text: string, kind: LogEntry['kind']) => {
    const time = new Intl.DateTimeFormat(undefined, { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date())
    const id = logIdRef.current++
    setLog((prev) => [{ id, text, time, kind }, ...prev].slice(0, 40))
  }

  useEffect(() => {
    if (!isRunning) return

    const getButtonNameFromPointer = (button: number): MouseButton => {
      switch (button) {
        case 0: return 'left'
        case 2: return 'right'
        case 1: return 'middle'
        case 3: return 'side1'
        case 4: return 'side2'
        default: return 'left'
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (![0, 1, 2, 3, 4].includes(event.button)) return
      if (!isTrackablePointerEvent(event)) return
      const name = getButtonNameFromPointer(event.button)
      setButtonStates((prev) => ({ ...prev, [name]: true }))
      setCounts((prev) => ({ ...prev, [name]: prev[name] + 1 }))
      pushLog(`${name.toUpperCase()} pressed`, 'down')
    }

    const handlePointerUp = (event: PointerEvent) => {
      const name = getButtonNameFromPointer(event.button)
      // always clear visual state, even when released over a control
      setButtonStates((prev) => (prev[name] ? { ...prev, [name]: false } : prev))
      if (!isTrackablePointerEvent(event)) return
      pushLog(`${name.toUpperCase()} released`, 'up')
    }

    const handlePointerCancel = () => {
      setButtonStates({ left: false, right: false, middle: false, side1: false, side2: false })
    }

    const handleWheel = (event: WheelEvent) => {
      if (isAppChromeTarget(event.target)) return
      if (event.target instanceof Element && event.target.closest('[data-scroll-ignore]')) return
      if (event.deltaY < 0) {
        setScrollCounts((prev) => ({ ...prev, up: prev.up + 1 }))
        pushLog('SCROLL up', 'down')
      } else if (event.deltaY > 0) {
        setScrollCounts((prev) => ({ ...prev, down: prev.down + 1 }))
        pushLog('SCROLL down', 'down')
      }
    }

    // never let the browser right-click menu interrupt testing
    const preventContextMenu = (event: MouseEvent) => event.preventDefault()

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerCancel)
    window.addEventListener('wheel', handleWheel, { passive: true })
    window.addEventListener('contextmenu', preventContextMenu)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerCancel)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('contextmenu', preventContextMenu)
    }
  }, [isRunning])

  const startTest = () => {
    setButtonStates({ left: false, right: false, middle: false, side1: false, side2: false })
    setCounts({ left: 0, right: 0, middle: 0, side1: 0, side2: 0 })
    setScrollCounts({ up: 0, down: 0 })
    setLog([{ id: logIdRef.current++, text: 'Listening for button and scroll events.', time: '', kind: 'system' }])
    setIsRunning(true)
  }

  const resetTest = async () => {
    if (!(await confirm({ title: 'Reset Button Test?', description: 'This clears button counts, scroll counts, and the event log.', confirmLabel: 'Reset', tone: 'danger' }))) return
    setIsRunning(false)
    setButtonStates({ left: false, right: false, middle: false, side1: false, side2: false })
    setCounts({ left: 0, right: 0, middle: 0, side1: 0, side2: 0 })
    setScrollCounts({ up: 0, down: 0 })
    setLog([{ id: logIdRef.current++, text: 'Test reset.', time: '', kind: 'system' }])
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Buttons"
        title="Button Test"
        description="Press any button or scroll the wheel. The mouse lights up in real time to confirm every input registers."
      />

      <div data-test-controls className="flex flex-wrap items-center gap-3">
        {!isRunning ? (
          <Button variant="primary" onClick={startTest} icon={<Play size={16} />}>
            Start
          </Button>
        ) : (
          <Button variant="secondary" onClick={stopTest} icon={<Square size={15} />}>
            Stop <kbd className="ml-1">Esc</kbd>
          </Button>
        )}
        <Button variant="ghost" onClick={resetTest} icon={<RotateCcw size={16} />}>
          Reset
        </Button>
        <div className="ml-auto">
          <StatusPill tone={isRunning ? 'accent' : 'neutral'} dot pulse={isRunning}>
            {isRunning ? 'Listening' : 'Ready'}
          </StatusPill>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <SectionLabel className="mb-5">Interactive mouse</SectionLabel>
          <MouseVisual active={buttonStates} counts={counts} scrollCounts={scrollCounts} />
        </Card>

        <div className="space-y-4">
          <Card>
            <SectionLabel className="mb-4">Press counts</SectionLabel>
            <div className="space-y-2">
              {BUTTONS.map(({ id, label }) => (
                <div key={id} className="flex items-center justify-between rounded-xl border border-border bg-bg-inset px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full transition-colors duration-150 ${buttonStates[id] ? 'bg-accent shadow-[0_0_0_4px_var(--color-accent-soft)]' : 'bg-border-strong'}`}
                    />
                    <span className="text-sm text-text">{label}</span>
                  </div>
                  <span className="text-sm font-medium tabular-nums text-text" aria-live="polite">{counts[id]}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card padded={false} className="p-4">
            <SectionLabel className="mb-3">Event log</SectionLabel>
            <div data-scroll-ignore className="max-h-52 space-y-1.5 overflow-auto pr-1">
              {log.map((entry) => (
                <div key={entry.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-xs">
                  <span className="w-16 shrink-0 tabular-nums text-subtle">{entry.time || '—'}</span>
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      entry.kind === 'down' ? 'bg-accent' : entry.kind === 'up' ? 'bg-subtle' : 'bg-border-strong'
                    }`}
                  />
                  <span className={entry.kind === 'down' ? 'text-text' : 'text-muted'}>{entry.text}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    {confirmDialog}
    </div>
  )
}
