# ClubFlow “Fix these” review

| Brief problem | Implementation / observed evidence | Browser status |
| --- | --- | --- |
| Inconsistent dates | One campaign timeline; model validates close/interview ordering; fixed demo clock disclosed | Pending visual review |
| Wrong Review title | Review h1 and document title describe application review; no Draft Campaign badge | Rendered/source checked; browser pending |
| Drawer obscures list | Details stay in page flow; wide-screen side-by-side layout | Three-width visual check pending |
| Scheduling counts disagree | Counts derive from eligible rows; conflict preset checked as 4 Proposed + 2 Conflict + 2 Unassigned = 8 | Domain/component passed; visual pending |
| Fake conflict | A01/A02 share an applicant and overlapping time; both rows flagged; three resource/adjacency tests pass | Domain/component passed; visual pending |
| Sample role overlap | Applicant S IDs and interviewer I IDs use different fictional people | Data/source checked |
| Verified claims outside scope | No student/account/attachment verification claim in the UI | Source checked; final visual pending |
| Template footer | ClubFlow/team footer replaces old copyright/legal/support links | Source checked; final visual pending |
