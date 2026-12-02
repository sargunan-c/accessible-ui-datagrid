# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-12-02

### Added
- Enterprise design token system (`src/styles/tokens.css`) supporting light/dark themes, reduced motion, `:focus-visible` rings, and semantic z-index layers.
- Nine accessible UI components: `Button`, `Input`, `Select`, `Modal`, `Toast` (`ToastProvider`, `useToast`), `Tooltip`, `Skeleton`, `Pagination`, and generic `Table<T>`.
- Flagship 100,000-row virtualized `DataGrid` built on `@tanstack/react-table` and `@tanstack/react-virtual` with sorting, pointer & keyboard column resizing, left/right pinning, single/multi/shift-range selection, roving-tabindex keyboard navigation, and `aria-live` announcements.
- Interactive Demo Application with 100K search/department/status filters, column visibility controls, theme switcher, and Component Gallery.
- Full test suite: Vitest + React Testing Library unit/integration tests, Playwright E2E (15 scenarios), visual regression snapshots (4 states), and `@axe-core/playwright` accessibility audits.
- Reproducible Node & Chromium performance benchmark suite (`benchmarks/`) and report (`docs/BENCHMARKS.md`).
- Storybook 8 documentation with `@storybook/addon-a11y` and MDX guides.
- Tree-shakeable Vite library build with ESM outputs, `.d.ts` declarations, CSS distribution, and Rollup bundle visualizer (`docs/bundle-analysis.html`).
