# MouseLab

MouseLab is a browser-based mouse diagnostics suite built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- Click and double-click testing
- Mouse button, movement, polling-rate, scroll, and drag tests
- Live input event monitor
- Overview dashboard with quick links to each test
- Modern, accessible UI with dark and light themes, keyboard shortcuts, and responsive layout
- Controls and app chrome are excluded from measurements so your clicks on the UI don't pollute results
- Animated diagnostic sidebar (React Bits `AnimatedList`) with spring-driven selection, proximity/scroll-reveal animation, app accent color, and no inner scrolling
- Global mouse guards: right-click context menu suppressed app-wide; mouse side buttons can't navigate browser Back/Forward; right-click events still propagate for measurement

Browser measurements are estimates. Browser scheduling, operating-system settings, display scaling, and pointer acceleration can affect results. The site cannot verify hardware specs or physical USB polling rates.

## Development

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Vite prints a local URL when the server is ready.

## Other scripts

```bash
npm run build    # Type-check and create a production build in dist/
npm run lint     # ESLint
npm run preview  # Serve the production build
```

There is no test runner; verification is `npm run lint` then `npm run build`.

## Project layout

```text
src/
  components/
    dashboard/   Overview and quick-access dashboard
    layout/      Header and test navigation
    ui/          Reusable design-system components (Button, Card, AnimatedList, etc.)
    tests/       Individual mouse diagnostics
  hooks/         Reusable React hooks
  types/          Shared TypeScript types
  utils/          Calculation helpers + input hygiene + global mouse guards
  App.tsx         Application layout and test selection
  main.tsx        React entry point (installs global mouse guards before mount)
  index.css       Tailwind CSS entry point
index.html        Vite HTML entry point
vite.config.ts    Vite, React, and Tailwind configuration
components.json   shadcn + @react-bits registry configuration
```

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Esc` | Stop a running test / close the mobile menu |
| `Tab` | Move focus; visible focus ring on every control |

The theme toggle in the header switches between dark and light; it defaults to your OS preference and remembers your choice. The current view is reflected in the URL (`?test=<id>`) and restored on reload.

## Mouse input

- **App vs. test input:** controls and app chrome (`<button>`, `<a>`, `[data-app-chrome]`, `[data-test-controls]`, `[data-ignore-input]`, `[data-scroll-ignore]`, etc.) are excluded from measurements (`src/utils/inputTargets.ts`); Polling Rate intentionally counts raw movement regardless of target.
- **Global mouse guards** (`src/utils/mouseGuards.ts`, installed in `main.tsx` before React mounts): right-click is **registered** but the native context menu is suppressed app-wide; mouse **side buttons (Back/Forward, 3/4) cannot move history back/forward** (`preventDefault`, events still propagate); left-click is unaffected. Requires a mouse; `pointerType==='mouse'` for test input.
- **Polling rate** (`PollingRateTest`): estimated from `pointerrawupdate` (with `pointermove` fallback) + `event.getCoalescedEvents()` + high-res `event.timeStamp`, median interval → Hz, peak/avg, stale-clear. Browser estimates, **not verified hardware/USB polling**; move continuously. (A WebHID `navigator.hid` raw-HID mode would be more accurate; still not guaranteed `bInterval`.)

## Components from React Bits

Reusable UI lives in `src/components/ui`. `@react-bits` registry is configured in `components.json` (`https://reactbits.dev/r/{name}.json`).

- **`AnimatedList`** (`src/components/ui/AnimatedList.tsx` + `AnimatedList.css`): React Bits scroll-revealed animated list; spring-driven selection indicator; `pop`/`slide`/`fade`/`none`; `IntersectionObserver`/`ResizeObserver`; keyboard + `aria`; `prefers-reduced-motion`. **Requires `@hugeicons/react` + `@hugeicons/core-free-icons`.** Used in `Sidebar` for diagnostic tabs with app `lucide-react` icons, `accentColor="var(--color-accent)"`, `maxHeight="none"`, `showGradients={false}`, `displayScrollbar={false}` (whole list, no inner scroll).
- App icons otherwise use **`lucide-react`**.

## Dependencies

- **React 19**, **Vite 6**, **TypeScript**, **Tailwind CSS v4** (`@tailwindcss/vite`), `lucide-react`, `@hugeicons/react`, `@hugeicons/core-free-icons`.
