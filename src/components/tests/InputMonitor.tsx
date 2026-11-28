import { useState, useEffect } from 'react'
import type { InputEventData, MouseButton } from '../../types/mouse'
import { Download, Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'

type EventType = 'pointermove' | 'click' | 'dblclick' | 'wheel' | 'contextmenu' | 'auxclick' | 'pointerdown' | 'pointerup'

const MAX_EVENTS = 60

function buttonNumberToName(button: number): MouseButton {
  switch (button) {
    case 0: return 'left'
    case 1: return 'middle'
    case 2: return 'right'
    case 3: return 'side1'
    case 4: return 'side2'
    default: return 'left'
  }
}

export default function InputMonitor() {
  const [isRunning, setIsRunning] = useState(false)
  const [eventHistory, setEventHistory] = useState<InputEventData[]>([])
  const [filterType, setFilterType] = useState<EventType | 'all'>('all')

  useEffect(() => {
    if (!isRunning) return

    const pushEvent = (eventType: EventType, e: MouseEvent) => {
      if ('pointerType' in e && (e as PointerEvent).pointerType && (e as PointerEvent).pointerType !== 'mouse') return
      const button = buttonNumberToName(e.button)
      const data: InputEventData = {
        type: eventType,
        timestamp: performance.now(),
        pointerType: 'mouse',
        buttonsPressed: ['pointerdown', 'pointerup', 'click', 'dblclick', 'auxclick'].includes(eventType) ? [button] : [],
        button: ['pointerdown', 'pointerup', 'click', 'dblclick', 'auxclick'].includes(eventType) ? button : null,
        x: Math.round(e.clientX),
        y: Math.round(e.clientY),
        movementX: Math.round((e as PointerEvent).movementX || 0),
        movementY: Math.round((e as PointerEvent).movementY || 0),
      }
      setEventHistory((prev) => [...prev, data].slice(-MAX_EVENTS))
    }

    const onPointerDown = (e: PointerEvent) => pushEvent('pointerdown', e)
    const onPointerMove = (e: PointerEvent) => pushEvent('pointermove', e)
    const onPointerUp = (e: PointerEvent) => pushEvent('pointerup', e)
    const onWheel = (e: WheelEvent) => pushEvent('wheel', e as unknown as MouseEvent)
    const onClick = (e: MouseEvent) => pushEvent('click', e)
    const onDblClick = (e: MouseEvent) => pushEvent('dblclick', e)
    const onContextMenu = (e: MouseEvent) => pushEvent('contextmenu', e)
    const onAuxClick = (e: MouseEvent) => pushEvent('auxclick', e)

    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('click', onClick)
    window.addEventListener('dblclick', onDblClick)
    window.addEventListener('contextmenu', onContextMenu)
    window.addEventListener('auxclick', onAuxClick)

    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('click', onClick)
      window.removeEventListener('dblclick', onDblClick)
      window.removeEventListener('contextmenu', onContextMenu)
      window.removeEventListener('auxclick', onAuxClick)
    }
  }, [isRunning])

  const filteredEvents = filterType === 'all' ? eventHistory : eventHistory.filter((e) => e.type === filterType)
  const last = eventHistory[eventHistory.length - 1]

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(eventHistory, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mouselab-events-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportCSV = () => {
    const header = 'type,timestamp,x,y,movementX,movementY,button'
    const rows = eventHistory.map((e) => [e.type, e.timestamp, e.x, e.y, e.movementX, e.movementY, e.button ?? ''].join(','))
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mouselab-events-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc2626]">Raw Events</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Input Monitor</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-[#949494]">
          Inspect raw mouse events in real time. Useful for debugging button behavior, movement, and scroll events.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!isRunning ? (
          <button onClick={() => { setEventHistory([]); setIsRunning(true) }} className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:bg-[#ef4444]">
            <Play size={16} /> Start
          </button>
        ) : (
          <button onClick={() => setIsRunning(false)} className="inline-flex items-center gap-2 rounded-lg border border-[#333] bg-[#181818] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1f1f1f]">
            <Pause size={16} /> Stop
          </button>
        )}

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as EventType | 'all')}
          className="rounded-lg border border-[#2a2a2a] bg-[#111] px-3 py-2.5 text-sm text-[#d4d4d4] outline-none transition-colors focus:border-[#444]"
        >
          <option value="all">All events</option>
          <option value="pointermove">Pointer move</option>
          <option value="pointerdown">Pointer down</option>
          <option value="pointerup">Pointer up</option>
          <option value="click">Click</option>
          <option value="dblclick">Double click</option>
          <option value="wheel">Wheel</option>
          <option value="contextmenu">Context menu</option>
          <option value="auxclick">Aux click</option>
        </select>

        <button onClick={exportCSV} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <Download size={15} /> CSV
        </button>
        <button onClick={exportJSON} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <Download size={15} /> JSON
        </button>
        <button onClick={() => { setIsRunning(false); setEventHistory([]) }} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] px-4 py-2.5 text-sm text-[#bdbdbd] transition-colors hover:border-[#3a3a3a] hover:text-white">
          <RotateCcw size={15} /> Reset
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Captured" value={eventHistory.length} accent={eventHistory.length > 0} />
        <MetricCard label="Visible" value={filteredEvents.length} />
        <MetricCard label="Last X/Y" value={last ? `${last.x}, ${last.y}` : '—'} />
        <MetricCard label="Last Delta" value={last ? `${last.movementX}, ${last.movementY}` : '—'} />
      </div>

      <div className="rounded-xl border border-[#222] bg-[#111]">
        <div className="border-b border-[#222] px-4 py-3">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#888]">Event stream</h3>
        </div>
        <div className="max-h-[480px] overflow-auto p-2">
          {filteredEvents.length === 0 ? (
            <p className="px-2 py-8 text-center text-sm text-[#666]">No events to display.</p>
          ) : (
            <div className="space-y-1">
              {filteredEvents.slice().reverse().map((event, idx) => (
                <div key={`${event.timestamp}-${idx}`} className="grid grid-cols-[110px_120px_1fr] gap-3 rounded-md px-3 py-2 text-xs transition-colors hover:bg-[#161616] sm:grid-cols-[110px_130px_100px_1fr]">
                  <span className="tabular-nums text-[#666]">{event.timestamp.toFixed(0)} ms</span>
                  <span className={`font-medium ${event.type.includes('click') || event.type === 'pointerdown' ? 'text-[#ef4444]' : 'text-[#d4d4d4]'}`}>
                    {event.type}
                  </span>
                  <span className="hidden tabular-nums text-[#888] sm:block">{event.x},{event.y}</span>
                  <span className="truncate text-[#777]">
                    {event.button ? `btn:${event.button}` : `dx:${event.movementX} dy:${event.movementY}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}