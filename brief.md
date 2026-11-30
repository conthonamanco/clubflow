# PA#3 implementation brief

## Team requests

English translations of the actual requests, in order.

1. “Read Task.txt first to understand PA#3. Then read the project brief, checker, checker README, rubric, AI log template and self-assessment template before I ask you to carry out any work. Consult PA4 if you need more information.”
2. “Now that you understand PA#3, prepare a plan for an agent to follow with a target of more than 95 out of 100. Write it in AGENTS.md.”
3. “Now carry out the work planned in AGENTS.md. Ask me if there is a decision I need to make.”

## Implementation instructions supplied to Codex

The third request incorporates AGENTS.md. It covers C1–C11 and sets the
repository, React Router, form and CSS choices. Use only endpoints defined in
docs/api. Raise missing endpoints before using them. Keep contract and mock
implementation in separate checkpoints before UI work. Use relative /api
paths, keep data in the API and add loading, empty and retry states. Check all
four modes, direct URLs, the full browser walk, rendered HTML and all three
widths. Ask the team before a dependency beyond those in the plan.

The individual implementation commits break down request 3.

## Round 2 — review and correction (30 November 2026, Claude Code)

The requests below are faithful English translations of the Vietnamese messages
the team typed. Work orders R1–R7 were drafted by the assistant from its own
review, shown to the team as a plan, and approved with request 5 before any code
was changed. They are committed before the work they describe.

4. “Read the assignment image, the final project brief, the checker and its
   README, and the rubric carefully. Then read the whole repository my teammate
   made and judge it against the criteria. I want 99–100, so analyse what is done
   well and what is not finished. If it is not there yet, write a detailed plan.”
5. “Start fixing.” (approval of the plan below. The team also answered that the
   commits are made under Võ Nguyên Khoa's name.)

### Rules for every work order

- `docs/api/` is the thing to follow. Call only the endpoints in its table. When
  one is missing or ambiguous, stop and say so; do not work around it in the UI.
- UI work orders (R3–R7) must not edit `docs/api/` or `mock/`. Read
  `git diff -- docs/api mock` after each one and reject any change there. Only R1
  may change the contract and only R2 the mock, each with a dated `## Changes` line.
- Relative `/api` paths only. No host name in browser code.
- No data written into components: every name, row and count on a main-flow
  screen comes from an API answer, so `empty` mode shows 0 and an empty message.
- Every data screen has a loading state, an error with Retry, and an empty state.
- React 19, Vite, React Router `HashRouter`, plain CSS, controlled React forms.
  No new dependency without asking the team.
- Semantic and responsive rules of PA#2: landmarks, one `h1`, no skipped heading
  level, `<a href>` to move and `<button>` to act, a visible label on every input,
  no horizontal page scroll at 360, 768 and 1280 px, wide tables scroll in their own
  wrapper, standalone controls at least 44 px tall at 360 px.
- Done means: the named steps work through links and buttons, every route in
  `FRONTEND.md` opens directly (also in a new tab and after reload), the four mock
  modes behave, the three widths hold, and the checker prints 0 FAIL on a fresh mock.

### Work orders

- **R1 · Contract.** Write each endpoint's body as a field table (type, required,
  limits) and list every error with its meaning; add 401, 403, 404 and 409 examples.
  Decide: publishing needs a closing time after the API's current time; `review` may
  save a note without a decision; `generate` sets the campaign's duration; row edits
  stay unsaved until Save Changes, and `GET /api/schedule` returns the saved draft;
  an interviewer opening an interview before confirmation gets 409.
- **R2 · Mock and seed.** Answer R1 exactly. Seed enough already-screened
  applications for search, sort and pagination, a third position Student A has not
  applied for, and an applicant free at one time only so Unassigned is reachable.
  Keep A01 and A02 as the only undecided applications.
- **R3 · Routing and session (C2).** A route opened in a new tab must stay signed in.
  Remove the `/sign-out` route: opening a URL must not sign anyone out. Sign-out is a
  button that does not leave a return path behind. Unknown server paths show Not found.
- **R4 · Forms (C2–C5).** Clear a field's message when that field changes, focus the
  first invalid field, describe every checkbox by its group's message, attach list-level
  messages, and reject a closing time that is already past.
- **R5 · Application review (C7).** Save note as its own action, warn before losing an
  unsaved note, move focus to the drawer when it opens.
- **R6 · Scheduling (C8–C9).** Duration is chosen on this screen. Show unsaved changes.
  Name the blocking applications in the confirmation summary, offer closing applications
  there, and compute every count from the rows, also after confirmation.
- **R7 · Remaining screens (C10, all).** Explain an interview opened before confirmation
  and bring every standalone link to 44 px at 360 px.

6. The team sent a Drive link when asked for product owner posts. It is the final
   project brief already in this repository, so no post is cited.

- **R8 · Names the brief uses (C3, C7).** Each row of the review list gets a link named
  Review that opens the drawer, and the campaign screen a link named Applications. The
  rules above apply; only `client/` changes.

7. “Check the rubric criteria again: is it enough for 98–99?” The recheck found that no
   submit button carried `type="submit"`.

- **R9 · Explicit button types (all forms).** Every button states `submit` or `button`.
  Only `client/` changes.

8. “Then edit it to reach 97, and self-assess 97.” Only the self-assessment changes; the
   team chose the total after being told the expected range.
