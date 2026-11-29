# Assessments and results

After confirmed interviews take place, the executive records that the interview round is complete. The mock demo clock advances past the sessions at this explicit step. The interviewer view is scoped to assigned records. Final decisions are independent and publication creates one applicant notification.

## POST /api/schedule/complete

Allowed role: Executive.
Records completion of the confirmed interviews. Returns 200 with completed true.
401, 403 or 409 if there is no confirmed schedule or already complete.

```http
POST /api/schedule/complete
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"completed":true}
```

## POST /api/applications/:id/assessment

Allowed role: Assigned interviewer.
JSON requires rating (integer 1–5) and feedback (1–2000 characters). Returns 201 with assessment (rating and feedback).
400, 401, 403, 404 or 409 if incomplete or already submitted.

```http
POST /api/applications/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating":4,"feedback":"Clear writing ideas."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"assessment":{"rating":4,"feedback":"Clear writing ideas."}}
```

## PUT /api/applications/:id/decision

Allowed role: Executive.
JSON requires decision (Pass or Fail). Returns 200 with decision.
400, 401, 403, 404 or 409 if assessment is missing or the result is published.

```http
PUT /api/applications/A01/decision
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Pass"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"decision":"Pass"}
```

## POST /api/applications/:id/result

Allowed role: Executive.
Publishes the saved decision. Returns 200 with result (Pass or Fail).
401, 403, 404 or 409 if no decision or already published.

```http
POST /api/applications/A01/result
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"result":"Pass"}
```

## GET /api/notifications

Allowed role: Applicant.
Returns 200 with notifications. Each item has id, applicationId, result and message.
401 or 403.

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"notifications":[{"id":"N-A01","applicationId":"A01","result":"Pass","message":"Content: Pass"}]}
```

## Changes

Initial PA#3 contract.
