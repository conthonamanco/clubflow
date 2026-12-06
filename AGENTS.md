# ClubFlow PA#3 agent instructions

Build the React front end for the team's ClubFlow recruitment app. Aim for the top band of all nine criteria, with a working target of **96–100/100**. Determine the claimed score from the final build and the evidence. The PA#3 rubric defines what earns marks. The ClubFlow final project brief defines the recruitment rules and the eight “Fix these” items. Use `course/pa3/Task.txt` for this team's submission details and the supplied `tools/contract-check.mjs` and its README for executable example syntax.

## Repository layout

The root holds what the current milestone hands in: `client/`, `mock/`, `docs/api/`, this file, `FRONTEND.md`, `brief.md`, `AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md`. Assignment materials go in `course/` (`course/paN/` for one milestone), the course checker in `tools/`, a milestone's verification scripts and results in `checks/paN/`, and finished milestones' deliverables that are no longer handed in under `archive/paN/`. Each submitted commit gets an annotated tag `paN-submitted`. Never move `client/`, `mock/`, `docs/api/` or the root documents: the graders look for them there.

## Stack and never list

**Stack.** React 19 + Vite in `client/`; React Router (`HashRouter`); plain bundled CSS with tokens in `client/src/styles/tokens.css`; controlled React forms with native inputs; one request helper in `client/src/recruitment/api.jsx`; contract in `docs/api/`; mock in `mock/` with Node built-in modules only.

**Never**

1. Never call an endpoint that is not in the table of `docs/api/README.md`. Stop and say which one is missing.
2. Never edit `docs/api/` or `mock/` during a screen task. A contract or mock change is its own task and commit, with a dated line in `## Changes`.
3. Never write an absolute API URL in browser code. Only relative `/api/...` paths.
4. Never write campaigns, people, rooms, slots, statuses or counts into a component. Derive counts from the rows the API returned.
5. Never leave a data screen without a loading state, an error with Retry and an empty state.
6. Never send one request per keystroke, or the same request twice for one screen.
7. Never read the role from the URL or a form control. It comes from the sign-in answer, through `useSession()`.
8. Never make opening a URL change data or sign the user out.
9. Never add a dependency, a CSS framework, a CDN link or a web font without asking the team.
10. Never use a `<div>` as a button or link, skip a heading level, or use a placeholder as a label.
11. Never hide page overflow to conceal clipped content. A wide table scrolls in its own wrapper.
12. Never show an internal note to an applicant or interviewer, "verified" wording, or a template footer.
13. Never rewrite Git history or invent prompts, log entries, check results or human contributions.

## 1. Establish the baseline and record the work

1. The PA3 directory initially holds the assignment materials and this plan. The sibling `../PA2/` contains the team's Git repository, React app at the root, package lock, project rules, brief, AI log and reports. Inspect its status and identify the submitted PA#2 revision before implementation. Start a **standalone PA#3 working copy with its own full Git history** at that revision. Work in PA3. Preserve the assignment files, this plan and the original PA#2 working tree, including local changes. Verify that `git log` in the submission repo reaches the PA#2 commits and that its `.git` is a directory. A linked worktree's external Git pointer would break in the zip.
2. Carry forward the team roster from PA#2. Preserve prior AI log entries above a new `## PA#3` heading. Keep the PA#2 brief accessible in Git and use the root `brief.md` for the actual PA#3 instructions. Record the preparation request that produced this plan. For Vietnamese requests, provide a faithful English translation, labelled as such. Distinguish the team's actual requests from the agent's design decisions.
3. Commit the PA#3 preparation. Move the existing Vite project, source, public assets, applicable tests and package files into `client/` **in one dedicated relocation commit**. Check that the moved app builds. Keep course and team documents at the repo root. Introduce PA#3 data access only after both the contract and mock commits below.
4. Work in reviewable requests. Before each new implementation request, the preceding work should have a real checkpoint commit. Record the request when made, review its diff, run the relevant checks and commit the step or coherent group. Use the identity of the person doing the work. Never reconstruct history, invent prompts, invent human contributions or manufacture mistakes for the log.

## 2. Project rules for every implementation request

