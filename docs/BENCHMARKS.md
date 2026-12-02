# Performance Benchmark Report

All measurements below were executed directly against the production codebase and built bundle on the documented test hardware. No numbers are fabricated or extrapolated.

## Test Environment

- **Runtime**: Node.js `v24.14.1`
- **Browser**: Headless Chromium `159.0.8154.6` (Playwright, `--enable-precise-memory-info`)
- **OS**: Windows 11 (`win32 10.0.26300 x64`)
- **CPU**: Qualcomm Snapdragon X (`X126100`, 8 cores)
- **RAM**: 15.61 GB
- **Viewport**: `1440 x 900`

## Reproducible Commands

```bash
# 1. Node micro-benchmarks (dataset generation, filtering, sorting, heap)
npm run benchmark

# 2. Build production bundle and run Chromium browser benchmarks
npm run build
npx tsx benchmarks/browser-benchmark.ts
```

## 1. Algorithmic & Dataset Benchmarks (Node.js)

Measured via `benchmarks/run-benchmarks.ts` across 100,000 deterministic `EmployeeRecord` items (`seed = 202601`):

| Metric | Average | Min | Max | Notes |
| --- | ---: | ---: | ---: | --- |
| **100K Dataset Generation** | `128.07 ms` | `75.41 ms` | `186.54 ms` | Mulberry32 deterministic PRNG |
| **100K Multi-Field Filter** | `4.18 ms` | `3.04 ms` | `10.18 ms` | `department === 'Engineering'` + name substring (`262` matches) |
| **100K Numeric Sort (`salary`)** | `35.09 ms` | `32.37 ms` | `37.95 ms` | Array shallow copy + numeric comparator |
| **100K String Sort (`localeCompare`)** | `521.43 ms` | `495.73 ms` | `570.95 ms` | Full Unicode collation across 100K strings |
| **Estimated Dataset Heap Delta** | `114.31 MB` | — | — | Measured via `process.memoryUsage().heapUsed` |

## 2. Browser Rendering & Interaction Latency (Chromium)

Measured via `benchmarks/browser-benchmark.ts` against `vite preview` serving the production build (`dist-app`):

| Phase / Interaction | Measured Value | Category |
| --- | ---: | --- |
| **DOM Interactive** | `31.0 ms` | Browser parsing |
| **DOMContentLoaded** | `114.1 ms` | Document ready |
| **First Grid Row Visible (from navigation start)** | `1,250 ms` | End-to-end cold load (JS load + 100K dataset generation + TanStack Table row model + React mount + browser paint) |
| **Mounted Virtual Rows (initial)** | `21` | Out of `100,000` records (`0.021%`) |
| **Mounted Virtual Rows (during scroll)** | `29` | Viewport + `overscan = 8` |
| **Total Page DOM Nodes** | `917` | Entire demo app (Data Grid + Component Gallery) |
| **Browser JS Heap Used** | `300.01 MB` | Measured via `performance.memory.usedJSHeapSize` |
| **100K Filter Interaction Latency (click → paint)** | `412.9 ms` | User-perceived latency (filter + TanStack row model rebuild + rAF paint) |
| **100K Numeric Sort Latency (click → paint)** | `936.8 ms` | User-perceived latency (`Salary` column sort + rAF paint) |
| **100K String Sort Latency (click → paint)** | `1,572.1 ms` | User-perceived latency (`Employee Name` column sort + rAF paint) |

## 3. Virtualized Scroll Frame Timing (Chromium)

| Scroll Scenario | Frames | Avg Frame Time | P95 Frame Time | Estimated FPS | Mounted Rows |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Smooth Wheel Scroll (`80 px/frame`)** | 40 | `18.75 ms` | `33.40 ms` | `53.3 FPS` | `29` |
| **Rapid Jump Scroll (`600 px/frame`, 15 new rows/frame)** | 30 | `52.78 ms` | `83.40 ms` | `18.9 FPS` | `29` |

## Analysis & Architectural Trade-offs

1. **DOM Node Stability**: Regardless of whether the dataset has 1,000 or 100,000 records, only `21–29` virtual rows are ever mounted in the DOM using GPU-composited `transform: translateY(...)` positioning, keeping total document DOM nodes under `1,000`.
2. **Deferred Search Input**: `DataGridDemo` applies React 18 `useDeferredValue` to text search so typing remains responsive while 100K filtering runs at low priority.
3. **Sorting Bottleneck Observation**: Client-side sorting of 100K records inside TanStack Table's `getSortedRowModel()` incurs ~0.9s–1.6s of user-perceived latency because TanStack builds `flatRows` and evaluates `row.getValue()` ~3.3M times during $O(N \log N)$ comparisons. For multi-million-row or sub-100ms sorting SLAs, server-side sorting or Web Worker off-thread sorting (`manualSorting: true`) is the recommended next step.
4. **Rapid Jump Scroll**: Jumping `600 px/frame` replaces nearly every mounted row simultaneously; under normal `80 px/frame` scrolling, `React.memo` on `GridHeader`, `GridFooter`, `GridRow`, and `GridCell` maintains `~53.3 FPS` in headless Chromium.
