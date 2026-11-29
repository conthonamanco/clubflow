# Interview setup

Selected rooms are taken from the provided room list. Club slots and interviewer availability use HH:mm time strings.

## GET /api/setup

Allowed role: Executive, Applicant.
Returns 200 with setup and confirmed. Setup has duration (15, 20 or 30), slots (time array), interviewers (id, name, positionIds, slots) and rooms (id, name, selected). Applicant responses have empty interviewer and room arrays.
401 or 403.

```http
GET /api/setup
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup":{"duration":20,"slots":["09:00","09:20","09:40","10:00"],"interviewers":[{"id":"u-content","name":"Mai An","positionIds":["content"],"slots":["09:00","09:20","09:40","10:00"]},{"id":"u-comms","name":"Lan Chi","positionIds":["comms"],"slots":["09:00","09:20","09:40","10:00"]}],"rooms":[{"id":"r1","name":"Room 201","selected":true},{"id":"r2","name":"Room 202","selected":true}]},"confirmed":false}
```

## PUT /api/setup

Allowed role: Executive.
Requires duration (15, 20 or 30), slots (1–96 distinct times), interviewers (every provided id once, its positionIds and slots), and roomIds (one or more provided room ids). Interviewer position IDs must exist and their slots must be club slots. Returns 200 in GET setup shape.
400 for invalid setup. 401, 403 or 409 if locked.

```http
PUT /api/setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"duration":20,"slots":["09:00","09:20","09:40","10:00"],"interviewers":[{"id":"u-content","positionIds":["content"],"slots":["09:00","09:20","09:40","10:00"]},{"id":"u-comms","positionIds":["comms"],"slots":["09:00","09:20","09:40","10:00"]}],"roomIds":["r1","r2"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup":{"duration":20,"slots":["09:00","09:20","09:40","10:00"],"interviewers":[{"id":"u-content","name":"Mai An","positionIds":["content"],"slots":["09:00","09:20","09:40","10:00"]},{"id":"u-comms","name":"Lan Chi","positionIds":["comms"],"slots":["09:00","09:20","09:40","10:00"]}],"rooms":[{"id":"r1","name":"Room 201","selected":true},{"id":"r2","name":"Room 202","selected":true}]},"confirmed":false}
```

## Changes

Initial PA#3 contract.
