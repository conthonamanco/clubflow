# C1–C11 walk on the PA#4 server

2026-12-07, Claude Code's built-in browser (Chromium), `http://localhost:3001/` served by `node src/index.js` from `client/dist/` (built 2026-11-30; no client source change since). Fresh `npm run seed` on the local PostgreSQL before the walk.

| Step | What was done | What was seen |
| --- | --- | --- |
| C1 | Opened `/#/` signed out | Fall 2026 Recruitment, "Applications open", Content, Communications and Design with Apply links. |
| C2 | Apply under Design → sign-in as studentA | Returned to `/#/apply/design` after sign-in. |
| C5 | Filled the form, a small PDF attached in the page (the pane has no file picker), slot 09:00, Submit | `/#/applicant/applications/A10`, "Application submitted.", submitted 2026-11-18 at 09:00. |
| C6 | Applied for Content again | Opened A01 with "You already applied for this position. Your existing application is shown below." (server log: `POST /api/applications 409`). |
| — | studentA opened `/#/executive/campaign` | "Access denied" with a link home. |
| C3 | exec: cleared the name, Publish Campaign | "Required." under the name and "Check the highlighted fields." (caught by the client before any request). Name typed back, Publish → "Campaign published." (`POST /api/campaign/publish 200`). |
| C7 | Review drawer: shortlisted A01 and A02, rejected A09 and A10 | Each saved; counters updated. |
| C8 | Generate draft 2026-11-24, 09:00–10:20, 20 min | A01 09:00–09:20 Mai An Room 201 Proposed; A02 09:20–09:40 Lan Chi Room 201 Proposed. Edited A02 to 09:00 Room 202 → both Conflict, "Overlaps A02 (same applicant)." / "Overlaps A01 (same applicant).", saved. |
| C9 | Close applications now; Confirm schedule | "Applications closed." (closed at 2026-11-18 09:00); confirm refused: "Resolve the schedule before confirming. Applications: A01, A02". Resolved A02 to 09:20, saved, confirmed → "Schedule confirmed." |
| Restart | Server process stopped (port 3001 free) and started again, no seed | Schedule still Confirmed; the stored token still worked. |
| C10 | Mark interviews complete; int-content assessed A01 (4), int-comms assessed A02 (2) | "Interview round marked complete."; the interviewer screens showed no internal note; "Assessment submitted." twice. |
| C11 | exec saved and published Pass for A01, Fail for A02; studentA opened notifications and applications | "Content: Pass · A01", "Communications: Fail · A02"; A01 Pass, A02 Fail, A10 "Ended at CV screening". |
| New secret | Server restarted with another `JWT_SECRET`; studentA opened A01 | Redirected to `/#/login` with "Your session ended. Sign in to continue."; the stored session was cleared. |

Found during the walk: stopping `npm start` left its `node` child on port 3001, and the second start crashed with a `TypeError` from `server.address()`. Fixed in `server/src/index.js` (a listen error now prints "port 3001 is already in use" and exits 1), with `test/startup.test.js`.
