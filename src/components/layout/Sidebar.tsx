import {
  Activity,
  Crosshair,
  Gauge,
  LayoutGrid,
  MousePointerClick,
  Move,
  ScrollText,
  SquareMousePointer,
  TimerReset,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TestType } from '../../types/mouse'
import AnimatedList from '../ui/AnimatedList'

interface Props {
  tests: { id: TestType; title: string; description: string }[]
  activeTest: TestType
  setActiveTest: (test: TestType) => void
  mobileOpen: boolean
  onClose: () => void
}

const testIcons: Record<TestType, LucideIcon> = {
  overview: LayoutGrid,
  'polling-rate': Gauge,
  'click-test': MousePointerClick,
  'double-click': TimerReset,
  'button-test': SquareMousePointer,
  movement: Move,
  scroll: ScrollText,
  drag: Crosshair,
  'input-monitor': Activity,
}

export function Sidebar({ tests, activeTest, setActiveTest, mobileOpen, onClose }: Props) {
  return (
    <>
      {/* mobile backdrop */}
      <div
        data-app-chrome
        className={`fixed inset-0 z-30 bg-black/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="app-sidebar"
        data-app-chrome
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-border bg-bg-elev/95 backdrop-blur-xl transition-transform duration-300 ease-out lg:static lg:z-auto lg:w-64 lg:translate-x-0 lg:bg-transparent lg:backdrop-blur-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 pb-3 pt-5 lg:pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle">Diagnostics</p>
        </div>

        <nav aria-label="Diagnostics" className="flex-1 px-3 pb-4">
          <AnimatedList
            key={activeTest}
            items={tests.map((test) => {
              const Icon = testIcons[test.id]
              return { title: test.title, icon: <Icon size={18} aria-hidden="true" /> }
            })}
            onItemSelect={(_item, index) => setActiveTest(tests[index].id)}
            initialSelectedIndex={tests.findIndex((test) => test.id === activeTest)}
            animation="pop"
            theme="dark"
            accentColor="var(--color-accent)"
            maxHeight="none"
            showGradients={false}
            displayScrollbar={false}
          />
        </nav>

        <div className="border-t border-border px-5 py-4">
          <p className="text-[11px] leading-relaxed text-subtle">Browser estimates, not hardware-certified readings.</p>
        </div>
      </aside>
    </>
  )
}
