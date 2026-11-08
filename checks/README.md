# Reproducing final checks

Run npm ci, npm test, npm run build, then npm run preview. The final dist is
already supplied; grading it requires only a local static server and JavaScript.
Rebuilding after source changes requires new browser captures and validation.

## Browser QA tools (verification only)

The user explicitly authorized local Playwright/Chromium because the in-app
Browser host was unavailable. No personal browser profile is accessed.

```powershell
npm install --prefix tmp/browser-tools playwright@1.65.0 @axe-core/playwright@4.14.0
node scripts/check-browser.mjs
node scripts/capture-browser.mjs
node scripts/check-computed-accessibility.mjs
python scripts/validate-html.py
python scripts/audit-evidence.py
```

These use the installed Chrome executable by default. CLUBFLOW_CHROME can select
another explicitly authorized executable; results would need to be regenerated.
Tests run isolated headless contexts with outside-origin HTTP(S) blocked and
service workers blocked. check-browser records 14 acceptance cases plus keyboard
and downloads/offline execution. capture-browser records native PNGs, geometry,
18 axe states and six DOCTYPE/browser DOM captures. Supplemental computed-color
checks resolve the 30 listed incomplete axe items and save actual Chromium AX trees.

The official local Nu checker requires Java 17+ and vnu-jar@26.11.4 in
tmp/html-validator; Java 21 is auto-detected here. CLUBFLOW_JAVA/CLUBFLOW_VNU_JAR
can override these paths. HTML is never uploaded. Capture SHA-256 is checked
before validation; final evidence is browser DOM, not SSR. render-checks.mjs and
the historical JPEG conversion now refuse to overwrite final browser captures.

## Supplementary checks

node scripts/check-build.mjs compares all five local HTTP responses to dist.
node scripts/check-contrast.mjs calculates 20 declared color pairs; computed
browser checks are the stronger final evidence. Optional jsdom tools live in
tmp/test-tools: node scripts/check-ui.mjs runs 17 simulated component checks,
including reset/corrupt storage/write failure. Their native dialog/download
primitives are simulated; those results do not replace actual browser checks.

## Packaging

python scripts/package-review.py creates a review ZIP. Add --final to require
complete evidence and the finalized seven-criterion self-assessment, produce the
scored filename, then verify CRCs, every extracted byte, Git fsck/log, five HTTP
assets and nine real browser route/width loads from the extracted directory.
Runtime source/dist, hidden .git, documents, current images and history are included;
node_modules/tmp/submission/secrets and unrelated root images are excluded.
External reports are submission/package-review.json and package-final.json.
Packaging is not Classroom upload; no receipt is claimed.
