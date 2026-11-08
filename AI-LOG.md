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

## 2026-11-08 — Application Review
Tool: Codex.
Asked for: Implement the application list/details, per-application decisions, notes, search, filters, pagination and CSV.
Kept: In-flow details instead of an overlay, explicit global statistics and working local PDF links.
Changed: Shared filtering/export functions make CSV include the full filtered list instead of only the current five-row page. Unsaved notes block switching profiles until saved/discarded.
Rejected: Exporting internal notes or CV file paths. Added a domain test for accent-insensitive search, combined filters, sorting and filtered export; browser focus/layout checks are pending.

## 2026-11-08 — Interview Scheduling and integration
Tool: Codex.
Asked for: Implement scheduling configuration, first-fit generation, manual edits, export and persisted confirmation locks.
Kept: One common duration, existing rooms, separate interviewer assignments and real conflict reasons from shared functions.
Changed: Editing uses a working copy; generating/replacing a draft does not persist until Save Changes. Confirmation requires a saved draft and reruns all checks in the domain action.
Rejected: Treating confirmation as recruitment acceptance, allowing edits after Confirmed, or hiding the mobile table overflow across the whole page. The table gets its own labeled, keyboard-focusable scrolling region.

## 2026-11-08 — Validation and corrections
Tool: Codex.
Asked for: Check the completed implementation and fix observed problems before packaging.
Kept: Local-only assets and pure business tests; 16 domain tests pass after adding date-clearing and uppercase Vietnamese search regressions.
Changed: Local Nu 26.11.4 found two errors on Review and one on Scheduling: aria-label on generic divs without a valid role. Added group roles and a heading for the demo section. Code review also caught invalid-date rendering, uppercase Đ normalization, stale UI after resetting the same preset, and misleading save-success messages on storage failure; corrected each.
Rejected: Uploading rendered project HTML after automatic approval review rejected external disclosure to the public W3C service. Used the official Nu checker locally instead. Current HTML captures are React SSR output; browser DOM captures, nine screenshots and visual/keyboard verification are still pending a browser connection. No substitute screenshots are fabricated.

## 2026-11-08 — Component integration and responsive source pass
Tool: Codex.
Asked for: Verify the fourteen acceptance flows and correct cross-screen behavior before final browser QA.
Kept: Real React event/state handling in a temporary jsdom test environment; runtime dependencies remain React and React DOM only.
Changed: The test harness initially asserted two hash navigations before the asynchronous hashchange event completed; it now waits for the selected navigation item or unsaved dialog. Static layout review found the decorative ring div extended beyond its card, so moved its bounding box inside the illustration. Formatted source for review and classroom explanation.
Rejected: Calling a simulated DOM a browser or using its output as responsive screenshots. Dialog show/close and download APIs are simulated in these component checks; actual keyboard focus, geometry, offline browser operation and screenshots remain to be checked in Browser.

## 2026-11-08 — Artifact integrity
Tool: Codex.
Asked for: Preserve the build, local CV and Git history in a reviewable working-folder archive.
Kept: Working-tree ZIP packaging with dist and hidden .git, without node_modules or temporary tools.
Changed: Git warned that the ASCII-compatible sample PDF might receive CRLF conversion. Added explicit binary attributes for PDFs/PNGs/ZIPs before packaging to preserve byte offsets and evidence integrity.
Rejected: Scoring the unfinished responsive/browser requirements or labeling a review ZIP as a submitted assignment. The final self-assessment remains a draft until missing browser evidence is collected.

## 2026-11-08 — Documentation and review handoff
Tool: Codex.
Asked for: Carry out the approved plan and help connect Browser when visual QA could not start.
Kept: All work that can be verified locally: production build, 16 domain tests, 17 simulated component checks, local Nu results and declared-color contrast calculations.
Changed: Updated plan.md with actual progress and wrote English opening/verification reports. Created and extracted a working-folder review ZIP; verified all included bytes, CRCs and Git integrity. Added a temporary static-server check of extracted build assets.
Rejected: Claiming the user's screenshot proves all three responsive widths, or changing Browser/Chrome configuration silently. Browser plugin is enabled locally but the current runtime still reports no available browser; official setup/recovery steps were provided. Final score, nine screenshots, native browser verification and Classroom receipt remain pending.

## 2026-11-08 — Connected-desktop QA continuation
Tool: Codex.
Asked for: Continue plan.md and execution-status.md after the user reported successful browser opening and screenshot capture.
Kept: Existing implementation, build and automated evidence; preserved the user's untracked clubflow-screenshot.png unchanged.
Changed: Inspected the supporting 747 × 727 raster and retried current-runtime browser selection/discovery. This IDE runtime still has no available browser. Prepared BROWSER-QA-HANDOFF.md with the exact remaining acceptance, responsive, HTML, offline, scoring and archive steps for the connected desktop chat.
Rejected: Renaming a partial preview into a required screenshot, counting raster dimensions as measured CSS viewport width, or claiming that browser availability in another chat means this runtime can control it. Browser QA remains pending here.
