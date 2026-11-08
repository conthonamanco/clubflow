# Reproducing checks

## Application and pure-domain checks

```powershell
npm ci
npm test
npm run build
npm run preview
```

With preview running in another terminal:

```powershell
node scripts/check-build.mjs
node scripts/check-contrast.mjs
node scripts/render-checks.mjs
```

The asset check fetches all five local build files and compares byte hashes.
It does not execute JavaScript or simulate blocked outside networking. Contrast
uses declared CSS colors rather than browser computed styles. Render checks
produce React SSR documents, not an empty Vite shell or a browser capture.

## Optional local verification tools

These tools are isolated under ignored tmp/ and are not application dependencies:

```powershell
npm install --prefix tmp/test-tools jsdom
node scripts/check-ui.mjs
npm install --prefix tmp/html-validator vnu-jar@26.11.4
python scripts/validate-html.py
```

The UI script runs seventeen component checks in jsdom. Native dialog methods
and download URL creation are simulated; it proves neither layout nor actual
keyboard focus/download behavior. No screenshots come from this test harness.

The Nu script requires Java 17+ and runs on local files. Set CLUBFLOW_JAVA to a
Java executable and CLUBFLOW_VNU_JAR to the downloaded vnu.jar when auto-detection
does not fit your machine. It never uploads project HTML. The runtime used here
was Java 21 and Nu 26.11.4. Validator TXT files identify the capture method.

## Browser evidence

Nine real full-page screenshots, JPEG originals, AX snapshots, geometry and
hash metadata are now available. See screenshots/README.md and
responsive-checks.md for the exact states, source/build, scrollbar width
definition and the unresolved Scheduling 360 page overflow.

To repeat only the JPEG-to-PNG conversion and image/served-asset integrity check
after the actual Browser captures exist and preview is running:

```powershell
& .\checks\browser-evidence\verify-captures.ps1
```

This utility cannot create screenshots or prove behavior, HTML validity,
accessibility or offline execution. It verifies decoded pixel equality and
records hashes in browser-evidence/capture-integrity.json. The remaining QA
items are in execution-status.md. Existing rendered HTML/Nu reports remain SSR.

## Review packaging

```powershell
python scripts/audit-evidence.py
python scripts/package-review.py
```

The read-only evidence audit verifies the nine supplied PNG/JPEG byte hashes,
PNG dimensions, capture-metadata consistency, current dist hashes and runtime
source against the capture commit. It writes checks/evidence-audit.json and
does not recreate screenshots or rerun browser QA. Integrity passes while the
recorded Scheduling 360 responsive failure remains open. The packager recomputes
the audit in memory, checks it against the saved report and refuses to package
inconsistent evidence or missing screenshots.

This creates submission/ClubFlow-review.zip, extracts it to a new directory,
checks CRCs, compares every file byte, runs git fsck/log on the extracted repo
and serves every extracted dist file through a temporary localhost HTTP server.
The external submission/package-review.json records the result and missing
screenshots. A review archive has no final self-assessment total and is not a
Classroom upload or a final scored submission.
