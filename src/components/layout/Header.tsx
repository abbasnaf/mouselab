import { Menu, X } from 'lucide-react'

interface Props {
  title?: string
  mobileNavOpen: boolean
  onToggleNav: () => void
}

export function Header({ title, mobileNavOpen, onToggleNav }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#1e1e1e] bg-[#090909]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={onToggleNav}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#262626] text-[#d4d4d4] transition-colors hover:border-[#3a3a3a] hover:text-white lg:hidden"
            aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileNavOpen}
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[rgba(220,38,38,0.45)] bg-[rgba(220,38,38,0.12)] text-[11px] font-bold text-[#ef4444]">
              M
            </span>
            <span className="text-lg font-semibold tracking-tight text-white">MouseLab</span>
          </div>

          {title && (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="h-4 w-px bg-[#2a2a2a]" />
              <span className="text-sm text-[#8a8a8a]">{title}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-[#262626] px-3 py-1.5 text-[11px] font-medium tracking-wide text-[#8a8a8a] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#dc2626]" />
            LOCAL DIAGNOSTICS
          </span>
        </div>
      </div>
    </header>
  )
}
