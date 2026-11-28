# MouseLab

MouseLab is a browser-based mouse diagnostics suite built with React, TypeScript, Vite, and Tailwind CSS. All tests run locally in the browser; no backend or account is required.

## Features

- Click and double-click testing
- Mouse button, movement, polling-rate, DPI-estimation, scroll, and drag tests
- Live input event monitor
- Overview dashboard with quick links to each test

Browser measurements are estimates. Browser scheduling, operating-system settings, display scaling, and pointer acceleration can affect results. The site cannot verify hardware DPI or physical USB polling rates.

## Run locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Vite prints a local URL when the server is ready.

## Other scripts

```bash
npm run build    # Type-check and create a production build in dist/
npm run preview  # Serve the production build locally
```

## Project layout

```text
src/
  components/
    dashboard/   Overview and quick-access dashboard
    layout/      Header and test navigation
    tests/       Individual mouse diagnostics
  types/          Shared TypeScript types
  utils/          Calculation helpers
  App.tsx         Application layout and test selection
  main.tsx        React entry point
  index.css       Tailwind CSS entry point
index.html        Vite HTML entry point
vite.config.ts    Vite, React, and Tailwind configuration
```
