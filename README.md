# League Mac Companion

An early, work-in-progress macOS desktop companion for League of Legends. The project explores a more evidence-first kind of post-game coaching: import recent matches, compare them with the player's own history, distinguish measured facts from hypotheses, and choose one review focus without pretending the data explains more than it does.

The repository is a portfolio snapshot, not a finished consumer product. Several screens are still prototypes, the narrow concept detectors are not yet wired into the product review flow, and Riot API access currently uses a local-development key.

> League Mac Companion is not endorsed by Riot Games. Riot Games and League of Legends are trademarks of Riot Games, Inc.

## The User Problem

League players can collect a large amount of post-game data while still struggling to answer a smaller question: what is the most useful thing to review before the next game?

Scoreboards and aggregate statistics describe outcomes, but isolated numbers do not automatically explain a decision. A death near Dragon may be an objective-setup problem, a broader death-timing problem, a legitimate trade, or a no-call when the surrounding evidence is ambiguous. The application is an attempt to make those distinctions explicit.

## Why Another Tool

Existing match-history and statistics tools are excellent at lookup, comparison, and broad performance summaries. This project started from a different product question: can a local desktop tool turn match and timeline evidence into one constrained, testable coaching focus while preserving uncertainty?

The answer is still being built. The current repository focuses on the foundations that generic advice often skips:

- personal and role-aware comparisons instead of universal thresholds;
- event-relative context instead of final-score attribution;
- one primary owner concept with limited secondary context;
- explicit suppression, contradiction, handoff, and no-call states;
- hypotheses that remain hypotheses;
- deterministic behavior before adding any generative provider.

## Product Philosophy

**Evidence before advice.** Raw stats are evidence atoms, not coaching conclusions.

**One useful focus beats a list.** The intended V1 review surfaces one primary explanation and one measurable next-game focus.

**Ambiguity is a result.** Weak timeline quality, uncertain trade value, unclear lane pairing, or a stronger neighboring explanation can produce a no-call.

**Personal context comes first.** Recent personal, role, champion, patch, and team-state context should qualify comparisons when the data supports it.

**Positive signals matter.** Recovery, stabilization, clean trades, and preserved strengths are useful both for disambiguation and progress tracking.

**No generic blame.** The concept specifications explicitly block phrasing such as "bad macro," "die less," "you threw," and unsupported mental-state or causality claims.

## Current Feature Set

| Area | What exists today | Maturity |
| --- | --- | --- |
| Desktop shell | Tauri 2 shell with a React/Vite frontend and route-based navigation | Working development shell; bundling is disabled |
| Draft | Manual role and champion-pool inputs with deterministic placeholder recommendation/context panels | Prototype scaffold, not a complete draft engine |
| Scouting | Manual player-entry scaffold | Prototype only |
| Manual review | Structured post-game reflection stored locally with a deterministic placeholder review | Working fallback/bootstrap flow |
| Riot profile | Local Riot ID, tag line, and platform profile storage | Working local setup; not authentication |
| Riot import | Account resolution plus recent match and timeline import for up to 10 matches | Working local-development path; requires the user's own Riot API key |
| Match mapping | Riot match/timeline DTO normalization, lane opponent mapping, objectives, deaths, and checkpoint frames | Implemented and unit tested |
| Personal benchmarks | Recent, role-specific, champion-specific, and timeline-checkpoint comparisons | Implemented locally |
| Product insight preview | Deterministic objective-setup and early-economy interpretations for the latest imported match | Early product preview |
| Concept architecture | Canonical concept IDs, deep specifications, evidence/episode/relation types, confidence, no-call reasons, team-state models, and owner precedence | Implemented foundation; still evolving |
| Narrow detectors | 13 deterministic detector modules with unit tests | Implemented in isolation; not yet connected to the product review UI |
| Focus catalog | Human-designed catalog for mapping explanation shapes to measurable review focuses | Documentation in progress; not yet implemented in code |
| Developer tools | ImportLab for raw import, mapper, timeline, signal, and storage inspection | Intentionally retained as collapsed prototype tooling |

There is no AI provider, overlay, local League client integration, SQLite database, backend, RSO authentication, or production distribution pipeline.

## Architecture

