# ClubFlow “Fix these” review

| Brief problem | Implementation / observed evidence | Browser status |
| --- | --- | --- |
| Inconsistent dates | One campaign timeline; model validates close/interview ordering; fixed demo clock disclosed | Pending visual review |
| Wrong Review title | Review h1 and document title describe application review; no Draft Campaign badge | Observed in three captured Review states; full behavior audit pending |
| Drawer obscures list | Details stay in page flow; wide-screen side-by-side layout | A01 shown below list at 360/768 and beside list at 1280; no overlay in captured states |
| Scheduling counts disagree | Counts derive from eligible rows; conflict preset checked as 4 Proposed + 2 Conflict + 2 Unassigned = 8 | Observed in Browser AX/captures; no manual regeneration test in screenshot pass |
| Fake conflict | A01/A02 share an applicant and overlapping time; both rows flagged; three resource/adjacency tests pass | Restored preset displays reciprocal applicant-overlap reasons at 09:00–09:20; manual overlap tests pending |
| Sample role overlap | Applicant S IDs and interviewer I IDs use different fictional people | Data/source checked |
| Verified claims outside scope | No student/account/attachment verification claim in the UI | Source checked; final visual pending |
| Template footer | ClubFlow/team footer replaces old copyright/legal/support links | Observed in nine full-page captures |

Screenshot-only continuation: see `responsive-checks.md` and
`browser-evidence/`. This table does not sign off the entire brief. New observed
defect QA-SHOT-01 remains open: Scheduling at clientWidth 360 reports scrollWidth
398. Source corrections and full remaining QA were outside the user's latest
scope; no fix or final score was applied.
