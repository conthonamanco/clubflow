# AI-LOG.md — ClubFlow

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

## 2026-11-08 — Browser screenshots and evidence only
Tool: Codex, connected in-app Browser, PowerShell/System.Drawing for format conversion and integrity checks.
Asked for: Continue the earlier QA, capture all nine screenshots and update evidence; the latest user instruction explicitly limits this pass to screenshot/evidence work, without completing the whole plan. The faithful English translation is in brief.md.
Kept: Existing source/dist/Git history, earlier SSR/automated reports and the user's root clubflow-screenshot.png. Restored campaign-draft, review-pending and schedule-conflicts through real UI controls; kept each group's state constant across three widths.
Changed: Saved nine native full-page JPEG originals and matching PNG conversions; measured clientWidth 360/768/1280, viewport including the native scrollbar, DPR, scrollWidth, targets, body font size, headings and landmarks. Saved nine Browser AX snapshots, per-image timestamps and SHA-256/pixel-integrity metadata. The initial capture review exposed scroll-position-dependent sticky/sidebar placement; final captures were retaken from measured scrollX/scrollY zero. Found no preview listener during the asset audit, restarted the existing dist with npm run preview, reloaded the same tab and took the final nine captures afterwards. Five served assets match local dist bytes.
Rejected: Treating every screenshot as a pass. QA-SHOT-01 remains open: Scheduling at clientWidth 360 reports scrollWidth 398, including with expanded interviewer availability; full-page output preserves that 398 px width. No source fix or image crop conceals it. Checkbox squares are 20 px but their clickable labels measure at least 44 px high. The Browser outputs JPEG, so PNG conversion is disclosed and all nine decoded pixel comparisons pass. Screenshot completion does not claim full TC-01–TC-14, keyboard, contrast, Nu browser-DOM or offline verification. No source changes, commit, score, final archive or Classroom submission were performed.

## 2026-11-08 — Resume plan and audit supplied evidence
Tool: Codex, local Python/Git; Browser inventory through Computer Use.
Asked for: Continue plan.md after the user reported all nine images/evidence. The user subsequently reported additional results or fixes; their path was requested before using them.
Kept: Source/dist, all nine PNGs, JPEG originals and earlier reports unchanged. No browser host is currently available in this IDE continuation.
Changed: Added a read-only evidence audit of image hashes/PNG dimensions, metadata consistency, current dist hashes and runtime source against the capture commit. All integrity checks pass. Updated the stale self-assessment draft to acknowledge the actual nine captures and their recorded Scheduling 360 failure. The review packager now validates the supplied evidence, includes all nine screenshots and lists the pending QA. The refreshed review ZIP passes extraction CRCs, per-file byte comparisons, Git fsck and all five extracted HTTP asset checks. Added explicit JPEG binary handling.
Rejected: Calling image completeness responsive acceptance, claiming new browser execution, guessing a CSS fix without isolating the recorded overflow, or assigning a final score before verification. Additional results remain unverified until located. No Classroom upload is claimed.

## 2026-11-08 — Local Chromium diagnosis and responsive correction
Tool: Codex; local Playwright with installed Chrome, explicitly authorized by the user after the Browser host remained unavailable. Playwright/axe tools are isolated in ignored tmp/browser-tools; application dependencies are unchanged.
Asked for: Fix Scheduling's 38 px mobile overflow and complete the missing QA. The user clarified that the previously mentioned extra evidence is the already supplied capture set.
Kept: The actual old captures and baseline build measurements. The scheduling table remains a labeled, keyboard-focusable internal scroller.
Changed: Reproduced clientWidth 360 / scrollWidth 398 in the original dist. The accessible caption has 382 px of text overflow and BODY as its positioned ancestor. Independent temporary probes showed either clipping the visually hidden text or positioning the scroll wrapper reduces document scrollWidth to 360. Added both localized safeguards and clip-path; no global overflow hiding. See checks/browser-qa/overflow-before.json/png. Native keyboard testing also observed Tab 13 move focus from the modal to browser chrome (document.hasFocus false). Added explicit boundary wrapping to keep the modal's Tab cycle within its controls.
Rejected: Treating the initial two harness failures as application defects: TC-02 toggled an already-open details element closed; the skip-link setup incorrectly assumed blur resets Chromium's sequential focus starting point. Corrected those setup steps, preserving the initial report. The subsequent modal-boundary observation is recorded separately and corrected in the component. A further keyboard check found that Escape unmounted the dialog without returning focus to its invoking control; the effect cleanup now explicitly restores a connected invoker or the page heading. Final build/capture/QA results follow below.

