# Contributing to Accessible UI + Data Grid

Thank you for your interest in contributing!

## Development Setup

```bash
npm install
npm run dev
```

## Quality Gates

Every pull request must pass all checks before merge:

1. **Strict TypeScript**: `npm run typecheck`
2. **ESLint + `jsx-a11y`**: `npm run lint`
3. **Unit & Integration Tests**: `npm test`
4. **Playwright E2E, Visual Regression & `axe-core` Audits**: `npm run test:e2e`
5. **Library & Demo Production Builds**: `npm run build && npm run build:lib`
6. **Storybook Build**: `npm run build-storybook`

## Coding Standards

- Do not introduce `any` types without documented justification.
- Keep components independent and modular with dedicated CSS Modules and unit tests.
- Prefer native HTML semantics before adding ARIA attributes.
- Ensure keyboard-only navigation and light/dark theme contrast compliance.
