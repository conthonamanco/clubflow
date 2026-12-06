# Rehearsal from a clean copy

2026-12-07, Windows 11, Node 24 (the server declares Node ≥ 22), PostgreSQL 18 on port 5433. This is the run of the rubric's Notes, done the way the graders run it.

| Step | What was run | Result |
| --- | --- | --- |
| Clean copy | `git clone` of `main` at `2ee74d9` into an ignored folder, plus `client/dist/` (ignored by Git, carried by the zip) | No `node_modules/`, no `server/.env`, no `uploads/` |
| Install | `npm ci --ignore-scripts` in `server/` | 3 s, 0 vulnerabilities |
| Variables | `.env` copied from `.env.example`; `DATABASE_URL` set to a new empty database; `JWT_SECRET` set to 48 random bytes; the others kept | — |
| Tests | `npm test` on another new empty database | 52 tests, 52 pass, 0 skipped, 12 s |
| Seed twice | `npm run seed` twice, `pg_dump --data-only` after each | Identical apart from the bcrypt salts of the five password hashes and pg_dump's per-run `\restrict` token; 9 `seed-A0n.pdf` in `uploads/` |
| Start | `npm start` | Answered `GET /api/campaign` after 0.5 s; `GET /` sends `client/dist/index.html` |
| Contract | `node checks/pa4/contract-each.mjs` (seed and restart before each file) | 6 files, 70 examples, 23/23 endpoints, 0 FAIL |
| BACKEND.md | `node checks/pa4/backend-checks.mjs` (seed and restart before each check) | 13 checks pass, values included; 35/35 test names found; S2 history search and empty `JWT_SECRET` |
| Preview | `npx vite preview` in `client/` with the server on 3001 | `/` renders the campaign; `/api/campaign` and `POST /api/auth/login` are forwarded to the server |
| History | `git log --all -p` searched for `.env` files, connection strings with a password, a `JWT_SECRET` value and JWTs (command in `BACKEND.md`, S2) | Nothing found; one branch (`main`), tags `pa2-submitted`, `pa3-submitted` |

`client/dist/` was rebuilt with `npm run build`: the output is byte-identical to the build of 2026-11-30, since no client source changed.

Not reproduced here: the graders' containers (`node:22-slim`, `postgres:17`, no network). The server uses no network address apart from `DATABASE_URL`, and the tests start the app on `127.0.0.1`.
