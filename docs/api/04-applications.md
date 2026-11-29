# Applications

An application has its own id. Screening status is submitted, shortlisted or rejected. Interview and result are null until confirmed and published respectively. Executives can read the screening note and unpublished decision. Interviewers can read only assigned applications after confirmation. Applicants can read only their own.

## GET /api/applications

Allowed role: Executive, Applicant, Interviewer.
Returns 200 with applications, confirmed and interviewsComplete (boolean). Each application has id, positionId, position, studentId, name, email, statement, slots, cvName, submittedAt, status, result and interview. When present, interview has date, start, end, room, interviewer and interviewerId. Executive responses add note, decision and assessment. Interviewer responses add assessment only. An assessment is null or an object with rating and feedback.
401 or 403.

```http
GET /api/applications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications":[{"id":"A01","positionId":"content","position":"Content","studentId":"DEMO-A","name":"Student A","email":"studenta@clubflow.test","statement":"I want to help tell stories about student life.","slots":["09:00","09:20","09:40","10:00"],"cvName":"student-a.pdf","submittedAt":"2026-11-18T09:00","status":"submitted","interview":null,"result":null},{"id":"A02","positionId":"comms","position":"Communications","studentId":"DEMO-A","name":"Student A","email":"studenta@clubflow.test","statement":"I want to help tell stories about student life.","slots":["09:00","09:20","09:40","10:00"],"cvName":"student-a.pdf","submittedAt":"2026-11-18T09:00","status":"submitted","interview":null,"result":null}],"confirmed":false,"interviewsComplete":false}
```

## POST /api/applications

Allowed role: Applicant.
Multipart requires positionId, studentId (up to 40 characters), name (up to 120), email (up to 254), statement (1–300 words), slots (a JSON array of distinct club slot strings with at least one), and cv (PDF up to 5 MiB). Returns 201 with id.
400 for invalid fields. 401, 403, 404 for unknown position, or 409 for duplicate (details.id) or closed campaign.

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentA}}" -F 'positionId=content' -F 'studentId=DEMO-A' -F 'name=Student A' -F 'email=studenta@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};type=application/pdf'
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"duplicate","message":"You already applied for this position.","fields":{},"details":{"id":"A01"}}}
```

```sh
curl -i -X POST http://localhost:3001/api/applications -H "Authorization: Bearer {{token:studentB}}" -F 'positionId=content' -F 'studentId=DEMO-B' -F 'name=Student B' -F 'email=studentb@clubflow.test' -F 'statement=I want to help.' -F 'slots=["09:00"]' -F 'cv=@{{file:cv.pdf:1KB}};type=application/pdf'
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"id":"A03"}
```

## GET /api/applications/:id

Allowed role: Executive, Owner, Assigned interviewer.
Path id is an application ID such as A01. Returns 200 with application, confirmed and interviewsComplete using the list item shape.
401, 403 or 404.

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","positionId":"content","position":"Content","studentId":"DEMO-A","name":"Student A","email":"studenta@clubflow.test","statement":"I want to help tell stories about student life.","slots":["09:00","09:20","09:40","10:00"],"cvName":"student-a.pdf","submittedAt":"2026-11-18T09:00","status":"submitted","interview":null,"result":null},"confirmed":false,"interviewsComplete":false}
```

## GET /api/applications/:id/cv

Allowed role: Executive, Owner, Assigned interviewer.
Returns 200 with application/pdf bytes and the original filename. The checker compares status for binary bodies.
401, 403 or 404.

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
```

## PATCH /api/applications/:id/review

Allowed role: Executive.
JSON requires status (shortlisted or rejected) and note (up to 2000 characters, may be empty). Returns 200 with application, confirmed and interviewsComplete.
400, 401, 403, 404, or 409 if locked.

```http
PATCH /api/applications/A01/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status":"shortlisted","note":""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","positionId":"content","position":"Content","studentId":"DEMO-A","name":"Student A","email":"studenta@clubflow.test","statement":"I want to help tell stories about student life.","slots":["09:00","09:20","09:40","10:00"],"cvName":"student-a.pdf","submittedAt":"2026-11-18T09:00","status":"shortlisted","interview":null,"result":null,"note":"","decision":null,"assessment":null},"confirmed":false,"interviewsComplete":false}
```

```http
PATCH /api/applications/A02/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status":"shortlisted","note":""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A02","positionId":"comms","position":"Communications","studentId":"DEMO-A","name":"Student A","email":"studenta@clubflow.test","statement":"I want to help tell stories about student life.","slots":["09:00","09:20","09:40","10:00"],"cvName":"student-a.pdf","submittedAt":"2026-11-18T09:00","status":"shortlisted","interview":null,"result":null,"note":"","decision":null,"assessment":null},"confirmed":false,"interviewsComplete":false}
```

```http
PATCH /api/applications/A03/review
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status":"rejected","note":""}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A03","positionId":"content","position":"Content","studentId":"DEMO-B","name":"Student B","email":"studentb@clubflow.test","statement":"I want to help.","slots":["09:00"],"cvName":"cv.pdf","submittedAt":"2026-11-18T09:00","status":"rejected","interview":null,"result":null,"note":"","decision":null,"assessment":null},"confirmed":false,"interviewsComplete":false}
```

## Changes

Initial PA#3 contract.
