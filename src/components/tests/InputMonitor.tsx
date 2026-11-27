import React, { useState, useEffect, useRef, useCallback } from 'react'
import type { TestType, InputEventData as InputEventData, MouseButton } from '../../types/mouse'
import { Play, Pause, RefreshCw, Copy } from 'lucide-react'

type EventType = 'pointermove' | 'click' | 'dblclick' | 'wheel' | 'contextmenu' | 'auxclick' | 'pointerdown' | 'pointerup'

interface InputMonitorProps {}

export default function InputMonitor() {
  const [isRunning, setIsRunning] = useState(false)
  const [eventHistory, setEventHistory] = useState<InputEventData[]>([])
  const [filteredEvents, setFilteredEvents] = useState<InputEventData[]>([])
  const maxHistorySize = 50

  const filteredEventsRef = useRef<InputEventData[]>([])

  // Filter state
  const [filterType, setFilterType] = useState<EventType | 'all'>('all')

  // Event handlers using refs to avoid closure staleness issues
  const eventHandlersRef = useRef({
    onPointerDown: null as ((e: PointerEvent) => void) | null,
    onPointerMove: null as ((e: PointerEvent) => void) | null,
    onWheel: null as ((e: WheelEvent) => void) | null
  })

  // Create event handler that captures the current filter
  const createEventHandler = (eventType: EventType) => {
    return (e: Event) => {
      if (e.pointerType !== 'mouse') return

      const timestamp = performance.now()

      let eventData: InputEventData = {
        type: eventType,
        timestamp,
        pointerType: 'mouse',
        buttonsPressed: [],
        button: null,
        x: Math.round(e.clientX),
        y: Math.round(e.clientY),
        movementX: 0,
        movementY: 0
      }

      // Handle pointerdown events with movement data
      if (eventType === 'pointerdown' && e.movementX !== undefined) {
        eventData.movementX = Math.round(e.movementX)
        eventData.movementY = Math.round(e.movementY)
      }

      // Map button to name for various event types
      if (e.button !== undefined) {
        if (eventType === 'click' || eventType === 'pointerdown') {
          eventData.buttonsPressed.push(e.button === 0 ? 'left' : e.button === 2 ? 'right' : 'middle')
          const btnName = buttonNameToButton(e.button)
          if (btnName !== null) eventData.button = btnName
        } else if (eventType === 'auxclick') {
          eventData.buttonsPressed.push('side1')
          eventData.button = 'side1'
        }
      }

      // Track click intervals
      if (e.clicks > 0 || eventType === 'dblclick') {
        eventData.movementX = Math.round(e.movementX || 0)
        eventData.movementY = Math.round(e.movementY || 0)
      }

      setEventHistory(prev => {
        const newEvents = [...prev, eventData]
        if (newEvents.length > maxHistorySize) {
          newEvents.shift()
        }
        return newEvents.slice(-maxHistorySize)
      })
    }
  }

  useEffect(() => {
    // Filter events based on current filter state
    filteredEventsRef.current = eventHistory.filter(event => {
      if (filterType === 'all') return true
      return event.type === filterType
    })

    setFilteredEvents([...filteredEventsRef.current])
  }, [eventHistory, filterType])

  // Set up global event listeners for monitoring mode
  useEffect(() => {
    if (!isRunning) {
      eventHandlersRef.current.onPointerDown = null
      eventHandlersRef.current.onPointerMove = null
      return
    }

    // Create handlers that use the current filter state
    const handlePointerDown = createEventHandler('pointerdown')
    const handlePointerMove = createEventHandler('pointermove')
    const handleWheel = createEventHandler('wheel')
    const handleClick = createEventHandler('click')
    const handleDoubleClick = createEventHandler('dblclick')
    const handleContextMenu = (e: Event) => {
      setEventHistory(prev => {
        const newEvents = [...prev, {
          type: 'contextmenu',
          timestamp: performance.now(),
          pointerType: 'mouse',
          buttonsPressed: [],
          button: null,
          x: Math.round((e as any).clientX),
          y: Math.round((e as any).clientY)
        }]
        if (newEvents.length > maxHistorySize) newEvents.shift()
        return newEvents.slice(-maxHistorySize)
      })
    }
    const handleAuxClick = createEventHandler('auxclick')

    eventHandlersRef.current.onPointerDown = handlePointerDown
    eventHandlersRef.current.onPointerMove = handlePointerMove
    eventHandlersRef.current.onWheel = handleWheel
    window.addEventListener('click', handleClick, { passive: false })
    window.addEventListener('dblclick', handleDoubleClick, { passive: false })
    window.addEventListener('contextmenu', handleContextMenu, { passive: true })

    // Cleanup on unmount or when stopping monitoring
    return () => {
      eventHandlersRef.current.onPointerDown = null
      eventHandlersRef.current.onPointerMove = null
      eventHandlersRef.current.onWheel = null
      window.removeEventListener('click', handleClick)
      window.removeEventListener('dblclick', handleDoubleClick)
      window.removeEventListener('contextmenu', handleContextMenu)
    }
  }, [isRunning])

  const startMonitoring = () => {
    setIsRunning(true)
    setEventHistory([])
  }

  const stopMonitoring = () => {
    setIsRunning(false)
  }

  const resetMonitor = () => {
    setIsRunning(false)
    setEventHistory([])
    filteredEventsRef.current = []
    setFilteredEvents([])
  }

  const exportToCSV = () => {
    const csv = eventHistory.map(e =>
      `${e.type},${e.timestamp},${e.x},${e.y},${e.movementX},${e.movementY}`
    ).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mouselab-input-events-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportToJSON = () => {
    const dataStr = JSON.stringify(eventHistory, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mouselab-input-events-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Input Monitor</h2>
        <p className="text-gray-400">View raw mouse events in real-time for debugging and analysis.</p>
      </div>

      {!isRunning && (
        <button
          onClick={startMonitoring}
          className="px-6 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition-colors flex items-center gap-2"
        >
          <Play size={18} />
          Start Monitoring
        </button>
      )}

      {isRunning && (
        <div className="flex gap-3">
          <button
            onClick={stopMonitoring}
            className="px-6 py-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-colors flex items-center gap-2"
          >
            <Pause size={18} />
            Stop Monitoring
          </button>

          <div className="flex flex-col gap-2">
            <select
              value={filterType === 'all' ? '' : filterType}
              onChange={(e) => setFilterType(e.target.value as EventType | 'all')}
              className="px-3 py-1.5 rounded-md bg-slate-700/50 border border-gray-600 text-sm"
            >
              <option value="">All Events</option>
              <option value="pointermove">Pointer Move</option>
              <option value="click">Click</option>
              <option value="dblclick">Double Click</option>
              <option value="wheel">Wheel</option>
              <option value="contextmenu">Context Menu</option>
              <option value="auxclick">Aux Click</option>
            </select>

            <button onClick={exportToCSV} className="px-3 py-1.5 rounded-md bg-slate-700/50 border border-gray-600 text-xs hover:bg-slate-700 transition-colors">
              Export CSV
            </button>

            <button onClick={exportToJSON} className="px-3 py-1.5 rounded-md bg-slate-700/50 border border-gray-600 text-xs hover:bg-slate-700 transition-colors flex items-center gap-1">
              <Copy size={12} /> Export JSON
            </button>
          </div>

          <button onClick={resetMonitor} className="px-6 py-2 rounded-lg bg-slate-700/50 border border-white/10 text-gray-400 hover:bg-slate-700 transition-colors">
            <RefreshCw size={18} />
          </button>
        </div>
      )}

      {/* Event Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="Events" value={eventHistory.length} color="emerald" />
        <MetricCard label="Last Move X" value={eventHistory[0]?.movementX ?? 0} color="cyan" />
        <MetricCard label="Last Move Y" value={eventHistory[0]?.movementY ?? 0} color="amber" />
        <MetricCard label="Active Events" value={filteredEvents.length} color="purple" />
      </div>

      {/* Event Log */}
      <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5 max-h-[600px] overflow-auto">
        <h3 className="text-sm font-medium text-gray-400 mb-3">Event History</h3>

        {filteredEvents.map((event, idx) => (
          <div
            key={idx}
            className={`p-2 rounded mb-1 flex items-start gap-3 font-mono text-xs ${
              event.type === 'pointermove' ? 'bg-emerald-500/10 border border-emerald-500/20' :
              event.type.includes('click') ? 'bg-amber-500/10 border border-amber-500/20' :
              event.type === 'wheel' ? 'bg-cyan-500/10 border border-cyan-500/20' :
              'bg-gray-500/10 border border-gray-500/20'
            }`}
          >
            <span className="text-emerald-400 flex-shrink-0 w-6">
              {new Date(event.timestamp).toLocaleTimeString().split(' ')[0]}
            </span>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className={`px-1.5 py-0.5 rounded text-xs ${
                  event.type === 'pointermove' ? 'bg-emerald-500/30 text-emerald-400' :
                  event.type.includes('click') ? 'bg-amber-500/30 text-amber-400' :
                  event.type === 'wheel' ? 'bg-cyan-500/30 text-cyan-400' :
                  'bg-gray-500/30 text-gray-400'
                }`}>
                  {event.type}
                </span>
                <span className="text-gray-500">{Math.round(event.timestamp)}ms</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="text-gray-400">X: {event.x}</div>
                <div className="text-gray-400">Y: {event.y}</div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-gray-400">
                <div>Delta X: {event.movementX ?? 0}</div>
                <div>Delta Y: {event.movementY ?? 0}</div>
              </div>
              {event.button && (
                <div className="text-gray-400">Button: {event.button}</div>
              )}
            </div>
          </div>
        ))}

        {filteredEvents.length === 0 && (
          <p className="text-gray-500 py-4 text-center">No events to display</p>
        )}
      </div>

      <p className="text-xs text-gray-500">
        Note: MouseLab does not intercept system events. These are recorded events for reference only. Results are subject to browser limitations and OS behavior.
      </p>
    </div>
  )
}

function buttonNameToButton(name: MouseButton): MouseButton | null {
  if (name === 'side1' || name === 'side2') return 'left'
  return name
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
