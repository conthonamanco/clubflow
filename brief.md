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
