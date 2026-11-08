# Final responsive verification

Source: `08eaa60f03a5e2d21d2d1c6b308afa52759e4537`. Browser: installed Chrome 157.0.8103.38, headless,
Playwright 1.65.0; explicitly authorized by the user. JavaScript
on; CSS viewport, document clientWidth and innerWidth all exactly 360/768/1280;
DPR 1, viewport height 800. Outside-origin HTTP(S) blocked, service workers blocked.
Capture timestamps, SHA-256, full geometry and target inventories:
[captures.json](browser-qa/captures.json). These are native full-page PNGs,
without JPEG conversion, cropping, scaling, retouching or generated content.

| Screen | clientWidth | scrollWidth | Native PNG | Result | Evidence |
| --- | ---: | ---: | --- | --- | --- |
| index | 360 | 360 | 360 × 5511 | Pass | [index-360.png](../screenshots/index-360.png) |
| index | 768 | 768 | 768 × 4252 | Pass | [index-768.png](../screenshots/index-768.png) |
| index | 1280 | 1280 | 1280 × 3585 | Pass | [index-1280.png](../screenshots/index-1280.png) |
| review | 360 | 360 | 360 × 5292 | Pass | [review-360.png](../screenshots/review-360.png) |
| review | 768 | 768 | 768 × 3958 | Pass | [review-768.png](../screenshots/review-768.png) |
| review | 1280 | 1280 | 1280 × 2564 | Pass | [review-1280.png](../screenshots/review-1280.png) |
| scheduling | 360 | 360 | 360 × 6764 | Pass | [scheduling-360.png](../screenshots/scheduling-360.png) |
| scheduling | 768 | 768 | 768 × 4882 | Pass | [scheduling-768.png](../screenshots/scheduling-768.png) |
| scheduling | 1280 | 1280 | 1280 × 3811 | Pass | [scheduling-1280.png](../screenshots/scheduling-1280.png) |

All nine states have 16 px body text, standalone clickable targets at least
44 × 44 px (checkboxes use their clickable labels), no unexpected right-edge
elements outside the table scroller, one h1, sequential headings, associated
visible labels and one header/nav/main/footer. The viewport meta is present.
Nine additional error/dialog states, one for every route/width, also have no
page overflow; dialog bounds fit their viewports. Geometry is in captures.json.
All nine full-page images and three 360 px error/dialog images were visually
inspected by Codex. No overlapping list/details or page-level clipping was seen.
The Campaign error viewport image shows the submit area; the complete error
state is retained in the HTML capture and verified through the alert/field checks.

## Exact restored states

- Campaign: campaign-draft, unedited form, demo controls collapsed, restore notice
  visible, reference clock 31 Oct 2026 09:00 UTC+07.
- Review: review-pending, all statuses/positions, empty search, oldest first,
  page 1, A01 open, unchanged notes/decisions, restore notice visible. Clock:
  8 Nov 2026 09:00 UTC+07. Details are below the list at 360/768 and beside it
  at 1280; the rectangles do not intersect.
- Scheduling: schedule-conflicts, warnings/all rows visible, availability expanded,
  saved draft unchanged, restore notice visible. Same 8 Nov clock. Eight eligible
  rows = 4 Proposed + 2 Conflict + 2 Unassigned. The table remains 960 px wide
  inside its own labeled scrolling region; it does not widen the document.

These are explicitly restored separate situations, not successive campaign stages.
Each capture starts at scrollX/scrollY zero. Native date-control formatting follows
the installed browser/OS. Long form values remain editable in native controls.

## QA-SHOT-01 resolved

The old build reproduced clientWidth 360 / scrollWidth 398. The visually hidden
caption had 382 px of overflowing text and BODY as its positioned ancestor.
Independent CSS probes each reduced the document to 360: clipping only .sr-only
content, or positioning .table-scroll. The source now uses both local safeguards,
plus clip-path. There is no overflow hiding on html, body or a page wrapper.
Before/probe evidence: [overflow-before.json](browser-qa/overflow-before.json).
Final evidence: scheduling-360.png and captures.json (360/360).

The earlier desktop JPEG/PNG pass is historical. Its PNGs are preserved under
screenshots/previous-pass/, JPEG originals under screenshots/originals/, and
metadata under browser-evidence/. Their 38 px failure is not a current result.

## Limits

These are real Chromium executions with emulated CSS widths, not physical-device
or every-browser certification. Full-page images are taller than one viewport.
The table's offscreen columns require its internal horizontal scrolling, also
checked with the keyboard. Screen-reader announcements were not tested.
