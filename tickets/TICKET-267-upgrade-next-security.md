---
id: TICKET-267
title: Upgrade Next.js to 16.4.6 for security fixes
epic: foundations
status: in_review
priority: high
estimate: S
labels: [security]
module: shared
owner: "chenna"
blocked_by: []
blocks: []
branch: "TICKET-267"
pr: ""
created: 2026-12-01
updated: 2026-12-01
---

# TICKET-267: Upgrade Next.js to 16.4.6 for security fixes

## Context

Next.js 16.4.2 is affected by a published security advisory. Upgrade to the
requested safe patch release and retain security upgrade reminders.

## Scope

- Pin Next.js and its ESLint configuration to 16.4.6 using pnpm 12.14.0.
- Set `experimental.agentUpgrade` to `"security"`, preserving other settings.
- Delegate service-worker response compression to Next.js for compatibility with
  its security hardening of response headers.
- Verify installation, exact version, lint, types, unit tests and production build.

## Out of scope

Major migrations, Future Defaults adoption, UI changes and database changes.

## Acceptance criteria

- [x] Installed Next.js reports 16.4.6.
- [x] Security upgrade policy is configured.
- [x] Repository verification passes.

## Test plan

- `pnpm install --frozen-lockfile`
- `pnpm exec next --version`
- `pnpm verify:quick`
- `pnpm verify`

## Notes / decisions

- 2026-12-01: No equivalent work found in the app, local/remote branch history or
  open GitHub PRs. Work isolated from the original checkout in a separate worktree.
- 2026-12-01: Frozen-lockfile install and exact version verification passed with
  pnpm 12.14.0 / Node 24.15.0. No dependency policy changes or codemods.
- 2026-12-01: Next.js 16.4.6 strips route-handler Content-Encoding headers. Manual
  gzip on `/sw.js` therefore produced double-compressed bytes and browser script
  evaluation errors. Return source text and delegate transport compression to the
  framework; retain cache and worker-scope headers. Updated the response contract
  test; existing browser activation tests verify the actual compressed response.
- 2026-12-01: Final `pnpm verify` passed formatting, lint, types, 2,192 unit tests
  (241 skipped), coverage thresholds and production build. Clear inherited
  `NODE_ENV=development` when running verify so each tool selects its proper mode.
- 2026-12-01: All 16 production smoke tests passed across mobile and desktop,
  including service-worker activation, scanner initialization and CSP checks.
  Chromium required execution outside the filesystem sandbox for macOS services.
- Full database-backed journeys, physical devices and release rehearsal were not
  part of this dependency patch. No UI or database changes.
