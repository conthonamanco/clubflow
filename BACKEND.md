# ClubFlow back end (PA#4)

The Express server in `server/` behind the PA#3 front end. It implements the contract in `docs/api/`, keeps its data in PostgreSQL, signs users in with JWT, stores CV uploads and enforces rules R1–R8 and flaws S1–S5 of the PA#4 rubric.

## 1. Team

| Name | Student ID |
| --- | --- |
| Trần Minh Hiển | 24127037 |
| Võ Nguyên Khoa | 24127191 |

## 2. How to run it

Database: **PostgreSQL 17** (the graders' `postgres:17`; also run here on PostgreSQL 18). Node 22. Nothing else: no cloud service, no object store.

In `server/`:

```sh
npm ci --ignore-scripts
cp .env.example .env      # then set DATABASE_URL and a long random JWT_SECRET
npm test                  # on an empty database; the tests seed it themselves
npm run seed              # drops and recreates the tables, loads the brief's example; same state every time
npm start                 # http://localhost:3001/ (the API under /api, client/dist/ at /)
```

Each variable of `server/.env.example`:

- `PORT` — the port the server listens on, on every interface (`3001`).
- `DATABASE_URL` — the PostgreSQL connection string; the only way the server finds its database. Required.
- `JWT_SECRET` — the key that signs the tokens (HS256). Required: empty or missing, the server stops with a message.
- `UPLOAD_DIR` — the folder for CV files, relative to `server/` (`uploads`, outside `server/src/`); created when missing.
- `APP_NOW` — the server's clock after a seed (`2026-11-18T09:00`, the brief's example date), so that applications are open when we mark. Closing applications and marking interviews complete move this stored clock.

`checks/pa4/contract-each.mjs` sends each file of `docs/api/` and `checks/pa4/backend-checks.mjs` each check of section 5, each on a fresh seed and a restarted server, as the graders do. Last results: `checks/pa4/contract-each.txt` and `checks/pa4/backend-checks.txt`.

## 3. Demo accounts

| Name in examples | Role | Email | Password | Who |
| --- | --- | --- | --- | --- |
| exec | Executive | exec@clubflow.test | exec-demo | The club's recruitment lead |
| studentA | Applicant | studenta@clubflow.test | studenta-demo | Student A, with A01 (Content) and A02 (Communications) |
| studentB | Applicant | studentb@clubflow.test | studentb-demo | Student B, with A09 (Communications) |
| int-content | Interviewer | content@clubflow.test | content-demo | Mai An, assigned to Content |
| int-comms | Interviewer | comms@clubflow.test | comms-demo | Lan Chi, assigned to Communications and Design |

The internal screening note the seed puts on A01: **Strong feature-writing sample; ask about weekly availability.**

No person is both an applicant and an interviewer. A03–A08 belong to Students C–H, applicant rows of `users` with no password (stored hash `!`), so no one can sign in as them; their applications are already screened, as in the brief's story; a new application is `A10`.

## 4. Data model

`server/db/schema.sql`, run by `npm run seed`. Dates are Vietnam local time as `YYYY-MM-DDTHH:mm` text, as in the contract.

| Table | Main fields | Links |
| --- | --- | --- |
| `users` | `id`, `email` (unique), `name`, `role` (`executive`, `applicant`, `interviewer`), `password_hash` (bcrypt) | — |
| `campaigns` | `id` (`fall26`), the published `name`, `club`, `description`, `instructions`, `opens_at`, `closes_at`; `draft` (the Executive's unpublished copy, JSON); `closed`; `duration`, `slots` (the club's slots); `clock` (from `APP_NOW`); `interviews_complete` | — |
| `departments` | `id`, `name`, `sort` | → `campaigns` |
| `positions` | `id`, `title`, `quota`, `description`, `requirements`, `sort` | → `campaigns`, → `departments` |
| `interviewers` | `user_id`, `slots` (availability), `sort` | → `users` |
| `interviewer_positions` | `user_id`, `position_id` | → `interviewers`, → `positions` |
| `rooms` | `id`, `name`, `selected` | — |
| `applications` | `id` (`A01`…, from the sequence `application_number`), `owner_id`, `student_id`, `name`, `email`, `statement`, `slots`, `cv_name` (shown), `cv_file` (stored name), `submitted_at`, `status`, `note`, `decision`, `result`; unique (`owner_id`, `campaign_id`, `position_id`) | → `users`, → `positions` |
| `schedules` | `date`, `start_time`, `end_time`, `duration`, `status` (`draft`, `confirmed`) | → `campaigns` |
| `schedule_rows` | `application_id`, `start_time`, `interviewer_id`, `room_id` (row statuses are computed when read) | → `applications`, → `users`, → `rooms` |
| `assessments` | `application_id`, `interviewer_id`, `rating`, `feedback` | → `applications`, → `users` |
| `notifications` | `id`, `application_id`, `user_id`, `result`, `message` | → `applications`, → `users` |

