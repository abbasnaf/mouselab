import React from 'react'

type TestType = 'overview' | 'polling-rate' | 'click-test' | 'double-click' | 'button-test' | 
               'movement' | 'dpi' | 'scroll' | 'drag' | 'input-monitor'

interface Props {
  tests: { id: TestType; title: string }[]
  activeTest: TestType
  setActiveTest: (test: TestType) => void
}

const testIcons: Record<TestType, string> = {
  overview: '📊',
  'polling-rate': '⚡',
  'click-test': '🖱️',
  'double-click': '✨',
  'button-test': '🔘',
  movement: '🎯',
  dpi: '📏',
  scroll: '📜',
  drag: '✋',
  'input-monitor': '👁️',
}

export function Sidebar({ tests, activeTest, setActiveTest }: Props) {
  return (
    <aside className="w-64 bg-[#1e293b] border-r border-gray-800 flex flex-col">
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
          Tests
        </h2>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-auto">
        {tests.map((test) => (
          <button
            key={test.id}
            onClick={() => setActiveTest(test.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
              activeTest === test.id
                ? 'bg-[#0f172a] text-white border border-gray-700'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-300'
            }`}
          >
            <span className="text-base">{testIcons[test.id]}</span>
            <span className="flex-1 text-left truncate">
              {test.title}
            </span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <p className="text-xs text-gray-500 text-center leading-relaxed">
          MouseLab - Professional Gaming Mouse Testing Suite
        </p>
      </div>
    </aside>
  )
}
