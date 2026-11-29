# ClubFlow PA#3 front end

## Team

| Name | Student ID |
| --- | --- |
| Trần Minh Hiển | 24127037 |
| Võ Nguyên Khoa | 24127191 |

## How to run it

Use a Node version supported by the installed Vite version. Verification used Node 24.

From the repository root in one terminal:

```sh
node mock/server.mjs
```

In a second terminal:

```sh
cd client
npm ci
npm run dev
```

Open the localhost URL printed by Vite. For production preview, run
`npm run build` and `npx vite preview` from `client/`. Both Vite modes
proxy relative `/api` requests to port 3001. The included `client/dist/` also
works on an offline static server that forwards `/api` to the mock.

Change `MOCK_MODE` to `slow`, `error`, or `empty` and restart only the
mock to check those modes. In PowerShell, use
`$env:MOCK_MODE = 'slow'` before starting it and
`Remove-Item Env:MOCK_MODE` to return to the normal default.
A mock restart resets business data but preserves valid demo tokens. In
error mode, sign-in remains available. To test Retry, start in error mode,
open a data route, restart in normal mode and press Retry on the same page.

From the root, with a fresh normal mock, run
`node contract-check.mjs --base http://localhost:3001`. Restart the mock
before each full run because the examples change its data.

## Demo accounts

| Name in examples | Role | Email | Password |
| --- | --- | --- | --- |
| exec | Executive | exec@clubflow.test | exec-demo |
| studentA | Applicant | studenta@clubflow.test | studenta-demo |
| studentB | Applicant | studentb@clubflow.test | studentb-demo |
| int-content | Interviewer | content@clubflow.test | content-demo |
| int-comms | Interviewer | comms@clubflow.test | comms-demo |


## Routes

| Browser path | Role | Steps | API calls and prerequisites |
| --- | --- | --- | --- |
| `/#/` | Public | C1 | GET /api/campaign |
| `/#/login` | Public | C2 | POST /api/auth/login |
| `/#/sign-out` | Any | C2 | Clears the browser session and redirects to the public campaign. |
| `/#/executive` | Executive | C2 | Home links |
| `/#/executive/campaign` | Executive | C3, C9 | GET and PUT /api/campaign/draft, POST /api/campaign/publish and /api/campaign/close |
| `/#/executive/setup` | Executive | C4 | GET /api/campaign, GET and PUT /api/setup |
| `/#/executive/review` | Executive | C7 | GET /api/applications. CSV uses the filtered API data. |
| `/#/executive/review?application=A01` | Executive | C7 | GET /api/applications and /api/applications/A01, GET /api/applications/A01/cv, PATCH /api/applications/A01/review |
| `/#/executive/schedule` | Executive | C8–C9 | GET /api/schedule and /api/campaign, POST /api/schedule/generate, /api/schedule/save and /api/schedule/confirm, PATCH /api/schedule/rows/:id. Generate after shortlisting. Export uses the returned rows. |
| `/#/executive/results` | Executive | C10–C11 | GET /api/applications, POST /api/schedule/complete, PUT /api/applications/:id/decision, POST /api/applications/:id/result. Confirm the schedule, then record completion and collect assessments. |
| `/#/applicant` | Applicant | C2 | Home links |
| `/#/apply/content`, `/#/apply/comms` | Applicant | C5 | GET /api/campaign and /api/setup, POST /api/applications |
| `/#/applicant/applications` | Applicant | C6, C11 | GET /api/applications |
| `/#/applicant/applications/A01`, `/#/applicant/applications/A02` | Applicant | C6, C11 | GET /api/applications/:id and /api/applications/:id/cv. Seed links belong to studentA. |
| `/#/applicant/notifications` | Applicant | C11 | GET /api/notifications. Empty until a result is published. |
| `/#/interviewer` | Interviewer | C2 | Home link |
| `/#/interviewer/interviews` | Interviewer | C10 | GET /api/applications. Empty until confirmation. |
| `/#/interviewer/interviews/A01`, `/#/interviewer/interviews/A02` | Assigned interviewer | C10 | GET /api/applications/:id and /api/applications/:id/cv, POST /api/applications/:id/assessment. The detail is available after confirmation and the form opens after the interview round is complete. |
| `/#/unknown` | Public | C2 | Not-found screen |

### End-to-end marking walk

1. On a fresh mock, open the published campaign and follow Apply. Sign in as
   **studentB** to create a new application for each position. Use any valid
   demo student ID, a PDF under 5 MB and at least the 09:00 slot. Student A's
   Content and Communications applications A01 and A02 are seeded so
   their direct URLs work. To check the duplicate flow, apply as **studentA**
   for Content and submit the form. It opens A01.
2. Sign in as **exec**. In Campaign setup, try an invalid publication,
   save the corrected draft, preview and publish it. Save Interview setup.
   Review A01 and A02 separately and shortlist them. Reject or shortlist
   any additional Student B submissions so no application remains Submitted.
3. Open Interview Scheduling. Generate the default draft. Edit A02 to
   09:00 with its Communications interviewer and Room 202. Both rows
   conflict because they are for the same student. Save Changes and open the
   approval summary. While applications are open, confirmation is refused.
4. In Campaign setup, choose Close applications and Confirm closing.
   The mock uses the same Vietnam-time clock across all screens. Back in
   scheduling, confirmation names the conflicting records. Resolve A02 to
   09:20, then approve and confirm. View both interviews as **studentA**.
5. As **exec**, open Final results and mark the interview round complete.
   This advances the mock demo clock beyond the interview window. As
   **int-content** assess A01, then as **int-comms** assess A02. As **exec**,
   save and publish Pass for A01 and Fail for A02. As **studentA**, verify
   the separate results and both in-app notifications.

## Product owner decisions

The implementation uses the supplied ClubFlow brief. The explicit closing
and interview completion actions make the fixed demo timeline reproducible.
They are team implementation choices.

## Libraries

- React and Vite are carried forward from PA#2.
- React Router uses HashRouter for reloadable, offline-friendly routes.
- Controlled React forms and plain CSS use native elements and retain the
  PA#2 green and paper palette. The mock uses Node built-in modules only.
- Browser and HTML verification tools run separately from the app.

## Not done

See the final self-assessment for verification limits.
