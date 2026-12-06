# Self-assessment — PA#4

Submitted by: 24127037 — Trần Minh Hiển

Submitted by: 24127191 — Võ Nguyên Khoa

Total we claim: 98 / 100

| Criterion | Max | We claim | Evidence |
| --- | ---: | ---: | --- |
| 1. The contract, served | 15 | 15 | `checks/pa4/contract-each.txt`: each file of `docs/api/` on a fresh seed and a restarted server, 70 examples, 23/23 endpoints, 0 FAIL, also from a clean copy (`checks/pa4/rehearsal.md`). 400 per field on every body (`campaign-setup.test.js`, `applications.test.js`, `schedule.test.js`, `results.test.js`); broken JSON 400 and an unknown path 404 in the error shape (`structure.test.js`). Each contract change committed before its code, with a dated `## Changes` line: PA#4 contract `8a0f0c6` before the server; the S5 change `9fe9766` before `3b9c7dc` (test) and `8b8e778` (code). |
| 2. The rules R1–R8 | 15 | 15 | `BACKEND.md` section 5, checks R1–R8: sent straight to the API on a fresh seed, each refusal in the error shape with its reason; `checks/pa4/backend-checks.txt`: all pass, values included. Tests named `R1 …` to `R8 …` in `server/test/` (21 tests). |
| 3. The whole flow on the real API | 10 | 10 | `checks/pa4/browser-walk.md`: C1–C11 from `client/dist/` served by the server, with the demo accounts; the Conflict reason and the refused confirmation naming A01 and A02 on screen; data kept after a real restart; another `JWT_SECRET` leads to sign-in with "Your session ended. Sign in to continue." CV uploaded from the form in C5; opening a CV as the owner, the Executive and the assigned interviewer, and refusing it to others, is in the S4 and S5 checks. `vite preview` forwards `/api` (`checks/pa4/rehearsal.md`). |
| 4. Structure, database and seed | 5 | 5 | `server/src/` split into `routes/`, `middleware/`, `db/`, `services/`; only `server/src/config.js` reads `process.env` (S2 test). Schema in `server/db/schema.sql`; `npm run seed` twice gives the same rows (`checks/pa4/rehearsal.md`, and `Seed run twice gives the same state…` in `structure.test.js`). `DATABASE_URL` is the only way to the database. |
| 5. Sign-in, JWT and roles | 10 | 10 | `server/test/auth.test.js`: HS256 token with `exp` 8 hours ahead; same 401 for a wrong password and an unknown e-mail; 21 protected endpoints answer 401 to no token, another secret, `alg: none`, an expired token, an edited payload and garbage; a `role` in the body is ignored; no demo password in `users`. `server/src/services/tokens.js` uses `jwt.verify` with `algorithms: ['HS256']`. `BACKEND.md` section 7: token in `localStorage`, why, and sign-out clears it. |
| 6. The five security flaws S1–S5 | 15 | 15 | `BACKEND.md` checks S1–S5, all pass on a fresh seed (`checks/pa4/backend-checks.txt`); tests `S1 …` to `S5 …` (14 tests). S1: every query a constant with `$n`, scanned by a test. S2: history search empty, empty `JWT_SECRET` stops the server with a message. S3: no CORS header. S4: 403/404/401 for every request of the rubric, before and after confirmation, and the A01 note in no answer to an applicant or interviewer. S5: 5 MiB + 1 and an HTML `cv.pdf` refused with nothing stored; a real PDF named `../../index.js` stored as `<uuid>.pdf`, served as `application/pdf`. |
| 7. Tests | 10 | 9 | `npm test`: 52 tests, offline, 12 s on an empty database. Each rule's tests committed red before its code (T4–T9 commits, e.g. `3b9c7dc` before `8b8e778`). Three test changes after their first commit, each in its own commit and in `AI-LOG.md`: the R1 removal test (T5, a fourth position because every seeded one has applications), the S4 own-list test (T6, owner read from the table), and the S5 `../../index.js` case (T10, the rule changed: contract `## Changes`). We claim 9 because a marker running the first versions of the R1 and S4 tests against the final code could count them as changed. |
| 8. The brief and the rules file | 5 | 5 | `brief.md`: the team's request, the rules for every work order (contract, R1–R8 and S1–S5 as constraints, test first and red, never change a test, the contract or the seed to pass), the stack, the five variables, no install scripts, how done is checked, work orders T1–T10. `AGENTS.md`: server stack and never list. |
| 9. `AI-LOG.md` | 10 | 10 | `AI-LOG.md`, `## PA#4`, T1–T10: tool and request in each. Assistant mistakes with what caught them: T5 (the R1 test assumed Design had no applications), T6 (the S4 owner test read the form's e-mail), T7 (an interviewer conflict in the R5 expectation; SQL joined from parts with `+`), T9 (a busy port crashed the restart with a `TypeError`, caught by the restart check), T10 (S5 refused `../../index.js`; the moved test). `git diff -- server/test docs/api` after each step is recorded. |
| 10. Commit history | 5 | 4 | `git log`: contract changes before code, each rule's test commit before its code commit, one or more commits per resource and rule, messages say what changed and name the task. We claim 4 because the whole milestone was done in one long session with the assistant on one day, so commits are minutes apart, all under one member's name. |

## What we did not manage

The S5 case of a real PDF named `../../index.js` was refused in T6 and only fixed in T10, after
rereading the rubric; that changed a rule, so the contract, a test and the code changed in that
order. All the work was done by one member at one machine with the assistant on the last day,
so the history shows one author. The rehearsal ran on Windows with PostgreSQL 18, not in the
graders' `node:22-slim` and `postgres:17` containers.

## What we would do differently

Write the BACKEND.md checks from the rubric's S1–S5 table before the code, not after it, so a
difference like the S5 file name shows up while the endpoint is being written; and split the
work across both members' machines so each commits under their own name.