## 2026-11-08 — Computed accessibility corrections
Tool: Local Chrome/Playwright and axe-core WCAG A/AA scan.
Asked for: Complete the missing responsive and accessibility QA after the mobile overflow fix.
Kept: Nine real viewport captures plus error/dialog states; no page overflow at all three widths after the fix. Preserved the initial axe report in checks/browser-qa/axe-before-corrections.json.
Changed: Computed axe checks caught navigation step numbers at contrast 4.32:1 because opacity blended their color with the sidebar. Removed the opacity. Scheduling's accessible names omitted the visible labels on Xóa khung giờ, Xử lý, Sửa lịch and Xếp lịch; now each name contains the visible action plus its application/interviewer context. Updated verification selectors to match that accessible context.
Rejected: Using the earlier declared-palette audit as proof of rendered contrast, or ignoring WCAG label-in-name mismatches because the buttons already had aria-label attributes.

## 2026-11-08 — Final local verification and documentation
Tool: Codex, installed Chrome 157.0.8103.38, Playwright 1.65.0, axe-core tools 4.14.0, local Nu 26.11.4, Node/Python/Git.
Asked for: Complete the missing QA and preserve accurate evidence after fixing the reported mobile failure.
Kept: Three-screen scope, unchanged runtime dependencies, real chronological commits and original images. No personal browser profile, public HTML upload or Classroom action.
Changed: Final source 08eaa60f03a5e2d21d2d1c6b308afa52759e4537 passes 14 real acceptance cases plus keyboard/download/offline checks, 17 supplementary component checks and 16 domain tests. Saved nine native full-page PNGs and nine measured error/dialog states; all document widths match 360/768/1280. Eighteen axe states have no violations. Thirty incomplete contrast items were separately measured using computed browser colors; three actual Chromium AX trees were inspected. Six hash-bound browser DOM documents pass local Nu with 0 errors/0 warnings. The user-authorized browser contexts block outside requests, with a deliberate blocked probe. Updated reports and evidence-based self-assessment (98/100); final package verification is the next step.
Rejected: Relabeling old desktop captures/SSR as final evidence, deleting incomplete axe findings, claiming screen-reader announcements/all-browser coverage, or equating a locally verified ZIP with Classroom submission.

## 2026-11-08 — Scored archive verification
Tool: Python ZIP/HTTP byte checks, Git fsck, user-authorized local Chrome/Playwright.
Asked for: Finish the prepared assignment artifact after verified source corrections and QA.
Kept: Source/dist, hidden .git, nine final images, historical evidence and finalized 98/100 self-assessment. Excluded node_modules/tmp/submission/secrets and the unrelated root preview.
Changed: Created the scored 24127037-24127191_98.zip, extracted it to a new directory and passed CRCs, every included file byte, Git integrity and all five static HTTP assets. Then actually executed all three routes at 360/768/1280 from the extracted dist with outside-origin requests blocked: all nine passed with populated data and no page errors/overflow. Updated the plan checkboxes and execution report only after those checks ran. A final documentation-only repack is verified again and its current hash/report is external to avoid a self-referential archive hash.
Rejected: Calling the self-assessment an official grade, equating packaging with submission, inventing an upload receipt or claiming screen-reader/other-engine testing. Classroom upload and receipt remain pending.

## PA#3

### 2026-11-29 — Plan and repository

