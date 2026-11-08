# Final screenshot evidence

The nine required <page>-<width>.png files at this directory root are actual
native full-page PNG screenshots from installed Chrome 157.0.8103.38,
headless via user-authorized local Playwright. JavaScript on, DPR 1, CSS widths
exactly 360/768/1280, viewport height 800. Source: 08eaa60f03a5e2d21d2d1c6b308afa52759e4537.
No conversion, retouching, resizing, cropping or generated content was applied.

See ../checks/browser-qa/captures.json for timestamps, hashes, exact preset/UI
states, geometry, target inventories and five matching build assets.
See ../checks/responsive-checks.md for the nine-row result matrix. All nine pass
no page overflow, including Scheduling 360 (360/360). Nine additional error/dialog
states are measured; three 360 px viewport images are in checks/browser-qa/.

The earlier desktop pass is preserved: previous-pass/ contains its nine PNGs;
originals/ contains its unmodified JPEGs. Its metadata is in checks/browser-evidence/.
That pass recorded the original 38 px overflow. These historical files must not
be used as the final screenshot set. The unrelated root clubflow-screenshot.png
was preserved and is not one of the nine required images.
