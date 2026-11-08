# Execution status — final local QA

The user's latest clarification resumes the complete plan and authorizes fixing
the remaining Scheduling overflow and QA. Explicit approval was subsequently
given for local Playwright/Chromium when the Browser host stayed unavailable.
There is no additional undiscovered fix set: the earlier material was the
already supplied desktop images/geometry/originals/hashes.

## Completed and verified

- Exactly three linked React/Vite/plain-CSS screens and six explicit demo presets.
- Real source fixes: hidden caption containment; modal Tab wrapping and return
  focus; computed nav-number contrast; visible-label-compatible accessible names.
- Old Scheduling 360 reproduced at scrollWidth 398; final screenshot is 360/360.
- 16 domain tests, 17 jsdom checks and 16 actual Chromium checks pass (TC-01–14,
  keyboard, downloads/outside-network blocking). No browser page errors.
- Nine final native PNGs and nine error/dialog states pass the three-width matrix.
- 18 axe states have zero violations; all 30 incomplete contrast items pass
  supplemental computed-color checks; three actual Chromium AX trees inspected.
- Six actual browser DOM captures pass local Nu 26.11.4: 0 errors/0 warnings.
- Five served build assets match dist bytes. Outside-origin requests are blocked
  during browser execution; a deliberate external probe was aborted.
- English prototype/brief/AI log/self-assessment updated. Claimed rubric total:
  98/100, a self-assessment rather than an official mark.

Verified runtime source: 08eaa60f03a5e2d21d2d1c6b308afa52759e4537; Node 24.12.0, Chrome 157.0.8103.38,
Playwright 1.65.0. Evidence pointers: build-metadata.json,
evidence-audit.json, browser-qa/, validator-*.txt/json and screenshots/README.md.

## Packaging and submission

The final packager supports --final, requires current evidence and the matching
seven-row self-assessment total, includes source/dist/.git/reports/nine images,
and excludes node_modules/tmp/submission/credentials. Run:
`python scripts/package-review.py --final`.
It verifies extraction, every byte/CRC, Git fsck, five HTTP asset responses and
nine actual browser route/width loads from the extracted dist. Its actual result
is recorded externally in submission/package-final.json. The scored archive has now passed all of those checks. See
checks/extracted-build-checks.json for the first extracted-build observations and
the external submission/package-final.json for the latest repack/hash. This is
artifact verification; it is not a successful Classroom upload.

Classroom upload and receipt remain pending; no authorized student session or
Classroom destination is available in this task. Target archive name:
24127037-24127191_98.zip. The local artifact must still be turned in from a
student account before 9 November 2026, 22:00 UTC+07 (internal target 20:00).

## Preserved history and limits

Earlier desktop capture metadata remains in browser-evidence/; its old PNGs are
in screenshots/previous-pass/ and JPEG originals in screenshots/originals/.
Earlier SSR validation is in history/ssr/. The user's root preview image is intact.
Those snapshots describe older builds and do not override the final results.
No public HTML upload, history rewrite, fabricated screenshot, human authorship
or Classroom receipt is claimed. Screen-reader announcements and other browser
engines remain untested; the completed QA scope is stated precisely above.
