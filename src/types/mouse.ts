/**
 * MouseLab - Professional Gaming Mouse Testing Suite
 * Types for all mouse testing functionality
 */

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
  | 'input-monitor';

export type TestStatus = 'idle' | 'running' | 'completed' | 'error';

/** Mouse button types */
export type MouseButton =
  | 'left'
  | 'right'
  | 'middle'
  | 'side1'
  | 'side2';

/** Button event data */
export interface ButtonEventData {
  id: MouseButton;
  eventType: 'pointerdown' | 'pointerup' | 'pointercancel' | 'click';
  timestamp: number;
  heldDuration?: number;
}

/** Movement event data */
export interface MovementEventData {
  movementX: number;
  movementY: number;
  timestamp: number;
  deltaX?: number;
  deltaY?: number;
}

/** Click test data */
export interface ClickData {
  clicks: number;
  leftClicks: number;
  rightClicks: number;
  middleClicks: number;
  lastIntervalMs?: number;
  intervals: number[];
  clickRate?: number; // clicks per second
  maxClickRate?: number;
}

/** Polling rate data */
export interface PollingData {
  currentEstimate: number; // Hz
  averageEstimate: number; // Hz
  maxEstimate: number; // Hz
  minEstimate: number; // Hz
  samples: number;
  intervalBuffer: number[]; // inter-event times in ms
}

/** DPI data */
export interface DpiData {
  estimatedDpi: number;
  movementPixels: number;
  physicalDistanceCm: number;
  confidence?: 'low' | 'medium' | 'high';
}

/** Scroll test data */
export interface ScrollData {
  events: number;
  upwardMovement: number;
  downwardMovement: number;
  maxDelta: number;
  avgDelta: number;
  currentDelta?: number;
}

/** Drag test data */
export interface DragData {
  active: boolean;
  startTimestamp: number;
  endTimestamp: number;
  holdDurationMs: number;
  dragDistancePx: number;
  totalDrags: number;
  maxHoldDurationMs?: number;
}

/** Input monitor data */
export interface InputEventData {
  type: string;
  timestamp: number;
  pointerType: 'mouse' | 'touch';
  buttonsPressed: MouseButton[];
  button: MouseButton | null;
  x: number;
  y: number;
  movementX: number;
  movementY: number;
  intervalMs?: number;
}

/** Combined mouse stats */
export interface MouseStats {
  totalClicks: number;
  leftClicks: number;
  rightClicks: number;
  middleClicks: number;
  doubleClicks: number;
  totalScrolls: number;
  totalScrollUp: number;
  totalScrollDown: number;
  movementEvents: number;
  pollingRateEstimate: number; // Hz
  distanceTraveledPx: number;
  totalDragDistancePx: number;
  scrollData?: ScrollData;
  clickData?: ClickData;
}

/** Test state */
export interface TestState {
  name: string;
  description: string;
  isActive: boolean;
  data?: any;
  timestamp: number;
}

/** Global mouse input state */
export interface GlobalMouseState {
  isTracking: boolean;
  stats: MouseStats;
  recentEvents: InputEventData[];
  lastEvent: InputEventData | null;
  buttonStates: Record<MouseButton, boolean>;
  movementX: number;
  movementY: number;
  pointerPosition: { x: number; y: number };
  eventHistory: InputEventData[];
  pollingRate: PollingData;
  dragState?: DragData;
}

// Global state refs (use outside React component lifecycle)
const globalMouseState = {} as GlobalMouseState;
export const globalMouseStateRef = useRef(globalMouseState);
