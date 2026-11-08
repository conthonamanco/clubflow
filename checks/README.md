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

Complete responsive-checks.md, accessibility-checks.md, behavior-checks.md and
screenshots/README.md against the final served build. Keep captured HTML, source
commit and screenshots matched. Current pending items are in execution-status.md.

## Review packaging

```powershell
python scripts/package-review.py
```

This creates submission/ClubFlow-review.zip, extracts it to a new directory,
checks CRCs, compares every file byte, runs git fsck/log on the extracted repo
and serves every extracted dist file through a temporary localhost HTTP server.
The external submission/package-review.json records the result and missing
screenshots. A review archive has no final self-assessment total and is not a
Classroom upload or a final scored submission.
