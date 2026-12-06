# ClubFlow agent instructions (PA#4)

ClubFlow is one app that grows over the milestones. PA#4 adds the Express server in `server/` behind the PA#3 front end. The PA#4 rubric (`course/pa4/rubric.pdf`) defines what earns marks; the ClubFlow final project brief (`course/ClubFlow-final-project-brief.pdf`) defines the recruitment rules; the contract in `docs/api/` defines every request and answer. Read `brief.md` for the current requests and their work orders.

## Repository layout

The root holds what the current milestone hands in: `server/`, `client/`, `docs/api/`, this file, `BACKEND.md`, `FRONTEND.md`, `brief.md`, `AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md`. Assignment materials go in `course/` (`course/paN/` for one milestone), the course checker in `tools/`, a milestone's verification scripts and results in `checks/paN/`, and finished milestones' deliverables that are no longer handed in under `archive/paN/`. Each submitted commit gets an annotated tag `paN-submitted`. Never move `server/`, `client/`, `mock/`, `docs/api/` or the root documents: the graders look for them there. The PA#3 mock in `mock/` stays for front-end work and follows the PA#3 contract; it is not marked in PA#4.

## Server stack

- Node 22 (the graders use `node:22-slim`), Express 5, ES modules, in `server/` with its own `package.json` and committed `package-lock.json`.
- PostgreSQL 17 through `pg` (node-postgres), found only through `DATABASE_URL`. Schema in `server/db/schema.sql`; `npm run seed` drops and recreates it and loads the brief's example, so it gives the same state every time.
- `jsonwebtoken` (HS256, 8-hour expiry, `JWT_SECRET`), `bcryptjs` for password hashes, `multer` with memory storage for the CV upload.
- Tests: Node's built-in `node:test` and `fetch` against the app started on a free port. No test library.
- Every variable the server reads is in `server/.env.example` with a placeholder: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR`, `APP_NOW`. Only `server/src/config.js` reads `process.env`.
- `server/src/` is split into `routes/`, `middleware/`, `db/` (data access) and `services/` (rules that do not touch HTTP).

## Front-end stack

React 19 + Vite in `client/`; React Router (`HashRouter`); plain bundled CSS; controlled React forms; one request helper in `client/src/recruitment/api.jsx` with relative `/api` paths; `client/vite.config.js` forwards `/api` to `http://localhost:3001` for both `dev` and `preview`. Rebuild `client/dist/` after the last client change.

## Never

1. Never commit `.env`, a database file, uploaded files or any real secret. `server/.env`, `uploads/` and `node_modules/` stay ignored.
2. Never write a secret value or a fallback for one in code (`process.env.JWT_SECRET || 'secret'`). Without `JWT_SECRET` or `DATABASE_URL` the server stops with a message.
3. Never build a query from strings: no request value inside a template string or joined with `+` in SQL. Every value is a `$n` parameter; any column or sort name comes from a fixed list.
4. Never call `cors()`, and never send `Access-Control-Allow-Origin`. The Vite proxy makes the app same-origin.
5. Never take the role or the user from the request body or the URL. Both come from a verified JWT (`jwt.verify` with `algorithms: ['HS256']`, never `jwt.decode`).
6. Never answer with a stack trace or a raw database error. One error handler turns every failure into the error shape of `docs/api/README.md`.
7. Never store a CV before every check has passed: the first bytes are `%PDF-`, the size is at most 5 MiB, and the file name is one the server makes up.
8. Never send an internal note or a screening decision to an applicant or an interviewer, in any answer.
9. Never add a package that needs an install script (native `bcrypt`, `sharp`, `better-sqlite3`, an ORM that downloads an engine). Install with `npm ci --ignore-scripts`.
10. Never change a test, the contract or the seed to make something pass. Stop and say what disagrees. A contract change is its own commit, before the code, with a dated line in `## Changes`.
11. Never edit `server/test/` while implementing. Read `git diff -- server/test` after every implementation step and reject any change there.
12. Never call an endpoint that is not in `docs/api/README.md` from the client, write an absolute API URL in browser code, or write business data into a component.
13. Never rewrite Git history or invent prompts, log entries, check results or human contributions.

## Order of work

1. Contract change first, committed, with `## Changes`.
2. For each rule R1–R8 and flaw S1–S5: write the test (named with the id first, real HTTP requests, including the request that must succeed), run it, see it fail for the right reason, commit it.
3. Then the code, in its own commit, until the test passes without touching the test.
4. After each step: `npm test` in `server/`, `git diff -- server/test docs/api`, and an `AI-LOG.md` entry under `## PA#4`.

## Done means

- `npm ci --ignore-scripts`, `npm test` on an empty database, `npm run seed` twice, `npm start` within 30 s, from a clean copy.
- Every example of `docs/api/` passes `node tools/contract-check.mjs` on a freshly seeded server, one file at a time (`checks/pa4/contract-each.mjs`).
- Every check of `BACKEND.md` passes on a fresh seed (`checks/pa4/backend-checks.mjs`).
- C1–C11 walk from `client/dist/` on the server, data still there after a restart, a 401 after a new `JWT_SECRET` leads to sign-in with a message.
- `git log --all -p` holds no `.env`, password connection string or JWT key.
