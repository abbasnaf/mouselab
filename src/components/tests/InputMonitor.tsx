import { useCallback, useEffect, useState } from 'react'
import type { InputEventData, MouseButton } from '../../types/mouse'
import { Download, Pause, Play, RotateCcw } from 'lucide-react'
import { MetricCard } from '../ui/MetricCard'
import { Button } from '../ui/Button'
import { Card, SectionLabel } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { PageHeader } from '../ui/PageHeader'
import { StatusPill } from '../ui/StatusPill'
import { useEscapeKey } from '../../hooks/useEscapeKey'
import { useConfirm } from '../../hooks/useConfirm'

type EventType = 'pointermove' | 'click' | 'dblclick' | 'wheel' | 'contextmenu' | 'auxclick' | 'pointerdown' | 'pointerup'

const MAX_EVENTS = 50

/** Mouse-button events vs. mouse-movement events */
const BUTTON_EVENT_TYPES = ['pointerdown', 'pointerup', 'click', 'dblclick', 'auxclick', 'contextmenu'] as const
const MOVEMENT_EVENT_TYPES = ['pointermove', 'wheel'] as const

function isButtonEvent(type: string): boolean {
  return (BUTTON_EVENT_TYPES as readonly string[]).includes(type)
}
function isMovementEvent(type: string): boolean {
  return (MOVEMENT_EVENT_TYPES as readonly string[]).includes(type)
}

const EVENT_FILTERS: { value: EventType | 'all'; label: string }[] = [
  { value: 'all', label: 'All Events' },
  { value: 'pointermove', label: 'Pointer Move' },
  { value: 'pointerdown', label: 'Pointer Down' },
  { value: 'pointerup', label: 'Pointer Up' },
  { value: 'click', label: 'Click' },
  { value: 'dblclick', label: 'Double Click' },
  { value: 'wheel', label: 'Wheel' },
  { value: 'contextmenu', label: 'Context Menu' },
  { value: 'auxclick', label: 'Aux Click' },
]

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

function EventRow({ event }: { event: InputEventData }) {
  return (
    <div className="grid grid-cols-[110px_120px_1fr] gap-3 rounded-lg px-3 py-2 text-xs transition-colors hover:bg-bg-elev-2 sm:grid-cols-[110px_130px_100px_1fr]">
      <span className="tabular-nums text-subtle">{event.timestamp.toFixed(0)}{'\u00A0'}ms</span>
      <span className={`font-medium ${event.type.includes('click') || event.type === 'pointerdown' ? 'text-accent' : 'text-text'}`}>
        {event.type}
      </span>
      <span className="hidden tabular-nums text-muted sm:block">{event.x},{event.y}</span>
      <span className="truncate text-subtle">
        {event.button ? `btn:${event.button}` : `dx:${event.movementX} dy:${event.movementY}`}
      </span>
    </div>
  )
}

function EventStream({ title, events, emptyLabel }: { title: string; events: InputEventData[]; emptyLabel: string }) {
  return (
    <Card padded={false}>
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <SectionLabel>{title}</SectionLabel>
        <span className="text-xs tabular-nums text-subtle">{events.length}</span>
      </div>
      <div data-scroll-ignore className="max-h-[420px] overflow-auto p-2" style={{ contentVisibility: 'auto' }}>
        {events.length === 0 ? (
          <EmptyState title="No Events to Display" description={emptyLabel} />
        ) : (
          <div className="space-y-1">
            {events.slice().reverse().map((event, idx) => (
              <EventRow key={`${event.timestamp}-${idx}`} event={event} />
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}

export default function InputMonitor() {
  const [isRunning, setIsRunning] = useState(false)
  const [eventHistory, setEventHistory] = useState<InputEventData[]>([])
  const [filterType, setFilterType] = useState<EventType | 'all'>('all')

  const stopTest = useCallback(() => setIsRunning(false), [])
  const { confirm, dialog: confirmDialog } = useConfirm()
  useEscapeKey(isRunning, stopTest)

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
  // two separate streams: mouse buttons vs. mouse movements
  const buttonEvents = filteredEvents.filter((e) => isButtonEvent(e.type))
  const movementEvents = filteredEvents.filter((e) => isMovementEvent(e.type))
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

  const resetTest = async () => {
    if (!(await confirm({ title: 'Reset Input Monitor?', description: 'This clears all captured events.', confirmLabel: 'Reset', tone: 'danger' }))) return
    setIsRunning(false)
    setEventHistory([])
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Raw Events"
        title="Input Monitor"
        description="Inspect raw mouse events in real time for debugging buttons, movement, and scrolling. Two streams: mouse buttons and mouse movements."
      />

      <div data-test-controls className="flex flex-wrap items-center gap-3">
        {!isRunning ? (
          <Button variant="primary" onClick={() => { setEventHistory([]); setIsRunning(true) }} icon={<Play size={16} />}>
            Start
          </Button>
        ) : (
          <Button variant="secondary" onClick={stopTest} icon={<Pause size={16} />}>
            Stop <kbd className="ml-1">Esc</kbd>
          </Button>
        )}

        <label className="sr-only" htmlFor="event-filter">Filter event type</label>
        <select
          id="event-filter"
          name="event-filter"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as EventType | 'all')}
          className="h-10 rounded-xl border border-border-strong bg-bg-elev px-3 text-sm text-text transition-colors hover:border-subtle"
        >
          {EVENT_FILTERS.map((filter) => (
            <option key={filter.value} value={filter.value}>{filter.label}</option>
          ))}
        </select>

        <Button variant="secondary" onClick={exportCSV} icon={<Download size={15} />} disabled={eventHistory.length === 0}>
          CSV
        </Button>
        <Button variant="secondary" onClick={exportJSON} icon={<Download size={15} />} disabled={eventHistory.length === 0}>
          JSON
        </Button>
        <Button variant="ghost" onClick={resetTest} icon={<RotateCcw size={15} />}>
          Reset
        </Button>

        <div className="ml-auto">
          <StatusPill tone={isRunning ? 'accent' : 'neutral'} dot pulse={isRunning}>
            {isRunning ? 'Capturing' : 'Paused'}
          </StatusPill>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Captured" value={eventHistory.length} accent={eventHistory.length > 0} />
        <MetricCard label="Visible" value={filteredEvents.length} />
        <MetricCard label="Last X/Y" value={last ? `${last.x}, ${last.y}` : '—'} />
        <MetricCard label="Last Delta" value={last ? `${last.movementX}, ${last.movementY}` : '—'} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <EventStream
          title="Mouse Buttons"
          events={buttonEvents}
          emptyLabel={isRunning ? 'Press or release a mouse button to capture events.' : 'Start the monitor to capture button events.'}
        />
        <EventStream
          title="Mouse Movements"
          events={movementEvents}
          emptyLabel={isRunning ? 'Move your mouse or scroll to capture events.' : 'Start the monitor to capture movement events.'}
        />
      </div>

      {confirmDialog}
    </div>
  )
}
