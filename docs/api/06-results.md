# Assessments and results

## State for this file

From a fresh seed, the Executive screens the applications, generates the draft, closes applications and confirms the schedule.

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

{"schedule": {"date": "2026-11-24", "status": "draft", …}, "setup": {…}}
```

Close applications.

```http
POST /api/campaign/close
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {…}, "confirmed": false, "accepting": false, "now": "2026-11-18T09:00"}
```

Confirm the schedule.

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule": {"date": "2026-11-24", "status": "confirmed", …}, "setup": {…}}
```

## POST /api/schedule/complete

**Roles:** Executive. Records that the confirmed interviews have taken place, which opens the assessments. No body. The mock also moves its clock past the last interview; a real server compares with the real time.

**200:** `completed` (true).

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 409 | `completion_unavailable` | There is no confirmed schedule, or the round is already complete. |

The interviews are over.

```http
POST /api/schedule/complete
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"completed": true}
```

## POST /api/applications/:id/assessment

**Roles:** the assigned Interviewer. One per interview; it cannot be changed.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `rating` | integer | yes | 1–5 |
| `feedback` | string | yes | 1–2000 characters |

**201:** `assessment` (`rating`, `feedback`).

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | A value breaks a limit above. |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | Not an interviewer, or the interview is assigned to another one. |
| 404 | `not_found` | There is no application with this id. |
| 403 | `not_confirmed` | An Interviewer asks before the schedule is confirmed (step C9): nothing is assigned yet. |
| 409 | `assessment_unavailable` | The round is not complete, or the assessment was already submitted. |

An empty form.

```http
POST /api/applications/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating": null, "feedback": ""}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"rating": "Choose a rating from 1 to 5.", "feedback": "Enter feedback of up to 2000 characters."}, "details": {}}}
```

Another interviewer’s application.

```http
POST /api/applications/A01/assessment
Authorization: Bearer {{token:int-comms}}
Content-Type: application/json

{"rating": 4, "feedback": "Clear writing ideas."}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "You do not have access to this application.", "fields": {}, "details": {}}}
```

Submit the assessment.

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

A second assessment.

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

## PUT /api/applications/:id/decision

**Roles:** Executive. Saves the decision; the applicant does not see it yet.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `decision` | string | yes | `Pass` or `Fail` |

**200:** `decision`.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | `fields.decision` is not one of the two. |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 404 | `not_found` | There is no application with this id. |
| 409 | `decision_unavailable` | There is no assessment yet, or the result is published. |

Pass for A01.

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

Neither of the two.

```http
PUT /api/applications/A01/decision
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": ""}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"decision": "Choose Pass or Fail."}, "details": {}}}
```

A02 has no assessment yet.

```http
PUT /api/applications/A02/decision
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "Fail"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "decision_unavailable", "message": "An assessment is required and publication is final.", "fields": {}, "details": {}}}
```

## POST /api/applications/:id/result

**Roles:** Executive. Publishes the saved decision and creates the applicant's notification. No body. Only this application changes.

**200:** `result` (`Pass` or `Fail`).

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 404 | `not_found` | There is no application with this id. |
| 409 | `result_unavailable` | No decision is saved, or the result is already published. |

Publish A01.

```http
POST /api/applications/A01/result
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"result": "Pass"}
```

A02 has no decision.

```http
POST /api/applications/A02/result
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error": {"code": "result_unavailable", "message": "Save an unpublished decision first.", "fields": {}, "details": {}}}
```

## GET /api/notifications

**Roles:** Applicant. Their own. No parameters.

**200:** `notifications`: `id`, `applicationId`, `result` and `message`.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |

Student A is told about A01 only.

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"notifications": [{"id": "N-A01", "applicationId": "A01", "result": "Pass", "message": "Content: Pass"}]}
```

## Changes

- 2026-11-29 — Initial PA#3 contract, before any front-end code called it.
- 2026-11-30 — An Interviewer acting before confirmation gets 409 `not_confirmed`, as in 04-applications.md. Field and error tables, and 400/403/409 examples.
- 2026-12-07 — PA#4: the file starts with the requests that build its state on a fresh seed: screening, a generated draft, closed applications and a confirmed schedule. An Interviewer before confirmation gets 403 `not_confirmed`.