```mermaid
flowchart LR
    Riot["Riot Match API"] --> Provider["Riot provider"]
    Provider --> Mapper["Match and timeline mappers"]
    Mapper --> Bundle["Imported match signal bundle"]
    Bundle --> Storage["LocalStorage repositories"]
    Bundle --> Benchmarks["Personal benchmarks"]
    Benchmarks --> Signals["Existing deterministic signals"]
    Signals --> Insights["Coaching insight builder"]
    Insights --> Trends["Trends coaching preview"]

    Manual["Manual reflection fallback"] --> Storage
    Storage --> Trends

    Bundle -. "runtime wiring in progress" .-> Context["Detector context"]
    Context -.-> Detectors["Narrow concept detectors"]
    Specs["Concept specifications"] -.-> Detectors
    Detectors -.-> Resolution["Owner resolution and no-call"]
    Resolution -.-> Catalog["Review focus catalog"]
    Catalog -.-> Review["Future aggregated review"]
```

The solid path is the current product flow. The dotted path exists as tested architecture and detector modules, but is not yet wired end to end into the user-facing review.

### Frontend and Desktop Shell

- React 18 and React Router render the desktop interface.
- Vite 8 handles development and frontend builds.
- Tauri 2 provides the thin macOS native shell.
- The Rust layer currently starts the Tauri application and does not contain business logic.

### Match and Coaching Pipeline

1. The Riot provider resolves a Riot ID and fetches match/timeline data.
2. Mappers normalize Riot DTOs into application-owned summaries.
3. Imported bundles and user-entered profile data are stored in browser localStorage.
4. Personal benchmark helpers compare recent, role-specific, champion-specific, and checkpoint data.
5. The current signal and coaching-insight path produces a small deterministic preview.
6. A newer concept layer models evidence atoms, derived episodes, relation edges, competing owner concepts, confidence, and no-call reasons.
7. Narrow detector modules exercise this architecture in tests; review aggregation and UI integration remain future work.

### Coaching Concept Design

The concept layer deliberately separates five levels:

1. **Evidence atom:** a measured or normalized fact, such as a death timestamp or gold checkpoint.
2. **Derived episode:** a bounded interpretation of related evidence, such as a pre-objective death.
3. **Relation edge:** an explicit relationship between evidence and a candidate concept.
4. **Concept episode:** one primary owner, up to two secondary tags, confidence, contradictions, suppression, and no-call metadata.
5. **User-facing output:** concise evidence, a cautious hypothesis, and a measurable focus.

The architecture currently defines 21 canonical concept IDs, 18 deep concept specifications, and 13 narrow detector modules. Specification coverage is broader than runtime integration by design.

The evolving human-designed focus catalog lives in [docs/track-b-focus-catalog.md](docs/track-b-focus-catalog.md).

## Repository Structure

```text
.
├── docs/                         Product design and publication notes
├── src/
│   ├── app/                      Routes and desktop application shell
│   ├── core/providers/riot/      Riot DTOs, routing, profile storage, provider
│   ├── shared/                   Shared UI primitives
│   ├── track-a/                  Draft and scouting prototypes
│   └── track-b/
│       ├── coaching/             Existing signals, reviews, and insight preview
│       ├── concepts/             Concept IDs, specs, evidence, confidence, ownership
│       ├── detectors/            Narrow deterministic detector modules
│       ├── matches/              Import, mapping, storage, and benchmarks
│       ├── pages/                Review and Trends product surfaces
│       └── review/               Manual reflection fallback
├── src-tauri/                    Rust/Tauri shell and capabilities
├── package.json                  Frontend scripts and dependencies
└── vite.config.ts                Vite and Vitest configuration
```

Generated dependency and build directories are ignored. Lockfiles remain tracked for reproducible JavaScript and Rust dependency resolution.

## Screenshots and Demo

Screenshots have not been captured for the public repository yet. These placeholders are intentional and should be replaced with images that contain only mock or non-sensitive Riot IDs and match data.

| Planned asset | What it should show | Status |
| --- | --- | --- |
| `docs/screenshots/trends-dashboard.png` | Imported match summary, primary coaching insight, and local benchmarks | **Placeholder: capture required** |
| `docs/screenshots/riot-profile-import.png` | Riot profile setup and recent-match import state | **Placeholder: capture required** |
| `docs/screenshots/draft-prototype.png` | Manual role/champion pool and draft scaffold | **Placeholder: capture required** |
| Short demo recording | Profile setup, local import, insight preview, and collapsed developer tools | **Placeholder: recording required** |

Before capture, clear localStorage or use a deliberately fictional/test Riot identity. Do not include a developer key, terminal environment, browser storage inspector, or personal match history without consent.

## Local Data and Security

The application currently stores these values in localStorage on the machine running it:

