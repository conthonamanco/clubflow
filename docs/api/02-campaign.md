# Campaign

One campaign and an editable draft revision. Date-times are local Vietnam time in YYYY-MM-DDTHH:mm format. The demo starts at 2026-11-18 09:00. Published application dates and lifecycle status are authoritative. The executive can close applications early. Closing sets the published closing time to the demo current time.

## GET /api/campaign

Allowed role: Public.
Returns 200 with campaign and accepting (boolean). Campaign contains the fields below and id.
404 if no campaign is published.

```http
GET /api/campaign
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"fall26","name":"Fall 2026 Recruitment","club":"Student Activities Board","description":"Join the team behind campus events and stories.","opensAt":"2026-11-16T09:00","closesAt":"2026-11-23T17:00","instructions":"Choose a position, upload your CV and share your availability.","departments":[{"id":"media","name":"Media & Outreach"}],"positions":[{"id":"content","departmentId":"media","title":"Content","quota":3,"description":"Write stories for the campus community.","requirements":"A writing sample."},{"id":"comms","departmentId":"media","title":"Communications","quota":2,"description":"Coordinate campaign announcements.","requirements":"Clear written communication."}]},"accepting":true}
```

## GET /api/campaign/draft

Allowed role: Executive.
Returns 200 with campaign (draft), confirmed and accepting (booleans).
401 or 403.

```http
GET /api/campaign/draft
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"fall26","name":"Fall 2026 Recruitment","club":"Student Activities Board","description":"Join the team behind campus events and stories.","opensAt":"2026-11-16T09:00","closesAt":"2026-11-23T17:00","instructions":"Choose a position, upload your CV and share your availability.","departments":[{"id":"media","name":"Media & Outreach"}],"positions":[{"id":"content","departmentId":"media","title":"Content","quota":3,"description":"Write stories for the campus community.","requirements":"A writing sample."},{"id":"comms","departmentId":"media","title":"Communications","quota":2,"description":"Coordinate campaign announcements.","requirements":"Clear written communication."}]},"confirmed":false,"accepting":true}
```

## PUT /api/campaign/draft

Allowed role: Executive.
JSON requires name and club (up to 120 characters), description and instructions (up to 4000), opensAt and closesAt (local date-time), departments (up to 30 objects with unique id and name) and positions (up to 50 objects with unique id, departmentId, title, quota, description, requirements). IDs are 1–64 URL-safe characters. Department names and position titles are at most 120 characters, position text 4000, quota an integer from 1 to 1000. A draft may have blank strings, null quota or empty lists. Returns 200 in the same shape as GET draft.
400 for invalid field types or limits. 401, 403 or 409 if the campaign is locked.

```http
PUT /api/campaign/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name":"Fall 2026 Recruitment","club":"Student Activities Board","description":"Join the team behind campus events and stories.","opensAt":"2026-11-16T09:00","closesAt":"2026-11-23T17:00","instructions":"Choose a position, upload your CV and share your availability.","departments":[{"id":"media","name":"Media & Outreach"}],"positions":[{"id":"content","departmentId":"media","title":"Content","quota":3,"description":"Write stories for the campus community.","requirements":"A writing sample."},{"id":"comms","departmentId":"media","title":"Communications","quota":2,"description":"Coordinate campaign announcements.","requirements":"Clear written communication."}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"fall26","name":"Fall 2026 Recruitment","club":"Student Activities Board","description":"Join the team behind campus events and stories.","opensAt":"2026-11-16T09:00","closesAt":"2026-11-23T17:00","instructions":"Choose a position, upload your CV and share your availability.","departments":[{"id":"media","name":"Media & Outreach"}],"positions":[{"id":"content","departmentId":"media","title":"Content","quota":3,"description":"Write stories for the campus community.","requirements":"A writing sample."},{"id":"comms","departmentId":"media","title":"Communications","quota":2,"description":"Coordinate campaign announcements.","requirements":"Clear written communication."}]},"confirmed":false,"accepting":true}
```

## POST /api/campaign/publish

Allowed role: Executive.
Same body as PUT draft. All fields must be filled, at least one department and position must exist, all position departments must exist, and closing must follow opening. Returns 200 in the same shape as GET draft.
400 with field errors. 401, 403 or 409 if closed or locked.

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name":"","club":"Student Activities Board","description":"Join the team behind campus events and stories.","opensAt":"2026-11-16T09:00","closesAt":"2026-11-23T17:00","instructions":"Choose a position, upload your CV and share your availability.","departments":[{"id":"media","name":"Media & Outreach"}],"positions":[{"id":"content","departmentId":"media","title":"Content","quota":3,"description":"Write stories for the campus community.","requirements":"A writing sample."},{"id":"comms","departmentId":"media","title":"Communications","quota":2,"description":"Coordinate campaign announcements.","requirements":"Clear written communication."}]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"validation","message":"Check the highlighted fields.","fields":{"name":"Required."},"details":{}}}
```

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name":"Fall 2026 Recruitment","club":"Student Activities Board","description":"Join the team behind campus events and stories.","opensAt":"2026-11-16T09:00","closesAt":"2026-11-23T17:00","instructions":"Choose a position, upload your CV and share your availability.","departments":[{"id":"media","name":"Media & Outreach"}],"positions":[{"id":"content","departmentId":"media","title":"Content","quota":3,"description":"Write stories for the campus community.","requirements":"A writing sample."},{"id":"comms","departmentId":"media","title":"Communications","quota":2,"description":"Coordinate campaign announcements.","requirements":"Clear written communication."}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"fall26","name":"Fall 2026 Recruitment","club":"Student Activities Board","description":"Join the team behind campus events and stories.","opensAt":"2026-11-16T09:00","closesAt":"2026-11-23T17:00","instructions":"Choose a position, upload your CV and share your availability.","departments":[{"id":"media","name":"Media & Outreach"}],"positions":[{"id":"content","departmentId":"media","title":"Content","quota":3,"description":"Write stories for the campus community.","requirements":"A writing sample."},{"id":"comms","departmentId":"media","title":"Communications","quota":2,"description":"Coordinate campaign announcements.","requirements":"Clear written communication."}]},"confirmed":false,"accepting":true}
```

## Changes

Initial PA#3 contract.
