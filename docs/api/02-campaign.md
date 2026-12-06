# Campaign

There is one campaign, with a published version that everyone sees and a draft version that the Executive edits. Date-times are Vietnam local time, `YYYY-MM-DDTHH:mm`. `now` is the API's current time. The server's clock starts at `APP_NOW` of `server/.env.example` (`2026-11-18T09:00`) on every seed, so that the example always reads the same; closing applications and completing the interviews move it.

**Campaign object:** `id` plus the body fields of `PUT /api/campaign/draft`.

**Draft answer** (used by the four Executive endpoints): `campaign`, `confirmed` (boolean, the schedule is confirmed and the campaign is read-only), `accepting` (boolean, the published campaign takes applications now) and `now`.

## GET /api/campaign

**Roles:** public. No parameters.

**200:** `campaign` (the published version) and `accepting`.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 404 | `not_found` | No campaign has been published. |

The public campaign.

```http
GET /api/campaign
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {"id": "fall26", "name": "Fall 2026 Recruitment", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-23T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}, "accepting": true}
```

## GET /api/campaign/draft

**Roles:** Executive. No parameters.

**200:** the draft answer.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |

The Executive opens the draft.

```http
GET /api/campaign/draft
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {"id": "fall26", "name": "Fall 2026 Recruitment", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-23T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}, "confirmed": false, "accepting": true, "now": "2026-11-18T09:00"}
```

Nobody is signed in.

```http
GET /api/campaign/draft
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "sign_in", "message": "Sign in to continue.", "fields": {}, "details": {}}}
```

An Applicant is not allowed.

```http
GET /api/campaign/draft
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error": {"code": "forbidden", "message": "This account cannot access that resource.", "fields": {}, "details": {}}}
```

## PUT /api/campaign/draft

**Roles:** Executive. Saves the draft; the published version does not change.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `name` | string | to publish | ≤ 120 characters |
| `club` | string | to publish | ≤ 120 |
| `description` | string | to publish | ≤ 4000 |
| `instructions` | string | to publish | ≤ 4000 |
| `opensAt` | string `YYYY-MM-DDTHH:mm` | to publish | a real date and time |
| `closesAt` | string `YYYY-MM-DDTHH:mm` | to publish | after `opensAt` and, to publish, after `now` |
| `departments` | list | to publish | 0–30 rows in a draft, 1–30 to publish |
| `departments[].id` | string | yes | 1–64 of `A–Z a–z 0–9 _ -`, unique in the list |
| `departments[].name` | string | to publish | ≤ 120 |
| `positions` | list | to publish | 0–50 rows in a draft, 1–50 to publish |
| `positions[].id` | string | yes | as a department id |
| `positions[].departmentId` | string | to publish | the id of a department in the same body; `""` allowed in a draft |
| `positions[].title` | string | to publish | ≤ 120 |
| `positions[].quota` | integer | to publish | 1–1000; `null` allowed in a draft |
| `positions[].description` | string | to publish | ≤ 4000 |
| `positions[].requirements` | string | to publish | ≤ 4000 |

A draft needs every field, but text may be `""`, lists may be empty and a quota may be `null`.

**200:** the draft answer.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | A value has the wrong type or is over its limit. Keys of `fields` are paths such as `positions.0.quota`. |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 409 | `locked` | The schedule is confirmed; everything before it is read-only. |

Save as Draft.

```http
PUT /api/campaign/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name": "Fall 2026 Recruitment", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-23T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {"id": "fall26", "name": "Fall 2026 Recruitment", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-23T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}, "confirmed": false, "accepting": true, "now": "2026-11-18T09:00"}
```

A value of the wrong type.

```http
PUT /api/campaign/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name": 7, "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-23T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"name": "Enter text up to 120 characters."}, "details": {}}}
```

## POST /api/campaign/publish

**Roles:** Executive. The body is the one of `PUT /api/campaign/draft`, with every field filled in. It replaces both the draft and the published version.

**200:** the draft answer.

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | A field is empty or over its limit, a date is impossible (closing not after opening, or already past), a position has no department, or a position that has applications was removed (`fields.positions`). |
| 401 | `sign_in` | No token, or an unknown token. |
| 403 | `forbidden` | The signed-in role may not call this endpoint. |
| 409 | `closed` | Applications were closed; the campaign cannot be published again. |
| 409 | `locked` | The schedule is confirmed; everything before it is read-only. |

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

Publishing a window that is already over.

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name": "Fall 2026 Recruitment", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-02T09:00", "closesAt": "2026-11-09T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"closesAt": "Closing must be later than the current time, 2026-11-18 09:00."}, "details": {}}}
```

Publish Campaign.

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name": "Fall 2026 Recruitment", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-23T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign": {"id": "fall26", "name": "Fall 2026 Recruitment", "club": "Student Activities Board", "description": "Join the team behind campus events and stories.", "opensAt": "2026-11-16T09:00", "closesAt": "2026-11-23T17:00", "instructions": "Choose a position, upload your CV and share your availability.", "departments": [{"id": "media", "name": "Media & Outreach"}, {"id": "creative", "name": "Creative Studio"}], "positions": [{"id": "content", "departmentId": "media", "title": "Content", "quota": 3, "description": "Write stories for the campus community.", "requirements": "A writing sample."}, {"id": "comms", "departmentId": "media", "title": "Communications", "quota": 2, "description": "Coordinate campaign announcements.", "requirements": "Clear written communication."}, {"id": "design", "departmentId": "creative", "title": "Design", "quota": 1, "description": "Prepare posters and social media visuals.", "requirements": "Two or three sample designs."}]}, "confirmed": false, "accepting": true, "now": "2026-11-18T09:00"}
```

The example of `POST /api/campaign/close` is in [05-schedule.md](05-schedule.md), because closing comes after the applications.

## Changes

- 2026-11-29 — Initial PA#3 contract, before any front-end code called it.
- 2026-11-30 — Third position (Design) in the example data, so that Student A has a position left to apply for.
- 2026-11-30 — `now` added to the draft answer, and publishing refuses a closing time that is already past: a 2020 window was accepted and closed the campaign at once.
- 2026-11-30 — Field and error tables, and 400/401/403 examples.
- 2026-12-07 — PA#4: the clock comes from `APP_NOW` and is kept in the database. Runs on a fresh seed with no setup requests.
