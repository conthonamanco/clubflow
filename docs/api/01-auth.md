# Authentication

Demo accounts use the same sign-in path. Sign-out clears the client session. A bearer token identifies a pre-created user. Roles are executive, applicant or interviewer.

## POST /api/auth/login

Allowed role: Public.
JSON requires email (email address, up to 254 characters) and password (1–128 characters). Returns 200 with token (string) and user (id, name and role).
400 for invalid fields. 401 for invalid credentials.

```http
POST /api/auth/login
Content-Type: application/json

{"email":"studenta@clubflow.test","password":"studenta-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":"…","user":{"id":"u-studenta","name":"Student A","role":"applicant"}}
```

## Changes

Initial PA#3 contract.
