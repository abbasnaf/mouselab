import { useCallback, useEffect, useRef, useState } from 'react'
import type { TestType } from './types/mouse'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import OverviewDashboard, { TESTS } from './components/dashboard/OverviewDashboard'
import PollingRateTest from './components/tests/PollingRateTest'
import ClickTest from './components/tests/ClickTest'
import DoubleClickTest from './components/tests/DoubleClickTest'
import ButtonTest from './components/tests/ButtonTest'
import MovementTest from './components/tests/MovementTest'
import ScrollTest from './components/tests/ScrollTest'
import DragTest from './components/tests/DragTest'
import InputMonitor from './components/tests/InputMonitor'
import { useEscapeKey } from './hooks/useEscapeKey'
import { useTheme } from './hooks/useTheme'

const ACTIVE_TEST_KEY = 'mouselab-active-test'
const TEST_IDS = TESTS.map((test) => test.id)

function loadActiveTest(): TestType {
  // deep-link support: ?test=<id> wins, then last viewed, then overview
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('test')
    if (fromUrl && TEST_IDS.includes(fromUrl as TestType)) return fromUrl as TestType
  } catch {
    /* ignore malformed URLs */
  }
  try {
    const stored = localStorage.getItem(ACTIVE_TEST_KEY)
    if (stored && TEST_IDS.includes(stored as TestType)) return stored as TestType
  } catch {
    /* storage unavailable */
  }
  return 'overview'
}

function App() {
  const [activeTest, setActiveTest] = useState<TestType>(loadActiveTest)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const mainRef = useRef<HTMLElement | null>(null)
  const { resolvedTheme, toggleTheme } = useTheme()

  const activeTitle = TESTS.find((test) => test.id === activeTest)?.title ?? 'Overview'

  const handleSelectTest = useCallback((test: TestType) => {
    setActiveTest(test)
    setMobileNavOpen(false)
    try {
      const url = new URL(window.location.href)
      url.searchParams.set('test', test)
      window.history.replaceState({}, '', url)
    } catch {
      /* ignore history errors */
    }
  }, [])

  // persist + restore last viewed test
  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_TEST_KEY, activeTest)
    } catch {
      /* storage unavailable */
    }
  }, [activeTest])

  // reflect current view in the document title
  useEffect(() => {
    document.title = activeTest === 'overview' ? 'MouseLab — Mouse Diagnostics' : `${activeTitle} · MouseLab`
  }, [activeTest, activeTitle])

  // scroll back to top on view change
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [activeTest])

  useEscapeKey(mobileNavOpen, () => setMobileNavOpen(false))

  return (
    <div className="relative min-h-screen bg-bg text-text">
      <a href="#main" className="skip-link">
        Skip to Content
      </a>

      <Header
        title={activeTitle}
        mobileNavOpen={mobileNavOpen}
        onToggleNav={() => setMobileNavOpen((open) => !open)}
        onHome={() => handleSelectTest('overview')}
        resolvedTheme={resolvedTheme}
        onToggleTheme={toggleTheme}
      />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1600px]">
        <Sidebar
          tests={TESTS}
          activeTest={activeTest}
          setActiveTest={handleSelectTest}
          mobileOpen={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />

        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="flex-1 overflow-auto px-4 py-7 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:py-10"
        >
          <div key={activeTest} className="animate-workbench">
            {activeTest === 'overview' && <OverviewDashboard onSelectTest={handleSelectTest} />}
            {activeTest === 'polling-rate' && <PollingRateTest />}
            {activeTest === 'click-test' && <ClickTest />}
            {activeTest === 'double-click' && <DoubleClickTest />}
            {activeTest === 'button-test' && <ButtonTest />}
            {activeTest === 'movement' && <MovementTest />}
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
