# Self-assessment — PA#3

Submitted by: 24127037 — Trần Minh Hiển

Submitted by: 24127191 — Võ Nguyên Khoa

Total we claim: 97 / 100

| Criterion | Max | We claim | Evidence |
| --- | ---: | ---: | --- |
| 1. Whole main flow in React | 25 | 25 | `checks/pa3/browser.json`, walkthrough entries C1–C11. The roles walk through both Student A applications, the real overlap and separate Pass/Fail publications. `FRONTEND.md` has the repeatable route and demo sequence. |
| 2. Routing, sign-in and shared state | 10 | 10 | `client/src/App.jsx`, `client/src/recruitment/api.jsx` and the direct-route matrix. The browser test verifies protected return, wrong-role refusal, reload and sign-out. |
| 3. API data and states | 10 | 10 | `checks/pa3/browser.json`, modes, request log count and search request count. Retry loads the same account's data after a mock restart. |
| 4. Forms | 10 | 10 | Browser walkthrough records the campaign date, missing fields, quota, CV type and size, word count, two positions and retained input on a closed window. `client/src/recruitment/ui.jsx` binds field messages and guards in-flight writes. |
| 5. Contract and mock | 15 | 15 | Contract commit `79b7a72`, mock commit `cb32507`, first API-consuming React commit `889c6e0`. `checks/pa3/contract-check.txt` shows 29/29 passing examples and 23/23 endpoint coverage. |
| 6. Responsive, semantic and valid | 5 | 5 | `checks/pa3/browser.json` reports 66 direct-open and reload combinations at 360, 768 and 1280 px, with label and tap-target measurements. See `checks/pa3/html.json` for the rendered HTML results. |
| 7. Brief and project rules | 10 | 10 | `brief.md` preserves the requests in order and identifies their translation. `AGENTS.md` states the stack, API boundary, dependency constraints and verification steps. |
| 8. AI log | 10 | 8 | `AI-LOG.md` records the real work, including the course checker's PDF note, early browser assertion, sign-out routing race and the wrapped review badge found in Chrome. The log records limited independent team review. |
| 9. Commit history | 5 | 4 | PA#2 ancestry `24b8488`, relocation `f9aa12f`, the contract and mock checkpoints, and six implementation commits ending at `2b216d1`. The team requested the implementation in one chat instruction. |

## What we did not manage

The milestone has a single team implementation request. The code, checks and fixes
are recorded in separate commits and log entries. The log does not contain
independent team review checkpoints for each implementation group.

## What we would do differently

Review the contract examples as a team before starting screen work. Then give the
assistant a separate request for each group of steps and record the team's own
browser checks and follow-up instructions.
