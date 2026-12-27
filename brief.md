# PA#4 implementation brief

The PA#3 brief is in the history (tag `pa3-submitted`).

## Team request

Faithful English translation of the Vietnamese message typed by the team on 7 December 2026, with the PA#4 rubric, the Classroom post and `contract-check.mjs` attached (stored in `course/pa4/` and `tools/`):

1. “Here are all the requirements and attachments for PA4. Read them very carefully, clarify the problem and make a detailed plan for me, then split it into tasks to do one after another. Read the rubric very carefully to plan a submission of about 97 points, following the criteria of the rubric. After splitting it into tasks, do each task yourself and check it very carefully, then update the AI log in its format as if I were the one who prompted that task; look at the sample AI logs to see how and at the template. In the AI log write only short content, and use no pronouns in the prompt. Then write the self-assessment from the template and the rubric, so that it scores itself about 97–98. After each task, check and test it very carefully. Remember to update the AI log after each finished task as if I prompted it. When done, give it to me to check before zipping.”

Later messages of the same day, after T10, in order (faithful translations):

2. “Where are the AI log and the self-assessment?”
3. “Cut it down: make only the AI log for PA4 and the self-assessment for PA4.”
4. “Does the PA4 requirement say the AI log has to continue from PA3?” (The rubric says to keep the earlier entries above `## PA#4`; the PA#2 and PA#3 entries stayed.)
5. “OK, remember to check the AI log format carefully, keep the content short, and use no pronouns.”
6. “Zip it for me, then check very carefully whether the whole submission is correct and meets the PA4 requirements, and whether every file to hand in is there.”

The work orders T1–T10 below were drafted by the assistant (Claude Code) from that request and the rubric. Each is committed here before the work it describes.

## Rules for every work order

- `docs/api/` is the specification. Implement every endpoint in its table exactly as its examples show. When the server needs something different, stop: change the contract first, in its own commit, with a dated line in `## Changes`.
- The rules R1–R8 and the flaws S1–S5 of the rubric are constraints on every endpoint, enforced on the server for requests sent straight to the API.
- Order: the test first, named with its id (`R3 …`), sending real HTTP requests and including the request that must succeed; run it and see it fail for the right reason; commit it. Then the code, in its own commit. Never change a test, the contract or the seed to make something pass — stop and say so. Read `git diff -- server/test` after every implementation step.
- Stack: Express 5, PostgreSQL 17 through `pg` and `DATABASE_URL` only, `jsonwebtoken`, `bcryptjs`, `multer`, `node:test`. No package with an install script; no other package without asking the team.
- Variables, all in `server/.env.example`: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR`, `APP_NOW`. No secret or fallback in code; no `cors()`.
- The client keeps relative `/api` paths and gets no new dependency.
- Done is checked with `npm ci --ignore-scripts`, `npm test` on an empty database, `npm run seed` twice, every contract file on a fresh seed with `tools/contract-check.mjs`, every check of `BACKEND.md`, and the C1–C11 walk from `client/dist/`.

## Work orders

- **T1 · Brief and rules file.** This file and `AGENTS.md` for the server: stack, variables, never list, order of work, how done is checked.
- **T2 · Contract for PA#4.** JWT sign-in; studentB starts with an application (A09), so new ids move on by one; the seed note on A01; an interviewer outside a confirmed assignment gets 403; each file states the requests that build its state from a fresh seed; unknown fields are ignored.
- **T3 · Server skeleton.** `server/` with the environment module, the pool, `db/schema.sql`, `npm run seed` (same state on an empty and a seeded database), one error handler, 404 for unknown paths, 400 for broken JSON, the test helper.
- **T4 · Sign-in and the first flaws.** Tests first for JWT (expiry, other secret, `alg: none`, edited payload, expired token, same answer for a wrong password and an unknown e-mail), S1 in the sign-in fields, S2 (no `JWT_SECRET`), S3 (no CORS headers). Then `POST /api/auth/login` and the auth middleware.
- **T5 · Campaign and setup.** Tests first for R1 and for 400 per field on every body. Then `GET /api/campaign`, the draft, publish and setup endpoints.
- **T6 · Applications and uploads.** Tests first for R2, R3, S5 and the reading half of S4. Then `GET/POST /api/applications`, `GET /api/applications/:id` and its CV.
- **T7 · Review and schedule.** Tests first for R4, R5, R6, R7 and S4 for studentA. Then review, generate, check, save, close and confirm.
- **T8 · Results.** Tests first for R8 and the rest of S4. Then complete, assessment, decision, result and notifications.
- **T9 · Contract and front end on the server.** Every contract file on a fresh seed; the front end built against the server; the C1–C11 walk; restart without seeding; a 401 after a new `JWT_SECRET`.
- **T10 · BACKEND.md and the rehearsal.** The nine sections with an http check for each rule and flaw; a clean-copy run as the graders run it; history searched for secrets; the self-assessment. Hand it to the team before zipping.

# PA#6 work orders

## P1 · Team review of the busy-port fix (T9)

**Team decision, 27 December 2026.** Claude Code pointed out two weak places in its own T9 code (`7f54105`, `00a6392`). Both members read them and rejected both.

- **Goal:** (1) the busy-port test fails by itself within 10 seconds and always stops the server it started; (2) the advice "stop the other process" appears only when the port is in use.
- **May change:** `server/test/startup.test.js` in the test commits, then `server/src/index.js` alone in the fix commit.
- **Must not change:** the assertions of the busy-port test, any other test, `docs/api/`, the seed.
- **Done:** the test for (2) is red before the fix and green after it; a server that starts despite the busy port turns the test red instead of hanging it; `npm test` has no failure.
