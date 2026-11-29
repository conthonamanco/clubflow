# Schedule

One session date per campaign. A draft is generated from shortlisted applications using the first eligible start, qualified available interviewer and available room. Rows are recomputed after edits. Adjacent times do not overlap. A row reports every other overlapping application ID. Confirmed sessions are read-only.

## GET /api/schedule

Allowed role: Executive.
Returns 200 with schedule and setup. Schedule is null until generated, or has date, start, end, duration, status (draft or confirmed) and rows. Rows have applicationId, name, position, start, interviewerId, roomId, status, reason, conflicts. Unassigned cells may be null.
401 or 403.

```http
GET /api/schedule
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":null,"setup":{"duration":20,"slots":["09:00","09:20","09:40","10:00"],"interviewers":[{"id":"u-content","name":"Mai An","positionIds":["content"],"slots":["09:00","09:20","09:40","10:00"]},{"id":"u-comms","name":"Lan Chi","positionIds":["comms"],"slots":["09:00","09:20","09:40","10:00"]}],"rooms":[{"id":"r1","name":"Room 201","selected":true},{"id":"r2","name":"Room 202","selected":true}]}}
```

## POST /api/schedule/generate

Allowed role: Executive.
JSON requires date (YYYY-MM-DD), start/end (HH:mm, increasing), duration (15, 20 or 30, matching setup). Date must follow the published closing date. Returns 200 in GET schedule shape.
400 for invalid parameters. 401, 403 or 409 when locked or no application is shortlisted.

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-24","start":"09:00","end":"10:20","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-24","start":"09:00","end":"10:20","duration":20,"rows":[{"applicationId":"A01","name":"Student A","position":"Content","start":"09:00","interviewerId":"u-content","roomId":"r1","status":"Proposed","reason":"","conflicts":[]},{"applicationId":"A02","name":"Student A","position":"Communications","start":"09:20","interviewerId":"u-comms","roomId":"r1","status":"Proposed","reason":"","conflicts":[]}],"status":"draft"},"setup":{"duration":20,"slots":["09:00","09:20","09:40","10:00"],"interviewers":[{"id":"u-content","name":"Mai An","positionIds":["content"],"slots":["09:00","09:20","09:40","10:00"]},{"id":"u-comms","name":"Lan Chi","positionIds":["comms"],"slots":["09:00","09:20","09:40","10:00"]}],"rooms":[{"id":"r1","name":"Room 201","selected":true},{"id":"r2","name":"Room 202","selected":true}]}}
```

## PATCH /api/schedule/rows/:id

Allowed role: Executive.
Path id is an application ID. JSON requires start, interviewerId and roomId. Returns 200 in GET schedule shape with both sides of any conflict.
400 for invalid fields. 401, 403, 404 if no row or 409 if locked.

```http
PATCH /api/schedule/rows/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"start":"09:00","interviewerId":"u-comms","roomId":"r2"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-24","start":"09:00","end":"10:20","duration":20,"rows":[{"applicationId":"A01","name":"Student A","position":"Content","start":"09:00","interviewerId":"u-content","roomId":"r1","status":"Conflict","reason":"Overlaps another interview.","conflicts":["A02"]},{"applicationId":"A02","name":"Student A","position":"Communications","start":"09:00","interviewerId":"u-comms","roomId":"r2","status":"Conflict","reason":"Overlaps another interview.","conflicts":["A01"]}],"status":"draft"},"setup":{"duration":20,"slots":["09:00","09:20","09:40","10:00"],"interviewers":[{"id":"u-content","name":"Mai An","positionIds":["content"],"slots":["09:00","09:20","09:40","10:00"]},{"id":"u-comms","name":"Lan Chi","positionIds":["comms"],"slots":["09:00","09:20","09:40","10:00"]}],"rooms":[{"id":"r1","name":"Room 201","selected":true},{"id":"r2","name":"Room 202","selected":true}]}}
```

## POST /api/schedule/save

Allowed role: Executive.
Saves the current draft. Returns 200 in GET schedule shape.
401, 403, 404 if no draft, or 409 if locked.

```http
POST /api/schedule/save
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-24","start":"09:00","end":"10:20","duration":20,"rows":[{"applicationId":"A01","name":"Student A","position":"Content","start":"09:00","interviewerId":"u-content","roomId":"r1","status":"Conflict","reason":"Overlaps another interview.","conflicts":["A02"]},{"applicationId":"A02","name":"Student A","position":"Communications","start":"09:00","interviewerId":"u-comms","roomId":"r2","status":"Conflict","reason":"Overlaps another interview.","conflicts":["A01"]}],"status":"draft"},"setup":{"duration":20,"slots":["09:00","09:20","09:40","10:00"],"interviewers":[{"id":"u-content","name":"Mai An","positionIds":["content"],"slots":["09:00","09:20","09:40","10:00"]},{"id":"u-comms","name":"Lan Chi","positionIds":["comms"],"slots":["09:00","09:20","09:40","10:00"]}],"rooms":[{"id":"r1","name":"Room 201","selected":true},{"id":"r2","name":"Room 202","selected":true}]}}
```

## POST /api/campaign/close

Allowed role: Executive.
Closes the application window. Returns 200 in GET draft shape with accepting false.
401, 403 or 409 when already closed or locked.

```http
POST /api/campaign/close
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"fall26","name":"Fall 2026 Recruitment","club":"Student Activities Board","description":"Join the team behind campus events and stories.","opensAt":"2026-11-16T09:00","closesAt":"2026-11-18T09:00","instructions":"Choose a position, upload your CV and share your availability.","departments":[{"id":"media","name":"Media & Outreach"}],"positions":[{"id":"content","departmentId":"media","title":"Content","quota":3,"description":"Write stories for the campus community.","requirements":"A writing sample."},{"id":"comms","departmentId":"media","title":"Communications","quota":2,"description":"Coordinate campaign announcements.","requirements":"Clear written communication."}]},"confirmed":false,"accepting":false}
```

## POST /api/schedule/confirm

Allowed role: Executive.
Requires a closed campaign, reviewed applications and a valid assignment for every shortlisted application. Returns 200 in GET schedule shape. Blocked responses include details.applicationIds.
401, 403, 404 if no draft or 409 when conditions fail or already confirmed.

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"blocked","message":"Resolve the schedule before confirming.","fields":{},"details":{"applicationIds":["A01","A02"]}}}
```

