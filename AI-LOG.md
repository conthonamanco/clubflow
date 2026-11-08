# AI-LOG.md — ClubFlow PA#2

## 2026-11-08 — Plan review and revision
Tool: Codex.
Asked for: Review the development plan, then improve plan.md.
Kept: Three-screen scope, rubric evidence, rendered-HTML validation and ZIP rules.
Changed: Added explicit datasets, state transitions, acceptance cases, shared data contract and estimated work/dependencies.
Rejected: Treating planning checkboxes as completed implementation or test evidence. Checked section numbering, tables, fourteen case IDs and the 24 person-hour estimate.

## 2026-11-08 — Repository preparation
Tool: Codex.
Asked for: Carry out the approved plan; the actual instruction and its translation are recorded in brief.md.
Kept: React/Vite/plain CSS, six demo snapshots and the requested repository layout.
Changed: Initial filesystem inspection found no source or Git repository, so prepared project rules, dependency manifest and this log before implementation.
Rejected: Inventing an English user prompt, assigning AI-produced commits to Khoa, or claiming Classroom submission before it happens.

## 2026-11-08 — Shared domain and demo data
Tool: Codex.
Asked for: Implement the approved six-preset data contract, CV decisions, scheduling rules and browser persistence.
Kept: Separate applicant/application IDs, derived status counts, interval overlap checks and deterministic first-fit.
Changed: Split pure business functions from the React provider so the scheduling and confirmation rules can be checked with Node's test runner.
Rejected: Seeding on route changes and giving the two applications of one student a shared CV decision. Domain tests are run before the foundation commit; browser checks remain pending until a browser connects.

## 2026-11-08 — Campaign screen
Tool: Codex.
Asked for: Build the campaign configuration, dynamic positions, draft saving, preview and publication flow in plan.md.
Kept: Plain CSS tokens, visible labels, native form controls and real links to Review.
Changed: Published campaigns use Save Changes and show their actual status; the initial preset already contains received applications, while the Draft preset stays empty after publication.
Rejected: Automatically adding sample applications on Publish. The existing 14 domain tests pass; full visual and rendered-HTML verification follows integration.
