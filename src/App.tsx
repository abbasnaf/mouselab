import { useState } from 'react'
import type { TestType } from './types/mouse'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import OverviewDashboard, { TESTS } from './components/dashboard/OverviewDashboard'
import PollingRateTest from './components/tests/PollingRateTest'
import ClickTest from './components/tests/ClickTest'
import DoubleClickTest from './components/tests/DoubleClickTest'
import ButtonTest from './components/tests/ButtonTest'
import MovementTest from './components/tests/MovementTest'
import DpiAnalyzer from './components/tests/DpiAnalyzer'
import ScrollTest from './components/tests/ScrollTest'
import DragTest from './components/tests/DragTest'
import InputMonitor from './components/tests/InputMonitor'

function App() {
  const [activeTest, setActiveTest] = useState<TestType>('overview')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const activeTitle = TESTS.find((test) => test.id === activeTest)?.title ?? 'Overview'

  const handleSelectTest = (test: TestType) => {
    setActiveTest(test)
    setMobileNavOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#090909] text-[#f5f5f5]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.06),transparent_55%)]" />
      <Header
        title={activeTitle}
        mobileNavOpen={mobileNavOpen}
        onToggleNav={() => setMobileNavOpen((open) => !open)}
      />
      <div className="relative mx-auto flex min-h-[calc(100vh-64px)] max-w-[1600px]">
        <Sidebar
          tests={TESTS}
          activeTest={activeTest}
          setActiveTest={handleSelectTest}
          mobileOpen={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />
        <main className="flex-1 overflow-auto px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div key={activeTest} className="animate-fade-up">
            {activeTest === 'overview' && <OverviewDashboard onSelectTest={handleSelectTest} />}
            {activeTest === 'polling-rate' && <PollingRateTest />}
            {activeTest === 'click-test' && <ClickTest />}
            {activeTest === 'double-click' && <DoubleClickTest />}
            {activeTest === 'button-test' && <ButtonTest />}
            {activeTest === 'movement' && <MovementTest />}
            {activeTest === 'dpi' && <DpiAnalyzer />}
            {activeTest === 'scroll' && <ScrollTest />}
            {activeTest === 'drag' && <DragTest />}
            {activeTest === 'input-monitor' && <InputMonitor />}
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
