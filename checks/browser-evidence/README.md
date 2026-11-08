# Browser capture evidence

This directory records the screenshot-only continuation on 8 November 2026.
Application source and dist were unchanged. The broader QA plan remains open.

- `capture-metrics.json`: the final nine full-page captures; timestamps, exact
  client/viewport widths, pre-capture scroll position zero, DPR, geometry,
  targets, heading/landmark inventories, demo clocks and loaded JS/CSS URLs.
- `<page>-<width>-ax.txt`: actual accessibility-tree snapshots of each final
  screenshot state from the connected in-app Browser.
- `capture-integrity.json`: nine JPEG/PNG byte hashes and dimensions, matching
  decoded-pixel hashes, source HEAD and five matching served/local asset hashes.
- `verify-captures.ps1`: reproducible conversion/integrity utility. It does not
  generate or reconstruct browser images. It requires the captured JPEGs,
  System.Drawing, PowerShell 7 and the existing preview on port 4173.
- `scheduling-360-supplement.json`: checkbox label target dimensions and table
  wrapper geometry, measured at clientWidth 360 (innerWidth 375).
- `initial-viewport-metrics.json`: preliminary numeric measurements using
  innerWidth 360/768/1280 before compensating for native scrollbars. Screenshot
  path fields were superseded by the final files; use capture-metrics.json for
  current screenshot provenance.
- `scheduling-client360-probe.jpg`: supplementary actual Browser screenshot
  from the 360-client-width geometry probe, before the final zero-scroll pass.

Final PNGs and unmodified JPEG originals are in `../../screenshots/` and
`../../screenshots/originals/`. JPEG-to-PNG conversion does not remove existing
JPEG compression. No crop, resize, retouching or generated content was applied.

Open issue QA-SHOT-01: Scheduling clientWidth 360, document scrollWidth 398;
native full-page capture preserves the 398 px width. The table wrapper is an
intended internal scroller, but that does not excuse document-level overflow.
The cause was not isolated and no application fix was made in this pass.

For the result matrix and scope limits, read `../responsive-checks.md`.