- Use React and Vite in `client/`, React Router with `HashRouter` to retain the PA#2 hash URL convention, plain bundled CSS, and controlled React forms with native inputs. React Router is the planned runtime addition. Ask the team before adding any further dependency. Bundle all assets needed at runtime for offline marking.
- Use one API helper for relative `/api` requests and the contract's error format. Configure both `server.proxy` and `preview.proxy` in `client/vite.config.js` to forward `/api` to `http://localhost:3001`. Keep the API host out of browser code. PA#4 must be able to replace the mock on that port.
- The API owns campaigns, people, rooms, slots, applications, notes, interviews, assessments and results. Replace PA#2's sample arrays, demo presets and browser-stored business records on all main-flow screens. Keep UI state such as filters, the open drawer and unsaved fields in the client. Derive visible counts from the relevant API data, taking pagination into account.
- For screen tasks, call only documented endpoints. If one is missing or ambiguous, identify the blocked step and the contract change needed. Handle it as an explicit contract task, then a mock task, before resuming the consumer. Never silently edit `docs/api/` or `mock/` to make a UI implementation pass. Review both `git diff -- docs/api mock` and any staged changes there after every request.
- Keep sign-in state in one context accessed through a hook. Restore the session on reload, clear it on sign-out, attach the bearer token to authenticated calls, and preserve the intended protected route through sign-in. Enforce role-specific routes, including direct URL entry. Navigation uses router links, actions use buttons, Back works, and an unknown URL has a not-found screen.
- Every data screen has loading feedback, a useful error with **Retry**, and meaningful empty content. Prevent stale responses, duplicate loads while idle and unbounded requests on search. Every input has a visible associated label. Validate after the first submit attempt, link field messages to their inputs, map API `400` messages to individual fields including dynamic rows, retain valid entries on failure, and disable duplicate submission while pending.
- Keep the PA#2 mobile-first visual language and keyboard focus styles. Every route needs landmarks, one descriptive `h1`, sequential headings and usable controls at 360, 768 and 1280 px. At 360 px standalone buttons and links must be at least 44 px tall. Let wide tables scroll within their own wrappers. Never hide page overflow to conceal clipped content.

## 3. Commit the API contract, then the mock

**Contract checkpoint.** Before writing any PA#3 front-end code that calls an endpoint, map C1–C11 to the roles, routes and requests below. Agree on the seed state, the allowed transitions, the response visible to each role and a reproducible campaign timeline.

1. In `docs/api/README.md`, specify the `/api` base, bearer header, shared error shape, status codes, and a table with method, path, allowed roles and resource file for every endpoint. In one Markdown file per resource, specify parameters, body field types, required fields, limits, success responses and all applicable errors. Cover field errors (400), authentication (401), access (403), missing resources (404) and conflicting state (409). Document CV access and both exports wherever the UI needs them.
2. Supply at least one executable request/response pair for **every** endpoint. Include failure examples for invalid publication, a duplicate application returning the existing ID, and blocked schedule confirmation naming affected applications. Use fenced `http` request and answer blocks, concrete request bodies, and `{{token:name}}` from the demo account table. Upload examples may use a single multipart `curl` in a fenced `sh` block. Show concrete response fields. Reserve wildcards for genuinely variable values.
3. Design examples to run on one fresh seed in README-first, then alphabetical file order, top to bottom. Number resource files where order matters. Include a sign-in example the checker recognizes. Add `## Changes` to every contract file and record subsequent contract or mock changes in the affected resource's section with date, change and reason. **Commit the contract independently.**
4. Implement `mock/server.mjs` using only Node built-in modules. Read `PORT` (default 3001), initialize from `mock/data/`, keep writes in memory, and reset on restart. Print method, path and status for each request. Seed the documented `exec`, `studentA`, `int-content` and `int-comms` accounts. Student A owns A01 (Content) and A02 (Communications). Keep interviewer and applicant identities distinct. Use stable tokens valid across mode restarts.
5. Implement `MOCK_MODE=normal` (about 150 ms), `slow` (about 2 s), `error` (500 in the agreed shape for every request except sign-in) and `empty` (every list in a response is empty, including nested lists, while single-object responses still work). Implement the writes and role views needed for the entire browser walk. The mock may use fixture-based schedule proposals, but editing, saving, conflict information, refusal and confirmation must agree with the current state.
6. Plan **both** the direct-route seed and the walkthrough. A fresh mock must open documented A01/A02 links. Give the marker a way to exercise successful first and second submissions as well as duplicate reopening, for example with an additional demo applicant. Demonstrate open applications at submission and closed applications at confirmation on one consistent timeline. Document exactly how the walkthrough reaches both conditions. Avoid hidden client switches, dependence on the marker's wall clock, and a restart that erases the walkthrough.
7. From the repo root, start a fresh normal mock with `node mock/server.mjs`, then use another terminal for `node tools/contract-check.mjs --base http://localhost:3001` (Node 18+ for the checker). Require zero FAIL lines, full endpoint coverage and review every value note. Restart before each full run. Smoke-test every mode, then **commit the mock independently** before starting the first API-consuming screen.

