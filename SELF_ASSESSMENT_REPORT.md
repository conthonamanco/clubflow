# PA#2 — Responsive prototype

Team: Trần Minh Hiển (24127037), Võ Nguyên Khoa (24127191).

**Status: draft, awaiting real-browser QA. No final point claims yet.**
Source implementation and local automated checks are complete. Nine actual
browser screenshots, AX snapshots and geometry are supplied, but Scheduling
360 has 38 px of document overflow. Browser behavior, keyboard, DOM validation
and offline QA remain incomplete. A review archive must
not be renamed into a scored submission by inserting an invented total.

| # | Criterion | Maximum | Claimed | Evidence currently available |
| --- | --- | ---: | --- | --- |
| 1 | Three linked ClubFlow screens | 20 | Pending | src/pages/, src/App.jsx, checks/behavior-checks.md, checks/component-checks.json |
| 2 | Responsive at 360/768/1280 | 25 | Pending | Nine screenshots and measurements in checks/responsive-checks.md; eight captured states have no page overflow, Scheduling 360 fails (398 > 360) |
| 3 | Semantic, valid HTML | 20 | Pending | checks/validator-*.txt/json: 0 errors on React SSR captures; browser DOM/Accessibility inspection pending |
| 4 | Design you can check | 10 | Pending | CSS tokens, calculated contrast.json; browser body text 16 px and sampled standalone targets ≥44 px; computed state contrast/keyboard audit pending |
| 5 | Brief and rules | 10 | Pending | brief.md, AGENTS.md, first commit c91af10; actual Vietnamese instruction is faithfully translated and identified |
| 6 | AI-LOG | 10 | Pending | AI-LOG.md includes real Nu failures, corrections and checking limits |
| 7 | Commit history | 5 | Pending | .git; initial rules commit then domain/Campaign/Review/Scheduling and correction commits |
| | Total | 100 | Not finalized | Fill only after completing the outstanding QA/evidence |

## What we did not manage

The connected desktop capture pass supplied nine screenshots and actual
responsive measurements. Their current hashes and build correspondence pass
the file-only audit in checks/evidence-audit.json. This does not resolve
QA-SHOT-01 or complete native keyboard/dialog/download behavior,
network-disabled browser execution or browser-DOM validation. The current IDE
continuation reports "The browser access host is unavailable". Additional
results mentioned by the user have not yet been located or verified.
Classroom upload and receipt have not occurred. See checks/execution-status.md.

## What we would do differently

Connect the desktop browser before implementation so each page can receive its
required viewport/keyboard checks immediately. Keep the pure domain/component
tests as complementary evidence and record the captured build for every image.
Both members must review/explain AI-produced code before the final submission.
