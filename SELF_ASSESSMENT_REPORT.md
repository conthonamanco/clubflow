# Self-assessment — PA#3

Submitted by: 24127037 — Trần Minh Hiển

Submitted by: 24127191 — Võ Nguyên Khoa

Total we claim: 97 / 100

| Criterion | Max | We claim | Evidence |
| --- | ---: | ---: | --- |
| 1. Whole main flow in React | 25 | 25 | `checks/pa3/browser.json`, walkthrough entries C1–C11; the walk is in `FRONTEND.md`, Routes. Conflict names the other application and what they share (`mock/scheduling.mjs`, `docs/api/05-schedule.md`). Closing applications and completing the interviews are buttons the brief does not name; the walk says where they are. |
| 2. Routing, sign-in and shared state | 10 | 10 | `client/src/App.jsx`, `client/src/main.jsx`, `client/src/recruitment/api.jsx`; second tab, unknown addresses, guards and return after sign-in in `checks/pa3/verify.mjs`, `session()` and `walkthrough()`. |
| 3. Data from the API | 10 | 10 | `checks/pa3/browser.json`, `modes`; Retry without reload; search sends no request (`searchRequests`: 0). `Remote` in `client/src/recruitment/ui.jsx`. |
| 4. Forms | 10 | 10 | `Form`, `Field` and `Choices` in `client/src/recruitment/ui.jsx`; limits in `client/src/recruitment/applicant.jsx`; rows in `client/src/recruitment/setup.jsx`; the submit guard is `useAction`. Run in `checks/pa3/verify.mjs`, `walkthrough()`. |
| 5. Contract and mock | 15 | 15 | `checks/pa3/contract-check.txt`: 59/59 examples, 23/23 endpoints. Contract `79b7a72`, mock `cb32507`, first screen `889c6e0`. The later change is contract first, then mock, then screens, with dated Changes lines in `docs/api/`. |
| 6. Responsive, semantic and valid | 5 | 5 | `checks/pa3/browser.json`, `responsive` (63 combinations, every link and button measured) and `checks/pa3/html.json` (23 rendered pages, 0 errors). |
| 7. Brief and project rules | 10 | 9 | `brief.md`, round 2 rules and work orders R1–R9; `AGENTS.md`, Stack and never list. The round 1 requests are three short messages that point at `AGENTS.md`. |
| 8. AI log | 10 | 10 | `AI-LOG.md`, entries of 2026-11-30: R1–R9 name the fault, the check that caught it and what was rejected, and each can be found in the commit with the same R number. The C1–C11 entries of 2026-11-29 were added with the fixes, not one by one. |
| 9. Commit history | 5 | 3 | PA#2 ancestry `24b8488`, relocation `f9aa12f`, contract and mock before screens, one commit per work order R1–R9 in round 2, each recorded in `brief.md` first. The six screen commits of 2026-11-29 come from one request, a minute apart, and carry the assistant's name. |

## What we did not manage

The first round was one request to the assistant. Its commits are separate but were not
reviewed one by one, they are under the name Codex, and the style sheet for later steps
arrived with C1–C2. We left that history as it is. The first self-assessment claimed 97
from a script that reused one tab, and so missed that routes lost the session in a new one.
The checks ran in Chrome only, without a screen reader.

## What we would do differently

Give one request per step from the start, commit under our own names, and open the build
the way the marker does (another server, a new tab, an unknown address) before scoring it.
