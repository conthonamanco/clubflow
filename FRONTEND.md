# ClubFlow front end (PA#3, running on the PA#4 server)

## Team

| Name | Student ID |
| --- | --- |
| Trần Minh Hiển | 24127037 |
| Võ Nguyên Khoa | 24127191 |

## How to run it

PA#4: the front end runs on the Express server in `server/`; `BACKEND.md` says how to set it up. From `server/`, after `npm run seed`:

```sh
npm start
```

Open `http://localhost:3001/`: the server sends the built `client/dist/` and answers `/api` on the same origin. To work on the client, run `npm ci` and `npm run dev` in `client/` instead: Vite (dev and preview) forwards relative `/api` requests to port 3001.

The PA#3 mock in `mock/` still follows the PA#3 contract and still runs with `node mock/server.mjs`, with `MOCK_MODE` set to `slow`, `error` or `empty`; it is not the PA#4 back end.

## Demo accounts

| Name in examples | Role | Email | Password |
| --- | --- | --- | --- |
| exec | Executive | exec@clubflow.test | exec-demo |
| studentA | Applicant | studenta@clubflow.test | studenta-demo |
| studentB | Applicant | studentb@clubflow.test | studentb-demo |
| int-content | Interviewer | content@clubflow.test | content-demo |
| int-comms | Interviewer | comms@clubflow.test | comms-demo |


## Routes

Every path opens directly on a freshly seeded server, in a new tab and after a reload.

| Path | Role | Steps | Endpoints | Notes |
| --- | --- | --- | --- | --- |
| `/#/` | Public | C1 | GET /api/campaign | Apply leads to sign-in when signed out. |
| `/#/login` | Public | C2 | POST /api/auth/login | Signed in, it goes to the home of the role. |
| `/#/executive` | Executive | C2 | none | Home. |
| `/#/executive/campaign` | Executive | C3, C9 | GET and PUT /api/campaign/draft, POST /api/campaign/publish, POST /api/campaign/close | Read-only after C9. |
| `/#/executive/setup` | Executive | C4 | GET and PUT /api/setup, GET /api/campaign | Read-only after C9. |
| `/#/executive/review` | Executive | C7 | GET /api/applications | Screening is read-only after C9. |
| `/#/executive/review?application=A01` | Executive | C7 | GET /api/applications, GET /api/applications/:id, GET /api/applications/:id/cv, PATCH /api/applications/:id/review | The list with the drawer open. |
| `/#/executive/schedule` | Executive | C8, C9 | GET /api/schedule, GET /api/campaign, GET /api/applications, POST /api/schedule/generate, /check, /save and /confirm, POST /api/campaign/close | Shows “No schedule yet” until a draft is generated (after C7). |
| `/#/executive/results` | Executive | C10, C11 | GET /api/applications, POST /api/schedule/complete, PUT /api/applications/:id/decision, POST /api/applications/:id/result | Shows a message until the schedule is confirmed (after C9). |
| `/#/applicant` | Applicant | C2 | none | Home. |
| `/#/apply/content` | Applicant | C5 | GET /api/campaign, GET /api/setup, POST /api/applications | Student A already applied: submitting opens A01. |
| `/#/apply/comms` | Applicant | C5 | as above | Student A already applied: submitting opens A02. |
| `/#/apply/design` | Applicant | C5 | as above | Student A has not applied. |
| `/#/applicant/applications` | Applicant | C6, C11 | GET /api/applications |  |
| `/#/applicant/applications/A01` | Applicant (studentA) | C6, C11 | GET /api/applications/:id, GET /api/applications/:id/cv |  |
| `/#/applicant/applications/A02` | Applicant (studentA) | C6, C11 | as above |  |
| `/#/applicant/notifications` | Applicant | C11 | GET /api/notifications | Shows “No notifications yet” until a result is published (after C11). |
| `/#/interviewer` | Interviewer | C2 | none | Home. |
| `/#/interviewer/interviews` | Interviewer | C10 | GET /api/applications | Shows a message until the schedule is confirmed (after C9). |
| `/#/interviewer/interviews/A01` | Interviewer (int-content) | C10 | GET /api/applications/:id, GET /api/applications/:id/cv, POST /api/applications/:id/assessment | After C9; before that the API answers 403 `not_confirmed` and the screen says why. |
| `/#/interviewer/interviews/A02` | Interviewer (int-comms) | C10 | as above | After C9; before that the API answers 403 `not_confirmed` and the screen says why. |
| `/#/unknown` | Public | — | none | Not found. `/no-such` and `/a/b/c` give the same screen. |

Signed out, every Executive, Applicant and Interviewer route goes to `/#/login` and comes back after sign-in. Another role's route shows “Access denied” with a link home. Sign out is a button in the header; no address signs anyone out.

### Walk of C1–C11

The server's clock starts at `APP_NOW`, 2026-11-18 09:00, on every seed. Applications close on 2026-11-23 and interviews are on 2026-11-24.

1. **C1, C2, C5, C6.** Open `/#/`, press Apply under Design and sign in as **studentA**: the app returns to the form. Submit it with a PDF and at least one slot: A10 is created. Apply for Content: the existing A01 opens. **studentB** has A09 (Communications) and can apply for Content and Design.
2. **C3, C4.** As **exec**, Campaign setup: clear the name or set the closing date before the opening date, then Publish Campaign. Correct it, Save as Draft, Preview Campaign, Publish Campaign. Then Interview setup.
3. **C7.** Application review: shortlist A01 and A02, and decide every other Submitted application (A09, and A10 if you created it). A03–A08 are already rejected. Continue to Interview Scheduling.
4. **C8.** Generate draft: both rows are Proposed. Edit A02 to 09:00 with Room 202: both rows become Conflict and name each other. For **Unassigned**, set the window to 09:00–09:20 and regenerate; or shortlist A05, who is free at 09:00 only, then move A01 to 09:40 and use + Assign Slot on A05.
5. **C9.** Approve & Confirm Schedule lists what blocks it. Close applications now, Confirm schedule (refused, naming the applications), Resolve, Confirm schedule. Campaign, screening and schedule are now read-only.
6. **C10, C11.** Final results: Mark interviews complete (the server's clock moves past the interviews). Sign in as **int-content** for A01 and **int-comms** for A02 and submit the assessments. As **exec**, save and publish Pass for A01, then Fail for A02. As **studentA**, see each result and the two notifications.

## Product owner decisions

No post of the product owners is cited: where the brief leaves room, the choices below are the team's.

- Closing applications early and marking the interviews complete are Executive actions, so that the walk does not depend on the day it is run.
- A rejected applicant sees “Rejected” at CV screening and “Ended at CV screening” in place of a result.
- Generating a schedule replaces the stored draft at once; edits to its rows are stored by Save Changes.

## Libraries

- **React 19 and Vite** — carried over from PA#2.
- **React Router 7, `HashRouter`** — routes that reload on any static server.
- **No form library** — controlled React forms with one shared `Form` and `Field` in `client/src/recruitment/ui.jsx`.
- **Plain CSS** — the tokens and palette of PA#2, bundled in the build.
- Playwright, Chrome and the Nu checker are used only by `checks/pa3/` and are not dependencies of the app.

## Not done

- There is no known step of C1–C11 that does not work.
- Filters of the review list are kept while the screen is open, not after a reload.
- A note that was not saved is kept while the review screen is open; leaving the screen drops it. The same holds for unsaved schedule edits.
- The checks ran in Chrome only; no screen reader was used.
