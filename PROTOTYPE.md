# ClubFlow — PA#2 responsive prototype

## 1. Team

| Member | Student ID |
| --- | --- |
| Trần Minh Hiển | 24127037 |
| Võ Nguyên Khoa | 24127191 |

Codex implemented the current source in this workspace under Hiển's existing
Git configuration. This report does not attribute unperformed manual work to
either student. Both members still need to review and explain the code.

## 2. How to open it

Use the included production build; the grader does not need npm or a rebuild:

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:4173/#/`, `/#/review` or `/#/scheduling` in a browser with
JavaScript enabled. Serve the dist directory over HTTP; double-clicking the HTML
file is not the supported React launch method. There are no external fonts,
CDNs, images, APIs or network resources needed at runtime. All assets, including
the fictional CV PDF, are bundled. Actual network-disabled browser verification
is still pending; the local HTTP asset integrity audit has passed.

To develop or rebuild with Node.js 24 (the version used here):

```powershell
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Vite preview is on port 4173. Stop another server using that port first. Rebuild
after changing source; never edit dist as a substitute for changing source.

### Demo data and the clock

On a clean origin, all routes initialize the same `review-pending` snapshot:
one published campaign, 10 applications from 9 students, 2 Pending Review,
6 Shortlisted, 2 Rejected and 6 initially Unassigned interviews. Navigating does
not create or approve any application.

The visible **Dữ liệu mô phỏng** section shows a fixed reference clock in Vietnam
time. Confirmation uses that clock, so results do not depend on the day a grader
opens the prototype. Application dates are 1 November 2026 08:00 through
7 November 2026 22:00; interviews are on 10 November, 09:00–12:00 by default.

Open **Đổi tình huống kiểm tra**, choose a dataset, select **Khôi phục bộ dữ liệu**
and confirm. Restore replaces saved business data and resets UI filters and
unsaved edits. Cancel keeps the current data.

| Dataset | Initial state | Reference clock, UTC+07 |
| --- | --- | --- |
| `campaign-draft` | Draft; no applications or assignments | 31 Oct 2026 09:00 |
| `review-pending` | Default; 2 pending, 6 shortlisted, 2 rejected | 8 Nov 2026 09:00 |
| `schedule-conflicts` | 8 shortlisted; 4 Proposed, 2 Conflict, 2 Unassigned | 8 Nov 2026 09:00 |
| `schedule-valid` | 8 valid Proposed assignments; ready to confirm | 8 Nov 2026 09:00 |
| `applications-open` | Valid assignments, but applications have not closed | 6 Nov 2026 12:00 |
| `no-shortlisted` | 10 rejected; skip interview confirmation | 8 Nov 2026 09:00 |

To demonstrate creation, restore `campaign-draft`, edit/save/preview/publish it,
then follow Applications. Those pages remain empty because no applicants have
submitted. Explicitly restore `review-pending` to simulate the later received-
applications stage. The two datasets describe different stages; Publish itself
never seeds applications.

### Saving and resetting

Campaign and Scheduling have unsaved working copies. Save as Draft permits an
incomplete campaign; Publish and updates to a published campaign validate the
configuration. Save Changes persists a schedule draft even if it still contains
conflicts. It never confirms the schedule. A changed assignment immediately
updates conflict indicators in the working copy.

Notes are explicitly saved; Shortlist/Reject saves the selected application's
decision and note. A rejected application's existing assignment is removed.
Newly shortlisted applications start Unassigned. Returning to another profile
with unsaved notes is blocked until Save or Discard. Navigation with unsaved
campaign/scheduling edits offers Save, Discard or Stay. Reload/close uses a native
unsaved-work warning.

Persisted data uses the `clubflow-pa2-v1` localStorage key for the current origin.
The demo restore control is the supported reset mechanism. For clean-origin
testing, clear this site's storage using the browser's site-data tools, then
reload. Changing host/port uses a different origin. Corrupted/incompatible data
loads the default with an explanation. Storage write failure is explicitly
reported; session-only changes are not presented as a successful durable save.

## 3. Screens

| Route | Brief screen / user task | Main-flow links |
| --- | --- | --- |
| `/#/` | Create Recruitment Campaign: details, departments/positions, quotas, interview window, draft, preview and publish | Duyệt hồ sơ → `/#/review`; sidebar links to all three routes |
| `/#/review` | Application Review: global counts, accent-insensitive search, position/status filter, sort, five-item pagination, readable profile/SOP/CV, private notes, per-application decisions, filtered CSV | Lập lịch phỏng vấn → `/#/scheduling` when at least one application is Shortlisted; sidebar and campaign return links |
| `/#/scheduling` | Interview Scheduling: assign interviewers/availability, select rooms, generate first-fit, edit/resolve/assign, save, export and confirm | Sidebar to campaign/review; empty state returns to `/#/review` |

