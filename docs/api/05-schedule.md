# Schedule

One interview date per campaign. The draft holds one row for each shortlisted application.

**Schedule answer:** `setup` (see [03-setup.md](03-setup.md)) and `schedule`, which is null before the first draft, or: `date`, `start`, `end`, `duration`, `status` (`draft` or `confirmed`) and `rows`.

**Row:** `applicationId`, `name`, `position`, `start`, `interviewerId`, `roomId` (the last three null when nothing is assigned), `status`, `reason` and `conflicts` (the ids of every application it overlaps).

| `status` | Meaning |
| --- | --- |
| `Proposed` | A qualified, available interviewer, a selected room, a time both sides have, and no overlap. |
| `Unassigned` | No assignment, or one that breaks a rule above. `reason` says which. |
| `Conflict` | The time overlaps another row with the same applicant, interviewer or room. `reason` and `conflicts` name it, on both rows. Times that only touch do not overlap. |

## State for this file

From a fresh seed, the Executive screens the three undecided applications.

Shortlist A01.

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

{"application": {"id": "A02", "status": "shortlisted", …}, "confirmed": false, "interviewsComplete": false}
```

Reject A09.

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

## GET /api/schedule

**Roles:** Executive. No parameters.

**200:** the schedule answer, with the last generated or saved draft, rechecked against the current setup and shortlist.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |

Before the first draft.

```http
GET /api/schedule
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": null, "setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "name": "Mai An", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "name": "Lan Chi", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "rooms": [{"id": "r1", "name": "Room 201", "selected": true}, {"id": "r2", "name": "Room 202", "selected": true}]}}
```

An Applicant is not allowed.

```http
GET /api/schedule
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "This account cannot access that resource.", "fields": {}, "details": {}}}
```

## POST /api/schedule/generate

**Roles:** Executive. Replaces the draft: for each shortlisted application in turn, the first free combination of time, interviewer and room.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `date` | `YYYY-MM-DD` | yes | after the day applications close |
| `start` | `HH:mm` | yes | start of the window |
| `end` | `HH:mm` | yes | after `start` |
| `duration` | integer | yes | 15, 20 or 30; becomes the campaign’s `setup.duration` |

**200:** the schedule answer.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | A value breaks a limit above. |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 409 | `no_shortlist` | No application is shortlisted. |
| 409 | `locked` | The schedule is confirmed; everything before it is read-only. |

An interview day before applications close, an inverted window and an unknown duration.

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-20", "start": "10:00", "end": "09:00", "duration": 25}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"date": "Choose a date after applications close.", "end": "End must follow start.", "duration": "Choose 15, 20 or 30 minutes."}, "details": {}}}
```

Generate the draft.

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-content", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:20", "interviewerId": "u-comms", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}]}, "setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "name": "Mai An", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "name": "Lan Chi", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "rooms": [{"id": "r1", "name": "Room 201", "selected": true}, {"id": "r2", "name": "Room 202", "selected": true}]}}
```

## POST /api/schedule/check

**Roles:** Executive. Checks edited rows and answers their statuses. **Nothing is stored**; `POST /api/schedule/save` stores.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `rows` | list | yes | every application of the draft, once |
| `rows[].applicationId` | string | yes | an application of the draft |
| `rows[].start` | `HH:mm` or null | yes | null leaves the row Unassigned; then the two ids are null too |
| `rows[].interviewerId` | string or null | yes | an existing interviewer |
| `rows[].roomId` | string or null | yes | an existing room |

**200:** the schedule answer, with the rows that were sent.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | `fields.rows` when the list is not exactly the draft’s applications; `fields.start`, `fields.interviewerId` or `fields.roomId` for an invalid value. |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 404 | `not_found` | There is no draft. |
| 409 | `locked` | The schedule is confirmed; everything before it is read-only. |

Both interviews of Student A at 09:00, with different interviewers and rooms.

```http
POST /api/schedule/check
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:00", "interviewerId": "u-comms", "roomId": "r2"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-content", "roomId": "r1", "status": "Conflict", "reason": "Overlaps A02 (same applicant).", "conflicts": ["A02"]}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:00", "interviewerId": "u-comms", "roomId": "r2", "status": "Conflict", "reason": "Overlaps A01 (same applicant).", "conflicts": ["A01"]}]}, "setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "name": "Mai An", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "name": "Lan Chi", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "rooms": [{"id": "r1", "name": "Room 201", "selected": true}, {"id": "r2", "name": "Room 202", "selected": true}]}}
```

A row with no assignment.

```http
POST /api/schedule/check
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": null, "interviewerId": null, "roomId": null}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-content", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": null, "interviewerId": null, "roomId": null, "status": "Unassigned", "reason": "No free combination. Assign a slot manually.", "conflicts": []}]}, "setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "name": "Mai An", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "name": "Lan Chi", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "rooms": [{"id": "r1", "name": "Room 201", "selected": true}, {"id": "r2", "name": "Room 202", "selected": true}]}}
```

A room that does not exist.

```http
POST /api/schedule/check
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:20", "interviewerId": "u-comms", "roomId": "r9"}]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"roomId": "Select a room."}, "details": {}}}
```

## POST /api/schedule/save

**Roles:** Executive. Stores the rows as the draft. Conflict and Unassigned rows may be saved; they only block confirmation. The body is the one of `POST /api/schedule/check`.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `rows` | list | yes | every application of the draft, once |
| `rows[].applicationId` | string | yes | an application of the draft |
| `rows[].start` | `HH:mm` or null | yes | null leaves the row Unassigned; then the two ids are null too |
| `rows[].interviewerId` | string or null | yes | an existing interviewer |
| `rows[].roomId` | string or null | yes | an existing room |

**200:** the schedule answer.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | As for `check`. |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 404 | `not_found` | There is no draft. |
| 409 | `locked` | The schedule is confirmed; everything before it is read-only. |

Save Changes, with the conflict.

```http
POST /api/schedule/save
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:00", "interviewerId": "u-comms", "roomId": "r2"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-content", "roomId": "r1", "status": "Conflict", "reason": "Overlaps A02 (same applicant).", "conflicts": ["A02"]}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:00", "interviewerId": "u-comms", "roomId": "r2", "status": "Conflict", "reason": "Overlaps A01 (same applicant).", "conflicts": ["A01"]}]}, "setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "name": "Mai An", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "name": "Lan Chi", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "rooms": [{"id": "r1", "name": "Room 201", "selected": true}, {"id": "r2", "name": "Room 202", "selected": true}]}}
```

## POST /api/campaign/close

**Roles:** Executive. Closes applications now: the published `closesAt` becomes `now`. No body.

**200:** the draft answer of [02-campaign.md](02-campaign.md).

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 409 | `closed` | Applications are already closed. |
| 409 | `locked` | The schedule is confirmed; everything before it is read-only. |

Close applications.

```http
POST /api/campaign/close
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {"id": "fall26", "name": "Fall 2026 Recruitment", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-18T09:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}, "confirmed": false, "accepting": false, "now": "2026-11-18T09:00"}
```

Student B then applies for Content.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=content' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};type=application/pdf'
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "closed", "message": "Applications are closed.", "fields": {}, "details": {}}}
```

