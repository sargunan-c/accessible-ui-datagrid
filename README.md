# Accessible UI Component Library + 100K Virtualized Data Grid

A production-grade, accessible React 18 + TypeScript UI component library paired with an enterprise-scale 100,000-row virtualized Data Grid built with `@tanstack/react-table` and `@tanstack/react-virtual`.

**[Live Demo](https://accessible-ui-datagrid-demo.vercel.app)** · **[Storybook](https://accessible-ui-datagrid-storybook.vercel.app)**

![React 18](https://img.shields.io/badge/React-18.3-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![TanStack Table](https://img.shields.io/badge/TanStack_Table-v8-ff4154)
![TanStack Virtual](https://img.shields.io/badge/TanStack_Virtual-v3-ff4154)
![Storybook](https://img.shields.io/badge/Storybook-8.6-ff4785?logo=storybook&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-3.2-6e9f18?logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-1.50-2ead33?logo=playwright&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

## Live Links

- **Live Demo (100K Data Grid + Component Gallery)**: [https://accessible-ui-datagrid-demo.vercel.app](https://accessible-ui-datagrid-demo.vercel.app)
- **Storybook (Component & API Docs)**: [https://accessible-ui-datagrid-storybook.vercel.app](https://accessible-ui-datagrid-storybook.vercel.app)

## Project Overview

This project combines:

1. **Nine independent, reusable, WCAG-conscious UI components** (`Button`, `Input`, `Select`, `Modal`, `Toast`, `Tooltip`, `Skeleton`, `Pagination`, and strongly typed generic `Table<T>`) styled with CSS Modules and semantic CSS custom properties.
2. **A flagship Virtualized Data Grid** capable of rendering **100,000 deterministic employee records** while mounting only ~17–21 DOM rows (`transform: translateY(...)`), with sorting, drag/keyboard column resizing, left/right column pinning, single/multi/shift-range selection, roving-tabindex keyboard navigation, and `aria-live` screen-reader announcements.
3. **An interactive Demo Application** featuring a Data Grid toolbar (search, department filter, status filter, reset, selection actions, column visibility), live grid footer metrics, light/dark theme switcher, and interactive Component Gallery.

## Architecture

```text
src/
  components/
    Button/          # Variants, sizes, loading, icons, fullWidth
    Input/           # Text/email/password/number, label, helper, error, a11y links
    Select/          # Native select, disabled options, empty state, controlled/uncontrolled
    Modal/           # Focus trap, Escape dismissal, focus restoration, portal, slots
    Toast/           # ToastProvider, useToast queue, auto/manual dismiss, status/alert live regions
    Tooltip/         # Hover + focus activation, Escape dismiss, 4 placements, pointer-events: none
    Skeleton/        # Text, circular, rectangular, multi-line, reduced-motion support
    Pagination/      # Controlled pagination, ellipsis, page size selector, aria-current
    Table/           # Generic Table<T> with typed columns, sorting, selection, loading, empty state
  data-grid/
    columns/         # Default 100K employee column definitions
    components/      # DataGrid, GridToolbar, GridHeader, GridBody, GridRow, GridCell, GridFooter
    hooks/           # useVirtualRows, useGridSorting, useGridColumnSizing, useGridPinning, useGridSelection, useGridKeyboard
    styles/          # DataGrid.module.css (sticky headers/columns, GPU-composited virtual rows)
    tests/           # Unit & integration tests for 100K grid behavior
    types/           # Strict TypeScript interfaces
    utils/           # Deterministic PRNG dataset generator, navigation, selection, timing
  demo/              # Interactive demo workspace + Component Gallery
  hooks/             # Shared hooks (useControllableState, useFocusTrap, useTheme)
  styles/            # Enterprise design tokens (tokens.css) & base styles (global.css)
  utils/             # Shared utilities (cn, mergeRefs, composeEventHandlers)
  index.ts           # Tree-shakeable library public entry
stories/             # Storybook MDX documentation
tests/
  integration/       # Demo app integration tests
  e2e/               # Playwright 15-scenario E2E suite + @axe-core/playwright audits
  visual/            # Deterministic visual regression screenshot tests (4 states)
benchmarks/          # Reproducible Node & Chromium benchmark runners
docs/                # Benchmark report (BENCHMARKS.md) & Rollup bundle analysis
```

## Technology Stack

- **Core**: React 18, TypeScript (strict mode + `noUncheckedIndexedAccess`), Vite 6
- **Data Grid**: `@tanstack/react-table` v8, `@tanstack/react-virtual` v3
- **Styling**: CSS Modules + CSS custom properties (light/dark themes, reduced motion, `:focus-visible`)
- **Documentation**: Storybook 8 + `@storybook/addon-a11y` + MDX
- **Testing**: Vitest, React Testing Library, `@testing-library/user-event`, Playwright, `@axe-core/playwright`
- **Build & Analysis**: Vite library mode (ESM + `.d.ts` via `vite-plugin-dts`), `rollup-plugin-visualizer`

## 100K-Row Virtualized Data Grid Features

- **Design System**: Clean enterprise slate/navy palette with semantic tokens for colors, spacing, typography, radii, shadows, z-index layers, focus rings, light/dark themes, and `prefers-reduced-motion`.
- **100K-Row Virtualization**: Only viewport-visible rows plus overscan (`17` initial / `21` scrolling rows with `overscan=4`) are mounted in the DOM.
- **Sticky Headers & Pinned Columns**: Left/right column pinning with computed sticky offsets, corner z-index layering, and subtle elevation dividers.
- **Column Resizing**: Pointer drag resizing (suppressing unwanted text selection) and keyboard arrow-key resizing (`ArrowLeft` / `ArrowRight`, `Shift` for 40px steps) clamped to per-column `minWidth`/`maxWidth`.
- **Selection Models**: Single selection, multi-selection, select all visible rows, select all filtered/dataset rows, and Shift+Click / Shift+Arrow range selection using stable row IDs.
- **Keyboard Navigation**: Roving `tabIndex` active-cell model supporting `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Home`, `End`, `Ctrl+Home`, `Ctrl+End`, `PageUp`, `PageDown`, `Space`, and `Enter`.

## Screenshots

Captured from the production Vite build using Playwright (`1440×900` desktop Chromium snapshots stored in [`tests/visual/datagrid.spec.ts-snapshots/`](./tests/visual/datagrid.spec.ts-snapshots/)):

| Default 100K Grid | Sorted Column (`aria-sort`) |
| --- | --- |
| ![Default 100K Data Grid](./tests/visual/datagrid.spec.ts-snapshots/datagrid-default-chromium-win32.png) | ![Sorted 100K Data Grid](./tests/visual/datagrid.spec.ts-snapshots/datagrid-sorted-chromium-win32.png) |

| Multi-Row Selection | Left & Right Pinned Columns |
| --- | --- |
| ![Selected Rows in 100K Data Grid](./tests/visual/datagrid.spec.ts-snapshots/datagrid-selected-chromium-win32.png) | ![Pinned Columns in 100K Data Grid](./tests/visual/datagrid.spec.ts-snapshots/datagrid-pinned-chromium-win32.png) |

## Installation

```bash
npm install accessible-ui @tanstack/react-table @tanstack/react-virtual
```

Peer dependencies: `react >= 18`, `react-dom >= 18`.

### CSS Import

Import the bundled stylesheet once at your application root:

```ts
import 'accessible-ui/styles.css';
```

Or import only design tokens if styling custom surfaces:

```ts
import 'accessible-ui/tokens.css';
```

## Usage Examples

### Library Imports (Tree-Shakeable)

```tsx
import 'accessible-ui/styles.css';
import { Button, Input, Modal } from 'accessible-ui';
```

Or use subpath imports for explicit bundle isolation:

```tsx
import 'accessible-ui/styles.css';
import { Button } from 'accessible-ui/button';
import { DataGrid, EMPLOYEE_COLUMNS, getDefaultEmployeeDataset } from 'accessible-ui/data-grid';
```

### Generic `Table<T>`

```tsx
import { Table, type TableColumn } from 'accessible-ui';

interface User {
  id: string;
  name: string;
  score: number;
}

const columns: TableColumn<User>[] = [
  { id: 'name', header: 'Name', accessorKey: 'name', sortable: true },
  { id: 'score', header: 'Score', accessorKey: 'score', sortable: true, align: 'right' },
];

<Table<User>
  data={users}
  columns={columns}
  getRowId={(u) => u.id}
  selectable
  caption="Users"
/>;
```

### 100K Virtualized `DataGrid`

```tsx
import { DataGrid, EMPLOYEE_COLUMNS, getDefaultEmployeeDataset } from 'accessible-ui';

const data = getDefaultEmployeeDataset();

<DataGrid
  data={data}
  columns={EMPLOYEE_COLUMNS}
  getRowId={(row) => row.id}
  height={520}
  rowHeight={40}
  overscan={4}
/>;
```

## Nine Reusable UI Components

| Component | Key Capabilities |
| --- | --- |
| `Button` | `primary`, `secondary`, `outline`, `ghost`, `danger`; `sm`/`md`/`lg`; `loading` + `aria-busy`; `leftIcon`/`rightIcon`; `fullWidth` |
| `Input` | `text`/`email`/`password`/`number`; label association; `helperText`; `error` (`role="alert"` + `aria-invalid`); controlled & uncontrolled |
| `Select` | Native `<select>`; disabled options; empty state message; controlled & uncontrolled |
| `Modal` | Focus trap (`useFocusTrap`), Escape close, backdrop lock, focus restoration, header/body/footer slots |
| `Toast` | `ToastProvider` + `useToast()` queue; `success`/`error`/`warning`/`info`; auto-dismiss & manual dismiss |
| `Tooltip` | Hover + focus triggers; Escape dismissal; `top`/`bottom`/`left`/`right`; `aria-describedby`; `pointer-events: none` |
| `Skeleton` | `text` (multi-line), `circular`, `rectangular`; reduced-motion support; `role="status"` + `aria-busy` |
| `Pagination` | Previous/Next, smart ellipsis ranges, `aria-current="page"`, configurable page size |
| `Table<T>` | Type-safe generic columns, sorting, selection, loading skeletons, empty state, responsive overflow |

## Data Grid API

See [`stories/DataGridAPI.mdx`](./stories/DataGridAPI.mdx) and [`src/data-grid/types/grid.types.ts`](./src/data-grid/types/grid.types.ts) for complete prop and hook definitions.

## Accessibility & Keyboard Navigation

- Native HTML controls (`<button>`, `<input>`, `<select>`, `<table>`, `<nav>`) preferred over custom ARIA widgets where native behavior suffices.
- Full WAI-ARIA Grid semantics (`role="grid"`, `aria-rowcount`, `aria-colcount`, `aria-rowindex`, `aria-colindex`, `aria-selected`, `aria-sort`, roving `tabIndex`).
- Roving cell keyboard navigation (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Home`, `End`, `Ctrl+Home`, `Ctrl+End`, `PageUp`, `PageDown`, `Space`, `Enter`) and keyboard column resizing (`ArrowLeft` / `ArrowRight`, `Shift` for `40 px` steps).
- Dedicated `aria-live="polite"` status region announcing sort state changes, pinning changes, and selection counts.
- Audited with `@axe-core/playwright` across the Component Gallery, Default/Sorted/Selected/Pinned grid states, Modal, and Toast demonstrations with **0 serious or critical violations**.

## Performance Benchmarks

Executed against the production build (`dist-app/`) on Node `v24.14.1` and Chromium `159.0.8154.6` (Windows 11, Qualcomm Snapdragon X 8-core, 15.61 GB RAM):

| Measurement | Result |
| --- | --- |
| 100K Dataset Generation (Node avg) | `117.20 ms` |
| 100K Multi-Field Filter (Node avg) | `3.85 ms` |
| 100K Numeric Sort (Node avg) | `103.25 ms` |
| Mounted DOM Rows (Chromium, 100K dataset, `overscan=4`) | `17` initial / `21` scrolling |
| Total Page DOM Nodes (Chromium) | `821` |
| 100K Filter Latency (Chromium click → paint) | `243.0–358.9 ms` |
| Smooth Scroll (`80 px/frame`, Chromium) | `42.1–60.0 FPS` (`16.67–23.75 ms` avg; `17.08–19.16 ms` in isolated traces) |

See [`docs/BENCHMARKS.md`](./docs/BENCHMARKS.md) for full before/after optimization metrics, Chrome DevTools trace breakdown, rejected experiments, unresolved bottlenecks, and reproducible benchmark commands.

## Testing Results

| Suite | Command | Verified Result |
| --- | --- | --- |
| TypeScript Strict Check | `npm run typecheck` | Passed (`tsc -p tsconfig.app.json` + `tsconfig.node.json`) |
| ESLint (`jsx-a11y`, hooks) | `npm run lint` | Passed (0 errors) |
| Unit & Integration (Vitest) | `npm test` | **11 test files, 52 tests passed** |
| E2E, Accessibility & Visual (Playwright) | `npm run test:e2e` | **12 tests passed** (`7` `@axe-core/playwright` audits with `0` serious/critical violations, `1` 15-scenario Data Grid & Demo E2E flow, `4` visual snapshot comparisons) |

## Development & Testing Instructions

```bash
# Start interactive demo dev server
npm run dev

# Run Storybook locally
npm run storybook

# TypeScript strict checks & ESLint (with jsx-a11y)
npm run typecheck
npm run lint

# Unit & integration tests (Vitest + React Testing Library)
npm test

# Playwright E2E, visual regression, and axe-core audits
npx playwright install chromium   # first time only
npm run test:e2e

# Benchmarks
npm run benchmark
npx tsx benchmarks/browser-benchmark.ts
```

## Build & Deployment

### Local Production Builds

```bash
# Build interactive demo app (outputs to dist-app/)
npm run build

# Build tree-shakeable ESM library + .d.ts + CSS + bundle analysis (outputs to dist/ and docs/bundle-analysis.html)
npm run build:lib

# Build static Storybook for Vercel deployment (outputs to storybook-static/)
npm run build-storybook
```

### Vercel Projects & Dual-Deployment Architecture

This repository backs two separate Vercel projects:

| Project | Live Alias | Config File | Build Command | Output Directory | GitHub Auto-Deploy |
| --- | --- | --- | --- | --- | --- |
| `accessible-ui-datagrid-demo` | [https://accessible-ui-datagrid-demo.vercel.app](https://accessible-ui-datagrid-demo.vercel.app) | [`vercel.demo.json`](./vercel.demo.json) | `npm run build` | `dist-app` | Disconnected (deployed via CLI `--prebuilt`) |
| `accessible-ui-datagrid-storybook` | [https://accessible-ui-datagrid-storybook.vercel.app](https://accessible-ui-datagrid-storybook.vercel.app) | [`vercel.json`](./vercel.json) | `npm run build-storybook` | `storybook-static` | Connected to `main` |

**Why Git auto-deploy is connected only to Storybook:** Vercel's GitHub integration always reads [`vercel.json`](./vercel.json) at the repository root and ignores alternate config filenames like `vercel.demo.json` during Git pushes and remote source uploads. Keeping Git auto-deploy connected solely to `accessible-ui-datagrid-storybook` ensures pushes to `main` update Storybook without overwriting the Demo deployment.

#### Deploy Storybook (`accessible-ui-datagrid-storybook`)

```bash
npx vercel --prod --project accessible-ui-datagrid-storybook
```

#### Deploy React Demo (`accessible-ui-datagrid-demo`)

Because remote Vercel source builds prioritize the repository-root `vercel.json` even when `--local-config vercel.demo.json` is passed, build `dist-app/` locally and deploy via Vercel's prebuilt output directory (`.vercel/output`, which is gitignored):

```bash
npm run build
# Stage dist-app into .vercel/output/static with { "version": 3 } in .vercel/output/config.json
npx vercel deploy --prebuilt --prod --project accessible-ui-datagrid-demo
```

(On Linux/macOS or environments supporting symlinks, `npx vercel build --prod --local-config vercel.demo.json && npx vercel deploy --prebuilt --prod --project accessible-ui-datagrid-demo` also builds `.vercel/output` directly from [`vercel.demo.json`](./vercel.demo.json).)

## Known Limitations

- **Client-side 100K sorting**: Sorting 100,000 rows synchronously in TanStack Table's `getSortedRowModel()` takes ~0.9s–1.6s in-browser due to per-comparison `row.getValue()` lookups and row-model reconstruction. Offloading sorting to a Web Worker or server (`manualSorting: true`) is recommended for sub-100ms sorting on 100K+ datasets.
- **Fixed row height virtualization**: `DataGrid` assumes uniform `rowHeight` (default `40px`) for O(1) scroll offset calculation rather than dynamic variable-height row measurement.
- **Native `<select>` styling**: `Select` intentionally uses native `<select>` for out-of-the-box accessibility and mobile picker integration, which limits custom dropdown menu styling.
