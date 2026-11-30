import { Crosshair, Menu, Moon, Sun, X } from 'lucide-react'
import { Button } from '../ui/Button'

interface Props {
  title?: string
  mobileNavOpen: boolean
  onToggleNav: () => void
  onHome: () => void
  resolvedTheme: 'dark' | 'light'
  onToggleTheme: () => void
}

export function Header({ title, mobileNavOpen, onToggleNav, onHome, resolvedTheme, onToggleTheme }: Props) {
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
            {mobileNavOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </Button>

          <a
            href="?test=overview"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
              event.preventDefault()
              onHome()
            }}
            className="group flex items-center gap-2.5 rounded-[10px]"
            aria-label="MouseLab overview"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-accent-border bg-accent-soft text-accent"
            >
              <Crosshair size={16} strokeWidth={2.2} />
            </span>
            <span translate="no" className="font-display text-lg font-bold tracking-[-0.035em] text-text">
              MouseLab
            </span>
          </a>

          {title && (
            <div className="hidden min-w-0 items-center gap-2.5 sm:flex">
              <span aria-hidden="true" className="h-3.5 w-px bg-border-strong" />
              <span className="label-mono truncate text-subtle">{title}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="label-mono hidden rounded-full border border-border px-3 py-1 text-subtle sm:inline-flex">
            Browser diagnostics
          </span>

          <Button
            variant="secondary"
            size="sm"
            onClick={onToggleTheme}
            className="h-9 w-9 px-0"
            aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {resolvedTheme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
          </Button>
        </div>
      </div>
    </header>
  )
}