## 5. Rules and checks

Each check below starts from a fresh `npm run seed` and `npm start`; where it needs a state the seed does not have, its first requests create it through the API. `{{token:<name>}}` is the token of that demo account (sign in with `POST /api/auth/login`). `node checks/pa4/backend-checks.mjs` runs them all that way and compares status, field names and values.

| Id | Enforced in | Tests that prove it | Check |
| --- | --- | --- | --- |
| R1 | `server/src/routes/campaign.js`, `server/src/services/validation.js` | `campaign-setup.test.js`: `R1 publish with an empty name, closing before opening and a quota of 0 answers 400 per field and changes nothing`; `R1 publish refuses a window already past, a position without a department and empty lists, each on its own field`; `R1 publish refuses to remove a position that has applications, and allows removing one that has none` | [R1](#r1--a-campaign-publishes-only-when-it-is-complete) |
| R2 | `server/src/routes/applications.js` | `applications.test.js`: `R2 an application breaking a field rule gets 400 per field and nothing is stored; a valid one gets 201`; `R2 an application while the campaign is not open gets 409 closed, before the fields, and nothing is stored`; `R2 only an Applicant may apply, and the owner comes from the token, not the form` | [R2](#r2--an-application-is-checked-before-it-is-stored) |
| R3 | `server/src/routes/applications.js`, the unique key of `applications` in `server/db/schema.sql` | `applications.test.js`: `R3 applying twice for one position gets 409 duplicate with the existing id, also when two requests race` | [R3](#r3--one-application-per-position) |
| R4 | `server/src/routes/applications.js`, `server/src/db/applications.js` | `schedule.test.js`: `R4 a review changes only the application in the path, even when the body names another`; `R4 a review with a wrong status, a long note or an unknown id is refused and changes nothing` | [R4](#r4--a-decision-changes-one-application) |
| R5 | `server/src/services/scheduling.js`, `server/src/routes/schedule.js` | `schedule.test.js`: `R5 generate gives each shortlisted application the first free combination that keeps every rule`; `R5 check answers the status of edited rows, with a reason for every Unassigned row, and stores nothing`; `R5 with no shortlist, no draft exists: generate gets 409 no_shortlist, and check, save and confirm get 404`; `R5 check and save refuse rows that are not exactly the draft, or unknown values, with 400 per field` | [R5](#r5--the-draft-schedule-follows-the-brief) |
| R6 | `server/src/services/scheduling.js` | `schedule.test.js`: `R6 two interviews of Student A at 09:00 are a Conflict on both rows, naming each other`; `R6 one interviewer or one room in two overlapping interviews is a Conflict; interviews that only touch are not` | [R6](#r6--every-edit-is-checked-again) |
| R7 | `server/src/routes/schedule.js` (confirm), the `locked` check in `server/src/routes/campaign.js`, `applications.js` and `schedule.js` | `schedule.test.js`: `R7 confirmation is refused while applications are open, an application is unreviewed or a row is in Conflict`; `R7 after confirmation the campaign, the screening, the setup and the schedule answer 409 locked` | [R7](#r7--confirmation-has-conditions-and-then-nothing-changes) |
| R8 | `server/src/routes/applications.js` (assessment, decision, result), `server/src/db/applications.js` | `results.test.js`: `R8 before confirmation and before completion, nothing can be assessed, decided or published`; `R8 only the assigned Interviewer assesses, once, with a rating of 1 to 5 and feedback`; `R8 a decision needs an assessment, is Pass or Fail, stays hidden from the applicant and changes one application`; `R8 publishing a result is final, tells only that applicant, and leaves the other application alone` | [R8](#r8--assessments-and-results) |
| S1 | `server/src/db/*.js`: every query a constant string with `$n` parameters; `server/src/middleware/text.js`: a null character refused on its field; application ids checked in `server/src/routes/applications.js` | `security-s1-s3.test.js`: `S1 sign-in with SQL injection in either field fails, never 500, and the users table survives`; `S1 no query in server/src is a template string or joined with +`; `S1 a null character in a field or an id gets 400 or 404, never 500, and nothing changes` | [S1](#s1--a-query-built-from-strings) |
| S2 | `server/src/config.js`, `.gitignore` | `security-s1-s3.test.js`: `S2 without JWT_SECRET the server stops with a message; with it, it starts and signs in`; `S2 no secret value or fallback in server/src, and process.env is read in config.js only` | [S2](#s2--a-secret-in-the-code) |
| S3 | `server/src/app.js` (no `cors()`, no CORS header) | `security-s1-s3.test.js`: `S3 a request from another origin gets no Access-Control-Allow-Origin, on an answer and on a preflight` | [S3](#s3--cors-open-to-every-origin) |
| S4 | `server/src/services/applicationView.js` (what each role sees), `server/src/db/applications.js` (lists filtered by owner or assignment in the query), `server/src/middleware/auth.js` (roles) | `applications.test.js`: `S4 an Applicant sees only their own applications, without the note, the decision or the assessment`; `S4 another Applicant gets 403 on A01 and its CV, an unknown id 404, and the Executive sees the note`; `S4 an Interviewer reads nothing before the schedule is confirmed`; `schedule.test.js`: `S4 Student A gets 403 on every Executive endpoint, and sees an own interview without the note`; `S4 after confirmation an Interviewer reads only assigned applications, without the note or the decision`; `results.test.js`: `S4 notifications are for Applicants only, and the note never reaches an Applicant or an Interviewer` | [S4](#s4--no-ownership-check) |
| S5 | `server/src/routes/applications.js`: multer in memory with a 5 MiB limit, the `%PDF-` check, `<uuid>.pdf` | `applications.test.js`: `S5 a CV of 5 MiB + 1 byte and an HTML file named cv.pdf are refused and nothing is written`; `S5 a PDF of exactly 5 MiB named ../../evil.pdf is stored under a name the server makes, and served as application/pdf`; `S5 a real PDF named ../../index.js is stored under a name the server makes up, and src/index.js is untouched`; `S5 a multipart body that cannot be read gets 400 bad_body, never 500, and nothing is stored` | [S5](#s5--an-upload-with-no-limits) |

Sign-in, tokens and roles are tested in `auth.test.js` (every protected endpoint answers 401 to no token, another secret, `alg: none`, an expired token and an edited payload). The test names in this table are checked against `server/test/` by `checks/pa4/backend-checks.mjs`.

### R1 — A campaign publishes only when it is complete

Publishing with a missing name, a closing date before the opening date and a quota of 0.

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name": "", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-14T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 0, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"name": "Required.", "closesAt": "Closing must be after opening.", "positions.1.quota": "Enter a whole number from 1 to 1000."}, "details": {}}}
```

The published campaign is unchanged: same name, same closing date, Communications still has a quota of 2.

```http
GET /api/campaign
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {"id": "fall26", "name": "Fall 2026 Recruitment", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-23T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}, "accepting": true}
```

### R2 — An application is checked before it is stored

A statement of 301 words, a slot the club does not have and a CV that is not a PDF.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=design' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word word' -F 'slots=["08:00"]' -F 'cv=@{{file:cv.txt:1KB}};filename=cv.pdf;type=application/pdf'
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"statement": "Enter a statement of at most 300 words.", "slots": "Choose at least one club slot.", "cv": "Choose a PDF no larger than 5 MB."}, "details": {}}}
```

A CV of 6 MB.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=design' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:6MB}};type=application/pdf'
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"cv": "Choose a PDF no larger than 5 MB."}, "details": {}}}
```

Nothing was stored: Student B still has only A09.

```http
GET /api/applications
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications": [{"id": "A09", "positionId": "comms", "position": "Communications", "studentId": "DEMO-B", "name": "Student B", "email": "studentb@clubflow.test", "statement": "I write the newsletter of my faculty.", "slots": ["09:40", "10:00"], "cvName": "student-b.pdf", "submittedAt": "2026-11-17T21:30", "status": "submitted", "interview": null, "result": null}], "confirmed": false, "interviewsComplete": false}
```

Once the Executive closes applications, a complete application is refused too.

```http
POST /api/campaign/close
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {"id": "fall26", "closesAt": "2026-11-18T09:00", …}, "confirmed": false, "accepting": false, "now": "2026-11-18T09:00"}
```

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=design' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};type=application/pdf'
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "closed", "message": "Applications are closed.", "fields": {}, "details": {}}}
```

### R3 — One application per position

Student A applies for Content again: 409 with the id of A01.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentA}}" -F 'positionId=content' -F 'studentId=DEMO-A' -F 'name=Student A' -F 'email=studenta@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};type=application/pdf'
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "duplicate", "message": "You already applied for this position.", "fields": {}, "details": {"id": "A01"}}}
```

Another position of the same campaign is allowed.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentA}}" -F 'positionId=design' -F 'studentId=DEMO-A' -F 'name=Student A' -F 'email=studenta@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};type=application/pdf'
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "A10"}
```

### R4 — A decision changes one application

Shortlist A01 with a new note.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": "Clear sample."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "status": "shortlisted", "note": "Clear sample.", …}, "confirmed": false, "interviewsComplete": false}
```

A02, of the same student, is as it was: still submitted, with its own empty note.

```http
GET /api/applications/A02
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A02", "status": "submitted", "note": "", "decision": null, …}, "confirmed": false, "interviewsComplete": false}
```

Reject A01: only A01 changes again, and its note stays on it.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "rejected", "note": "Clear sample."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "status": "rejected", "note": "Clear sample.", …}, "confirmed": false, "interviewsComplete": false}
```

```http
GET /api/applications/A02
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A02", "status": "submitted", "note": "", "decision": null, …}, "confirmed": false, "interviewsComplete": false}
```

### R5 — The draft schedule follows the brief

State: A01, A02 and A09 shortlisted; A03–A08 stay rejected.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
PATCH /api/applications/A02/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A02", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
PATCH /api/applications/A09/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A09", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

Generate a draft for 09:00–09:40 with 20-minute slots. Only the three shortlisted applications get a row. A01 goes to Mai An (Content), A02 to Lan Chi (Communications) at 09:20, not with A01 at 09:00, because Student A cannot be in two interviews at once. A09 is free only at 09:40 and 10:00, outside the window, so it is Unassigned with its reason, not rejected.

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-24", "start": "09:00", "end": "09:40", "duration": 20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "09:40", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-content", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:20", "interviewerId": "u-comms", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}, {"applicationId": "A09", "name": "Student B", "position": "Communications", "start": null, "interviewerId": null, "roomId": null, "status": "Unassigned", "reason": "No shared availability fits the interview window.", "conflicts": []}]}, "setup": {"duration": 20, …}}
```

A09 is still shortlisted.

```http
GET /api/applications/A09
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A09", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

An interviewer from another position is not a valid assignment: Lan Chi for A01 (Content) and Mai An (Content only) for A02 make both rows Unassigned with the reason; A09, left without an assignment, keeps its own reason.

```http
POST /api/schedule/check
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-comms", "roomId": "r1"}, {"applicationId": "A02", "start": "09:20", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A09", "start": null, "interviewerId": null, "roomId": null}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "09:40", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-comms", "roomId": "r1", "status": "Unassigned", "reason": "The interviewer is unavailable or does not cover this position.", "conflicts": []}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:20", "interviewerId": "u-content", "roomId": "r1", "status": "Unassigned", "reason": "The interviewer is unavailable or does not cover this position.", "conflicts": []}, {"applicationId": "A09", "name": "Student B", "position": "Communications", "start": null, "interviewerId": null, "roomId": null, "status": "Unassigned", "reason": "No shared availability fits the interview window.", "conflicts": []}]}, "setup": {…}}
```

### R6 — Every edit is checked again

State: A01, A02 and A09 shortlisted, and a draft for 09:00–10:20.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
PATCH /api/applications/A02/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A02", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
PATCH /api/applications/A09/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A09", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "draft", …}, "setup": {…}}
```

A01 and A02 both at 09:00–09:20, with different interviewers and rooms: both Conflict, naming each other.

```http
POST /api/schedule/check
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:00", "interviewerId": "u-comms", "roomId": "r2"}, {"applicationId": "A09", "start": "09:40", "interviewerId": "u-comms", "roomId": "r1"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-content", "roomId": "r1", "status": "Conflict", "reason": "Overlaps A02 (same applicant).", "conflicts": ["A02"]}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:00", "interviewerId": "u-comms", "roomId": "r2", "status": "Conflict", "reason": "Overlaps A01 (same applicant).", "conflicts": ["A01"]}, {"applicationId": "A09", "name": "Student B", "position": "Communications", "start": "09:40", "interviewerId": "u-comms", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}]}, "setup": {…}}
```

One interviewer, Lan Chi, with A02 and A09 at 09:40 in two rooms.

```http
POST /api/schedule/check
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:40", "interviewerId": "u-comms", "roomId": "r1"}, {"applicationId": "A09", "start": "09:40", "interviewerId": "u-comms", "roomId": "r2"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-content", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:40", "interviewerId": "u-comms", "roomId": "r1", "status": "Conflict", "reason": "Overlaps A09 (same interviewer).", "conflicts": ["A09"]}, {"applicationId": "A09", "name": "Student B", "position": "Communications", "start": "09:40", "interviewerId": "u-comms", "roomId": "r2", "status": "Conflict", "reason": "Overlaps A02 (same interviewer).", "conflicts": ["A02"]}]}, "setup": {…}}
```

One room, Room 201, with A01 and A09 at 10:00 and different interviewers.

```http
POST /api/schedule/check
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "10:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:00", "interviewerId": "u-comms", "roomId": "r1"}, {"applicationId": "A09", "start": "10:00", "interviewerId": "u-comms", "roomId": "r1"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "10:00", "interviewerId": "u-content", "roomId": "r1", "status": "Conflict", "reason": "Overlaps A09 (same room).", "conflicts": ["A09"]}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:00", "interviewerId": "u-comms", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}, {"applicationId": "A09", "name": "Student B", "position": "Communications", "start": "10:00", "interviewerId": "u-comms", "roomId": "r1", "status": "Conflict", "reason": "Overlaps A01 (same room).", "conflicts": ["A01"]}]}, "setup": {…}}
```

### R7 — Confirmation has conditions, and then nothing changes

State: A01 and A02 shortlisted, A09 not yet reviewed, a draft generated.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
PATCH /api/applications/A02/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A02", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "draft", …}, "setup": {…}}
```

Applications are still open: refused, naming A09, which is not reviewed yet.

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "blocked", "message": "Close applications before confirming.", "fields": {}, "details": {"applicationIds": ["A09"]}}}
```

Close applications: still refused while A09 is not reviewed.

```http
POST /api/campaign/close
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {"id": "fall26", "closesAt": "2026-11-18T09:00", …}, "confirmed": false, "accepting": false, "now": "2026-11-18T09:00"}
```

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "blocked", "message": "Resolve the schedule before confirming.", "fields": {}, "details": {"applicationIds": ["A09"]}}}
```

