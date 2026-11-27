import React, { useState, useEffect, useCallback } from 'react'
import type { TestType, MouseButton } from '../../types/mouse'
import { RefreshCw, Play, Pause, X } from 'lucide-react'

interface ButtonState {
  name: string
  count: number
  isPressed: boolean
}

export default function ButtonTest() {
  const [isRunning, setIsRunning] = useState(false)
  const [buttonStates, setButtonStates] = useState<{ left: boolean; right: boolean; middle: boolean; side1: boolean; side2: boolean }>({
    left: false, right: false, middle: false, side1: false, side2: false
  })
  const [counts, setCounts] = useState({ left: 0, right: 0, middle: 0, side1: 0, side2: 0 })

  // Track button press events with proper cleanup
  useEffect(() => {
    if (!isRunning) return

    const handlePointerDown = (event: PointerEvent) => {
      event.preventDefault()

      // Map pointer event button to our named buttons
      const buttonName = getButtonNameFromPointer(event.button)

      setButtonStates(prev => ({
        ...prev,
        [buttonName]: true
      }))

      // Track press count (only on initial press)
      setCounts(prev => {
        const newCounts = { ...prev }
        if (newCounts[buttonName] === 0) {
          newCounts[buttonName] = 1
        }
        return newCounts
      })
    }

    const handlePointerUp = (event: PointerEvent) => {
      event.preventDefault()

      const buttonName = getButtonNameFromPointer(event.button)

      setButtonStates(prev => ({
        ...prev,
        [buttonName]: false
      }))
    }

    window.addEventListener('pointerdown', handlePointerDown, { passive: false })
    window.addEventListener('pointerup', handlePointerUp, { passive: false })

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [isRunning])

  const buttonNameToNumber = (button: MouseButton): number => {
    switch (button) {
      case 'left': return 0
      case 'right': return 2
      case 'middle': return 1
      case 'side1': return 3
      case 'side2': return 4
      default: return 0
    }
  }

  const getButtonNameFromPointer = (button: number | null): MouseButton => {
    if (button === null) return 'left'
    switch (button) {
      case 0: return 'left'
      case 2: return 'right'
      case 1: return 'middle'
      case 3: return 'side1'
      case 4: return 'side2'
      default: return 'left'
    }
  }

  const startTest = () => {
    setIsRunning(true)
    setButtonStates({ left: false, right: false, middle: false, side1: false, side2: false })
    setCounts({ left: 0, right: 0, middle: 0, side1: 0, side2: 0 })
  }

  const stopTest = () => {
    setIsRunning(false)
    setButtonStates({ left: false, right: false, middle: false, side1: false, side2: false })
    setCounts({ left: 0, right: 0, middle: 0, side1: 0, side2: 0 })
  }

  const resetTest = () => {
    setIsRunning(false)
    setButtonStates({ left: false, right: false, middle: false, side1: false, side2: false })
    setCounts({ left: 0, right: 0, middle: 0, side1: 0, side2: 0 })
  }

  const getButtonClass = (buttonName: MouseButton): string => {
    const pressed = buttonStates[buttonName as keyof typeof buttonStates]
    return pressed
      ? `bg-emerald-500/30 border-emerald-400 scale-${buttonName === 'side2' ? '1.05' : '0.95'}`
      : 'bg-slate-700/50 border-gray-600 opacity-40'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Button Test</h2>
        <p className="text-gray-400">Monitor and test all mouse buttons for functionality.</p>
      </div>

      {!isRunning && (
        <button
          onClick={startTest}
          className="px-6 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition-colors flex items-center gap-2"
        >
          <Play size={18} />
          Start Test
        </button>
      )}

      {/* Visual mouse representation */}
      <div className="p-6 bg-slate-800/60 rounded-lg border border-white/5">
        <h3 className="text-sm font-medium text-gray-400 mb-4">Button Status</h3>

        {/* Side buttons (visual) */}
        <div className="flex justify-center gap-4 mb-6">
          <button
            className={`w-12 h-8 rounded-md border-2 transition-all ${getButtonClass('side1')}`}
            title="Side Button 1"
          />
          <button
            className={`w-12 h-8 rounded-md border-2 transition-all ${getButtonClass('side2')}`}
            title="Side Button 2"
          />
        </div>

        {/* Scroll wheel */}
        <div className="flex justify-center mb-4">
          <button
            className={`w-16 h-8 rounded-full border-2 transition-all ${getButtonClass('middle')}`}
            title="Scroll Wheel"
          />
        </div>

        {/* Main button area */}
        <div className="relative flex gap-4">
          <button
            className={`w-24 h-16 rounded-2xl transition-all ${getButtonClass('left')}`}
            title="Left Button"
          />
          <div className="w-8 h-16 bg-slate-700/50 rounded-2xl border border-gray-600"></div>
          <button
            className={`w-24 h-16 rounded-2xl transition-all ${getButtonClass('right')}`}
            title="Right Button"
          />
        </div>

        <div className="flex justify-center gap-8 mt-6 text-xs font-mono">
          {(['LMB', 'RMB', 'SCROLL', 'SB1', 'SB2'] as const).map(label => (
            <span
              key={label}
              className={`px-3 py-1.5 rounded transition-colors ${
                buttonStates[label as keyof typeof buttonStates]
                  ? 'text-emerald-400 font-medium border border-emerald-500/30 bg-emerald-500/20'
                  : 'text-gray-500 opacity-50'
              }`}
            >
              {label}: <span className="ml-1">{counts[label as keyof typeof counts] > 0 ? `(${counts[label as keyof typeof counts]})` : 'IDLE'}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Live Event Log */}
      <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5 max-h-96 overflow-auto">
        <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
          <X size={14} /> Event Log
        </h3>

        <div className="space-y-1.5 font-mono text-sm">
          {['[System] Button monitoring active', '[System] Waiting for button presses...'].map((entry, idx) => (
            <div key={idx} className="text-gray-400">{entry}</div>
          ))}

          {Object.entries(buttonStates).filter(([_, pressed]) => pressed).map(([btnName, _]: [MouseButton, boolean]) => (
            <div
              key={btnName}
              className="bg-emerald-500/20 border-l-2 border-emerald-400 pl-3 py-1 text-emerald-300"
            >
              Mouse {btnName}: PRESS DETECTED
            </div>
          ))}

          {Object.keys(buttonStates).filter((_, idx) => buttonStates[idx as keyof typeof buttonStates]).length === 0 && (
            <p className="text-gray-500 italic text-sm">[No button presses detected]</p>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-gray-700/50">
          <div className="grid grid-cols-4 gap-3 mb-2 text-xs text-gray-400">
            {(['Left', 'Right', 'Middle', 'Side'] as const).map((type, idx) => (
              <div key={type}>
                <span className="font-medium">{idx === 0 ? 'LMB' : idx === 1 ? 'RMB' : idx === 2 ? 'SCROLL' : 'SB'}:</span>
                <span className="ml-2">{counts[type as keyof typeof counts] > 0 ? `${counts[type as keyof typeof counts]} clicks` : '0 clicks'}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-500">Actual mouse button presses will appear in real-time.</p>
        </div>
      </div>

      <button onClick={resetTest} className="px-6 py-2 rounded-lg bg-slate-700/50 border border-white/10 text-gray-400 hover:bg-slate-700 transition-colors">
        <RefreshCw size={18} />
        Reset Test
      </button>

      <p className="text-xs text-gray-500">
        Note: This test tracks actual Pointer Events for all mouse buttons. Click anywhere on the page to detect button presses.
      </p>
    </div>
  )
}
