# PA#2 — Responsive prototype

Team: Trần Minh Hiển (24127037), Võ Nguyên Khoa (24127191).
Final self-assessment after browser QA, not an official course mark.
Verified runtime source: 08eaa60f03a5e2d21d2d1c6b308afa52759e4537. Machine-readable sum: checks/self-assessment.json.

| # | Criterion | Maximum | Claimed | Evidence |
| --- | --- | ---: | ---: | --- |
| 1 | Three linked ClubFlow screens | 20 | 20 | PROTOTYPE.md; browser-qa/behavior.json TC-01–TC-14; fix-these-checklist.md |
| 2 | Responsive at 360/768/1280 | 25 | 24 | Nine current native PNGs; responsive-checks.md; browser-qa/captures.json, including nine error/dialog states |
| 3 | Semantic, valid HTML | 20 | 20 | Six local Nu results (0 errors/0 warnings), browser DOM hashes; actual Chromium AX trees; keyboard case |
| 4 | Design you can check | 10 | 9 | CSS tokens; 18 axe states (0 violations); 30 computed contrast checks; body 16 px, targets ≥44 px |
| 5 | Brief and rules | 10 | 10 | brief.md and AGENTS.md; rules-first commit c91af10, with operative constraints recorded before implementation |
| 6 | AI-LOG | 10 | 10 | AI-LOG.md; actual Nu, mobile overflow, modal focus, contrast and label-in-name failures and corrections |
| 7 | Commit history | 5 | 5 | .git; c91af10, fb3f49b, b4b9da1, 98e99e9, b65bd73, 08eaa60 |
| | Total | 100 | 98 | Sum of the seven evidence-based claims above |

Responsive/design scores are conservative upper-band claims. All required
widths pass; responsive verification is limited to emulated Chromium viewports,
not physical-device coverage. The CSS has a consistent token scale with a few
alignment exceptions (40 px search-icon padding, -20 px timeline positioning),
so we leave one design point for refinement. No known contrast or overflow
failure remains in the final measured states. The grader's own run takes priority.

## What we did not manage

No backend, authentication, real recruitment or other out-of-scope portal.
Screen-reader announcements, physical devices and additional browser engines
were not tested; automated axe passes do not imply complete WCAG conformance.
The public HTML upload was rejected by automatic approval review; the official
Nu checker ran locally against hash-bound browser DOM instead. Classroom upload
and receipt remain pending. Packaging alone is not submission.

## What we would do differently

Arrange an authorized working browser before implementation and check computed
contrast/accessible names while each screen is built. The initial palette-only
check missed an opacity effect and screenshot-only QA found overflow without
isolating its source. Local Chromium diagnosis identified the caption, and native
keyboard checks found real modal focus issues that jsdom could not prove.
Both team members still need to review and explain the AI-produced code.