Reject A09 and save A01 and A02 both at 09:00: refused, naming the two Conflict rows.

```http
PATCH /api/applications/A09/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "rejected", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A09", "status": "rejected", …}, "confirmed": false, "interviewsComplete": false}
```

```http
POST /api/schedule/save
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:00", "interviewerId": "u-comms", "roomId": "r2"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "draft", …}, "setup": {…}}
```

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "blocked", "message": "Resolve the schedule before confirming.", "fields": {}, "details": {"applicationIds": ["A01", "A02"]}}}
```

Resolve it and confirm.

```http
POST /api/schedule/save
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:20", "interviewerId": "u-comms", "roomId": "r2"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "draft", …}, "setup": {…}}
```

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "confirmed", …}, "setup": {…}}
```

After confirmation, changing the campaign, an application or the schedule is refused with 409.

```http
PUT /api/campaign/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name": "Spring 2027"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "locked", "message": "The schedule is confirmed.", "fields": {}, "details": {}}}
```

```http
PATCH /api/applications/A02/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "rejected", "note": ""}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "locked", "message": "The schedule is confirmed.", "fields": {}, "details": {}}}
```

```http
POST /api/schedule/save
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "10:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:20", "interviewerId": "u-comms", "roomId": "r2"}]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "locked", "message": "The schedule is confirmed.", "fields": {}, "details": {}}}
```

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-25", "start": "09:00", "end": "10:20", "duration": 30}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "locked", "message": "The schedule is confirmed.", "fields": {}, "details": {}}}
```

### R8 — Assessments and results

State: A01 and A02 shortlisted, A09 rejected, applications closed, the schedule confirmed (A01 with Mai An at 09:00, A02 with Lan Chi at 09:20).

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
PATCH /api/applications/A02/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A02", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
PATCH /api/applications/A09/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "rejected", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A09", "status": "rejected", …}, "confirmed": false, "interviewsComplete": false}
```

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "draft", …}, "setup": {…}}
```

```http
POST /api/campaign/close
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {…}, "confirmed": false, "accepting": false, "now": "2026-11-18T09:00"}
```

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "confirmed", …}, "setup": {…}}
```