## POST /api/schedule/confirm

**Roles:** Executive. Confirms the saved draft. No body. Afterwards the campaign, the screening and the schedule are read-only. Results are not announced.

**200:** the schedule answer with `status` `confirmed`.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 404 | `not_found` | There is no draft. |
| 409 | `blocked` | Applications are still open, one has not been reviewed, or a row is Unassigned or in Conflict. `details.applicationIds` names the applications. |
| 409 | `locked` | The schedule is confirmed; everything before it is read-only. |

Refused, naming the two applications.

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "blocked", "message": "Resolve the schedule before confirming.", "fields": {}, "details": {"applicationIds": ["A01", "A02"]}}}
```

Move A02 to 09:20 and save.

```http
POST /api/schedule/save
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "start": "09:00", "interviewerId": "u-content", "roomId": "r1"}, {"applicationId": "A02", "start": "09:20", "interviewerId": "u-comms", "roomId": "r2"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20, "status": "draft", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-content", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:20", "interviewerId": "u-comms", "roomId": "r2", "status": "Proposed", "reason": "", "conflicts": []}]}, "setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "name": "Mai An", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "name": "Lan Chi", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "rooms": [{"id": "r1", "name": "Room 201", "selected": true}, {"id": "r2", "name": "Room 202", "selected": true}]}}
```

Approve & Confirm Schedule.

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20, "status": "confirmed", "rows": [{"applicationId": "A01", "name": "Student A", "position": "Content", "start": "09:00", "interviewerId": "u-content", "roomId": "r1", "status": "Proposed", "reason": "", "conflicts": []}, {"applicationId": "A02", "name": "Student A", "position": "Communications", "start": "09:20", "interviewerId": "u-comms", "roomId": "r2", "status": "Proposed", "reason": "", "conflicts": []}]}, "setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "name": "Mai An", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "name": "Lan Chi", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "rooms": [{"id": "r1", "name": "Room 201", "selected": true}, {"id": "r2", "name": "Room 202", "selected": true}]}}
```

A confirmed schedule cannot be generated again.

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-24", "start": "09:00", "end": "10:20", "duration": 20}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "locked", "message": "The schedule is confirmed.", "fields": {}, "details": {}}}
```

## Changes

- 2026-11-29 — Initial PA#3 contract, before any front-end code called it.
- 2026-11-30 — `PATCH /api/schedule/rows/:id` replaced by `POST /api/schedule/check` (stores nothing), and `save` takes the rows: an edit was stored before Save Changes was pressed.
- 2026-11-30 — `generate` accepts any of the three durations and sets the campaign's, because step C8 chooses it on the scheduling screen.
- 2026-11-30 — `reason` of a Conflict names the other application and what they share.
- 2026-11-30 — Field and error tables, and 400/403/409 examples.
- 2026-12-07 — PA#4: the file starts with the requests that build its state on a fresh seed: shortlist A01 and A02 and reject Student B's A09.