```http
PATCH /api/schedule/rows/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"start":"09:20","interviewerId":"u-comms","roomId":"r2"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-24","start":"09:00","end":"10:20","duration":20,"rows":[{"applicationId":"A01","name":"Student A","position":"Content","start":"09:00","interviewerId":"u-content","roomId":"r1","status":"Proposed","reason":"","conflicts":[]},{"applicationId":"A02","name":"Student A","position":"Communications","start":"09:20","interviewerId":"u-comms","roomId":"r2","status":"Proposed","reason":"","conflicts":[]}],"status":"draft"},"setup":{"duration":20,"slots":["09:00","09:20","09:40","10:00"],"interviewers":[{"id":"u-content","name":"Mai An","positionIds":["content"],"slots":["09:00","09:20","09:40","10:00"]},{"id":"u-comms","name":"Lan Chi","positionIds":["comms"],"slots":["09:00","09:20","09:40","10:00"]}],"rooms":[{"id":"r1","name":"Room 201","selected":true},{"id":"r2","name":"Room 202","selected":true}]}}
```

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-24","start":"09:00","end":"10:20","duration":20,"rows":[{"applicationId":"A01","name":"Student A","position":"Content","start":"09:00","interviewerId":"u-content","roomId":"r1","status":"Proposed","reason":"","conflicts":[]},{"applicationId":"A02","name":"Student A","position":"Communications","start":"09:20","interviewerId":"u-comms","roomId":"r2","status":"Proposed","reason":"","conflicts":[]}],"status":"confirmed"},"setup":{"duration":20,"slots":["09:00","09:20","09:40","10:00"],"interviewers":[{"id":"u-content","name":"Mai An","positionIds":["content"],"slots":["09:00","09:20","09:40","10:00"]},{"id":"u-comms","name":"Lan Chi","positionIds":["comms"],"slots":["09:00","09:20","09:40","10:00"]}],"rooms":[{"id":"r1","name":"Room 201","selected":true},{"id":"r2","name":"Room 202","selected":true}]}}
```

## Changes

Initial PA#3 contract.
