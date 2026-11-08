# Behavior verification

Date: 8 November 2026. Source: current implementation; see build-metadata.json
for the source commit. Evidence: domain-tests.txt and component-checks.json.

Domain tests use Node's built-in test runner. Component tests use real React
events/state in jsdom with simulated dialog/download primitives. They do not
measure layout or prove native browser keyboard/download behavior.

| Case | Observed automated result | Remaining browser work |
| --- | --- | --- |
| TC-01 | All three fresh simulated routes initialize the same 10/9 snapshot; hash navigation changes the rendered page without reseeding | Direct production URL loads in browser |
| TC-02 | Publish leaves zero applications; explicit restore loads 10; cancel restore preserves data | Native dialog/focus and visual empty states |
| TC-03 | Missing name, invalid timeline and fractional quota are blocked; entered values retained | Error focus/readability at all widths |
| TC-04 | Reject A01 leaves A02 Shortlisted; subsequent decision gives 1 Pending, 6 Shortlisted, 3 Rejected | Browser profile/decision interactions |
| TC-05 | Search/filter/sort/pagination work; closing details preserves search; CSV includes all filtered rows and excludes notes/CV path | Actual downloaded CSV and local PDF open |
| TC-06 | Deterministic first-fit gives six valid assignments; working generation is not persisted before Save | Browser generation/save response |
| TC-07 | Applicant/interviewer/room overlap flags both sessions; adjacency is allowed; manual UI overlap marks two rows | Inspect explanations and resolve dialogs visually |
| TC-08 | Missing interviewer/shared time/room gives Unassigned without Reject; reasons rendered | Browser config editing |
| TC-09 | Reject removes the saved assignment; newly shortlisted application starts Unassigned | Cross-route browser roundtrip |
| TC-10 | Duration/room/availability changes invalidate old slots; confirmation blocked | Browser error and table layout |
| TC-11 | Open period, pending review, Unassigned and Conflict independently block the domain action; UI shows blocking reasons | Native confirmation sequence |
| TC-12 | Unsaved navigation supports discard, regenerate cancel preserves data, manual edit/save survives remount | Real reload/close warning, storage and downloads |
| TC-13 | Confirmed survives JSON roundtrip/remount; business actions reject writes; UI disables campaign/schedule controls and makes notes read-only | Native reload and browser interactions |
| TC-14 | No shortlisted applications displays the skip state and no confirmation action | Visual empty state |

Additional regressions passed: cleared dates remain renderable; uppercase Đ
search normalizes; same-preset reset clears filters; corrupted storage recovers;
storage write failure does not report successful durable saving. Simulated DOM
semantic checks require one h1, sequential headings, landmarks and associated
labels on all controls in each route.

Final complete browser status for every case: **pending**. The later
screenshot-only continuation explicitly restored three presets, sorted Review
oldest first, opened A01, and expanded Scheduling availability to create the
nine required images. These setup actions and the displayed counts/warnings
are recorded in responsive-checks.md and browser-evidence/; they are not a full
execution of TC-01–TC-14. Native behavior and remaining acceptance cases were
not signed off. Do not turn automated results or screenshots into a broader
claim that native browser interaction or all responsive QA passed.