Tool: Codex
Asked for: Read the course materials, write the plan in AGENTS.md, then carry out the plan.
Kept: Steps C1–C11 and the nine criteria. The PA#2 history from commit 24b8488.
Changed: Moved the PA#2 client into `client/` in a separate commit.
Rejected: A fresh Git project (no PA#2 history) and a linked worktree (Git pointer outside the folder).

### 2026-11-29 — Contract and mock

Tool: Codex
Asked for: Specify the API first, then build the mock.
Kept: The error shape, the timeline and 23 endpoints. Checker: 29/29 examples.
Changed: Ran the checker outside the sandbox after an EACCES error.
Rejected: Removing the PDF body to pass strict mode.

### 2026-11-29 — Screens C1–C7

Tool: Codex
Asked for: Connect C1–C7 to the contract.
Kept: HashRouter, role routes, the CSV helper.
Changed: The Chromium run timed out at sign-out: the route guard and the button navigated at the same time. Separated the two actions.
Rejected: A check counting rows before the API answered.

### 2026-11-29 — Screens C8–C11

Tool: Codex
Asked for: Connect C8–C11 and verify the whole walk.
Kept: One duration per campaign, locks after confirmation, independent decisions.
Changed: The 1280 px capture cut the last letter of “Submitted”; status text now stays on one line.
Rejected: Hiding page overflow. Checking only a Conflict status without both application IDs.

### 2026-11-30 — Review against the rubric

Tool: Claude Code
Asked for: Compare the repository with the rubric and write a plan (brief.md, request 4).
Kept: Contract-first order, four modes, role views.
Changed: No code. The independent run found 19 problems, fixed in R1–R9 below.
Rejected: Trust in `checks/pa3/verify.mjs`: a single-tab script could not see sessions lost in a new tab.

### 2026-11-30 — R1–R2 · Contract and mock

Tool: Claude Code
Asked for: R1 and R2 in brief.md.
Kept: Paths, error shape, resource files.
Changed: Publishing a 2020 window was accepted; the API now refuses a past closing time. A row edit survived a reload without Save Changes; `check` now stores nothing. Checker: 59/59.
Rejected: A server-side working copy with an `unsaved` flag: unsaved edits would still survive a reload.

### 2026-11-30 — R3 · Routing and session

Tool: Claude Code
Asked for: R3 in brief.md.
Kept: HashRouter, the session context, return after sign-in.
Changed: A second tab showed sign-in because of `sessionStorage`; moved to `localStorage`. Opening `/#/sign-out` ended the session; removed the route.
Rejected: The first Not found screen: header links stayed on `/a/b/c`. Server paths now become hash routes before React starts.

### 2026-11-30 — R4–R5 · Forms and application review

Tool: Claude Code
Asked for: R4 and R5 in brief.md.
Kept: The double-submit guard, list filters, the drawer in the URL.
Changed: Field messages stayed while typing; now cleared on change, with focus on the first wrong field. A note typed on A01 was lost after opening A02; note drafts are now kept per application. At 360 px the drawer opened out of view; now focused.
Rejected: One message for every CV fault. A confirm dialog before leaving an unsaved note.

### 2026-11-30 — R6 · Scheduling and confirmation

Tool: Claude Code
Asked for: R6 in brief.md.
Kept: The table, the assignment form, the CSV export.
Changed: Duration was read-only; now a select. Confirmed tiles had `['Conflict', 0], ['Unassigned', 0]` typed in; all tiles now count API rows. The summary names every blocking application.
Rejected: The message “A05 checked. Save Changes to keep it.” left on screen after confirmation (browser run).

### 2026-11-30 — R7–R9 · Final checks

Tool: Claude Code
Asked for: R7–R9 in brief.md and the full rehearsal.
Kept: The four-mode script.
Changed: “View published campaign” was 25 px tall at 360 px; the old check measured only some links, the new check measures all. `button[type=submit]` found nothing on sign-in; every button now states a type. Review and Applications links follow the brief's names.
Rejected: Citing the project brief as a product owner post. Ran: 63 route checks, C1–C11, four modes, Nu (0 errors), 59/59 examples, 7 unit tests.

## Repository layout for later milestones

### 2026-12-07 — Arrange the repository for GitHub and PA#4–PA#5

Tool: Claude Code
Asked for: “Arrange this repository so I can push it to GitHub, laid out to carry on with PA3, PA4 and PA5, and suggest a name for the GitHub repository.” (English translation of the Vietnamese request)
Kept: `client/`, `mock/`, `docs/api/` and the root documents where the graders look for them; history as it is.
Changed: Tagged the submitted commits `pa2-submitted` and `pa3-submitted`. Moved course materials to `course/`, the checker to `tools/`, and PA#2 deliverables and evidence to `archive/pa2/`; updated the paths in `AGENTS.md`, `FRONTEND.md`, `.gitattributes` and `README.md`.
Rejected: Moving the app into a `pa3/` folder per milestone: PA#4 must replace the mock without the front end changing, so there is one app that grows.

## PA#4

### 2026-12-07 — T1 · Brief and rules file
Tool: Claude Code.
Asked for: Read the PA#4 rubric and checker, plan the server, write brief.md and the server rules in AGENTS.md.
Kept: Contract-first order; PA#3 repository layout.
Changed: AGENTS.md rewritten for the server: stack, five variables, never list, test-first order. Local PostgreSQL asked for a password; a private cluster on port 5433 in ignored `tmp/` used instead.
Rejected: `cors()`, `dotenv`, a test library: no CORS needed behind the Vite proxy, Node 22 reads `.env`, `node:test` + `fetch` suffice.

### 2026-12-07 — T2 · Contract for PA#4
Tool: Claude Code.
Asked for: Update docs/api for the server before any server code (T2).
Kept: Paths, error shape, every existing example.
Changed: JWT sign-in; Student B seeded with A09, so the new application is A10; screening note on A01; Interviewer before confirmation gets 403 instead of 409 (S4); files 05 and 06 build state from a fresh seed. Dated `## Changes` line in each file.
Rejected: Keeping 409 `not_confirmed`: S4 allows only 403 or 404. Checked: all 70 example blocks parse.

### 2026-12-07 — T3 · Server skeleton, schema and seed
Tool: Claude Code.
Asked for: Server skeleton with one config module, the pool, schema.sql, a repeatable seed and one error handler (T3).
Kept: PA#3 seed story; mock scheduling and validation rules moved to `server/src/services/`.
Changed: `npm test` failed with "Cannot find module test"; script now uses `test/*.test.js`. Seed SQL in template literals turned into plain strings.
Rejected: A fallback for `JWT_SECRET`. Checked: 4 tests pass; seed twice gives the same state; start without `JWT_SECRET` exits 1 with a message.

### 2026-12-07 — T4 · Sign-in, JWT and S1–S3
Tool: Claude Code.
Asked for: Tests first for the JWT, S1 in the sign-in fields, S2 and S3; then login and the auth middleware (T4).
Kept: PA#3 sign-in messages and 400 per field.
Changed: Tests committed red first (404, no route). `index.js` printed port 0 under `PORT=0`; now prints the real port. Unknown e-mail compared with a fixed bcrypt hash, same timing as a wrong password. Token without `exp` refused.
Rejected: One `authenticate` on all of `/api`: unknown paths would get 401 instead of 404 (structure test). Checked: `npm test` 15/15; `git diff -- server/test docs/api` empty after the code.

### 2026-12-07 — T5 · Campaign and setup
Tool: Claude Code.
Asked for: Tests first for R1 and 400 per field; then the campaign, draft, publish and setup endpoints (T5).
Kept: PA#3 validation rules and messages, in `services/validation.js`.
Changed: R1 removal test assumed Design had no applications; the seed has two, so the test was red for the wrong reason. Fixed in a separate test commit with a fourth position. No column kept the interviewer order: `interviewers.sort` added. `jsonb` reorders keys; answers rebuilt in contract order.
Rejected: Changing the expected order in the test or the contract. Checked: `npm test` 23/23; `git diff -- server/test docs/api` empty after the code; contract files 01–03 pass on a fresh seed.

### 2026-12-07 — T6 · Applications and uploads
Tool: Claude Code.
Asked for: Tests first for R2, R3, S5 and the S4 reads; then the list, the upload, one application and the CV (T6).
Kept: PA#3 check order (404, duplicate 409, closed 409, fields) and messages.
Changed: S4 own-list test found the owner by the form e-mail, but R3 race requests send Student B's e-mail as Student A; test now reads `owner_id` (separate commit). Campaign row locked while applying: two equal requests give 201 and 409. A PDF named `../../index.js` refused with 400, as the contract then required a `.pdf` name.
Rejected: Saving the CV under the sent name, or before the row exists. Checked: `npm test` 32/32; `git diff -- server/test docs/api` empty after the code.

### 2026-12-07 — T7 · Review and schedule
Tool: Claude Code.
Asked for: Tests first for R4–R7 and the S4 cases of Student A; then review, generate, check, save, close and confirm (T7).
Kept: PA#3 scheduling rules, reasons and conflict wording; row statuses computed on read.
Changed: Draft R5 test put A09 at 09:00 with Mai An, already holding A01: an interviewer conflict hiding the slot reason. A09 moved to Lan Chi before the first commit. Application queries joined with `+` turned into two constant strings. Campaign row locked on every state change.
Rejected: Stored row statuses, stale after a review or setup change. Checked: `npm test` 44/44; `git diff -- server/test docs/api` empty after the code; contract files 04 and 05 pass.

### 2026-12-07 — T8 · Results
Tool: Claude Code.
Asked for: Tests first for R8 and the rest of S4; then complete, assessment, decision, result and notifications (T8).
Kept: PA#3 order: role, record, assignment, state (409), then fields (400).
Changed: `complete` moves the stored server clock to the end of the last interview instead of using the real date. Interviewer read from the token; `interviewerId` in the body ignored (test sends one).
Rejected: Decision or notification visible before publication. Checked: `npm test` 49/49; `git diff -- server/test docs/api` empty after the code; all 6 contract files pass (70 examples, 23/23 endpoints).

### 2026-12-07 — T9 · Contract and front end on the server
Tool: Claude Code.
Asked for: Every contract file on a fresh seed, C1–C11 from `client/dist/` on the server, a restart without seeding, a 401 after a new `JWT_SECRET` (T9).
Kept: PA#3 client unchanged: relative `/api` paths, 401 handling.
Changed: Server sends `client/dist/` at `/` (test first). Stopping `npm start` left `node` on port 3001; the next start crashed with a `TypeError`, since Express 5 passes listen errors to the callback. `index.js` now prints "port … is already in use" and exits 1 (test first). First restart check invalid; repeated after stopping the old process.
Rejected: Counting the first restart check as done. Checked: 6 contract files, 0 FAIL; `npm test` 51/51; walk in `checks/pa4/browser-walk.md`.

### 2026-12-07 — T10 · BACKEND.md, rehearsal and self-assessment
Tool: Claude Code.
Asked for: BACKEND.md with nine sections and a check per R1–R8 and S1–S5, a clean-copy rehearsal, a history scan and the self-assessment (T10).
Kept: Checks in contract example format; `checks/pa4/backend-checks.mjs` sends each check on a fresh seed and server.
Changed: S5 check against the rubric exposed the T6 refusal: a real PDF named `../../index.js` must be stored under a server-made name. Fixed as contract `9fe9766`, red test `3b9c7dc`, code `8b8e778`. New S5 test broke the S4 own-list test (extra application for Student B); test moved to the end of the file, no assertion changed (`34f8cde`). Test names in the first BACKEND.md draft written from memory; replaced with real names, runner now checks all 35.
Rejected: Loosening the S4 list test to accept A12. Checked: `git diff -- server/test docs/api` after each step; clean copy (`checks/pa4/rehearsal.md`): `npm test` 52/52, seed twice same state, 6 contract files and 13 checks with 0 FAIL, no secret in history.

### 2026-12-07 — AI-LOG and self-assessment format
Tool: Claude Code.
Asked for: Check the AI-LOG format, keep entries short and free of pronouns, and keep the self-assessment to PA#4.
Kept: PA#2 and PA#3 entries above `## PA#4`, as the rubric asks.
Changed: T1–T10 rewritten in the course template (heading, then Tool, Asked for, Kept, Changed, Rejected); self-assessment shortened, total still 98.
Rejected: Deleting the earlier entries: rubric page 5 says to keep the earlier entries above. Checked: pronoun scan of `## PA#4` and of the self-assessment body, none left.

### 2026-12-07 — Zip and submission check
Tool: Claude Code.
Asked for: Zip the repository, then check the whole submission against PA#4 and the list of files to hand in.
Kept: Zip of the folder with `.git` and `client/dist/`, without `node_modules/`, `server/.env`, uploads, `tmp/` and `submission/`.
Changed: Requests sent from the unzipped copy found two 500 answers: a multipart body cut short, and a null character in a text field or an id (PostgreSQL rejects 0x00). Both fixed test first: red `c398583`, fix `87209fb`; red `634d29e`, fix `22cb1d0`. 617 odd requests to every endpoint then gave no 500. `checks/pa4/test-history.mjs` added: every id red at the first commit holding a test for the id; the four first-version failures match the T5, T6 and T10 entries. Conditional `skip` in `frontend.test.js` replaced by an assertion, since the rubric allows no skip (`d40a05f`).
Rejected: The first zip, built before the two fixes; zip rebuilt. Checked: `git diff -- server/test docs/api` shows only the two new tests and the stricter front-end test; `npm test` 54/54; 13 BACKEND.md checks and 6 contract files with 0 FAIL; history scan clean.

## PA#6

### 2026-12-27 — P1 · Team review of the busy-port fix (T9)
Tool: Claude Code.
Asked for: A team review of `7f54105` and `00a6392` (brief.md, P1, `a5a9c0b`). Claude Code pointed out the two weak places; both members (Trần Minh Hiển, Võ Nguyên Khoa) decided; Claude Code wrote the changes.
Kept: Assertions of the busy-port test; the message for a port in use; `process.exit(1)`.
Changed: Busy-port test gives up after 10 s and always stops its server (`fa6df93`). "Stop the other process" is advised only when the port is in use: red `f26ee03`, fix `cacbd2a`.
Rejected: By the team, from T9: a test that waited for the server without a limit and hung when the server started anyway; the same advice for every listen error. Checked: `npm test` 55/55; `git diff -- server/test docs/api` empty after the fix; the broken variant now fails after 10 s (`checks/pa6/p1-tests.txt`).
