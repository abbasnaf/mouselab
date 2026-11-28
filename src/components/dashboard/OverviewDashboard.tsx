import {
  Activity,
  ArrowUpRight,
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
import { Card } from '../ui/Card'

export const TESTS: { id: TestType; title: string; description: string }[] = [
  { id: 'overview', title: 'Overview', description: 'Session-wide statistics and quick access' },
  { id: 'polling-rate', title: 'Polling Rate', description: 'Estimate input event frequency' },
  { id: 'click-test', title: 'Click Test', description: 'Track clicks, CPS, and intervals' },
  { id: 'double-click', title: 'Double Click', description: 'Detect unintended double clicks' },
  { id: 'button-test', title: 'Button Test', description: 'Verify every mouse button' },
  { id: 'movement', title: 'Movement', description: 'Visualize cursor path and speed' },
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
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">Precision Diagnostics</p>
        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl lg:text-5xl">
            Test your mouse.
            <span className="text-muted"> Trust the signal.</span>
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            MouseLab measures clicks, movement, scrolling, and input behavior. Results are browser-observed estimates, designed for quick, practical diagnostics.
          </p>
          <p className="text-xs text-subtle">Press <kbd>Esc</kbd> to stop a running test.</p>
        </div>
      </section>

      <section aria-label="Diagnostic tests" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tools.map((test, index) => {
          const Icon = ICONS[test.id]
          return (
            <a
              key={test.id}
              href={`?test=${test.id}`}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
                event.preventDefault()
                onSelectTest(test.id)
              }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-bg-elev p-5 text-left shadow-card transition-[border-color,box-shadow,background-color] duration-200 hover:border-border-strong hover:bg-bg-elev-2"
              style={{ animation: 'fade-up 0.45s cubic-bezier(0.22,1,0.36,1) both', animationDelay: `${index * 35}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-bg-inset text-muted transition-colors duration-300 group-hover:border-accent-border group-hover:text-accent">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <ArrowUpRight
                  size={16}
                  aria-hidden="true"
                  className="text-subtle transition-colors duration-200 group-hover:text-accent"
                />
              </div>
              <div className="mt-5 space-y-1.5">
                <h2 className="text-base font-medium text-text">{test.title}</h2>
                <p className="text-sm leading-relaxed text-muted">{test.description}</p>
              </div>
            </a>
          )
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="mb-3 flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            <h2 className="text-sm font-medium text-text">Before you test</h2>
          </div>
          <ul className="space-y-2 text-sm text-muted">
            <li className="flex gap-2"><span aria-hidden="true" className="text-accent">—</span><span>Use a consistent surface and keep pointer acceleration in mind.</span></li>
            <li className="flex gap-2"><span aria-hidden="true" className="text-accent">—</span><span>Browser measurements are estimates, not hardware-certified readings.</span></li>
            <li className="flex gap-2"><span aria-hidden="true" className="text-accent">—</span><span>For best results, run one test at a time and repeat a few passes.</span></li>
          </ul>
        </Card>

        <Card>
          <div className="mb-3 flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-text" />
            <h2 className="text-sm font-medium text-text">Estimates, not certified readings</h2>
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Browser scheduling, OS settings, display scaling, and pointer acceleration can affect results. MouseLab can't verify hardware specs or physical polling rates.
          </p>
        </Card>
      </section>
    </div>
  )
}
