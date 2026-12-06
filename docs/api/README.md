# ClubFlow API

- **Base path:** `/api`. The front end uses relative paths; a proxy forwards them to port 3001.
- **Who is calling:** `Authorization: Bearer <token>`, with the token from `POST /api/auth/login`: a JWT signed with HS256 that expires 8 hours after sign-in. The API reads the user and the role from the verified token only. A missing, expired, edited or wrongly signed token gets 401 `sign_in`. Public endpoints ignore the header.
- **Bodies:** JSON (`Content-Type: application/json`), except the application form, which is `multipart/form-data`. An endpoint with no body table takes no body. No endpoint takes query parameters; a query string is ignored. A body field the table of its endpoint does not list is ignored and never stored.
- **CSV exports** are made in the client from rows it already loaded, so they have no endpoint.

## One error shape

```json
{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"positions.0.quota": "Enter a whole number from 1 to 1000."}, "details": {}}}
```

`code` is for the program and `message` for the person. `fields` maps a body field to its message, with dots for rows in a list; it is `{}` outside validation errors. `details` carries ids the screen needs: `id` for a duplicate, `applicationIds` for a blocked confirmation.

| Status | Meaning |
| --- | --- |
| 200, 201 | Read or changed; created |
| 400 | `validation` with a message per field; `bad_body` when the body cannot be read |
| 401 | `sign_in`, `invalid_credentials` |
| 403 | `forbidden`: the role, or the owner, is not allowed |
| 404 | `not_found`: no such record or path |
| 409 | The state does not allow it; each file lists its codes |
| 413 | `too_large`: a JSON body over 1 MiB (a CV over 5 MiB is a 400 on `fields.cv`) |
| 500 | `server_error` or, in the mock's error mode, `mock_error`; any endpoint |

A token is checked first (401), then the role (403), the record (404), its owner or assignment (403), and last the state and the fields (409 or 400).

## Running the examples

Each file of this folder runs on its own against a freshly seeded server (`npm run seed`, then `npm start` in `server/`). Where a file needs a state the seed does not have, its first examples create it through the API, and its `## Changes` says so. The seed and the server's clock follow `server/.env.example` (`APP_NOW=2026-11-18T09:00`).

## Endpoints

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
| POST | `/api/schedule/check` | Executive | [05-schedule.md](05-schedule.md) |
| POST | `/api/schedule/save` | Executive | [05-schedule.md](05-schedule.md) |
| POST | `/api/campaign/close` | Executive | [05-schedule.md](05-schedule.md) |
| POST | `/api/schedule/confirm` | Executive | [05-schedule.md](05-schedule.md) |
| POST | `/api/schedule/complete` | Executive | [06-results.md](06-results.md) |
| POST | `/api/applications/:id/assessment` | Assigned interviewer | [06-results.md](06-results.md) |
| PUT | `/api/applications/:id/decision` | Executive | [06-results.md](06-results.md) |
| POST | `/api/applications/:id/result` | Executive | [06-results.md](06-results.md) |
| GET | `/api/notifications` | Applicant | [06-results.md](06-results.md) |

## Changes

- 2026-11-29 — Initial PA#3 contract, before any front-end code called it.
- 2026-11-30 — `PATCH /api/schedule/rows/:id` replaced by `POST /api/schedule/check` (see 05-schedule.md).
- 2026-11-30 — Status codes and error fields written as a table; the order of checks added.
- 2026-12-07 — PA#4: the token is a JWT with an 8-hour expiry; unknown body fields and query strings are ignored; every file runs on a fresh seed of the server.
