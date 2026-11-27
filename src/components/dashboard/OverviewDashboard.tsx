import React from 'react'
import type { TestType } from '../../types/mouse'

interface TestInfo {
  id: TestType
  title: string
  description: string
}

const tests: { id: TestType; title: string; description: string }[] = [
  { id: 'overview', title: 'Overview', description: 'Session-wide statistics and quick access' },
  { id: 'polling-rate', title: 'Polling Rate Test', description: 'Measure input frequency (Hz)' },
  { id: 'click-test', title: 'Click Test', description: 'Monitor click activity and rate' },
  { id: 'double-click', title: 'Double Click Test', description: 'Detect unintended double clicks' },
  { id: 'button-test', title: 'Button Test', description: 'Test all mouse buttons' },
  { id: 'movement', title: 'Mouse Movement', description: 'Visualize cursor behavior' },
  { id: 'dpi', title: 'DPI Analyzer', description: 'Estimate your mouse DPI' },
  { id: 'scroll', title: 'Scroll Test', description: 'Analyze scroll wheel input' },
  { id: 'drag', title: 'Drag Test', description: 'Test button hold behavior' },
  { id: 'input-monitor', title: 'Input Monitor', description: 'Raw event debugging view' },
]

// Mock stats for demonstration (in a real app, these would come from global state)
const MOCK_STATS = {
  totalClicks: 147,
  leftClicks: 132,
  rightClicks: 8,
  middleClicks: 5,
  pollingRate: 500,
  distanceTraveled: 2847,
  scrollEvents: 23,
  doubleClicks: 4
}

export default function OverviewDashboard() {
  const [currentTest, setCurrentTest] = React.useState<TestType>('overview')

  const getTestComponent = () => {
    switch (currentTest) {
      case 'polling-rate': return <PollingRateTest />
      case 'click-test': return <ClickTest />
      case 'double-click': return <DoubleClickTest />
      case 'button-test': return <ButtonTest />
      case 'movement': return <MovementTest />
      case 'dpi': return <DpiAnalyzer />
      case 'scroll': return <ScrollTest />
      case 'drag': return <DragTest />
      case 'input-monitor': return <InputMonitor />
    }
  }

  // Quick access button to switch tests from overview
  const QuickAccessButton = ({ testId }: { testId: TestType }) => {
    const handleSwitch = () => setCurrentTest(testId)

    return (
      <button
        onClick={handleSwitch}
        className="p-3 bg-[#2d3f5e] hover:bg-[#3a4f6e] rounded-lg border border-gray-700 text-sm text-center transition-colors"
      >
        {tests.find(t => t.id === testId)?.title || testId}
      </button>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Overview Dashboard</h2>
        <p className="text-gray-400">Session-wide statistics and quick access to all testing features.</p>
      </div>

      {/* Mock Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard label="Total Clicks" value={MOCK_STATS.totalClicks} color="emerald" />
        <MetricCard label="Avg. Polling Rate" value={MOCK_STATS.pollingRate} color="cyan" unit="Hz" />
        <MetricCard label="Distance Traveled" value={MOCK_STATS.distanceTraveled} color="amber" unit="px" />
        <MetricCard label="Scroll Events" value={MOCK_STATS.scrollEvents} color="purple" />
        <MetricCard label="Double Clicks" value={MOCK_STATS.doubleClicks} color="emerald" />
        <MetricCard label="Left Clicks" value={MOCK_STATS.leftClicks} color="cyan" />
        <MetricCard label="Right Clicks" value={MOCK_STATS.rightClicks} color="amber" />
      </div>

      {/* Quick Access Tests */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {tests.map((test) => (
          <QuickAccessButton key={test.id} testId={test.id} />
        ))}
      </div>

      {/* Disclaimer */}
      <div className="p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
        <h3 className="text-sm font-medium text-yellow-400 mb-2 flex items-center gap-2">
          ⚠️ Browser Measurement Disclaimer
        </h3>
        <p className="text-xs text-yellow-300/80 leading-relaxed">
          All measurements shown are estimates based on browser API reports. Results may be affected by:
          browser scheduling, operating system behavior, device pixel ratio, display scaling, and OS pointer acceleration.
          Browser-based testing cannot verify actual USB polling rates or hardware DPI without specialized peripherals.
        </p>
      </div>

      {/* Usage Tips */}
      <div className="p-4 bg-slate-800/60 rounded-lg border border-white/5">
        <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
          💡 Testing Tips
        </h3>
        <ul className="space-y-1.5 text-xs text-gray-400 list-disc list-inside">
          <li>Keep your mouse in one location for consistent measurements</li>
          <li>Avoid extreme movements for accuracy</li>
          <li>Test each feature independently when possible</li>
          <li>Note: Continuous tests work best for real-time data collection</li>
        </ul>
      </div>

      {/* Footer Info */}
      <p className="text-xs text-gray-500">
        MouseLab - Professional Gaming Mouse Testing Suite | All calculations happen locally in your browser
      </p>
    </div>
  )
}

interface MetricCardProps {
  label: string
  value: number | string
  color: 'emerald' | 'cyan' | 'amber' | 'purple'
  unit?: string
}

function MetricCard({ label, value, color, unit }: MetricCardProps) {
  const colorClasses = {
    emerald: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    cyan: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
    amber: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    purple: 'text-purple-400 border-purple-500/30 bg-purple-500/10'
  }

  return (
    <div className="p-4 bg-[#2d3f5e] rounded-lg border border-gray-700">
      <h3 className="text-sm font-medium text-gray-400 mb-2">{label}</h3>
      <div className="flex items-baseline gap-1">
        <p className={`text-2xl font-bold ${colorClasses[color].split(' ')[1]}`}>
          {typeof value === 'number' ? Math.round(value) : value}
        </p>
        {unit && (
          <span className={`text-sm ${colorClasses[color].split(' ')[1]} italic`}>{unit}</span>
        )}
      </div>
    </div>
  )
}
