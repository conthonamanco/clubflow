# Responsive screenshot evidence — 8 November 2026

This pass follows the user's latest, narrower request: capture nine images and
record evidence only. It does not complete the development plan, fix defects,
score the project, create a final archive or submit to Classroom.

## Capture method and provenance

- Codex used the connected in-app Browser on `http://127.0.0.1:4173/`, with
  JavaScript enabled, and the documented `screenshot({fullPage:true})` API.
- Source HEAD: `6830a8965a45275f460f253dba47cb2a57c4deb1`. No application source,
  runtime dependencies or build files were changed in this evidence pass.
- The preview process was found stopped during the asset check. After checking
  there was no listener on 4173, `npm run preview` restarted the existing dist.
  The same tab was reloaded and the final nine captures were taken afterwards.
- Final captures: 2026-11-08 15:20:07–15:21:16 UTC (22:20:07–22:21:16 UTC+07).
  Per-image timestamps are in [capture-metrics.json](browser-evidence/capture-metrics.json).
- Each final capture starts at measured `scrollX = scrollY = 0`. The temporary
  viewport override was reset at the end. The last demo left open is
  `schedule-conflicts`, with interviewer availability expanded.
- Widths below mean `document.documentElement.clientWidth`, exactly 360, 768
  and 1280 CSS px. This Windows browser uses a 15 px vertical scrollbar, so the
  corresponding `innerWidth` values are 375, 783 and 1295; height is 800 CSS px.
  Both definitions are recorded, rather than treating raster size as CSS width.
- DPR is `1.0000000149011612` (effectively 1). Browser screenshots are JPEG;
  originals are retained under `screenshots/originals/`. System.Drawing converts
  them to PNG without cropping, scaling or adding content. All nine PNGs have
  identical decoded pixels to their JPEG originals. JPEG compression remains.
- [capture-integrity.json](browser-evidence/capture-integrity.json) contains
  image dimensions, byte counts, original/PNG SHA-256 hashes, decoded-pixel
  hashes, source commit, and matching hashes for all five served dist files.
  One-pixel differences between CSS height and raster height are preserved.

## States restored explicitly

| Screen | Preset and state held across three widths | Reference clock (UTC+07) |
| --- | --- | --- |
| Campaign | `campaign-draft`; unedited form; demo controls collapsed; no notice/dialog | 31 Oct 2026 09:00 |
| Review | `review-pending`; A01, Nguyễn Thị Hoàng Anh Phương, open; all statuses/positions; empty search; oldest first; page 1/2; no decisions or notes edited | 8 Nov 2026 09:00 |
| Scheduling | `schedule-conflicts`; warnings visible; all statuses/rows; interviewer availability expanded; saved draft unchanged | 8 Nov 2026 09:00 |

These are separate restored demo situations, not successive stages of one
campaign. The earlier root `clubflow-screenshot.png` is unchanged and is not
counted among the nine images.

## Actual measurements

“Pass” below applies only to the measured no-page-horizontal-scroll condition
in the captured state. It is not a complete responsive or behavioral sign-off.
Body font size is 16 px in all nine captures. The minimum visible standalone
button/link/control height is 44 px in each. Scheduling checkbox squares are
20 px; their enclosing clickable labels measure at least 44 px high at 360 px
(44/64/88 px depending on wrapping), recorded separately in the supplement.

| Screen | clientWidth | innerWidth | scrollWidth | CSS page height | PNG raster | Horizontal-scroll result | Screenshot |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| Campaign | 360 | 375 | 360 | 5405 | 360 × 5404 | Pass | [index-360.png](../screenshots/index-360.png) |
| Campaign | 768 | 783 | 768 | 4150 | 768 × 4150 | Pass | [index-768.png](../screenshots/index-768.png) |
| Campaign | 1280 | 1295 | 1280 | 3484 | 1280 × 3484 | Pass | [index-1280.png](../screenshots/index-1280.png) |
| Review | 360 | 375 | 360 | 5190 | 360 × 5189 | Pass | [review-360.png](../screenshots/review-360.png) |
| Review | 768 | 783 | 768 | 3862 | 768 × 3861 | Pass | [review-768.png](../screenshots/review-768.png) |
| Review | 1280 | 1295 | 1280 | 2467 | 1280 × 2467 | Pass | [review-1280.png](../screenshots/review-1280.png) |
| Scheduling | 360 | 375 | 398 | 6672 | 398 × 6672 | **Fail: 38 px page overflow** | [scheduling-360.png](../screenshots/scheduling-360.png) |
| Scheduling | 768 | 783 | 768 | 4795 | 768 × 4795 | Pass; table scrolls internally | [scheduling-768.png](../screenshots/scheduling-768.png) |
| Scheduling | 1280 | 1295 | 1280 | 3709 | 1280 × 3708 | Pass | [scheduling-1280.png](../screenshots/scheduling-1280.png) |

The supplementary initial pass also used `innerWidth` exactly 360/768/1280,
which produced client widths 345/753/1265. Its measurements are retained in
`browser-evidence/initial-viewport-metrics.json` as preliminary numeric evidence;
its screenshot path fields have been superseded by the final captures above.
Scheduling at innerWidth 360 also reported scrollWidth 398. It is not a pass.

## Observations and unresolved defect

- Campaign and Review reported no elements beyond the client right edge in the
  sampled states. Long position headings wrap. Form input values and textareas
  remain native scrollable controls; the image does not display every character
  of long values simultaneously.
- Review details remain in page flow below the list at 360/768 and beside it at
  1280. Both list and A01 details are present; the details do not overlay the list.
- Scheduling shows 8 eligible = 4 proposed + 2 conflict + 2 unassigned. A01/A02
  show the same 09:00–09:20 applicant overlap with reciprocal explanations;
  A07/A08 show no common free slot of sufficient duration. These are observations
  of the restored preset, not a manual overlap/confirmation regression test.
- The scheduling table is 960 px wide and has a labeled scrolling wrapper
  (326 px client width in the 360 px supplement). Its off-screen columns are
  expected; small screenshots show the left side plus the warning summary.
- **QA-SHOT-01, open:** the document itself reports `scrollWidth 398 >
  clientWidth 360`, and native full-page capture includes the 398 px page width.
  This fails the page overflow requirement even though the right-edge DOM scan
  only identifies descendants within the table wrapper (109 entries at 360,
  57 at 768, zero at 1280). The source of the extra page width was not isolated.
  No CSS hiding, crop or source fix was applied to make this look passed.

## Limits and remaining work

Nine images, geometry, body font size, heading/landmark inventories, AX snapshots
and image/build integrity are now recorded. Each route has one h1, sequential
headings and one header/nav/main/footer in the recorded DOM inventory. This is
not complete keyboard, screen reader, computed contrast, HTML validation,
offline-execution or TC-01–TC-14 verification. Error/dialog layouts and all
interactive states remain outside this screenshot-only pass. Existing SSR Nu
reports and previous automated checks retain their original scope.

No source fixes, commits, score, final ZIP or Classroom upload were performed.