- Riot game name, tag line, platform route, and profile update timestamp;
- normalized imported match signal bundles;
- manual post-game reflection records.

The Riot API key is read from `VITE_RIOT_API_KEY`. Because Vite exposes `VITE_*` values to frontend code, the key is embedded in the client bundle. This is acceptable only for local development with a disposable developer key. Do not distribute a build containing a valuable or production credential.

The repository does not currently include a backend, telemetry, account authentication, or encrypted application storage.

## Requirements

- macOS 12 or later (the current Tauri minimum target)
- Node.js `^20.19.0` or `>=22.12.0`
- npm
- Rust stable and Cargo
- Xcode Command Line Tools and the current Tauri 2 macOS prerequisites
- Optional: a Riot developer API key for live import

## Installation

```bash
git clone <repository-url>
cd lol-mac-companion
npm ci
```

For local Riot import, create a local environment file from the safe template:

```bash
cp .env.example .env.local
```

Then set your own temporary development key:

```dotenv
VITE_RIOT_API_KEY=your-local-development-key
```

Never commit `.env.local`. Riot developer keys expire and should be treated as credentials even though this prototype currently exposes the value to its local frontend bundle.

## Development

Run the desktop application:

```bash
npm run tauri dev
```

Run only the browser frontend:

```bash
npm run dev
```

Useful checks:

```bash
npm run test
npm run build
cd src-tauri && cargo check --locked
```

Other scripts:

| Command | Purpose |
| --- | --- |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run preview` | Preview the built frontend |
| `npm run tauri -- <command>` | Invoke the Tauri CLI directly |

## Test Status

Last verified on **2026-08-03**:

- `npm run test`: **57 test files passed, 414 tests passed**
- `npm run build`: **passed** (`tsc` plus Vite production build)
- `cargo check --locked`: **passed** for the Tauri shell

Tests currently cover Riot match/timeline mapping, benchmark and signal behavior, deterministic reviews and insights, concept registries/specifications, owner resolution, shared detector builders, and the 13 narrow concept detector modules.

There is no configured code-coverage threshold, browser end-to-end suite, live Riot API integration test, CI workflow, or packaged-app smoke test. See [docs/test-report.md](docs/test-report.md) for the current report.

## Known Limitations

- The Riot API key design is local-development-only and unsuitable for distributed builds.
- Imported data, profiles, and manual reviews use localStorage rather than durable desktop storage.
- The concept detectors are tested modules but are not yet aggregated into the product-facing review flow.
- The focus catalog is still a design document and is not yet implemented as runtime selection logic.
- The product insight preview currently covers only a narrow subset of the concept library.
- Track A draft and scouting surfaces are prototypes with placeholder logic.
- Only a small platform subset is exposed by the product-facing Riot profile form.
- Timeline quality and public Riot data limit claims about wave state, positioning, communication, cooldowns, mana, and intent.
- Tauri content security policy is currently unset, bundling is disabled, and the application identifier is still a local placeholder.
- There is no AI provider, RSO/authentication, backend, SQLite/Tauri Store, local client integration, overlay, updater, signing, or notarization.

## Roadmap

1. Implement the focus catalog as typed data and deterministic selection rules.
2. Aggregate narrow detector candidates into one owner-resolved coaching review.
3. Wire concept episodes, evidence, caveats, and one measurable focus into the product UI.
4. Add comparable-history and improvement-check flows without turning one match into a pattern.
5. Replace frontend key handling with an appropriate Riot-compliant product architecture.
6. Move local persistence to a durable desktop store with explicit data controls.
7. Add CI, coverage reporting, browser integration tests, and packaged-app smoke tests.
8. Finish or clearly separate the Track A draft/scouting prototypes.
9. Add sanitized screenshots, a short demo, app identity, signing, and release packaging.

## Publication Readiness

The repository has been audited and documented, but it is not ready to publish without owner decisions and a few fixes. The current checklist includes the unselected source license, dependency advisories, commit-author privacy, app-icon provenance, Riot product requirements, and release security settings.

See [docs/publication-readiness.md](docs/publication-readiness.md) before making the repository public.

## Riot and Licensing Notes

Riot's developer policies require third-party products to follow its API, registration, asset, and legal-notice rules. Review the current [Riot Developer Policies](https://developer.riotgames.com/policies/general) before publishing or distributing the application.

No open-source license has been selected for this repository. Until the owner chooses and adds one, public visibility would not grant others permission to reuse the code.
