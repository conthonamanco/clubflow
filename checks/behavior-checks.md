# Final behavior verification

Source/build: 08eaa60f03a5e2d21d2d1c6b308afa52759e4537; installed Chrome 157.0.8103.38, local Playwright
1.65.0, production dist. Exact checks/observations and time:
[behavior.json](browser-qa/behavior.json). No backend or real applicant data.

| Case | Result | Actual browser steps |
| --- | --- | --- |
| TC-01 | Pass | Fresh direct production visits to every route; navigate and compare the stored snapshot. |
| TC-02 | Pass | Restore draft, preview, publish, open empty Review; cancel and accept explicit restore. |
| TC-03 | Pass | Clear required name and enter fractional quota; publication blocked with values retained. |
| TC-04 | Pass | Reject A01 without changing same-student A02; shortlist pending A07. |
| TC-05 | Pass | Search, open/close profile, save/discard note, filter/sort/pagination; download CSV and open local CV. |
| TC-06 | Pass | Generate six valid slots, reload before Save to prove generation was unsaved, regenerate and save. |
| TC-07 | Pass | Edit A02 into A01 applicant overlap; verify both rows; restore and verify adjacent sessions. |
| TC-08 | Pass | Remove all interviewer position mappings through checkboxes, generate, inspect real Unassigned reasons. |
| TC-09 | Pass | Save generated schedule, reject A01 in Review, return and confirm assignment removed. |
| TC-10 | Pass | Invalidate saved sessions by duration, active room and interviewer availability changes. |
| TC-11 | Pass | Block confirmation for open applications, pending decisions, conflicts and unassigned rows. |
| TC-12 | Pass | Unsaved navigation discard, regeneration cancel, manual save/reload and native beforeunload. |
| TC-13 | Pass | Confirm all eight valid sessions; verify locks on every route and after native reload. |
| TC-14 | Pass | Restore no-shortlisted demo; inspect skip state and absence of confirmation control. |
| KEYBOARD | Pass | Tab/Shift+Tab, skip link, route focus, dialog focus containment/Escape and return focus, table keyboard scroll, label activation. |
| DOWNLOAD-OFFLINE | Pass | Download real schedule CSV; abort a deliberate outside-network probe; direct-load routes with outside requests blocked. |

Actual CSV downloads are retained as browser-qa/review-filtered.csv (two filtered
application rows, no internal note/CV path) and schedule.csv (eight rows). The
local CV link opened a new browser tab and its PDF signature was checked. Native
beforeunload occurred after editing, then reload restored the saved duration.
The confirmed lock survived all routes and reload. Each test used an isolated
profile and explicit UI demo restore; navigation never seeded demo data.

Complementary checks: 16 Node domain tests and 17 React/jsdom component checks
pass. Domain tests cover all three overlap resources, adjacent slots, shared
availability, immutable state, confirmation gates and safe CSV. Component checks
also cover same-preset reset, corrupted storage and simulated write failure;
those storage-failure injections were not repeated as native-browser failures.
See domain-tests.txt and component-checks.json for their precise scope.

Initial harness failures are retained in behavior-initial.json and described in
AI-LOG.md. Current results are from the final build. No error is hidden by
relabeling an unrun case. Accessibility and offline limits are stated separately.