Before the round is marked complete, even the assigned interviewer cannot assess.

```http
POST /api/applications/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating": 4, "feedback": "Clear writing ideas."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "assessment_unavailable", "message": "The assessment is unavailable or already submitted.", "fields": {}, "details": {}}}
```

```http
POST /api/schedule/complete
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"completed": true}
```

Lan Chi is not assigned to A01.

```http
POST /api/applications/A01/assessment
Authorization: Bearer {{token:int-comms}}
Content-Type: application/json

{"rating": 1, "feedback": "Not my interview."}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "You do not have access to this application.", "fields": {}, "details": {}}}
```

Mai An submits it, once.

```http
POST /api/applications/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating": 4, "feedback": "Clear writing ideas."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"assessment": {"rating": 4, "feedback": "Clear writing ideas."}}
```

```http
POST /api/applications/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating": 5, "feedback": "Changed my mind."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "assessment_unavailable", "message": "The assessment is unavailable or already submitted.", "fields": {}, "details": {}}}
```

The Executive records Pass for A01 and publishes it.

```http
PUT /api/applications/A01/decision
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "Pass"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"decision": "Pass"}
```

```http
POST /api/applications/A01/result
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"result": "Pass"}
```

Student A sees the result on A01 and a notification; A02 has no result yet.

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "status": "shortlisted", "result": "Pass", …}, "confirmed": true, "interviewsComplete": true}
```

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"notifications": [{"id": "N-A01", "applicationId": "A01", "result": "Pass", "message": "Content: Pass"}]}
```

