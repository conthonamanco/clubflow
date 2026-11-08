# ClubFlow — PA#2 responsive prototype

## 1. Team

| Member | Student ID |
| --- | --- |
| Trần Minh Hiển | 24127037 |
| Võ Nguyên Khoa | 24127191 |

Codex implemented and verified this workspace under Hiển's existing configured
Git identity, with actual AI use recorded in AI-LOG.md. No manual work is falsely
attributed to either student. Both members must review and explain the code.

## 2. How to open it

The included dist is the final production build. No npm or outside network is
needed to serve it:

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173/#/ with JavaScript enabled. Direct hash URLs below
also work. Serve over HTTP; double-clicking the React shell is not supported.
To rebuild/develop using Node 24:

```powershell
npm ci
npm test
npm run build
npm run preview
```

All CSS, SVGs and the fictional CV PDF are local. Browser verification blocks
outside HTTP(S) while preserving localhost; it includes direct route loads,
native PDF opening and CSV downloads. No CDN, external fonts, APIs or analytics.

Changes persist only in this origin's localStorage (clubflow-pa2-v1). The visible
reference clock is fixed demo time in UTC+07, not the real current date. Six
explicit demo presets replace the whole snapshot after confirmation; navigation
never seeds data. Use the default review-pending preset for existing applications
or campaign-draft for an empty new campaign. Publishing does not create applicants.
Save operations distinguish stored drafts from unsaved working edits. Storage
failure messages disclose that durable saving failed. All applicant data is fake.

## 3. Screens

| Path | ClubFlow screen | User actions | Main-flow links |
| --- | --- | --- | --- |
| /#/ | Create Recruitment Campaign | Edit campaign/positions/dates/quotas, save draft, preview, validate and publish | Header/workflow and next-step anchors open /#/review or /#/scheduling |
| /#/review | Application Review | Search/filter/sort/paginate; open in-flow profile/SOP/local CV; save/discard notes; decide one application; download filtered CSV | Header links all three routes; next-step opens /#/scheduling |
| /#/scheduling | Interview Scheduling | Configure window/duration/rooms/interviewers/availability; first-fit generation; manual edits/live conflicts; save/export; gate and confirm | Header anchors return to Campaign or Review |

Counts derive from the shared snapshot. A01/A02 are two applications from the
same student: deciding one does not decide the other. Only Shortlisted rows
enter scheduling. Conflict checks cover applicant/interviewer/room overlaps,
qualifications, availability, active rooms, duration and campaign bounds;
adjacent sessions are allowed. Confirmation requires closed applications, no
pending decisions, at least one valid session, no Conflict/Unassigned and a saved
draft. Confirmed locks every business edit across routes and reload. It does not
publish final recruitment Pass/Fail results. No-shortlisted skips confirmation.

## 4. Your design choices

Forest green, warm paper and system fonts with Georgia headings support a quiet
Executive workspace. Each screen has one h1 and a clear next action. Mobile has
three visible navigation links; tablet adds columns; desktop adds a sidebar and
parallel list/details. Details stay below/beside the list, never a covering drawer.
Long Vietnamese names/titles wrap. The timetable uses a labeled, keyboard-focusable
internal scroller; the document itself does not scroll sideways at any required width.
Statuses use words and explanations as well as color. Shared dates/counts and
separate applicant/interviewer identities correct the brief's inconsistent examples.

All nine final full-page screenshots and nine error/dialog states were checked
in actual Chrome via user-authorized local Playwright. Final semantic checks use
browser DOM, local official Nu (0 errors/0 warnings on six documents), Chromium AX
trees and keyboard interaction. An 18-state axe scan has zero violations; 30
incomplete contrast items were checked with computed colors. See checks/README.md.
These checks do not claim screen-reader announcements or universal compatibility.

## 5. Not wired yet

No backend, authentication, production authorization, applicant/result portal,
interviewer assessments, email/SMS/push, external calendars or final results.
No fake Settings/Log out controls appear. Notes are separated in UI/CSV but not
protected by server authorization. The local CV is a public fictional sample.
All actions within these three Executive screens are implemented; out-of-scope
services are not presented as working controls. Classroom upload is separate and
has not occurred. See checks/execution-status.md for final artifact status.

## 6. CSS

React + Vite + plain CSS only. Spacing tokens: 4, 8, 12, 16, 24, 32, 48, 64 px;
a few alignment offsets are documented in the self-assessment. Mobile first;
768 px adds columns, 1024 px adds the sidebar, 1280 px allows parallel Review
details and three interviewer cards. Body/forms are 16 px; standalone targets
measure at least 44 × 44 px, including clickable checkbox labels. Smaller text
is reserved for metadata. No CSS !important or fixed page width. Overflow clipping
is limited to visually hidden accessibility text; the table scrolls internally.
Runtime dependencies remain React/React DOM; test tools are isolated in ignored tmp/.
