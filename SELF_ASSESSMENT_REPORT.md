# Self-assessment — PA#4

Submitted by: 24127037 — Trần Minh Hiển

Submitted by: 24127191 — Võ Nguyên Khoa

Total we claim: 98 / 100

| Criterion | Max | We claim | Evidence |
| --- | ---: | ---: | --- |
| 1. The contract, served | 15 | 15 | `checks/pa4/contract-each.txt`: 6 files, each on a fresh seed, 70 examples, 23/23 endpoints, 0 FAIL; same from a clean copy (`checks/pa4/rehearsal.md`). 400 per field on every body; broken JSON or form 400, unknown path or id 404 (`structure.test.js`, S1 and S5 tests); 617 odd requests to every endpoint, no 500. Contract before code: `8a0f0c6` before the server; S5 change `9fe9766` before `3b9c7dc` and `8b8e778`. |
| 2. The rules R1–R8 | 15 | 15 | `BACKEND.md` section 5, checks R1–R8 on a fresh seed, all pass with values (`checks/pa4/backend-checks.txt`). 21 tests named `R1 …` to `R8 …` in `server/test/`. |
| 3. The whole flow on the real API | 10 | 10 | `checks/pa4/browser-walk.md`: C1–C11 from `client/dist/` on the server; Conflict reason and refused confirmation (A01, A02) on screen; data kept after a restart; new `JWT_SECRET` leads to sign-in with a message. CV upload in C5; CV access per role in checks S4 and S5. `vite preview` forwards `/api` (`checks/pa4/rehearsal.md`). |
| 4. Structure, database and seed | 5 | 5 | `server/src/` split into `routes/`, `middleware/`, `db/`, `services/`; only `server/src/config.js` reads `process.env`. Schema in `server/db/schema.sql`. Seed twice gives the same state (`structure.test.js`, `checks/pa4/rehearsal.md`). Database found only through `DATABASE_URL`. |
| 5. Sign-in, JWT and roles | 10 | 10 | `server/test/auth.test.js`: HS256, `exp` 8 h; same 401 for wrong password and unknown e-mail; 21 protected endpoints answer 401 to no token, another secret, `alg: none`, expired, edited payload; `role` in the body ignored; no plain password in `users`. `jwt.verify` with `algorithms: ['HS256']` in `server/src/services/tokens.js`. Token storage: `BACKEND.md` section 7. |
| 6. The five security flaws S1–S5 | 15 | 15 | `BACKEND.md` checks S1–S5, all pass on a fresh seed; 16 tests named `S1 …` to `S5 …`. S1: `$n` parameters only; a null character refused on the field holding the character (`server/src/middleware/text.js`). S2: empty history search, empty `JWT_SECRET` stops the server. S3: no CORS header. S4: 403/404/401 before and after confirmation, A01 note in no applicant or interviewer answer. S5: 5 MiB + 1, HTML `cv.pdf` and an unreadable form refused, nothing stored; `../../index.js` stored as `<uuid>.pdf`, served as `application/pdf`. |
| 7. Tests | 10 | 9 | `npm test`: 54 tests, offline, on an empty database. `checks/pa4/test-history.txt`: every id from R1 to S5 red at the first commit holding a test for the id; first versions of the test files run against the final code, each failure explained. Three later test changes, each in a separate commit and in `AI-LOG.md` (R1 removal test T5, S4 own-list test T6, S5 rule change T10). 9, not 10: first versions of the R1 and S4 tests may count as changed. |
| 8. The brief and the rules file | 5 | 5 | `brief.md`: team request, rules for every work order (contract, R1–R8, S1–S5, test first, never change a test, the contract or the seed to pass), stack, variables, no install scripts, how done is checked, T1–T10. `AGENTS.md`: server stack, never list. |
| 9. `AI-LOG.md` | 10 | 10 | `AI-LOG.md`, `## PA#4`, T1–T10 and two later entries, in the template format. Mistakes, each with the catching check: T5, T6, T7, T9 (busy port `TypeError`), T10 (S5 `../../index.js`). `git diff -- server/test docs/api` after each step recorded. |
| 10. Commit history | 5 | 4 | Contract and test commits before code; commits per rule and resource, each message naming the change and the task. 4, not 5: whole milestone done in one session on one day, under one member's name. |

## What we did not manage

S5 `../../index.js` refused in T6, fixed only in T10 (contract, test, code). Work done on one machine on the last day, so the history shows one author. Rehearsal on Windows with PostgreSQL 18, not in `node:22-slim` and `postgres:17` containers.

## What we would do differently

Write the BACKEND.md checks from the rubric's S1–S5 table before the code. Split the work across both members' machines, each committing under a separate name.
