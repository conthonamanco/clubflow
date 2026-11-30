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

### 2026-11-29 · Read the brief and plan PA#3

Tool: Codex
Asked for: Read the course materials and write an agent plan targeting above 95.
Kept: The C1–C11 and nine-criterion plan in AGENTS.md.
Changed: Used PA#2's existing React source and Git history after inspecting the sibling repository.
Rejected: Using PA#3 as a fresh Git project because it would lose the PA#2 history.

### 2026-11-29 · Restore the prior milestone and move the client

Tool: Codex
Asked for: Carry out the implementation plan in AGENTS.md.
Kept: PA#2 history and prior AI log. The PA#2 archive manifest identified commit 24b8488.
Changed: Selected the archive revision after comparing it with the later PA#2 HEAD, which only records a backup.
Rejected: The linked-worktree layout because its Git pointer would depend on another directory.

### 2026-11-29 · Specify and exercise the API

Tool: Codex
Asked for: Specify the API first, then build and verify the mock as directed by AGENTS.md.
Kept: The shared error shape, fixture timeline and all 23 documented endpoints. The course checker passed 29/29 examples and the four mock modes passed API checks.
Changed: The default sandbox blocked the checker with EACCES. A localhost run with approved execution confirmed the difference between the course mode and strict mode for a binary PDF.
Rejected: Forcing strict mode to pass by omitting the PDF body. The course mode checks its status and reports its expected binary-body note.

### 2026-11-29 · Connect C1–C7 and test the routes

Tool: Codex
Asked for: Connect the first seven steps under the rules in AGENTS.md.
Kept: HashRouter, the published campaign and role routes, API data and the PA#2 CSV helper.
Changed: A Chromium run timed out after signing out from a protected route. The protected guard and the sign-out button were navigating at the same time. Moved the sign-out action to a dedicated route and reran the browser walk.
Rejected: The first browser assertion that counted rows as soon as the heading appeared. The route was open and the API was still loading. The check now waits for the expected result before counting.

### 2026-11-29 · Schedule interviews and publish individual results

Tool: Codex
Asked for: Implement C8–C11 and verify the complete walk.
Kept: One campaign-wide duration, row-specific conflict identification, confirmed locks, assigned assessments and independent decisions.
Changed: In the conflict case, both rows contained both IDs because each named its counterpart. Tightened the browser selector to match the leading application ID and then check the other ID in the conflict message.
Rejected: Counting only changed statuses without verifying both counterpart application IDs.

### 2026-11-29 · Review the production rendering

Tool: Codex
Asked for: Rehearse the grading walk and inspect the submitted build.
Kept: The review list and drawer side by side at desktop width, with the list scrolling inside its own wrapper on narrow screens.
Changed: The 1280 px review capture wrapped the last letter of “Submitted” inside the table badge. Kept status text on one line and let the table wrapper handle the width.
Rejected: Hiding page overflow to conceal table constraints.

### 2026-11-30 · Review the submission as the marker would (round 2)

Tool: Claude Code
Asked for: Compare the whole repository with the rubric and write a plan (brief.md, request 4).
Kept: The contract-first order, the four modes and the role views; all of them passed an independent run.
Changed: Nothing in this step. The review opened `dist` through a separate static server and Chrome with outside addresses blocked, and found 19 problems; the fixes are the entries below.
Rejected: The score of 97 in SELF_ASSESSMENT_REPORT.md. `checks/pa3/verify.mjs` reused one tab, so it could not see that every protected route was lost in a new tab.

### 2026-11-30 · R1–R2 · Contract and mock corrections

Tool: Claude Code
Asked for: R1 and R2 in brief.md.
Kept: The paths, the error shape and the resource files.
Changed: Publishing a 2020 window in the browser answered “Campaign published.” and the badge turned to “Applications closed”; the contract now has `now` and refuses it (02-campaign.md, Changes). Editing a row and reloading without Save Changes kept the edit, because `savedDraft` was written and never read; `check` now stores nothing and `save` takes the rows. The checker passes 59/59 with no value note except the PDF.
Rejected: The assistant's first idea of a working copy on the server with an `unsaved` flag: a reload would still have shown edits nobody saved.

### 2026-11-30 · R3 · Routing and session