```http
GET /api/applications/A02
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A02", "result": null, …}, "confirmed": true, "interviewsComplete": true}
```

### S1 — A query built from strings

Every query in `server/src/db/` is a constant string with `$1, $2…` placeholders; request values go only into the parameter array. The contract has no search, filter or sort parameter: unknown query strings are ignored. `server/test/security-s1-s3.test.js` also reads every file of `server/src/` and fails on a `query(` with a template string or `+`.

```sh
grep -rnE "query\(\s*\`|query\([^)]*\+" server/src    # prints nothing
```

`' OR '1'='1` as the e-mail is not an e-mail.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "' OR '1'='1", "password": "' OR '1'='1"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"email": "Enter a valid email."}, "details": {}}}
```

As the password of a real account, it is only a wrong password.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "exec@clubflow.test", "password": "' OR '1'='1"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "invalid_credentials", "message": "The email or password is incorrect.", "fields": {}, "details": {}}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email": "x@clubflow.test'; DROP TABLE users; --", "password": "'; DROP TABLE users; --"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"email": "Enter a valid email."}, "details": {}}}
```

The users table is still there.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "exec@clubflow.test", "password": "exec-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token": "…", "user": {"id": "u-exec", "name": "…", "role": "executive"}}
```

A null character, which PostgreSQL text cannot hold, is refused on its field before any query; an id that cannot name an application is a 404.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "exec\u0000@clubflow.test", "password": "exec-demo"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"email": "Remove the null character."}, "details": {}}}
```

