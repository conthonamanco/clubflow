# Interview setup

Interviewers and rooms exist in advance; the Executive chooses among them. Times are `HH:mm`.

**Setup object:** `duration` (minutes), `slots` (the club's start times), `interviewers` (`id`, `name`, `positionIds`, `slots`) and `rooms` (`id`, `name`, `selected`).

## GET /api/setup

**Roles:** Executive, Applicant. No parameters. An Applicant gets `interviewers` and `rooms` empty: only the club's slots are needed to apply.

**200:** `setup` and `confirmed` (boolean).

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |

The Executive opens the setup.

```http
GET /api/setup
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "name": "Mai An", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "name": "Lan Chi", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "rooms": [{"id": "r1", "name": "Room 201", "selected": true}, {"id": "r2", "name": "Room 202", "selected": true}]}, "confirmed": false}
```

An Applicant reads the slots.

```http
GET /api/setup
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [], "rooms": []}, "confirmed": false}
```

## PUT /api/setup

**Roles:** Executive.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `duration` | integer | yes | 15, 20 or 30; one value for the campaign |
| `slots` | list of `HH:mm` | yes | 1–96, no repeats |
| `interviewers` | list | yes | every existing interviewer once |
| `interviewers[].id` | string | yes | an existing interviewer |
| `interviewers[].positionIds` | list of strings | yes | published position ids, no repeats; may be empty |
| `interviewers[].slots` | list of `HH:mm` | yes | times that are in `slots`; may be empty |
| `roomIds` | list of strings | yes | one or more existing room ids |

Changing `duration` removes a draft schedule, which has to be generated again.

**200:** as `GET /api/setup`.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | A value breaks a limit above. |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 409 | `locked` | The schedule is confirmed; everything before it is read-only. |

Three invalid values.

```http
PUT /api/setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"duration": 25, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "positionIds": ["content"], "slots": ["11:00"]}, {"id": "u-comms", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "roomIds": []}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"duration": "Choose 15, 20 or 30 minutes.", "roomIds": "Select at least one room.", "interviewers.0.slots": "Choose times from the club slots."}, "details": {}}}
```

Save the setup.

```http
PUT /api/setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "roomIds": ["r1", "r2"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup": {"duration": 20, "slots": ["09:00", "09:20", "09:40", "10:00"], "interviewers": [{"id": "u-content", "name": "Mai An", "positionIds": ["content"], "slots": ["09:00", "09:20", "09:40", "10:00"]}, {"id": "u-comms", "name": "Lan Chi", "positionIds": ["comms", "design"], "slots": ["09:00", "09:20", "09:40", "10:00"]}], "rooms": [{"id": "r1", "name": "Room 201", "selected": true}, {"id": "r2", "name": "Room 202", "selected": true}]}, "confirmed": false}
```

## Changes

- 2026-11-29 — Initial PA#3 contract, before any front-end code called it.
- 2026-11-30 — Lan Chi also covers the new Design position. Field and error tables, the Applicant's answer and a 400 example added.
- 2026-12-07 — PA#4: no change to the endpoints. Runs on a fresh seed with no setup requests.
