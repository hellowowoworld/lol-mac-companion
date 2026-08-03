# Test Report

## Snapshot

- Date: 2026-08-03
- Platform: macOS
- Node.js: 20.20.2
- npm: 11.13.0
- Rust: 1.94.1
- Cargo: 1.94.1

## Results

| Check | Result | Detail |
| --- | --- | --- |
| `npm run test` | Pass | 57 test files, 414 tests |
| `npm run build` | Pass | TypeScript compile and Vite production build |
| `cargo check --locked` | Pass | Tauri native shell |
| `npm audit --omit=dev` | Needs action | 2 moderate vulnerability findings in the React Router dependency chain |

## Test Areas

The current Vitest suite exercises:

- Riot match and timeline DTO mapping;
- match analysis signals and deterministic review generation;
- user-facing coaching insight construction;
- concept IDs, definitions, deep specs, no-call reasons, confidence, state models, and owner precedence;
- detector framework types, runner behavior, builders, and owner resolution;
- narrow detectors for death timing, early economy, fight selection, jungle pressure, lane stability, lead conversion, objective setup, objective trade, play behind, reset tempo, shutdown handling, side rotation, and vision/fog.

## Gaps

- No code-coverage collection or minimum threshold is configured.
- No browser/component end-to-end suite is configured.
- No live Riot API integration test was run; tests use normalized fixtures and mocks.
- No automated test covers localStorage behavior in a real browser/webview.
- No packaged Tauri application smoke test, code-signing check, or notarization check exists.
- No CI workflow runs these checks on pull requests.
- `cargo audit` is not installed, so Rust dependency advisories were not checked by that tool.

## Warnings

Vitest and Vite currently emit migration warnings from the React plugin around deprecated `esbuild` and `optimizeDeps.rollupOptions` behavior. They do not fail tests or builds, but the dependency/tooling combination should be refreshed deliberately.

The production npm audit reports two moderate vulnerability findings through `react-router-dom` / `react-router` and lists three related advisories. The available remediation may require a major-version upgrade and should be tested rather than applied blindly.