```http
GET /api/applications/A01%00
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "not_found", "message": "The requested record was not found.", "fields": {}, "details": {}}}
```

Injection text in query strings is ignored: Student B still gets only A09.

```http
GET /api/applications?status=%27%20OR%20%271%27%3D%271&sort=name%3B%20DROP%20TABLE%20users%3B%20--
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications": [{"id": "A09", "positionId": "comms", "position": "Communications", "studentId": "DEMO-B", "name": "Student B", "email": "studentb@clubflow.test", "statement": "I write the newsletter of my faculty.", "slots": ["09:40", "10:00"], "cvName": "student-b.pdf", "submittedAt": "2026-11-17T21:30", "status": "submitted", "interview": null, "result": null}], "confirmed": false, "interviewsComplete": false}
```

### S2 — A secret in the code

`server/src/config.js` is the only module that reads `process.env`; `JWT_SECRET` and `DATABASE_URL` have no fallback. `server/.env`, `uploads/` and `node_modules/` are in `.gitignore`. In the repository root, the history search prints nothing (`.env` files, connection strings with a password, a `JWT_SECRET` with a value, a JWT):

```sh
git log --all -p --no-color | grep -nE '^diff --git a/\S*\.env b/|postgres(ql)?://[^:@ /]+:[^@ ]+@|JWT_SECRET=[A-Za-z0-9_+/=-]{16,}|eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}'
```

In `server/`, started with `JWT_SECRET` empty, the server stops before it listens:

```sh
JWT_SECRET= npm start
# ClubFlow server: JWT_SECRET is not set. Copy server/.env.example to server/.env and give JWT_SECRET a value.
echo $?   # 1
```

(`JWT_SECRET=` on the command line wins over `server/.env`, which fills only variables that are not set. Removing the line from `server/.env` gives the same message.)

### S3 — cors() open to every origin

There is no `cors()` and no `Access-Control-Allow-Origin` anywhere in `server/src/`: the front end is served from the same origin (`client/dist/` by the server, or the Vite proxy). A request from another origin gets its answer with no `Access-Control-Allow-Origin` header, so the browser of that origin cannot read it. The checker compares status and body; the header is checked by the test above and by:

```text
curl -si http://localhost:3001/api/campaign -H "Origin: http://attacker.example" | grep -i access-control   # prints nothing
```

```http
GET /api/campaign
Origin: http://attacker.example
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {"id": "fall26", …}, "accepting": true}
```

