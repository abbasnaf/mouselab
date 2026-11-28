export type TestType =
  | 'overview'
  | 'polling-rate'
  | 'click-test'
  | 'double-click'
  | 'button-test'
  | 'movement'
  | 'dpi'
  | 'scroll'
  | 'drag'
  | 'input-monitor'

export type MouseButton = 'left' | 'right' | 'middle' | 'side1' | 'side2'

export interface DragData {
  active: boolean
  startTimestamp: number
  endTimestamp: number
  holdDurationMs: number
  dragDistancePx: number
  totalDrags: number
}

export interface InputEventData {
  type: string
  timestamp: number
  pointerType: 'mouse' | 'touch'
  buttonsPressed: MouseButton[]
  button: MouseButton | null
  x: number
  y: number
  movementX: number
  movementY: number
  intervalMs?: number
}