## 4. Deliver the browser flow in verifiable increments

Keep the rubric's action labels where practical so the marking script can walk the app. Document each concrete browser URL as it is built. Each row below is a suitable implementation request and commit boundary.

| Steps | Deliver and verify before committing |
| --- | --- |
| C1–C2 · Public campaign and sign-in | A visitor sees published details, dates, instructions, departments, positions, quotas and requirements. Apply leads through sign-in. Use one email or username input, one password input and a submit button. Check every role's landing page, sign-out, return to a protected deep link, wrong-role access, reload, Back and unknown paths. |
| C3–C4 · Executive setup | Build add/remove department and position rows, quotas, descriptions and requirements. Exercise Save as Draft, Preview Campaign and Publish Campaign. Missing nested fields and impossible dates keep the form open with specific errors. Assign interviewers to positions, enter availability, select existing rooms and set a single 15-, 20- or 30-minute duration. Verify saved settings by reopening the route. |
| C5–C6 · Applicant | Collect student information, a PDF CV up to 5 MB, a motivation statement up to 300 words and availability from the club's slots. Check the exact limits and one over each limit, a non-PDF, a closed campaign with input retained, two distinct positions and duplicate reopening. “My applications” shows only the signed-in applicant's records and reflects screening, confirmed interview and published result per application. |
| C7 · Executive review | Provide statistics, search, filter, sort, pagination and a working CSV export. The drawer shows CV, statement, internal note and Shortlist Candidate/Reject. Change A01 and verify A02 stays as it was. Close the drawer and verify list filters and readability at all widths. Enable Continue to Interview Scheduling once an application is shortlisted. Keep internal notes out of Applicant and Interviewer responses and screens. |
| C8–C9 · Executive scheduling | Choose interview date, window and duration. Propose slots for shortlisted applications using shared availability, a qualified interviewer and a free room. Show Proposed, Unassigned with a reason, or Conflict naming the overlapping interviews. Exercise Edit, Resolve, + Assign Slot, Save Changes and export. Put A01 and A02 in the same time slot and verify both are identified even with different rooms and interviewers. Also check room and interviewer overlaps, and adjacent slots. Show a confirmation summary. Block approval until applications close, all are reviewed, and every shortlisted application has a valid, conflict-free assignment. Resolve, confirm, reload and verify that campaign, screening and schedule edits and regeneration are locked. |
| C10–C11 · Assessments and results | Each interviewer sees only assigned confirmed interviews and their CVs, and submits one assessment per completed interview. An Executive records and publishes Pass/Fail per application. Sign back in as Student A and verify each decision and its in-app notification. Check visibility before publication, confirm a decision on A01 leaves A02 independent, and verify that schedule confirmation itself publishes no result. |

## 5. Rehearse how the grader runs the submission

