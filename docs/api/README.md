# ClubFlow API

Use relative paths under `/api`. Protected calls use `Authorization: Bearer <token>`.
JSON writes use `Content-Type: application/json` except CV submissions. Endpoints without a documented body take no body. Only the export data already returned to the user is serialized as CSV in the client.

All errors use `{"error":{"code":"validation","message":"Check the highlighted fields.","fields":{"name":"Required."},"details":{}}}`. Field keys use dot notation for nested items, for example `positions.0.quota`. Success uses 200 for reads and updates, 201 for newly created records. Errors use 400 (bad input), 401 (sign-in required or invalid), 403 (access denied), 404 (missing), 409 (state conflict), 413 (request exceeds the upload envelope), and 500 (server error). Routes only accept the stated role. Unless stated otherwise, no query parameters are used.

The demo starts with a published campaign and a draft copy, two Student A applications, interview setup and no generated schedule. Browser reviewers can apply as Student B and reopen Student A's seed records. The executive can close admissions and later mark confirmed interviews complete using documented actions. Only the mock models this passage of time for the demo.

| Method | Path | Allowed role | Resource |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | Public | [01-auth.md](01-auth.md) |
| GET | `/api/campaign` | Public | [02-campaign.md](02-campaign.md) |
| GET | `/api/campaign/draft` | Executive | [02-campaign.md](02-campaign.md) |
| PUT | `/api/campaign/draft` | Executive | [02-campaign.md](02-campaign.md) |
| POST | `/api/campaign/publish` | Executive | [02-campaign.md](02-campaign.md) |
| GET | `/api/setup` | Executive, Applicant | [03-setup.md](03-setup.md) |
| PUT | `/api/setup` | Executive | [03-setup.md](03-setup.md) |
| GET | `/api/applications` | Executive, Applicant, Interviewer | [04-applications.md](04-applications.md) |
| POST | `/api/applications` | Applicant | [04-applications.md](04-applications.md) |
| GET | `/api/applications/:id` | Executive, Owner, Assigned interviewer | [04-applications.md](04-applications.md) |
| GET | `/api/applications/:id/cv` | Executive, Owner, Assigned interviewer | [04-applications.md](04-applications.md) |
| PATCH | `/api/applications/:id/review` | Executive | [04-applications.md](04-applications.md) |
| GET | `/api/schedule` | Executive | [05-schedule.md](05-schedule.md) |
| POST | `/api/schedule/generate` | Executive | [05-schedule.md](05-schedule.md) |
| PATCH | `/api/schedule/rows/:id` | Executive | [05-schedule.md](05-schedule.md) |
| POST | `/api/schedule/save` | Executive | [05-schedule.md](05-schedule.md) |
| POST | `/api/campaign/close` | Executive | [05-schedule.md](05-schedule.md) |
| POST | `/api/schedule/confirm` | Executive | [05-schedule.md](05-schedule.md) |
| POST | `/api/schedule/complete` | Executive | [06-results.md](06-results.md) |
| POST | `/api/applications/:id/assessment` | Assigned interviewer | [06-results.md](06-results.md) |
| PUT | `/api/applications/:id/decision` | Executive | [06-results.md](06-results.md) |
| POST | `/api/applications/:id/result` | Executive | [06-results.md](06-results.md) |
| GET | `/api/notifications` | Applicant | [06-results.md](06-results.md) |

## Changes

Initial PA#3 contract.
