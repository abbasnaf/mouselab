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

const NAV_GROUPS: { label: string; ids: TestType[] }[] = [
  { label: 'Workspace', ids: ['overview'] },
  { label: 'Timing', ids: ['polling-rate', 'click-test', 'double-click'] },
  { label: 'Controls', ids: ['button-test', 'input-monitor'] },
  { label: 'Motion', ids: ['movement', 'scroll', 'drag'] },
]

export function Sidebar({ tests, activeTest, setActiveTest, mobileOpen, onClose }: Props) {
  return (
    <>
      {/* mobile backdrop */}
      <div
        data-app-chrome
        aria-hidden="true"
        className={`fixed inset-0 z-30 bg-bg/70 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />

      <aside
        id="app-sidebar"
        data-app-chrome
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-border bg-bg-elev/95 backdrop-blur-xl transition-transform duration-300 ease-out lg:static lg:z-auto lg:w-[248px] lg:translate-x-0 lg:bg-transparent lg:backdrop-blur-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 pb-4 pt-6">
          <p className="label-mono text-subtle">Diagnostics</p>
        </div>

        <nav aria-label="Diagnostics" className="flex-1 overflow-y-auto px-3 pb-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="label-mono mb-2 px-3 text-subtle/80">{group.label}</p>
              <div className="space-y-0.5">
                {group.ids.map((id) => {
                  const test = tests.find((item) => item.id === id)
                  if (!test) return null
                  const Icon = testIcons[id]
                  const active = id === activeTest
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setActiveTest(id)
                        onClose()
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={[
                        'pressable relative flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm',
                        active ? 'bg-bg-elev-2 font-medium text-text' : 'text-muted hover:bg-bg-elev hover:text-text',
                      ].join(' ')}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-accent"
                        />
                      )}
                      <Icon
                        size={17}
                        aria-hidden="true"
                        className={active ? 'shrink-0 text-accent' : 'shrink-0 text-subtle'}
                      />
                      <span className="truncate">{test.title}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-border px-5 py-4">
          <p className="label-mono leading-relaxed text-subtle">Browser estimates, not hardware-certified readings.</p>
        </div>
      </aside>
    </>
  )
}
