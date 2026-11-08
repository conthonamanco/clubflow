# Nine browser screenshots — captured

Captured by Codex on 8 November 2026 from the connected in-app Browser and the
existing production build. Source HEAD: `6830a8965a45275f460f253dba47cb2a57c4deb1`.
All captures are native full-page browser screenshots with JavaScript enabled.

| Dataset and UI state | 360 CSS px | 768 CSS px | 1280 CSS px |
| --- | --- | --- | --- |
| `campaign-draft`, unedited form | [index-360.png](index-360.png) | [index-768.png](index-768.png) | [index-1280.png](index-1280.png) |
| `review-pending`, A01 profile open, oldest first | [review-360.png](review-360.png) | [review-768.png](review-768.png) | [review-1280.png](review-1280.png) |
| `schedule-conflicts`, warnings visible, availability expanded | [scheduling-360.png](scheduling-360.png) | [scheduling-768.png](scheduling-768.png) | [scheduling-1280.png](scheduling-1280.png) |

Widths refer to measured `document.documentElement.clientWidth`. `innerWidth`
includes a 15 px native scrollbar (375/783/1295); capture height is 800 CSS px.
The three groups were restored explicitly and kept unchanged across widths.
See [responsive-checks.md](../checks/responsive-checks.md) for states, clocks,
exact measurements and limits.

**Observed failure:** Scheduling 360 has document scrollWidth 398, so its
full-page image is 398 px wide. It deliberately retains the overflow as evidence.
The complete responsive requirement has not passed.

The Browser returns JPEG originals, retained in [originals/](originals/).
PNG files are format conversions of those captures, without resizing, cropping,
retouching or adding content. Decoded pixel equality is verified for all nine.
File hashes/dimensions/build provenance are in
[capture-integrity.json](../checks/browser-evidence/capture-integrity.json).
No images were reconstructed from HTML or generated with AI.

The root `clubflow-screenshot.png` is preserved as the earlier supporting preview;
it is not one of these nine images. This is an evidence-only delivery; the
remaining QA, defect correction, self-assessment, packaging and Classroom
submission have not been completed by this pass.
