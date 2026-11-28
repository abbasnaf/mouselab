import { useState, useEffect, useRef } from 'react'
import type { MouseButton } from '../../types/mouse'
import { Play, RotateCcw, Square } from 'lucide-react'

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

export default function ButtonTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [buttonStates, setButtonStates] = useState<Record<MouseButton, boolean>>({
    left: false, right: false, middle: false, side1: false, side2: false,
  })
  const [counts, setCounts] = useState<Record<MouseButton, number>>({
    left: 0, right: 0, middle: 0, side1: 0, side2: 0,
  })
  const [log, setLog] = useState<LogEntry[]>([{ id: 0, text: 'Ready. Start the test to capture button events.', time: '', kind: 'system' }])
  const logIdRef = useRef(1)

  const pushLog = (text: string, kind: LogEntry['kind']) => {
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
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
      const name = getButtonNameFromPointer(event.button)
      setButtonStates((prev) => ({ ...prev, [name]: true }))
      setCounts((prev) => ({ ...prev, [name]: prev[name] + 1 }))
      pushLog(`${name.toUpperCase()} pressed`, 'down')
    }

    const handlePointerUp = (event: PointerEvent) => {
      const name = getButtonNameFromPointer(event.button)
      setButtonStates((prev) => ({ ...prev, [name]: false }))
      pushLog(`${name.toUpperCase()} released`, 'up')
    }

    const preventContextMenu = (event: MouseEvent) => event.preventDefault()

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('contextmenu', preventContextMenu)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('contextmenu', preventContextMenu)
    }
  }, [isRunning])

  const startTest = () => {
    setButtonStates({ left: false, right: false, middle: false, side1: false, side2: false })
    setCounts({ left: 0, right: 0, middle: 0, side1: 0, side2: 0 })
    setLog([{ id: logIdRef.current++, text: 'Listening for button events.', time: '', kind: 'system' }])
    setIsRunning(true)
  }

  const resetTest = () => {
    setIsRunning(false)
    setButtonStates({ left: false, right: false, middle: false, side1: false, side2: false })
    setCounts({ left: 0, right: 0, middle: 0, side1: 0, side2: 0 })
    setLog([{ id: logIdRef.current++, text: 'Test reset.', time: '', kind: 'system' }])
  }

  const buttonClass = (name: MouseButton) => {
    const pressed = buttonStates[name]
    return `transition-all duration-150 border ${
      pressed
        ? 'bg-[rgba(220,38,38,0.18)] border-[rgba(220,38,38,0.55)] text-[#ef4444] shadow-[0_0_0_4px_rgba(220,38,38,0.08)] scale-[0.98]'
        : 'bg-[#161616] border-[#2d2d2d] text-[#888] hover:border-[#3a3a3a]'
    }`
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc2626]">Buttons</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Button Test</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#949494]">
          Verify that every mouse button registers correctly. Start the test, then press buttons anywhere on the page.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {!isRunning ? (
          <button onClick={startTest} className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#ef4444]">
            <Play size={16} /> Start
          </button>
        ) : (
          <button onClick={() => setIsRunning(false)} className="inline-flex items-center gap-2 rounded-lg border border-[#333] bg-[#181818] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1f1f1f]">
            <Square size={15} /> Stop
          </button>
        )}
        <button onClick={resetTest} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm font-medium text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <RotateCcw size={16} /> Reset
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-xl border border-[#222] bg-[#111] p-6">
          <h3 className="mb-5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#888]">Button map</h3>
          <div className="mx-auto max-w-xs space-y-3">
            <div className="flex justify-center gap-3">
              <div className={`flex h-10 w-20 items-center justify-center rounded-lg text-xs font-medium ${buttonClass('side1')}`}>Side 1</div>
              <div className={`flex h-10 w-20 items-center justify-center rounded-lg text-xs font-medium ${buttonClass('side2')}`}>Side 2</div>
            </div>
            <div className="flex justify-center">
              <div className={`flex h-12 w-20 items-center justify-center rounded-full text-xs font-medium ${buttonClass('middle')}`}>Middle</div>
            </div>
            <div className="grid grid-cols-[1fr_0.45fr_1fr] gap-3">
              <div className={`flex h-24 items-center justify-center rounded-2xl text-sm font-medium ${buttonClass('left')}`}>Left</div>
              <div className="rounded-2xl border border-[#222] bg-[#0d0d0d]" />
              <div className={`flex h-24 items-center justify-center rounded-2xl text-sm font-medium ${buttonClass('right')}`}>Right</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#222] bg-[#111] p-6">
          <h3 className="mb-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[#888]">Press counts</h3>
          <div className="space-y-2">
            {BUTTONS.map(({ id, label }) => (
              <div key={id} className="flex items-center justify-between rounded-lg border border-[#202020] bg-[#0f0f0f] px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className={`h-2 w-2 rounded-full transition-colors duration-150 ${buttonStates[id] ? 'bg-[#dc2626] shadow-[0_0_0_4px_rgba(220,38,38,0.15)]' : 'bg-[#333]'}`} />
                  <span className="text-sm text-[#d4d4d4]">{label}</span>
                </div>
                <span className="text-sm font-medium tabular-nums text-white">{counts[id]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111] p-4">
        <h3 className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#888]">Event log</h3>
        <div className="max-h-56 space-y-1.5 overflow-auto pr-1">
          {log.map((entry) => (
            <div key={entry.id} className="flex items-center gap-3 rounded-md px-2 py-1.5 text-xs">
              <span className="w-16 shrink-0 tabular-nums text-[#666]">{entry.time || '—'}</span>
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                entry.kind === 'down' ? 'bg-[#dc2626]' : entry.kind === 'up' ? 'bg-[#666]' : 'bg-[#444]'
              }`} />
              <span className={entry.kind === 'down' ? 'text-[#f5f5f5]' : 'text-[#999]'}>{entry.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}