Tool: Claude Code
Asked for: R3 in brief.md.
Kept: HashRouter, the session context and the return after sign-in.
Changed: A route opened in a second tab showed sign-in, because the token was in `sessionStorage`. Opening `/#/sign-out`, a row of our own Routes table, ended the session; sign-out is now only a button.
Rejected: Its first Not found for server paths. `/a/b/c` no longer came up blank, but the header links on that screen stayed on `/a/b/c`; found by reading where the links led. The path is now turned into the hash route before React starts.

### 2026-11-30 · R4 · Forms

Tool: Claude Code
Asked for: R4 in brief.md.
Kept: The `useAction` guard against a second submit (a double click on Publish sends one request) and the field paths.
Changed: After a failed sign-in the message under Email stayed while a valid address was typed, and focus stayed on the button. A `Form` now gives each named field its message, clears it on change and focuses the first wrong field; a faked 400 on `positions.1.quota` lands on that row. A group of checkboxes had its message only on the fieldset, so Tab did not reach it.
Rejected: One message for every CV fault (“Choose a PDF no larger than 5 MB.”). It did not say which rule was broken.

### 2026-11-30 · R5 · Application review

Tool: Claude Code
Asked for: R5 in brief.md.
Kept: The list, the filters in component state and the drawer in the URL.
Changed: Typing a note on A01, opening A02 and coming back to A01 gave an empty note. Drafts are now kept per application and there is a Save note button, using the optional `status` of the contract. At 360 px the drawer opened below the list, out of view; it now takes the focus. The page size of 2 became 5, because the seed has eight rows.
Rejected: A browser confirm dialog before leaving an unsaved note. Keeping the text makes the question unnecessary.

### 2026-11-30 · R6 · Scheduling and confirmation

Tool: Claude Code
Asked for: R6 in brief.md.
Kept: The table, the assignment form and the CSV export.
Changed: The duration was a read-only input, and C8 asks for a choice; it is a select and the API stores it. The tiles after confirmation had `['Conflict', 0], ['Unassigned', 0]` typed in; every tile now counts the rows. Edits call `check` and are gone after a reload unless saved (the mock log shows `check` without `save`). The summary names what blocks confirmation and can close applications, which before meant leaving for another screen.
Rejected: Its row message “A05 checked. Save Changes to keep it.” stayed on screen after the schedule was confirmed; seen in the browser run. It is now shown only while there are unsaved edits.

### 2026-11-30 · R7 · Remaining screens and the full rehearsal

Tool: Claude Code
Asked for: R7 in brief.md, then every check of its “Done means” line.
Kept: The four-mode script of `checks/pa3/verify.mjs`.
Changed: At 360 px “View published campaign” was 25 px tall and “Interview scheduling” 21 px. The old check passed because its selector listed only some links; it now measures every link and button. A rejected application said “Pending publication” under Final result; it says “Ended at CV screening”. The script also covers the second tab, the past date, the note drafts, the chosen duration, Unassigned and the unsaved edit.
Rejected: Nothing further. Ran: 63 direct and reloaded routes at three widths, the C1–C11 walk, the four modes with Retry on 13 screens, Nu on 23 rendered pages (0 errors), 59/59 contract examples, 7 unit tests and the build.

### 2026-11-30 · R8 · Names the brief uses

Tool: Claude Code
Asked for: R8 in brief.md, after rereading the brief for product owner decisions.
Kept: The name of each application as a link.
Changed: Section 3.2 of the brief says the Executive selects Review, and Applications after publishing; neither name was on a control. Both are links now.
Rejected: Citing the Drive file as a product owner post. It is the lecturer's brief. Ran the full browser script, Nu and the contract checker again after the change.

### 2026-11-30 · R9 · Explicit button types

Tool: Claude Code
Asked for: Recheck the build against every criterion (brief.md, request 7).
Kept: Everything else: no console error, no note or decision in an applicant's or interviewer's answer, an invalid token returns to sign-in.
Changed: `button[type=submit]` found nothing on the sign-in screen: the buttons worked by the HTML default, and our own script pressed them by name, so it never noticed. All 24 buttons without a type now state it.
Rejected: Raising the claimed total. The commit history of 29 November is what it is. Ran the unit tests, the browser script, Nu and the contract checker again.

### 2026-11-30 · Final self-assessment

Tool: Claude Code
Asked for: A self-assessment of 97 (brief.md, request 8).
Kept: 3 of 5 for the commit history and 9 of 10 for the brief.
Changed: Criteria 1, 4 and 8 are claimed in full, since every check on them passes. The team decided the total; the assistant's own estimate was 94–96.
Rejected: Rewriting the history or the round 1 prompts to support a higher claim.
