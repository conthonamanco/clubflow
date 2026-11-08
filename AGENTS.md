# ClubFlow project rules

## Stack and scope

React + Vite + plain CSS. Exactly three Executive screens: campaign setup,
application review and interview scheduling, with hash links. Follow plan.md
and the supplied ClubFlow brief and business rules. No backend or authentication.

## Interface

Mobile first; layout breakpoints 768 and 1024 px. Check 360, 768 and 1280 px.
Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64 px. Body text at least 16 px,
text/button contrast at least 4.5:1, standalone tap targets at least 44 px.
Use header/nav/main/footer, one h1 per route, sequential headings, visible
associated labels, real buttons for actions and anchors for navigation.
Keep visible keyboard focus. Details must not obscure the application list.

## Data

One shared snapshot, stable applicant/application IDs, six explicit demo presets.
Never seed data during navigation. Derive all counts. Decisions affect one
application. Only Shortlisted applications enter scheduling. Validate people,
rooms, availability, duration and campaign window. Adjacent sessions are allowed.
Confirmed locks every business mutation. Save drafts separately from unsaved edits.
Disclose demo time and frontend-only persistence. Do not use real applicant data.

## Never list

- No additional runtime framework, CSS framework or unplanned dependency.
- Verification/formatting utilities may be installed under ignored tmp/; keep
  them outside the application's runtime manifest and disclose their limits.
- No CDN, external fonts, analytics, remote assets or fake main-flow controls.
- No global overflow-x:hidden, CSS !important or fixed page width.
- No navigation-only onclick buttons; use working hash anchors.
- No fabricated validator results, screenshots, tests, human authorship or commits.
- No rewriting repository history or scoring before final verification.

## Workflow and evidence

Record actual requests and checks in English in brief.md and AI-LOG.md.
Commit preparation before implementation, then each screen as it is built,
and a real responsive correction pass if required. Keep existing configured Git
identity; document that Codex performs the work. Do not impersonate the other
team member. Run domain tests, build, rendered HTML validation, three widths,
keyboard/accessibility and offline asset checks. Save evidence only when run.
Package source, final dist, .git, nine screenshots and reports, without
node_modules, temporary files or credentials. Keep Classroom submission status
explicit; packaging is not a successful submission.
