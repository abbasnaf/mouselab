/**
 * MouseLab - Calculation utilities for mouse testing
 */

import type { PollingData, ClickData } from '../types/mouse'

// Helper to calculate polling rate from interval buffer
export function calculatePollingRate(
  intervalBuffer: number[],
  excludeLargeIntervals?: boolean
): PollingData {
  const validIntervals = filterValidIntervals(intervalBuffer, excludeLargeIntervals)

  if (validIntervals.length === 0) {
    return {
      currentEstimate: 500,
      averageEstimate: 500,
      maxEstimate: 500,
      minEstimate: 500,
      samples: 0,
      intervalBuffer: []
    }
  }

  // Calculate mean and median intervals
  const sum = validIntervals.reduce((a, b) => a + b, 0)
  const meanInterval = sum / validIntervals.length

  // Median interval
  const sorted = [...validIntervals].sort((a, b) => a - b)
  const medianIdx = Math.floor(sorted.length / 2)
  const medianInterval = sorted[sorted.length - 1 > medianIdx ? medianIdx : sorted.length - 1]

  // Calculate polling rate estimates
  const currentEstimate = validIntervals.length > 0
    ? Math.round(1000 / (validIntervals.reduce((a, b) => a + b, 0) / validIntervals.length))
    : 500

  const avgEstimate = meanInterval > 0 ? Math.round(1000 / meanInterval) : 500
  const maxEstimate = sorted[0] > 0 ? Math.round(1000 / sorted[sorted.length - 1]) : 500
  const minEstimate = sorted[sorted.length - 1] > 0
    ? Math.round(1000 / sorted[sorted.length - 1])
    : 500

  return {
    currentEstimate,
    averageEstimate,
    maxEstimate,
    minEstimate,
    samples: validIntervals.length,
    intervalBuffer: validIntervals
  }
}

// Filter out unusually large intervals (> 20ms)
function filterValidIntervals(intervals: number[], excludeLarge?: boolean): number[] {
  return intervals.filter(interval => {
    if (excludeLarge && interval > 20) return false
    return true
  })
}

// Calculate click statistics
export function calculateClickStats(
  clicks: number,
  leftClicks: number,
  rightClicks: number,
  middleClicks: number
): ClickData {
  const intervals = [] as number[]

  return {
    clicks,
    leftClicks,
    rightClicks,
    middleClicks,
    intervals,
    clickRate: 'N/A',
    maxClickRate: 'N/A'
  }
}

// Calculate CPS (clicks per second) for time-based tests
export function calculateCPS(clicks: number, durationSeconds: number): number {
  if (durationSeconds <= 0) return 0
  return Math.round((clicks / durationSeconds) * 100) / 100
}

// Calculate confidence level based on sample count for polling rate
export function getConfidenceLevel(samples: number): 'low' | 'medium' | 'high' {
  if (samples < 20) return 'low'
  if (samples < 100) return 'medium'
  return 'high'
}

// Estimate confidence based on polling rate range
export function getPollingRateConfidence(range: number): string {
  const absRange = Math.abs(range)
  if (absRange > 50) return 'low'
  if (absRange > 20) return 'medium'
  return 'high'
}

// Calculate movement distance
export function calculateDistance(dx: number, dy: number): number {
  return Math.sqrt(dx * dx + dy * dy)
}

// Format polling rate display
export function formatPollingRate(value: number): string {
  if (value === 'N/A') return '-- Hz'
  const rounded = Math.round(value)
  return `${rounded} Hz`
}

// Format distance in meters for DPI calculation
export function calculateMetersFromPixels(pixels: number, dpr: number = window.devicePixelRatio): number {
  // Assuming 75 DPI as reference (standard display spacing)
  // meters = pixels / (DPI * 2.54) where 75 DPI is typical
  return pixels / (75 * 2.54 * dpr)
}

// Calculate average and max/min for scroll events
export function calculateScrollStats(
  deltas: number[],
  upwardCount: number,
  downwardCount: number
): { avgDelta: number; maxDelta: number; minDelta: number } {
  if (deltas.length === 0) {
    return { avgDelta: 0, maxDelta: 0, minDelta: 0 }
  }

  const sum = deltas.reduce((a, b) => a + b, 0)
  return {
    avgDelta: Math.round(sum / deltas.length) / 100, // Round to nearest integer
    maxDelta: Math.max(...deltas),
    minDelta: Math.min(...deltas)
  }
}

// Calculate double-click detection stats
export function calculateDoubleClickStats(
  clicks: number[],
  intervalThresholdMs: number = 200
): { totalClicks: number; potentialDoubleClicks: number } {
  const intervals: number[] = []

  for (let i = 1; i < clicks.length; i++) {
    const interval = clicks[i] - clicks[i - 1]
    if (interval > 0) {
      intervals.push(interval)
    }
  }

  let doubleClicks = 0
  for (const interval of intervals) {
    if (interval <= intervalThresholdMs) {
      doubleClicks++
    }
  }

  return {
    totalClicks: clicks.length,
    potentialDoubleClicks: doubleClicks
  }
}

// Calculate drag duration
export function calculateDragDuration(startTime: number, endTime: number): number {
  return Math.round(endTime - startTime)
}

// Format time display
export function formatMs(ms: number): string {
  const secs = Math.floor(ms / 1000)
  const msecs = ms % 1000
  return `${secs}s ${msecs}ms`
}
