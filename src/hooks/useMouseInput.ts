import { useEffect, useRef, useCallback, useState } from 'react'
import type {
  MouseButton,
  InputEventData,
  GlobalMouseState,
  PollingData,
  DragData,
  ScrollData
} from '../types/mouse'

// Button states
interface ButtonStates {
  left: boolean
  right: boolean
  middle: boolean
  side1: boolean
  side2: boolean
}

// Types for event handling
type MouseEventMap = 'pointerdown' | 'pointerup' | 'pointercancel' | 'wheel' | 'click' | 'dblclick'
type PollingAction = 'start' | 'stop'

interface MouseEventData {
  type: string
  timestamp: number
  pointerType: 'mouse'
  buttonsPressed: MouseButton[]
  button: MouseButton | null
  x: number
  y: number
  movementX?: number
  movementY?: number
}

// Helper to convert button number to name
function buttonForMouseButtons(button: number): MouseButton {
  switch (button) {
    case 0: return 'left'
    case 2: return 'right'
    case 1: return 'middle'
    default: return 'side1' // Side buttons are mapped to side1
  }
}

/**
 * Mouse input tracking hook
 * Handles pointer events and maintains global mouse state
 */
export function useMouseInput(
  enabled: boolean = true,
  onMovement?: (data: MovementEventData) => void,
  onClick?: (data: ButtonEventData) => void,
  onScroll?: (data: ScrollData) => void,
  onDrag?: (data: DragData) => void
): {
  isTracking: boolean
  stats: GlobalMouseState['stats']
  buttonStates: ButtonStates
  lastEvent: InputEventData | null
  movementX: number
  movementY: number
  pointerPosition: { x: number; y: number }
  eventHistory: InputEventData[]
  pollingRate: PollingData
} {
  const stateRef = useRef<GlobalMouseState>({
    isTracking: false,
    stats: {
      totalClicks: 0,
      leftClicks: 0,
      rightClicks: 0,
      middleClicks: 0,
      doubleClicks: 0,
      totalScrolls: 0,
      totalScrollUp: 0,
      totalScrollDown: 0,
      movementEvents: 0,
      pollingRateEstimate: 500,
      distanceTraveledPx: 0,
      totalDragDistancePx: 0,
    },
    recentEvents: [],
    lastEvent: null,
    buttonStates: { left: false, right: false, middle: false, side1: false, side2: false },
    movementX: 0,
    movementY: 0,
    pointerPosition: { x: 0, y: 0 },
    eventHistory: [],
    pollingRate: {
      currentEstimate: 500,
      averageEstimate: 500,
      maxEstimate: 500,
      minEstimate: 500,
      samples: 0,
      intervalBuffer: []
    }
  })

  // Use a stable ref for state access (avoid triggering re-renders)
  const [isTracking, setIsTracking] = useState(false)
  const [pollingRate, setPollingRate] = useState({ ...stateRef.current.pollingRate })

  let lastMovementTimestamp = -50 // Initial value to detect first movement

  // Pointer event handlers
  const handlePointerDown = useCallback((event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    if (!enabled) return

    const timestamp = performance.now()

    // Handle polling rate estimation on move events
    const intervalMs = lastMovementTimestamp >= 0
      ? Math.max(1, timestamp - lastMovementTimestamp)
      : 0
    lastMovementTimestamp = timestamp

    stateRef.current.pollingRate.intervalBuffer.push(intervalMs)

    // Update button states on pointer down
    if (event.button !== undefined) {
      const buttonName = buttonForMouseButtons(event.button)
      stateRef.current.buttonStates[buttonName] = true
      stateRef.current.buttonStates[event.button as any] = true
    }

    // Create event data for monitoring
    const eventData: InputEventData = {
      type: 'pointerdown',
      timestamp,
      pointerType: 'mouse',
      buttonsPressed: Object.entries(stateRef.current.buttonStates)
        .filter(([_, val]: [string, boolean]) => val) as MouseButton[],
      button: event.button ? (buttonForMouseButtons(event.button) as MouseButton | null) : null,
      x: event.clientX,
      y: event.clientY,
      movementX: event.movementX ?? 0,
      movementY: event.movementY ?? 0
    }

    stateRef.current.eventHistory.push(eventData)
    stateRef.current.lastEvent = eventData

    // Limit history size
    if (stateRef.current.eventHistory.length > 500) {
      stateRef.current.eventHistory.shift()
    }

    onClick && onClick({ ...eventData as ButtonEventData })

    // Update pointer position for display
    setPointerPos(event.clientX, event.clientY)

  }, [enabled, onClick])

  const handlePointerMove = useCallback((event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    if (!enabled) return

    const timestamp = performance.now()

    // Calculate movement deltas
    const movementX = event.movementX ?? 0
    const movementY = event.movementY ?? 0

    stateRef.current.movementX += movementX
    stateRef.current.movementY += movementY
    stateRef.current.distanceTraveledPx += Math.sqrt(movementX * movementX + movementY * movementY)

    // Store last known position for polling rate calculation
    stateRef.current.pointerPosition = { x: event.clientX, y: event.clientY }

    // Handle polling rate estimation using timestamps between movements
    const intervalMs = Math.max(1, timestamp - lastMovementTimestamp)
    lastMovementTimestamp = timestamp

    stateRef.current.pollingRate.intervalBuffer.push(intervalMs)

    // Calculate estimated polling rate from median interval
    if (stateRef.current.pollingRate.intervalBuffer.length > 0) {
      const intervals = stateRef.current.pollingRate.intervalBuffer
      const uniqueIntervals = Array.from(new Set(intervals.map(Math.floor)))

      // Use median for more robust estimation
      if (uniqueIntervals.length >= 1) {
        const sorted = [...uniqueIntervals].sort((a, b) => a - b)
        const idx = Math.floor(sorted.length / 2)

        stateRef.current.pollingRate.currentEstimate = uniqueIntervals.length > 0
          ? Math.round(1000 / (sorted[idx] / 2)) // Double the interval for more accurate estimate
          : 500

        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length
        stateRef.current.pollingRate.averageEstimate = Math.round(1000 / (avgInterval / 3))

        stateRef.current.pollingRate.maxEstimate = uniqueIntervals[0] > 0 ? Math.round(1000 / uniqueIntervals[uniqueIntervals.length - 1]) : 500
        stateRef.current.pollingRate.minEstimate = uniqueIntervals.length > 0
          ? Math.round(1000 / uniqueIntervals[uniqueIntervals.length - 1])
          : 500
      }
    }

    // Track polling rate changes
    setPollingRate({ ...stateRef.current.pollingRate })

    // Update movement stats
    stateRef.current.movementEvents++
    stateRef.current.distanceTraveledPx += Math.sqrt(movementX * movementX + movementY * movementY)

    if (onMovement) {
      onMovement({
        movementX,
        movementY,
        timestamp,
        deltaX: event.deltaX ?? 0,
        deltaY: event.deltaY ?? 0
      })
    }

    // Handle drag detection via pointermove events
    if (onDrag) {
      const holdDuration = Math.round(timestamp - stateRef.current.lastDragStartTime)
      const dragDistance = Math.sqrt(movementX * movementX + movementY * movementY)

      // If button is held and we have significant movement, track as drag
      for (const btn in stateRef.current.buttonStates) {
        if (stateRef.current.buttonStates[btn as keyof typeof stateRef.current.buttonStates]) {
          onDrag({
            active: true,
            startTimestamp: stateRef.current.lastDragStartTime || 0,
            endTimestamp: timestamp,
            holdDurationMs: holdDuration > 20 ? Math.max(1, holdDuration) : holdDuration,
            dragDistancePx: Math.max(1, dragDistance),
            totalDrags: (stateRef.current.totalDragDistancePx + dragDistance) / 100,
            maxHoldDurationMs: Math.max(stateRef.current.lastDragStartTime || 0, holdDuration)
          })
        }
      }
    }

  }, [enabled, onMovement, onDrag])

  const handlePointerUp = useCallback((event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    if (!enabled) return

    // Reset button states
    stateRef.current.buttonStates[event.button] = false

    const buttonName = buttonForMouseButtons(event.button)
    stateRef.current.buttonStates[buttonName] = false

  }, [enabled])

  const handlePointercancel = useCallback((event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return

    stateRef.current.buttonStates[event.button as number] = false
  }, [])

  // Start tracking when enabled is true and a test is active
  useEffect(() => {
    if (!enabled) return

    const startTracking = () => {
      stateRef.current.isTracking = true
      setIsTracking(true)
    }

    const stopTracking = () => {
      stateRef.current.isTracking = false
      setIsTracking(false)
      // Clear the interval buffer
      stateRef.current.pollingRate.intervalBuffer = []
      setPollingRate({ ...stateRef.current.pollingRate })
    }

    startTracking()

    return () => {
      stopTracking()
      // Remove all handlers on unmount
      if (typeof window !== 'undefined') {
        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerdown', handlePointerDown)
        window.removeEventListener('pointerup', handlePointerUp)
        window.removeEventListener('pointercancel', handlePointercancel)
        window.removeEventListener('wheel', handleWheel)
      }
    }
  }, [enabled, handlePointerDown, handlePointerMove, handlePointerUp, handlePointercancel])

  // Polling rate updates via requestAnimationFrame for smooth UI
  useEffect(() => {
    let animationFrameId: number
    const updatePollingRate = () => {
      setPollingRate({ ...stateRef.current.pollingRate })
      animationFrameId = requestAnimationFrame(updatePollingRate)
    }
    animationFrameId = requestAnimationFrame(updatePollingRate)
    return () => cancelAnimationFrame(animationFrameId)
  }, [])

  const pointerPosRef = useRef({ x: 0, y: 0 })

  const setPointerPos = useCallback((x: number, y: number) => {
    pointerPosRef.current = { x, y }
    // Don't trigger state update - use ref for performance
  }, [])

  return {
    isTracking: stateRef.current.isTracking,
    stats: stateRef.current.stats,
    buttonStates: stateRef.current.buttonStates,
    lastEvent: stateRef.current.lastEvent || null,
    movementX: stateRef.current.movementX,
    movementY: stateRef.current.movementY,
    pointerPosition: { x: pointerPosRef.current.x, y: pointerPosRef.current.y },
    eventHistory: [...stateRef.current.eventHistory].slice(-100), // Last 100 events
    pollingRate: { ...stateRef.current.pollingRate }
  }
}

// Export the button helper function for use in other components
export function getButtonName(button: number): MouseButton {
  return buttonForMouseButtons(button)
}