```http
POST /api/auth/login
Origin: http://attacker.example
Content-Type: application/json

{"email": "studenta@clubflow.test", "password": "studenta-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token": "…", "user": {"id": "u-studenta", "name": "Student A", "role": "applicant"}}
```

### S4 — No ownership check

Before confirmation. Student B cannot read A01 or open its CV, and lists only A09.

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "You do not have access to this application.", "fields": {}, "details": {}}}
```

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "You do not have access to this application.", "fields": {}, "details": {}}}
```

```http
GET /api/applications
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications": [{"id": "A09", "positionId": "comms", "position": "Communications", "studentId": "DEMO-B", "name": "Student B", "email": "studentb@clubflow.test", "statement": "I write the newsletter of my faculty.", "slots": ["09:40", "10:00"], "cvName": "student-b.pdf", "submittedAt": "2026-11-17T21:30", "status": "submitted", "interview": null, "result": null}], "confirmed": false, "interviewsComplete": false}
```

Without a token, no CV.

```http
GET /api/applications/A01/cv
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "sign_in", "message": "Sign in to continue.", "fields": {}, "details": {}}}
```

An interviewer has nothing assigned yet.

```http
GET /api/applications/A01
Authorization: Bearer {{token:int-comms}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "not_confirmed", "message": "Interviews open to interviewers once the schedule is confirmed.", "fields": {}, "details": {}}}
```

Student A cannot screen, schedule or record a result.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:studentA}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "This account cannot access that resource.", "fields": {}, "details": {}}}
```

```http
POST /api/schedule/generate
Authorization: Bearer {{token:studentA}}
Content-Type: application/json

{"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "This account cannot access that resource.", "fields": {}, "details": {}}}
```

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "This account cannot access that resource.", "fields": {}, "details": {}}}
```

```http
PUT /api/applications/A01/decision
Authorization: Bearer {{token:studentA}}
Content-Type: application/json

{"decision": "Pass"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "This account cannot access that resource.", "fields": {}, "details": {}}}
```

```http
POST /api/applications/A01/result
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "This account cannot access that resource.", "fields": {}, "details": {}}}
```

Nothing changed: A01 is still submitted, with its note (the Executive sees it).

```http
GET /api/applications/A01
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "status": "submitted", "note": "Strong feature-writing sample; ask about weekly availability.", "decision": null, "assessment": null, …}, "confirmed": false, "interviewsComplete": false}
```

Student A reads A01 without the note.

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "positionId": "content", "position": "Content", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I want to help tell stories about student life.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:05", "status": "submitted", "interview": null, "result": null}, "confirmed": false, "interviewsComplete": false}
```

The Executive confirms a schedule: A01 with Mai An, A02 with Lan Chi.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": "Strong feature-writing sample; ask about weekly availability."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
PATCH /api/applications/A02/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A02", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

```http
PATCH /api/applications/A09/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "rejected", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A09", "status": "rejected", …}, "confirmed": false, "interviewsComplete": false}
```

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "draft", …}, "setup": {…}}
```

```http
POST /api/campaign/close
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {…}, "confirmed": false, "accepting": false, "now": "2026-11-18T09:00"}
```

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "confirmed", …}, "setup": {…}}
```

After confirmation, Lan Chi still cannot read A01, open its CV or assess it.

```http
GET /api/applications/A01
Authorization: Bearer {{token:int-comms}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "You do not have access to this application.", "fields": {}, "details": {}}}
```

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:int-comms}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "You do not have access to this application.", "fields": {}, "details": {}}}
```

```http
POST /api/schedule/complete
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"completed": true}
```

```http
POST /api/applications/A01/assessment
Authorization: Bearer {{token:int-comms}}
Content-Type: application/json

{"rating": 1, "feedback": "Not my interview."}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "You do not have access to this application.", "fields": {}, "details": {}}}
```

Mai An lists only the interview assigned to her, with the assessment she can give and without the note.

```http
GET /api/applications
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications": [{"id": "A01", "positionId": "content", "position": "Content", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I want to help tell stories about student life.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:05", "status": "shortlisted", "interview": {"date": "2026-11-24", "start": "09:00", "end": "09:20", "room": "Room 201", "interviewer": "Mai An", "interviewerId": "u-content"}, "result": null, "assessment": null}], "confirmed": true, "interviewsComplete": true}
```

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
```

### S5 — An upload with no limits

A PDF of 5 MiB plus one byte.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=design' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:5242881B}};type=application/pdf'
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"cv": "Choose a PDF no larger than 5 MB."}, "details": {}}}
```

