# ClubFlow PA#2 — actual task and approved implementation brief

## Actual instruction

On 8 November 2026 the user asked Codex to carry out the work in the approved
plan.md. Faithful English translation: “Now carry out the tasks described in
the plan we have developed.” The original conversation is in Vietnamese.
This translation and the constraints below are not presented as an original
English prompt typed by the user. The approved plan was supplied as task context
before implementation; it remains in this repository.

Earlier actual requests, in order, were to review plan.md and then improve it.
Codex read the rubric, final project brief, business description and AI log
template, reviewed the plan and edited it. No application existed at that point.

## Operative constraints from the approved plan (recorded before coding)

- Implement Create Recruitment Campaign → Application Review → Interview Scheduling.
- React, Vite, plain CSS; no additional runtime/CSS frameworks or CDN resources.
- Mobile first; breakpoints 768/1024; inspect 360/768/1280 px. No fixed page
  width or hiding overflow. Spacing 4/8/12/16/24/32/48/64 px, body text ≥16 px,
  contrast ≥4.5:1 and standalone targets ≥44 px.
- Semantic landmarks, one h1, sequential headings, visible labels, accessible
  buttons and real hash anchors. Check keyboard and Accessibility semantics.
- Shared browser state and localStorage, explicit six-preset reset, deterministic
  demo clock, real validation and unsaved/saved state distinction.
- Applicant and application counts differ; decisions affect only one application.
  Real CV PDF, SOP, internal notes, filters/sort/pagination and filtered CSV export.
- Deterministic first-fit scheduling, interviewer assignments/availability,
  existing rooms, 15/20/30 minute slots, manual edits, real overlap detection,
  export, confirmation gating and a persisted read-only Confirmed state.
- Avoid all eight Fix these problems in the final project brief.
- Check fourteen behavioral cases, nine responsive combinations, W3C Nu on
  rendered HTML (0 errors), offline build/direct routes and final ZIP extraction.
- Keep actual AI decisions/checks in AI-LOG.md, meaningful chronological commits,
  English reports and an evidence-based self-assessment.

## Scope of this execution

Work locally in D:/PA2; prepare source, dist and a submission ZIP. Use the
existing configured Git identity and disclose AI implementation. No claim that
the two students personally wrote separate parts. Classroom submission must be
recorded independently from artifact preparation.

## Latest actual instruction — screenshot/evidence scope only

On 8 November 2026 the user first requested continuation of Browser QA from
AGENTS.md and BROWSER-QA-HANDOFF.md, then explicitly narrowed the task.
Faithful English translation of the latest Vietnamese request: “Can you continue
the project in D:\PA2, perform the remaining QA, capture all nine images and
update the earlier evidence? Note: only perform screenshot capture and provide
evidence; do not complete the entire plan.” This is a translation, not an
English prompt originally typed by the user.

The current pass therefore restores disposable demo presets through the UI,
captures nine full-page images, records geometry/AX and file/build provenance,
and updates evidence documents. Observed defects are reported without source
fixes. Completing behavioral QA, scoring, committing, final packaging and
Classroom submission are outside this pass.

## Subsequent actual instruction — resume the full plan

Faithful English translation of the latest Vietnamese request: "I now have all
nine images and evidence. Can you carry out the next work in plan.md?" The user
also answered that additional results or fixes exist beyond the currently
reviewed evidence. Their file location was requested. This instruction resumes
the full plan; the screenshot-only limit above is historical. Additional
results must be located and checked before they support final claims.

## Latest clarification and authorized verification method

The user clarified that the additional material is the already supplied nine
real captures, geometry, preset states, originals and hashes; Scheduling 360
still overflows by 38 px and full QA is incomplete. The user requested fixes.
When the Browser host remained unavailable, the user explicitly authorized
local Playwright/Chromium verification, with tools isolated under ignored tmp/
and no application dependency changes. The installed Chrome executable is used
in isolated headless contexts; no personal browser profile is accessed.
