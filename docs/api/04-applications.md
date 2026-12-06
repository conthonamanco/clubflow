# Applications

One student applying for two positions makes two applications. Each has its own status, interview, assessment and result: a decision on one never changes another.

**Application object**

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | the application, such as `A01` |
| `positionId`, `position` | strings | the position and its title |
| `studentId`, `name`, `email`, `statement` | strings | as submitted |
| `slots` | list of `HH:mm` | the applicant’s availability |
| `cvName` | string | the file name the applicant sent, without its folders, with `.pdf` added when it does not end so; only shown, never used as a path |
| `submittedAt` | date-time | Vietnam local time |
| `status` | string | `submitted`, `shortlisted` or `rejected` (CV screening) |
| `interview` | object or null | after confirmation: `date`, `start`, `end`, `room`, `interviewer`, `interviewerId` |
| `result` | string or null | `Pass` or `Fail` once published |
| `note`, `decision` | string; string or null | **Executive only**; never sent to another role |
| `assessment` | object or null | `rating`, `feedback`. **Executive and the assigned Interviewer only** |

## GET /api/applications

**Roles:** Executive (all), Applicant (their own), Interviewer (assigned to them, after confirmation). No parameters: the list is one club's campaign, and searching, sorting and paging happen on the list already loaded.

**200:** `applications`, `confirmed` and `interviewsComplete` (booleans).

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |

Student A sees two applications.

```http
GET /api/applications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications": [{"id": "A01", "positionId": "content", "position": "Content", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I want to help tell stories about student life.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:05", "status": "submitted", "interview": null, "result": null}, {"id": "A02", "positionId": "comms", "position": "Communications", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I enjoy planning announcements and answering questions.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:12", "status": "submitted", "interview": null, "result": null}], "confirmed": false, "interviewsComplete": false}
```

The Executive sees all of them, with notes. The seed gives Student B one application, A09.

```http
GET /api/applications
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications": [{"id": "A01", "positionId": "content", "position": "Content", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I want to help tell stories about student life.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:05", "status": "submitted", "interview": null, "result": null, "note": "Strong feature-writing sample; ask about weekly availability.", "decision": null, "assessment": null}, {"id": "A02", "positionId": "comms", "position": "Communications", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I enjoy planning announcements and answering questions.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:12", "status": "submitted", "interview": null, "result": null, "note": "", "decision": null, "assessment": null}, {"id": "A03", "positionId": "content", "position": "Content", "studentId": "DEMO-C", "name": "Student C", "email": "studentc@clubflow.test", "statement": "I edit my class newsletter.", "slots": ["09:20", "09:40"], "cvName": "student-c.pdf", "submittedAt": "2026-11-16T10:15", "status": "rejected", "interview": null, "result": null, "note": "No writing sample in the CV.", "decision": null, "assessment": null}, {"id": "A04", "positionId": "comms", "position": "Communications", "studentId": "DEMO-D", "name": "Student D", "email": "studentd@clubflow.test", "statement": "I manage the page of my dormitory.", "slots": ["10:00"], "cvName": "student-d.pdf", "submittedAt": "2026-11-16T13:40", "status": "rejected", "interview": null, "result": null, "note": "Little writing experience so far.", "decision": null, "assessment": null}, {"id": "A05", "positionId": "content", "position": "Content", "studentId": "DEMO-E", "name": "Student E", "email": "studente@clubflow.test", "statement": "I write short reviews of campus concerts.", "slots": ["09:00"], "cvName": "student-e.pdf", "submittedAt": "2026-11-16T16:20", "status": "rejected", "interview": null, "result": null, "note": "Good sample, free at 09:00 only.", "decision": null, "assessment": null}, {"id": "A06", "positionId": "design", "position": "Design", "studentId": "DEMO-F", "name": "Student F", "email": "studentf@clubflow.test", "statement": "I draw posters for the chess club.", "slots": ["09:40", "10:00"], "cvName": "student-f.pdf", "submittedAt": "2026-11-17T08:30", "status": "rejected", "interview": null, "result": null, "note": "Portfolio link does not open.", "decision": null, "assessment": null}, {"id": "A07", "positionId": "design", "position": "Design", "studentId": "DEMO-G", "name": "Student G", "email": "studentg@clubflow.test", "statement": "I am learning layout and typography.", "slots": ["09:00", "09:20"], "cvName": "student-g.pdf", "submittedAt": "2026-11-17T11:00", "status": "rejected", "interview": null, "result": null, "note": "One sample design only.", "decision": null, "assessment": null}, {"id": "A08", "positionId": "comms", "position": "Communications", "studentId": "DEMO-H", "name": "Student H", "email": "studenth@clubflow.test", "statement": "I answer questions in the freshman group.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-h.pdf", "submittedAt": "2026-11-17T15:45", "status": "rejected", "interview": null, "result": null, "note": "No example announcement.", "decision": null, "assessment": null}, {"id": "A09", "positionId": "comms", "position": "Communications", "studentId": "DEMO-B", "name": "Student B", "email": "studentb@clubflow.test", "statement": "I write the newsletter of my faculty.", "slots": ["09:40", "10:00"], "cvName": "student-b.pdf", "submittedAt": "2026-11-17T21:30", "status": "submitted", "interview": null, "result": null, "note": "", "decision": null, "assessment": null}], "confirmed": false, "interviewsComplete": false}
```

