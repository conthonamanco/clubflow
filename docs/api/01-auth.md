# Authentication

Accounts are provided in advance by the seed; passwords are stored as bcrypt hashes. There is no registration and no sign-out endpoint: the client forgets the token. The token is a JWT signed with `JWT_SECRET` that expires after 8 hours; it stays valid when the server restarts with the same secret.

## POST /api/auth/login

**Roles:** public.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `email` | string, e-mail address | yes | 1–254 characters; letter case is ignored |
| `password` | string | yes | 1–128 characters |

**200:** `token` (string, sent back as `Authorization: Bearer <token>`) and `user`: `id`, `name`, `role` (`executive`, `applicant` or `interviewer`).

**Errors**

| Status | Code | When |
| --- | --- | --- |
| 400 | `validation` | `fields.email` or `fields.password` is missing or too long. |
| 401 | `invalid_credentials` | The e-mail and password do not match an account. An unknown e-mail and a wrong password get the same answer. |

Sign in.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "studenta@clubflow.test", "password": "studenta-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token": "…", "user": {"id": "u-studenta", "name": "Student A", "role": "applicant"}}
```

A wrong password.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "studenta@clubflow.test", "password": "wrong"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "invalid_credentials", "message": "The email or password is incorrect.", "fields": {}, "details": {}}}
```

An e-mail that has no account gets the same answer.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "nobody@clubflow.test", "password": "studenta-demo"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error": {"code": "invalid_credentials", "message": "The email or password is incorrect.", "fields": {}, "details": {}}}
```

An empty form.

```http
POST /api/auth/login
Content-Type: application/json

{"email": "", "password": ""}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error": {"code": "validation", "message": "Check the highlighted fields.", "fields": {"email": "Enter a valid email.", "password": "Enter a password."}, "details": {}}}
```

## Changes

- 2026-11-29 — Initial PA#3 contract, before any front-end code called it.
- 2026-11-30 — Field and error tables and 400/401 examples added; behaviour unchanged. The first version left the error answers in one line.
- 2026-12-07 — PA#4: the token is a JWT with an 8-hour expiry, and an unknown e-mail gets the same 401 as a wrong password (example added). Runs on a fresh seed with no setup requests.
