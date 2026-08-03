# Publication Readiness Audit

## Scope

This audit was performed on 2026-08-03 before preparing the repository as a public portfolio project. It reviewed the working tree, tracked files, Git history, dependency/build output, local configuration, source assets, setup path, and current tests.

No remote was configured during the audit. Nothing was pushed, published, made public, or rewritten.

## Summary

The codebase is suitable for a portfolio work-in-progress after the owner resolves the blockers below. No literal API key, private key, GitHub/OpenAI-style token, password, personal filesystem path, or email address was found in tracked file content or scanned historical blobs. Git commit metadata contains the author identity documented separately below.

The repository is not publication-ready yet because licensing, dependency advisories, author privacy, asset provenance, and Riot product/compliance decisions remain open.

## Findings

| Area | Finding | Status | Required action |
| --- | --- | --- | --- |
| Secrets | `.env.local` contains `VITE_RIOT_API_KEY`, is ignored, and was not found in tracked history | Contained locally | Keep it untracked; rotate it if it has ever been shared elsewhere |
| Client credential design | `VITE_RIOT_API_KEY` is bundled into frontend code | Release blocker | Replace before distributing a build; use only disposable local developer keys meanwhile |
| Secret history scan | No Riot, OpenAI, GitHub, Google, or private-key signature found in scanned commits | Clear | Re-run with a dedicated secret scanner before publication if available |
| Personal information | Git commit metadata exposes `hellowowoworld <azab.moh@gmail.com>` | Owner decision | Confirm this identity is acceptable publicly; otherwise history rewriting would require explicit approval |
| Local paths | No `/Users/...`, `/home/...`, Windows user path, or Codex workspace reference found in project files | Clear | Keep generated logs and screenshots out of commits |
| Riot identities | No personal Riot ID was found in source; runtime Riot profile and match data are stored locally | Clear with caveat | Use fictional or consented data in screenshots and demos |
| App icon | The only tracked binary asset is a 1024x1024 crossed-tools PNG with no provenance/attribution in the repository | Publication blocker | Confirm ownership/license or replace it with an original, documented asset |
| Riot assets | No champion art, Riot logos, screenshots, or copied game media are currently tracked | Clear | Use only policy-permitted assets and document provenance for future additions |
| Repository license | No `LICENSE` file exists | Publication blocker | Choose and add a license intentionally; do not infer the owner's preference |
| Riot policy | README now identifies the project as unofficial, but product registration and visible in-app legal notice are not verified | Publication/release blocker | Review current Riot policies, register the product when required, and add the required visible product notice |
| npm advisories | `npm audit --omit=dev` reports 2 moderate vulnerability findings in the React Router dependency chain | Publication blocker | Plan and test the supported React Router upgrade; do not apply an unreviewed major upgrade |
| Rust advisories | `cargo audit` is not installed | Incomplete audit | Run a Rust advisory scan before a release |
| Tauri security | `csp` is `null` | Distribution blocker | Define and test a restrictive CSP before shipping binaries |
| App identity | Bundle is disabled and identifier is `com.local.leaguemaccompanion` | Distribution blocker | Select a stable reverse-domain identifier and configure bundling/signing/notarization |
| Generated files | `src-tauri/target` is about 1.8 GB, `node_modules` about 105 MB, and `dist` about 300 KB; all are ignored | Clear | Do not add them to Git; clean locally when disk space matters |
| Tracked generated schemas | Tauri capability schemas are tracked and contain no local paths or secrets | Acceptable | Keep only while useful for editor/schema support; regenerate with Tauri when dependencies change |
| Accidental root files | Three npm-command artifacts were tracked at repository root | Fixed in preparation | Removed `11.12.1`, `lol-mac-companion@0.1.0`, and `tauri` |
| Setup documentation | No README or environment template existed | Fixed in preparation | Keep commands and prerequisites current |
| Test/build health | 57 test files and 414 tests pass; frontend build and Cargo check pass | Healthy | Add CI and coverage before presenting this as release-ready |
| Worktree state | A substantial set of concept and detector changes is uncommitted | Owner action | Review and commit intentional work in coherent changes before publication |

## Publication Blockers

Resolve these before making the source repository public:

1. Choose and add the repository license.
2. Upgrade or otherwise remediate the reported React Router advisories, then rerun tests/build/audit.
3. Confirm or replace the app icon and record its provenance.
4. Decide whether the Git author email may be public. Do not rewrite history without explicit approval.
5. Review and commit the intended dirty-worktree changes; make sure no prototype output was accidentally included.
6. Confirm the repository/product presentation follows current Riot developer policies.
7. Run a final dedicated secret scan immediately before publication.

Before distributing an executable, also replace frontend API-key handling, configure CSP, choose the final app identifier, enable bundling, and establish signing/notarization.

## Screenshot and Demo Safety

Before adding portfolio media:

- use mock, fictional, or explicitly consented Riot identities;
- clear local imported history and reflection records;
- crop out desktop usernames, local paths, browser profiles, and terminal prompts;
- never show `.env.local`, the Riot Developer Portal key, request headers, or storage inspectors;
- document the source/license for every game or brand asset;
- keep prototype labels visible where behavior is incomplete.

## Suggested Repository Metadata

**Description**

> A work-in-progress macOS League of Legends companion exploring evidence-first post-game coaching, deterministic concept detectors, and local Riot match analysis with Tauri, React, and TypeScript.

**Topics**

- `league-of-legends`
- `riot-games-api`
- `tauri`
- `react`
- `typescript`
- `macos`
- `desktop-app`
- `game-analytics`
- `coaching`
- `vitest`

## Final Pre-Publication Commands

Run these from a reviewed, intentional worktree:

```bash
npm ci
npm run test
npm run build
npm audit --omit=dev
cd src-tauri && cargo check --locked
git status --short
```

Also run a dedicated secret scanner and a Rust dependency advisory scanner when available. Inspect the final staged diff before creating any public remote or changing repository visibility.