Student B sees only A09.

```http
GET /api/applications
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications": [{"id": "A09", "positionId": "comms", "position": "Communications", "studentId": "DEMO-B", "name": "Student B", "email": "studentb@clubflow.test", "statement": "I write the newsletter of my faculty.", "slots": ["09:40", "10:00"], "cvName": "student-b.pdf", "submittedAt": "2026-11-17T21:30", "status": "submitted", "interview": null, "result": null}], "confirmed": false, "interviewsComplete": false}
```

An Interviewer has none before confirmation.

```http
GET /api/applications
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications": [], "confirmed": false, "interviewsComplete": false}
```

Nobody is signed in.

```http
GET /api/applications
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "sign_in", "message": "Sign in to continue.", "fields": {}, "details": {}}}
```

## POST /api/applications

**Roles:** Applicant. The body is `multipart/form-data`.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `positionId` | string | yes | a published position |
| `studentId` | string | yes | 1–40 characters |
| `name` | string | yes | 1–120 |
| `email` | string | yes | an e-mail address, ≤ 254 |
| `statement` | string | yes | 1–300 words |
| `slots` | string holding a JSON list | yes | one or more of the club’s slots, no repeats |
| `cv` | file | yes | a PDF: the content starts with `%PDF-` (its name and declared type are not checked), at most 5 MiB (5 242 880 bytes). The server stores it under a name it makes up. |

**201:** `id` of the new application.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | A field breaks a limit above. |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 404 | `not_found` | The position does not exist. |
| 409 | `duplicate` | This student already applied for this position; `details.id` is that application, for the client to open. |
| 409 | `closed` | Applications are closed. Checked after `duplicate` and before the fields. |

Student A applies for Content again.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentA}}" -F 'positionId=content' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};type=application/pdf'
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "duplicate", "message": "You already applied for this position.", "fields": {}, "details": {"id": "A01"}}}
```

A form with mistakes and no CV.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=design' -F 'studentId=' -F 'name=Student B' -F 'email=no' -F 'statement=' -F 'slots=[]'
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"studentId": "Enter text up to 40 characters.", "email": "Enter a valid email.", "statement": "Enter a statement of at most 300 words.", "slots": "Choose at least one club slot.", "cv": "Choose a PDF no larger than 5 MB."}, "details": {}}}
```

A position that does not exist.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=none' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};type=application/pdf'
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "not_found", "message": "The requested record was not found.", "fields": {}, "details": {}}}
```

Student B applies for Design.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=design' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};type=application/pdf'
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id": "A10"}
```

The `closed` example is in [05-schedule.md](05-schedule.md), after the campaign closes.

## GET /api/applications/:id

**Roles:** Executive, the applicant who owns it, the assigned Interviewer. `id` is an application id.

**200:** `application`, `confirmed` and `interviewsComplete`.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | It belongs to another applicant, or is assigned to another interviewer. |
| 404 | `not_found` | There is no application with this id. |
| 403 | `not_confirmed` | An Interviewer asks before the schedule is confirmed (step C9): nothing is assigned yet. |

Student A opens A01.

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "positionId": "content", "position": "Content", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I want to help tell stories about student life.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:05", "status": "submitted", "interview": null, "result": null}, "confirmed": false, "interviewsComplete": false}
```

Student B may not.

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "You do not have access to this application.", "fields": {}, "details": {}}}
```