1. In `client/`, run `npm ci`, applicable tests and `npm run build` after the last source change. With the mock running from the repo root, run `npx vite preview` in `client/`. Verify the dev proxy separately with `npm run dev`. Use the production build for the final checks. Block external network access while allowing localhost for the browser and API.
2. Walk C1–C11 with the published demo accounts using links, forms and buttons. Also open **every** URL in the documented Routes table directly and after reload at all three widths. Use seed IDs and show an explanatory state on routes that require an earlier action. Check signed-out and wrong-role access, then inspect a downloaded CSV, the relevant CV and persisted state after each important write.
3. Restart the mock for each mode. Check loading on **every data screen** in slow mode, every list and count in empty mode, and error plus Retry in error mode. On the same signed-in page, restart in normal mode and press Retry. Verify recovery without a reload or a new login. Read the request log for repeated calls, search behavior and undocumented requests. Re-run the supplied checker separately against a freshly started normal mock.
4. At each width, confirm that `document.documentElement.clientWidth` equals the requested width and `document.documentElement.scrollWidth > document.documentElement.clientWidth` is false. Inspect protruding elements using the PA#2 overflow check and account for intentional inner table scrolling. Check tap heights, keyboard focus, labels, headings and drawer/list visibility. Run the W3C Nu checker on the **rendered HTML** of the main screens with a doctype and resolve all errors. Record the actual validator result or disclose an unverified check.
5. Check all eight “Fix these” items against the build: one timeline, correct title per screen, readable drawer and list, counts that match API rows, a genuine conflict with an identifiable counterpart, distinct applicant and interviewer identities, no “verified” claims, and no template footer.

## 6. Collect evidence and package the verified build

Write `FRONTEND.md`, `docs/api/`, `brief.md`, `AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md` in English. Screen text may be Vietnamese. Keep evidence in the most relevant existing document, test or commit so a marker can reproduce it.

| Rubric criterion | Max | Evidence for the top band |
| --- | ---: | --- |
| 1. Whole main flow | 25 | C1–C11 browser walk with all roles, A01/A02 independence and the “Fix these” review |
| 2. Routing, sign-in and shared state | 10 | Exact URLs, direct reload, role guards, return after sign-in and updates from API answers |
| 3. Data from the API | 10 | Four-mode screen checks, same-session Retry and mock request log |
| 4. Forms | 10 | Field-level client and API errors, limits, retained input and duplicate-submit checks |
| 5. Contract and mock | 15 | Contract-before-consumer commits, resource examples, change records and fresh checker output |
| 6. Responsive, semantic, valid | 5 | Three widths per route, tap targets, keyboard checks and rendered HTML validator results |
| 7. Brief and rules file | 10 | Actual ordered prompts in `brief.md` and the project constraints in this file |
| 8. AI log | 10 | Dated task entries with tool, request, kept/changed/rejected work and the checks actually run |
| 9. Commit history | 5 | PA#2 ancestry, relocation, contract, mock and reviewable step commits in chronological order |

- **FRONTEND.md** needs seven sections: Team, How to run it, Demo accounts, Routes, Product owner decisions, Libraries and Not done. For each demo account include its example name, role, login and password. For each route include the literal browser path (with `/#/` for HashRouter), role, C steps, endpoints and prerequisites. Cite only product-owner posts the team actually relied on.
- **brief.md and AI-LOG.md** should grow during the work. Each implementation brief should name the steps, point to the contract, apply the project rules and define the checks for completion. For the top AI-log band, the rubric looks for at least two real corrections or rejections. When one occurs, record the failing observation, the instruction given, the fix and the recheck so the commit can be found. When a task passes on the first attempt, record what ran.
- **SELF_ASSESSMENT_REPORT.md** follows the supplied template using these nine PA#3 criteria. Give one evidence-backed score per row, total it out of 100, and complete “What we did not manage” and “What we would do differently.” If a check fails, fix and rerun it or reduce the claim. The score in the archive name must equal the table total.
- **Submission.** Package the repository folder itself as `24127037-24127191_<Score>.zip`, with its self-contained hidden `.git/`, final `client/dist/`, source, mock, contract, rules and reports. Exclude every `node_modules/`, temporary QA files and earlier submission archives. Extract the zip in a separate location, inspect its contents, read its Git log, start its mock without installing packages, and verify its included build and contract examples. One team member submits the verified archive from their student HCMUS account by **Monday, November 30, 2026 at 22:00, Vietnam time**.
