# Rehearsal from the submission zip

2026-12-07, Windows 11, Node 24 (the server declares Node ≥ 22), PostgreSQL 18 on port 5433. The zip `24127037-24127191_98.zip` was unpacked into an empty folder and run the way the graders run it.

| Step | What was run | Result |
| --- | --- | --- |
| Zip contents | Folder `ClubFlow/` with `.git` and `client/dist/` | No `node_modules/`, no `server/.env`, no uploads; `git status` clean, `git fsck` no error; one branch, `main` |
| Install | `npm ci --ignore-scripts` in `server/` | 0 vulnerabilities; no package with an install script in the lock |
| Variables | `.env` copied from `.env.example`; `DATABASE_URL` set to a new empty database; `JWT_SECRET` set to 48 random bytes; the others kept | — |
| Tests | `npm test` on another new empty database | 54 tests, 54 pass, 0 skipped, 25 s |
| Seed twice | `npm run seed` twice | Same rows (checked earlier with `pg_dump`: only bcrypt salts differ); A01 holds the screening note; 9 `seed-A0n.pdf` in `uploads/` |
| Start | `npm start` | Answered `GET /api/campaign` after 2.4 s; `GET /` sends `client/dist/index.html` |
| Contract | `node checks/pa4/contract-each.mjs` (seed and restart before each file) | 6 files, 70 examples, 23/23 endpoints, 0 FAIL |
| BACKEND.md | `node checks/pa4/backend-checks.mjs` (seed and restart before each check) | 13 checks pass, values included; 37/37 test names found; S2 history search and empty `JWT_SECRET` |
| Odd input | 617 requests with arrays, numbers, null, nested objects, long strings, null characters and odd ids sent to every endpoint | No 500 and no stack trace (two 500s found in the first zip were fixed test first: an unreadable multipart body, a null character) |
| Test history | `node checks/pa4/test-history.mjs` | Every id R1–R8, S1–S5 red at the first commit holding a test for the id; first versions of the test files against the final code: every failure explained (`test-history.txt`) |
| Screen | `client/dist/` on the server, signed in as `exec` | The Unassigned reason "No shared availability fits the interview window." on the schedule screen; the C1–C11 walk is in `browser-walk.md` |
| Preview | `npx vite preview` in `client/` with the server on 3001 | `/` renders the campaign; `/api` is forwarded to the server |
| History | `git log --all -p` searched for `.env` files, connection strings with a password, a `JWT_SECRET` value and JWTs (command in `BACKEND.md`, S2) | Nothing found |

Not reproduced here: the graders' containers (`node:22-slim`, `postgres:17`, no network). The server reaches no address apart from `DATABASE_URL`.