An id that does not exist.

```http
GET /api/applications/A99
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "not_found", "message": "The requested record was not found.", "fields": {}, "details": {}}}
```

An Interviewer asks before confirmation.

```http
GET /api/applications/A01
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "not_confirmed", "message": "Interviews open to interviewers once the schedule is confirmed.", "fields": {}, "details": {}}}
```

## GET /api/applications/:id/cv

**Roles:** as `GET /api/applications/:id`.

**200:** the PDF (`application/pdf`), with its file name in `Content-Disposition`. There is no JSON body.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | It belongs to another applicant, or is assigned to another interviewer. |
| 404 | `not_found` | There is no application with this id. |
| 403 | `not_confirmed` | An Interviewer asks before the schedule is confirmed (step C9): nothing is assigned yet. |

The Executive opens the CV.

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
```

## PATCH /api/applications/:id/review

**Roles:** Executive. Saves the internal note, and the screening decision when one is given. Only this application changes.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `note` | string | yes | 0–2000 characters |
| `status` | string | no | `shortlisted` or `rejected`; left out, the status stays as it is |

**200:** as `GET /api/applications/:id`.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | A value breaks a limit above. |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 404 | `not_found` | There is no application with this id. |
| 409 | `locked` | The schedule is confirmed; everything before it is read-only. |

An unknown decision.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "maybe", "note": ""}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"status": "Choose a screening status."}, "details": {}}}
```

Save the note only.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"note": "Clear sample."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "positionId": "content", "position": "Content", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I want to help tell stories about student life.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:05", "status": "submitted", "interview": null, "result": null, "note": "Clear sample.", "decision": null, "assessment": null}, "confirmed": false, "interviewsComplete": false}
```

Shortlist A01. A02 stays submitted.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": "Clear sample."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A01", "positionId": "content", "position": "Content", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I want to help tell stories about student life.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:05", "status": "shortlisted", "interview": null, "result": null, "note": "Clear sample.", "decision": null, "assessment": null}, "confirmed": false, "interviewsComplete": false}
```

Shortlist A02.

```http
PATCH /api/applications/A02/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "shortlisted", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A02", "positionId": "comms", "position": "Communications", "studentId": "DEMO-A", "name": "Student A", "email": "studenta@clubflow.test", "statement": "I enjoy planning announcements and answering questions.", "slots": ["09:00", "09:20", "09:40", "10:00"], "cvName": "student-a.pdf", "submittedAt": "2026-11-17T20:12", "status": "shortlisted", "interview": null, "result": null, "note": "", "decision": null, "assessment": null}, "confirmed": false, "interviewsComplete": false}
```

Reject A10, the application Student B made above.

```http
PATCH /api/applications/A10/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status": "rejected", "note": ""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application": {"id": "A10", "positionId": "design", "position": "Design", "studentId": "DEMO-B", "name": "Student B", "email": "studentb@clubflow.test", "statement": "I want to help.", "slots": ["09:00"], "cvName": "cv.pdf", "submittedAt": "2026-11-18T09:00", "status": "rejected", "interview": null, "result": null, "note": "", "decision": null, "assessment": null}, "confirmed": false, "interviewsComplete": false}
```

## Changes

- 2026-11-29 — Initial PA#3 contract, before any front-end code called it.
- 2026-11-30 — Eight applications in the example data (six already screened), so that the new one is `A09`; two rows could not show sorting or paging.
- 2026-11-30 — `status` is optional in `review`: the note could only be saved together with a decision.
- 2026-11-30 — An Interviewer asking before confirmation gets 409 `not_confirmed` instead of 403, so the screen can say why it is empty.
- 2026-11-30 — Field and error tables, and 400/401/403/404 examples.
- 2026-12-07 — PA#4: the seed gives Student B application A09 (Communications) and an internal note on A01, so the new application is `A10`; Student B's own list added. An Interviewer before confirmation gets 403 `not_confirmed`, since nothing is assigned to them yet (rubric S4). Runs on a fresh seed: the file creates A10 itself before it rejects it.
- 2026-12-07 — PA#4: the CV is checked by its content (`%PDF-`) and size only, not by its name: a real PDF named `../../index.js` is accepted and stored under a name the server makes up (rubric S5); `cvName` keeps the last part of the sent name, ending in `.pdf`.
