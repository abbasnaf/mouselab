import { Menu, Moon, Sun, X } from 'lucide-react'
import { Button } from '../ui/Button'

interface Props {
  title?: string
  mobileNavOpen: boolean
  onToggleNav: () => void
  resolvedTheme: 'dark' | 'light'
  onToggleTheme: () => void
}

export function Header({ title, mobileNavOpen, onToggleNav, resolvedTheme, onToggleTheme }: Props) {
  return (
    <header
      data-app-chrome
      className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <Button
            variant="secondary"
            size="sm"
            onClick={onToggleNav}
            className="h-9 w-9 px-0 lg:hidden"
            aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileNavOpen}
            aria-controls="app-sidebar"
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
          </Button>

          <a href="#main" className="flex items-center gap-2.5 rounded-lg" aria-label="MouseLab home">
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-[11px] font-bold text-accent"
            >
              M
            </span>
            <span translate="no" className="text-lg font-semibold tracking-tight text-text">MouseLab</span>
          </a>

          {title && (
            <div className="hidden min-w-0 items-center gap-2 sm:flex">
              <span aria-hidden="true" className="h-4 w-px bg-border-strong" />
              <span className="truncate text-sm text-muted">{title}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-border-strong px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-subtle sm:inline-flex">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-success" />
            Mouse diagnostics
          </span>

          <Button
            variant="secondary"
            size="sm"
            onClick={onToggleTheme}
            className="h-9 w-9 px-0"
            aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {resolvedTheme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </Button>
        </div>
      </div>
    </header>
  )
}
