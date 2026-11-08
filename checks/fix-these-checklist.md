# ClubFlow Fix these review — final build

| Brief problem | Final evidence |
| --- | --- |
| Inconsistent dates | Shared campaign timeline and disclosed fixed demo clock; TC-02/03 and domain validation; three restored states identified in responsive-checks.md |
| Wrong Review title | Correct Review h1/document title in browser DOM, all three Review screenshots and Chromium AX tree |
| Drawer obscures list | In-flow details below the list at 360/768, beside it at 1280; measured nonintersecting rectangles; all three Review images |
| Scheduling counts disagree | Restored conflict preset shows 8 = 4 Proposed + 2 Conflict + 2 Unassigned; derived counts; TC-06/09/13 |
| Fake conflict | A01/A02 actually share an applicant/time; reciprocal reasons; TC-07 manual overlap and valid adjacency; domain tests cover applicant/interviewer/room overlaps |
| Sample role overlap | Separate fictional applicant and interviewer IDs/people in demoData.js; real restored names visible in the timetable |
| Verified claims outside scope | No account/student/attachment verification claim; local fictional PDF and frontend-only limitations disclosed |
| Template footer | ClubFlow/team footer visible in all nine final full-page images, without copied legal/support links |

QA-SHOT-01 is resolved: old build 398/360, final build 360/360. Caption clipping
is local to screen-reader-only text; no page wrapper hides overflow. Additional
native modal focus, contrast and label-in-name defects were corrected and are
recorded in AI-LOG.md and browser-qa/ evidence. Chromium scope and screen-reader
testing limits remain explicit; Classroom upload is not part of these passes.
