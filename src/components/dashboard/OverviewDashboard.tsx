import {
  Crosshair,
  Gauge,
  LayoutGrid,
  MousePointerClick,
  Move,
  ScrollText,
  SquareMousePointer,
  TimerReset,
  Activity,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TestType } from '../../types/mouse'
import { Button } from '../ui/Button'
import { SignalModule } from './SignalModule'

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

const TEST_GROUPS: { label: string; ids: Exclude<TestType, 'overview'>[] }[] = [
  { label: 'Timing', ids: ['polling-rate', 'click-test', 'double-click'] },
  { label: 'Controls', ids: ['button-test', 'input-monitor'] },
  { label: 'Motion', ids: ['movement', 'scroll', 'drag'] },
]

const NOTES = [
  {
    label: 'Surface',
    copy: 'Use a consistent surface and keep pointer acceleration in mind.',
  },
  {
    label: 'Settings',
    copy: 'Browser measurements are estimates, not hardware-certified readings.',
  },
  {
    label: 'Repeat',
    copy: 'Run one test at a time and take a few passes before drawing conclusions.',
  },
]

interface Props {
  onSelectTest: (test: TestType) => void
}

export default function OverviewDashboard({ onSelectTest }: Props) {
  return (
    <div className="mx-auto max-w-[1280px] space-y-10">
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,460px)] lg:items-center lg:gap-12">
        <div className="max-w-2xl">
          <p className="label-mono mb-5 flex items-center gap-2.5 text-accent">
            <span aria-hidden="true" className="h-px w-5 bg-accent" />
            Precision workbench
          </p>
          <h1 className="text-[clamp(2.5rem,5.2vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-text">
            Every input,
            <br />
            measured.
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
            MouseLab measures clicks, movement, scrolling, and input behavior. Results are browser-observed
            estimates, designed for quick, practical diagnostics.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Button variant="primary" size="lg" onClick={() => onSelectTest('polling-rate')}>
              Start with Polling Rate
            </Button>
            <span className="text-xs text-subtle">or choose a module below</span>
          </div>
          <p className="mt-4 text-xs text-subtle">
            Press <kbd>Esc</kbd> to stop a running test.
          </p>
        </div>

        <SignalModule />
      </section>

      <section aria-labelledby="tests-heading">
        <div className="mb-6 flex items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="label-mono text-subtle">8 modules</p>
            <h2 id="tests-heading" className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-text sm:text-[1.75rem]">
              Choose a test
            </h2>
          </div>
          <p className="hidden max-w-xs text-right text-xs leading-relaxed text-subtle sm:block">
            Everything runs locally in your browser. No data leaves this page.
          </p>
        </div>

        {TEST_GROUPS.map((group) => (
          <div key={group.label} className="mb-7 last:mb-0">
            <div className="mb-3 flex items-center gap-3">
              <p className="label-mono text-subtle">{group.label}</p>
              <span aria-hidden="true" className="h-px flex-1 bg-border" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {group.ids.map((id) => {
                const test = TESTS.find((item) => item.id === id)
                if (!test) return null
                const Icon = ICONS[id]
                return (
                  <a
                    key={id}
                    href={`?test=${id}`}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
                      event.preventDefault()
                      onSelectTest(id)
                    }}
                    className="pressable group rounded-[14px] border border-border bg-bg-elev p-5 hover:border-accent-border hover:bg-bg-elev-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-border bg-bg-inset text-subtle transition-colors duration-200 group-hover:border-accent-border group-hover:text-accent">
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <span className="label-mono text-subtle opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        Open
                      </span>
                    </div>
                    <h3 className="mt-5 text-[15px] font-semibold text-text">{test.title}</h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{test.description}</p>
                  </a>
                )
              })}
            </div>
          </div>
        ))}
      </section>

      <section aria-label="Before you measure" className="grid gap-px overflow-hidden rounded-[14px] border border-border bg-border sm:grid-cols-3">
        {NOTES.map((note) => (
          <div key={note.label} className="bg-bg-elev p-5">
            <p className="label-mono text-accent">{note.label}</p>
            <p className="mt-2.5 text-[13px] leading-relaxed text-muted">{note.copy}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
