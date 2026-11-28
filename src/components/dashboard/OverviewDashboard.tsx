import {
  Activity,
  ArrowUpRight,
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

export const TESTS: { id: TestType; title: string; description: string }[] = [
  { id: 'overview', title: 'Overview', description: 'Session-wide statistics and quick access' },
  { id: 'polling-rate', title: 'Polling Rate', description: 'Estimate input event frequency' },
  { id: 'click-test', title: 'Click Test', description: 'Track clicks, CPS, and intervals' },
  { id: 'double-click', title: 'Double Click', description: 'Detect unintended double clicks' },
  { id: 'button-test', title: 'Button Test', description: 'Verify every mouse button' },
  { id: 'movement', title: 'Movement', description: 'Visualize cursor path and speed' },
  { id: 'dpi', title: 'DPI Analyzer', description: 'Estimate DPI with calibration' },
  { id: 'scroll', title: 'Scroll Test', description: 'Inspect scroll deltas and direction' },
  { id: 'drag', title: 'Drag Test', description: 'Measure hold duration and distance' },
  { id: 'input-monitor', title: 'Input Monitor', description: 'Inspect raw pointer events' },
]

const ICONS: Record<TestType, LucideIcon> = {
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

interface Props {
  onSelectTest: (test: TestType) => void
}

export default function OverviewDashboard({ onSelectTest }: Props) {
  const tools = TESTS.filter((test) => test.id !== 'overview')

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#dc2626]">Precision Diagnostics</p>
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Test your mouse.
            <span className="text-[#8a8a8a]"> Trust the signal.</span>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#9a9a9a] sm:text-base">
            MouseLab runs locally in your browser to measure clicks, movement, scrolling, and input behavior.
            Results are browser-observed estimates, designed for quick, practical diagnostics.
          </p>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tools.map((test, index) => {
          const Icon = ICONS[test.id]
          return (
            <button
              key={test.id}
              onClick={() => onSelectTest(test.id)}
              className="group relative overflow-hidden rounded-xl border border-[#222] bg-[#111] p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3a3a3a] hover:bg-[#141414]"
              style={{ animation: 'fade-up 0.45s cubic-bezier(0.22,1,0.36,1) both', animationDelay: `${index * 35}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#262626] bg-[#0d0d0d] text-[#d4d4d4] transition-colors duration-300 group-hover:border-[rgba(220,38,38,0.4)] group-hover:text-[#ef4444]">
                  <Icon size={18} />
                </div>
                <ArrowUpRight size={16} className="text-[#555] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ef4444]" />
              </div>
              <div className="mt-5 space-y-1.5">
                <h2 className="text-base font-medium text-white">{test.title}</h2>
                <p className="text-sm leading-relaxed text-[#8a8a8a]">{test.description}</p>
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-transparent to-transparent transition-all duration-300 group-hover:via-[rgba(220,38,38,0.45)]" />
            </button>
          )
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-[#222] bg-[#111] p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#dc2626]" />
            <h3 className="text-sm font-medium text-white">Before you test</h3>
          </div>
          <ul className="space-y-2 text-sm text-[#949494]">
            <li className="flex gap-2"><span className="text-[#dc2626]">—</span><span>Use a consistent surface and keep pointer acceleration in mind.</span></li>
            <li className="flex gap-2"><span className="text-[#dc2626]">—</span><span>Browser measurements are estimates, not hardware-certified readings.</span></li>
            <li className="flex gap-2"><span className="text-[#dc2626]">—</span><span>For best results, run one test at a time and repeat a few passes.</span></li>
          </ul>
        </div>

        <div className="rounded-xl border border-[#222] bg-[#111] p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#fff]" />
            <h3 className="text-sm font-medium text-white">Local & private</h3>
          </div>
          <p className="text-sm leading-relaxed text-[#949494]">
            Input events are processed in your browser. No account, no backend, no data upload required for the diagnostics.
          </p>
        </div>
      </section>
    </div>
  )
}
