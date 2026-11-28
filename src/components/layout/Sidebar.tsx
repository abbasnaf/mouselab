import {
  Activity,
  Crosshair,
  Gauge,
  LayoutGrid,
  MousePointerClick,
  Move,
  Ruler,
  ScrollText,
  SquareMousePointer,
  TimerReset,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TestType } from '../../types/mouse'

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
  dpi: Ruler,
  scroll: ScrollText,
  drag: Crosshair,
  'input-monitor': Activity,
}

export function Sidebar({ tests, activeTest, setActiveTest, mobileOpen, onClose }: Props) {
  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-[#1e1e1e] bg-[#0c0c0c] transition-transform duration-300 ease-out lg:static lg:z-auto lg:w-64 lg:translate-x-0 lg:bg-transparent ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="px-5 pb-3 pt-5 lg:pt-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666]">Diagnostics</p>
          </div>

          <nav className="flex-1 space-y-1 overflow-auto px-3 pb-4">
            {tests.map((test, index) => {
              const Icon = testIcons[test.id]
              const active = activeTest === test.id
              return (
                <button
                  key={test.id}
                  onClick={() => setActiveTest(test.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-all duration-200 ${
                    active
                      ? 'bg-[rgba(220,38,38,0.1)] text-white'
                      : 'text-[#9a9a9a] hover:bg-[#151515] hover:text-[#e5e5e5]'
                  }`}
                  style={{ animationDelay: `${index * 20}ms` }}
                >
                  <span
                    className={`absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-[#dc2626] transition-opacity duration-200 ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <Icon
                    size={17}
                    className={`shrink-0 transition-colors duration-200 ${active ? 'text-[#ef4444]' : 'text-[#777] group-hover:text-[#bdbdbd]'}`}
                  />
                  <span className="truncate">{test.title}</span>
                </button>
              )
            })}
          </nav>

          <div className="border-t border-[#1e1e1e] px-5 py-4">
            <p className="text-[11px] leading-relaxed text-[#666]">
              All measurements run locally in your browser.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