Navigation uses actual hash anchors. The skip link focuses main content. Local
CV links open the bundled PDF in a new tab. Preview and confirmation are dialogs
within the existing screens, not new main-flow pages.

Before confirmation, application, interviewer and room overlaps are checked as
half-open intervals. Adjacent interviews are allowed. The same student cannot
have overlapping interviews for different positions. First-fit is deterministic:
submission time/ID, ascending slots, interviewer ID and room ID. It does not
claim globally optimal scheduling. Unassigned explains missing qualified people,
shared time or available combinations. Manual edits may be saved with Conflict
indicators for later resolution.

Confirmation requires a published/closed campaign, no pending CV decisions,
one valid assignment per Shortlisted application and zero Conflict/Unassigned.
There is no confirmation for an empty eligible set. The final action checks
these rules again and persists Confirmed, locking campaign configuration, CV
decisions/notes and schedules across all routes and reloads. Export remains
available. Confirmation does not announce recruitment results.

## 4. Your design choices

- A forest-green, warm-paper workspace with serif page headings and system body
  text creates a calm recruitment desk. A local SVG mark and CSS illustration
  replace network-dependent assets.
- Three persistent workflow links replace unrelated dashboard/settings links.
- Review details appear after the list on smaller layouts and beside it on wide
  layouts. They never use an overlay that obscures the application list.
- Review uses wrapping application cards. Scheduling keeps the useful timetable
  in its own labeled horizontal scrolling region; the page itself must not scroll
  horizontally. Nine Browser captures and width measurements now exist in
  `screenshots/` and `checks/responsive-checks.md`. Scheduling at clientWidth
  360 currently reports scrollWidth 398; this observed defect remains open.
- Statistics always state their scope. Application and unique-student counts
  differ; A01 and A02 belong to one student. Both sides of a genuine overlap
  are marked. The conflict preset has 4 + 2 + 2 = 8 rows.
- No university-verification claims, copied legal/support footer or confusing
  final-acceptance labels appear.

## 5. Not wired yet

No backend, authentication, production authorization, applicant submission/result
portal, interviewer assessment, email/SMS/push, external calendar or final Pass/
Fail publication. CV access is a public, fictional local PDF in this frontend
prototype. Notes are segregated in the Executive UI/export, not protected by a
server authorization boundary. No inactive Settings/Log out controls are shown.

Search, filtering, export, notes, decisions, scheduling and confirmation within
the three-screen scope are implemented. Outstanding QA is listed in
`checks/execution-status.md`. The latest pass supplied nine full-page screenshots,
geometry/AX snapshots and image/build hashes only. It did not finish the complete
Browser QA, fix the observed Scheduling 360 overflow, score, commit, package or
submit the project. Earlier Nu results still cover React SSR rather than Browser
outerHTML.

The subsequent full-plan continuation audits these nine captures against the
unchanged build in `checks/evidence-audit.json` and includes them in a refreshed,
extraction-verified review archive. The current Browser host is unavailable;
additional results/fixes reported by the user await a file location. No final
score or Classroom submission is claimed. Current status takes precedence over
the earlier screenshot-only scope: see `checks/execution-status.md`.

## 6. CSS

Plain CSS only, no UI/CSS framework and no `!important`. Shared custom properties
use the 4, 8, 12, 16, 24, 32, 48, 64 px spacing scale. Mobile is default;
768 px adds columns and 1024 px adds the desktop sidebar/campaign summary.
1280 px allows the review list and details side by side and three interviewer
cards. Verification widths remain exactly 360, 768 and 1280 px.

Body/form text is 16 px; standalone links/buttons use at least 44 px minimum
height. Small badge/eyebrow metadata is separate from body copy. Declared text/
background pairs pass calculated 4.5:1 contrast (`checks/contrast.json`); actual
computed styles and interaction states still need browser inspection.
