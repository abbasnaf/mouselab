# MouseLab

Browser-based mouse diagnostics. **React 19 + TypeScript + Vite 6 + Tailwind CSS v4** (`@tailwindcss/vite`), `lucide-react`. Client-only, no backend, no router, no account. Entry `src/main.tsx` → `src/App.tsx`. React `<StrictMode>`. `npm`.

## Commands

- `npm run dev` — Vite dev server.
- `npm run build` — `tsc --noEmit -p tsconfig.json` **&&** `tsc --noEmit --target ES2020 --module ESNext --moduleResolution bundler --allowSyntheticDefaultImports --skipLibCheck vite.config.ts` **&&** `vite build`. Output `dist/`. (typecheck app → typecheck `vite.config.ts` separately → bundle.)
- `npm run lint` — `eslint .` (no separate formatter; no `npm test`).
- `npm run preview` — serve `dist/`.

## Verification order

`npm run lint` then `npm run build`. **There is no test runner / no tests**; correctness is typecheck + lint + build. No single-test command. Avoid claiming test results.

## Conventions & gotchas

- TS `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `noUncheckedSideEffectImports`, `isolatedModules`, `allowImportingTsExtensions`, `moduleResolution: bundler`, `target ES2020`, `jsx: react-jsx`, `include: ["src"]`, `skipLibCheck`. `noEmit`. `@types/react@19`.
- **React 19 StrictMode** double-invokes effects + state updaters: keep effects cleanup-correct, keep state updaters pure (no side effects inside `setState` updater; call `resolve`/promises outside). (`useConfirm` pattern.)
- Custom component library `src/components/ui` (`Button`, `Card`, `SegmentedControl`, `Slider`, `MetricCard`, `StatusPill`, `PageHeader`, `EmptyState`, `Note`, `ConfirmDialog`, …). Reuse; use semantic `<button>`/`<a>`, not `<div onClick>`.
- **Not shadcn-initialized** (no `components/` dir, no shadcn dep), but `.mcp.json` runs `shadcn` MCP and `components.json` adds `@react-bits` registry `https://reactbits.dev/r/{name}.json`. `.vscode/mcp.json` exists. Skills in `.agents/skills`, pinned in `skills-lock.json`.
- Styling: **Tailwind v4 `@theme`** tokens in `src/index.css` (`--color-bg*`, `--color-accent*`, `--color-*`, `--shadow-*`, `--font-*`). No hardcoded hex; dark default + `html[data-theme="light"]`; `color-scheme`; `<meta name="theme-color">` sync (`src/hooks/useTheme.ts`, `localStorage` `mouselab-theme`). No `transition: all`; no `outline-none` w/o `:focus-visible`; `prefers-reduced-motion`. **`user-select: none`** globally (mouse-testing app); no `overscroll-behavior`/`overflow-x` blocking scroll; `main` scrolls + document scrolls. `kbd`, `Intl`, `translate="no"`.
- **Mouse-test input hygiene** (`src/utils/inputTargets.ts`): `isTrackablePointerEvent` requires `pointerType==='mouse'` + excludes `button`,`a`,`input`,`select`,`label`,`[role=...]`, `header/nav/aside/footer`, `[data-app-chrome]`, `[data-test-controls]`, `[data-ignore-input]`, `[data-scroll-ignore]`, `[role=dialog|alertdialog]`. Buttons `[0..4]`. `user-select` none + `touch-action: manipulation`. `performance.now()`. Don't let app chrome/controls count. `pointercancel` handled. (Polling Rate intentionally counts raw movement regardless of target.)
- `src/hooks/useEscapeKey.ts` — `Esc`, skips `event.defaultPrevented`, can't fire while `role=alertdialog` open. 
- **Destructive reset requires confirmation** (`useConfirm` + `ConfirmDialog`, `role=alertdialog`, focus trap, `Esc` cancels, cancel preserves data). 
- State persistence: `localStorage` `mouselab-active-test`, `mouselab-theme`. **URL `?test=<id>`** deep-link + `history.replaceState`; `document.title`. `handleSelectTest`. 
- `App.tsx` uses `<div key={activeTest} className="animate-fade-up">`, scroll-to-top, `main#main tabIndex={-1}`, skip link. 
- `src/types/mouse.ts`. `MetricCard`, `Intl`, `aria-live`. 
- Movement uses `<canvas>`, `requestAnimationFrame`, `ResizeObserver`-free resize, reads `--color-accent`, no layout reads in render.
- `README.MD` (capital **MD**, not `.md`). `dist/`, `node_modules`, `*.tsbuildinfo`, `vite.config.{js,d.ts}`, `.tsbuildinfo` gitignored. `public/favicon.svg` → `/favicon.svg`. Inter via Google Fonts. `lucide-react`. 

## Agent skills

`.agents/skills` (web-design-guidelines, frontend-design, apple-design, …). For UI work, apply **`web-design-guidelines`**. No `opencode.json`. `.claude/settings.local.json`, `.agents`. 

## Platform

Windows + **PowerShell 5.1**. `Set-Content` default isn't UTF-8; read/write explicitly (`[System.IO.File]::ReadAllText/WriteAllText` UTF-8) to avoid corrupting `—`, `…`, `&`, `“`. `&` not `&&`. `cmd /c` if needed. No `head`/`grep`; use `Select-String`. 

## Existing instruction sources

`README.MD`, `.claude/settings.local.json`, `.agents/skills`, `skills-lock.json`, `.mcp.json`, `components.json`, `.vscode/mcp.json`. No `CLAUDE.md`, `.cursorrules`, `.github`, `opencode.json`, no CI.