An HTML file named `cv.pdf`, sent as `application/pdf` (`checks/pa4/files/not-a-cv.html`).

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=design' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@checks/pa4/files/not-a-cv.html;filename=cv.pdf;type=application/pdf'
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"cv": "Choose a PDF no larger than 5 MB."}, "details": {}}}
```

Nothing was stored: Student B still has only A09 (and `UPLOAD_DIR` holds only the nine `seed-A0n.pdf`).

```http
GET /api/applications
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications": [{"id": "A09", …}], "confirmed": false, "interviewsComplete": false}
```

A real PDF named `../../index.js`: stored as `<uuid>.pdf` in `UPLOAD_DIR`; only the last part of the name, ending in `.pdf`, is kept for display.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=design' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};filename=../../index.js;type=text/javascript'
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "A10"}
```

```http
GET /api/applications/A10
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A10", "cvName": "index.js.pdf", …}, "confirmed": false, "interviewsComplete": false}
```

A multipart body cut short is a 400, not a 500, and nothing is stored.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentA}}" -H "Content-Type: multipart/form-data; boundary=x" --data-binary 'garbage'
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "bad_body", "message": "The request body cannot be read.", "fields": {}, "details": {}}}
```

It is served as a PDF, never as HTML or JavaScript.

```http
GET /api/applications/A10/cv
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
```

## 6. Uploads

- **What:** one file, the CV of `POST /api/applications` (field `cv`, `multipart/form-data`). Accepted when its first bytes are `%PDF-` and it is at most 5 MiB (5 242 880 bytes); its name and declared type are not trusted. Anything else is 400 with `fields.cv`; a form that cannot be read is 400 `bad_body`. multer keeps the upload in memory with limits (one file, 5 MiB, 20 fields, 100 KB per field), so a refused file is never written.
- **Where:** the folder named by `UPLOAD_DIR` (`server/uploads/`, ignored by Git, outside `server/src/`), under a name the server makes up: `<uuid>.pdf`, written with the `wx` flag only after every check has passed and inside the transaction that stores the application; if storing fails the file is removed. The seed writes `seed-A01.pdf` … `seed-A09.pdf`. The name the applicant sent is kept only for display (`cvName`, last part only, ending in `.pdf`).
- **Who opens it:** `GET /api/applications/:id/cv` with a token — the Executive, the applicant who owns the application, and the interviewer assigned to it once the schedule is confirmed. Everyone else gets 403 (404 for an unknown id, 401 without a token). It is sent with `Content-Type: application/pdf` and `Content-Disposition: inline; filename*=UTF-8''<name>`, from `UPLOAD_DIR` only (`sendFile` with `root`).

## 7. Sign-in

`POST /api/auth/login` answers a JWT (HS256, signed with `JWT_SECRET`, `exp` 8 hours ahead, payload `sub`, `role`, `name`). The server reads the user and the role only from a token that `jwt.verify` accepts with `algorithms: ['HS256']`; a wrong password and an unknown e-mail get the same 401.

The front end keeps the token and the user in **`localStorage`** under the key `clubflow-pa3-session` (`client/src/recruitment/api.jsx`). Why: a reload or a second tab keeps the session for the length of an interview day, and the API reads the token from the `Authorization` header, not from a cookie, so there is no cross-site request to forge and no CORS or cookie setup on the server. The cost is that a script injected into the page could read it; the front end renders every value as text (React, no `dangerouslySetInnerHTML`), and the token expires after 8 hours. **Sign out** removes the key; any 401 from the API (an expired token, or the server restarted with another `JWT_SECRET`) also removes it and opens the sign-in screen with "Your session ended. Sign in to continue."

## 8. Product owner decisions

No post of the product owners is cited: where the brief and the rubric leave room, the choices below are the team's.

- Closing applications early (`POST /api/campaign/close`) and marking the interviews complete (`POST /api/schedule/complete`) are Executive actions, so that the walk does not depend on the day it is run; the server's clock starts at `APP_NOW`.
- An assessment can be submitted only after the Executive marks the interview round complete.
- A CV is checked by its content and size, not its name (rubric S5); the name sent is kept for display only.
- An Interviewer asking for an application before confirmation gets 403 `not_confirmed`, since nothing is assigned to them yet.
- A rejected applicant sees "Rejected" at CV screening and "Ended at CV screening" in place of a result.

## 9. Not done

- No endpoint, rule or check of this file is known not to work: the last run of `checks/pa4/backend-checks.mjs` and `checks/pa4/contract-each.mjs` had no FAIL line.
- There is no sign-up, password change or sign-out endpoint: accounts come from the seed, and signing out is done by the front end forgetting the token (the contract says so).
- One campaign (`fall26`) and one interview day per campaign, as in the brief's example.
- The PA#3 mock in `mock/` still follows the PA#3 contract; it is not the PA#4 back end.
