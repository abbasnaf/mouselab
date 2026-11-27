import React, { useState } from 'react'
import OverviewDashboard from './components/dashboard/OverviewDashboard'
import PollingRateTest from './components/tests/PollingRateTest'
import ClickTest from './components/tests/ClickTest'
import DoubleClickTest from './components/tests/DoubleClickTest'
import ButtonTest from './components/tests/ButtonTest'
import MovementTest from './components/tests/MovementTest'
import DpiAnalyzer from './components/tests/DpiAnalyzer'
import ScrollTest from './components/tests/ScrollTest'
import DragTest from './components/tests/DragTest'
import InputMonitor from './components/tests/InputMonitor'

interface Props {
  tests: Array<{ id: string; title: string; description: string }>
}

function App() {
  const [activeTest, setActiveTest] = useState<string>('overview')

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
      <Header />
      <div className="flex h-[calc(100vh-64px)]">
        <Sidebar />
        <main className="flex-1 overflow-auto p-8 bg-slate-950/50 backdrop-blur-sm">
          {activeTest === 'overview' ? <OverviewDashboard /> : null}
          {activeTest === 'polling-rate' && <PollingRateTest />}
          {activeTest === 'click-test' && <ClickTest />}
          {activeTest === 'double-click' && <DoubleClickTest />}
          {activeTest === 'button-test' && <ButtonTest />}
          {activeTest === 'movement' && <MovementTest />}
          {activeTest === 'dpi' && <DpiAnalyzer />}
          {activeTest === 'scroll' && <ScrollTest />}
          {activeTest === 'drag' && <DragTest />}
          {activeTest === 'input-monitor' && <InputMonitor />}
        </main>
      </div>
    </div>
  )
}

export default App
