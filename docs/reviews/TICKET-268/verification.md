# TICKET-268 verification

Reviewed 2026-12-01–2026-12-02 on TICKET-268, based on develop 4cc19962.

The owner requested repairing and pushing the existing local changes. The branch retains the invitation and dropdown work also under review in PRs #231 and #232, plus the original comment cleanup. It does not merge either PR.

## Changes repaired

- Reconciled the old checkout with develop without reverting merged email authentication, action feedback, stale-worker retirement or the invitation-card font fix.
- Removed visible protected-admin loading messages while keeping screen-reader status announcements.
- Kept the guest-list header wrapping at narrow widths and retained the compact phone navigation, scrolling sheets and viewport-bounded dropdown menus.
- Restored optimized, responsive invitation images and their blur placeholders.
- Updated tests to choose real custom dropdown options and retain the existing assertions. The helper reads the button's listbox ID before opening it, avoiding an ambiguous label shared by the open menu.
- Removed the redundant sign-in eyebrow that moved during font swap. Zero layout shift is still asserted with immediate and delayed fonts.
- Preserved persistent error notifications by default while capping explicitly timed notifications.
- Excluded local package caches and browser diagnostics from Git, formatting, lint and type traversal.

## Checks

- `pnpm verify:quick`: used to identify initial defects; the final full verification supersedes it.
- `pnpm verify`: passed on 2026-12-02. Formatting, lint, TypeScript, 2,217 unit tests and the production build passed; 241 integration assertions were skipped behind their explicit service opt-ins. Critical coverage: 99.16% lines and 99.25% branches.
- Sign-in font-delay checks: all four mobile/desktop cases passed with CLS = 0.
- `PW_PORT=3400 SCREENSHOT_ROUTES=/admin/sign-in,/dev/invitation,/dev/admin,/dev/theme pnpm screenshots --output=artifacts/review-screenshot-results --workers=1 --timeout=60000`: 48 passed, covering all four themes at 375, 768 and 1280px. Full-page images and long-page slices were inspected. Representative images are in `screenshots/`; the complete generated matrix is in ignored `artifacts/screenshots/`.
- Browser regressions: 82 passed, two isolated local-OTP tests skipped. The run covered admin sign-in, admin navigation, ordering previews, RSVP previews and the original printed-card PDF on both mobile and desktop using `PW_PORT=3400 pnpm exec playwright test e2e/admin-shell.spec.ts e2e/admin-auth.spec.ts e2e/order-preview.spec.ts e2e/rsvp-preview.spec.ts e2e/printed-invitation.spec.ts --project=mobile --project=desktop --workers=2 --timeout=60000 --output=artifacts/review-browser-results-dec2`.

## UI checklist

| Item                             | Result                   | Evidence / limits                                                                                                                              |
| -------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Screenshots                      | PASS                     | Four preview routes, four themes, three widths; 48 checks.                                                                                     |
| Theme tokens                     | PASS                     | Lint, contrast unit checks and shared components. Original printed artwork retains its approved colours.                                       |
| Mobile layout                    | PASS for previews        | No horizontal page overflow; sign-in and admin navigation checks exercise all three widths and 44px controls.                                  |
| Keyboard / contrast              | PASS for previews        | Browser keyboard, focus and axe assertions; custom-select unit coverage includes keyboard, disabled options, reset and no-JavaScript fallback. |
| Motion                           | PASS for reviewed states | Reduced-motion browser checks; no new loading animation.                                                                                       |
| Images                           | PASS                     | Existing image-policy assertions pass after restoring optimized image delivery, sizes and blur placeholders.                                   |
| Copy                             | PASS                     | Guest-name labels, readable invitation details and short nontechnical statuses.                                                                |
| Staff screens                    | PASS for preview         | Shared admin shell retains 18px text and fixed semantic status colours.                                                                        |
| Physical devices / WhatsApp      | NOT VERIFIED             | Desktop emulation does not certify physical-device or in-app-browser behavior.                                                                 |
| Authenticated database mutations | NOT VERIFIED             | No synthetic isolated Auth/database stack was provisioned for this reconciliation.                                                             |

No new visual defects were found in the reviewed preview matrix. Production sign-off remains CHANGES REQUESTED until physical-device and authenticated-flow checks are recorded; this review is not release approval.

## Migration review

The existing local migration 0042 changes only the invitation identity sequence start to 151 and advances its current counter to at least 150, the largest existing card number or its current sequence value. It does not renumber existing cards, delete rows or change RLS. The journal retains all 42 develop entries exactly and appends only 0042. Snapshot linkage is valid and only the invitation identity start differs from 0041.

`pnpm db:generate` passed with "No schema changes, nothing to migrate". Migration application, second-run idempotency, counts and live RLS checks were not rerun against a disposable database. No migration or reset was applied to the owner's database. If reverting application code, retain allocated card identifiers and sequence advancement; do not renumber or recycle them.
