# Final QA update — earlier handoff retained below

The user authorized local Playwright/Chromium after the Browser host remained
unavailable. The remaining QA is now completed in the documented Chromium
scope, including the overflow/focus/contrast/accessible-name fixes, nine new
native PNGs, six browser-DOM Nu results and actual offline/download checks.
See checks/execution-status.md and checks/evidence-audit.json. The following
handoff is preserved as historical context; its pending lists are superseded.
Classroom upload/receipt remains separate and pending.

---

# Continue ClubFlow browser QA in the connected desktop chat

> Current continuation: the user has resumed the full plan and reports further
> results/fixes whose location is still needed. The screenshot-only limit below
> describes an earlier pass. checks/evidence-audit.json verifies the supplied
> nine captures against unchanged runtime source/dist; it does not resolve
> Scheduling 360 or replace pending Browser QA. The current IDE Browser host
> is unavailable. Do not discard additional genuine evidence when provided.

> Screenshot-only continuation update, 8 November 2026: the user explicitly
> limited the current pass to images and evidence. Nine actual full-page PNGs
> plus JPEG originals, AX snapshots and geometry/build hashes are now saved.
> See checks/responsive-checks.md. Scheduling 360 has unresolved page overflow
> (scrollWidth 398 at clientWidth 360). The remaining sections below describe
> the original broader backlog; they were not all executed. No source fix,
> score, commit, final packaging or Classroom submission was performed.

## Task and workspace

Work in **D:/PA2**. Continue the approved plan.md and checks/execution-status.md.
Read AGENTS.md first. The application is implemented; finish its outstanding
real-browser verification and evidence. Keep the task local: prepare the source,
production dist and submission ZIP required by the course. Do not publish a Site
or replace the React/Vite/plain-CSS stack.

The IDE execution could not obtain a connected Browser. The user subsequently
opened the app and captured clubflow-screenshot.png in a working desktop chat.
Use **that connected chat** for this continuation. The current IDE runtime still
returns no available browser; changing page permissions did not transfer access
to this runtime.

## Preserve completed work

- Production build: dist/; preview URL previously http://127.0.0.1:4173/.
- Existing Git history starts with rules and includes each screen separately.
- 16 pure-domain tests pass; 17 React component checks pass in jsdom.
- Local Nu 26.11.4 reports 0 errors and 0 warnings on three React SSR documents.
  Those are supplementary captures, not browser outerHTML evidence.
- All 20 calculated CSS color pairs pass 4.5:1; computed browser styles remain
  unverified.
- Review ZIP: submission/ClubFlow-review.zip. Its extraction/CRC, per-file bytes,
  Git fsck and five extracted HTTP assets have passed verification.
- SELF_ASSESSMENT_REPORT.md is intentionally unscored. Do not claim 100 or mark
  incomplete QA as passed.
- Keep clubflow-screenshot.png intact. Its raster is 747 by 727 pixels; the CSS
  viewport, DPR and full-page status are unknown. It is a supporting preview,
  not any of the required nine screenshots.

## Establish the browser surface

Use the session's Browser skill and its documented runtime/API. Verify that the
connected chat can inspect the actual localhost app and capture screenshots
before beginning the QA checklist. Read the selected browser's full
documentation. Keep one app tab and reuse it. If a documented action is not
available, record that exact limitation; do not invent results or use a different
browser-control mechanism without the user's explicit instruction.

If preview is no longer running, use npm run preview in D:/PA2 after confirming
the existing dist is current. For source fixes, change source, rebuild and
refresh the same tab. Start no duplicate server on port 4173.

Use application UI controls to restore demo presets. Do not inspect unrelated
tabs, browser cookies, browser storage, saved profiles or credentials. Read DOM
and computed layout only through the documented browser interface. Test stored
state by saving/reloading and observing the app, rather than dumping storage.

## 1. Real interaction checks

Run TC-01 through TC-14 from plan.md / checks/behavior-checks.md against the
served dist. Record actual steps, outcome, dataset, source commit and build.

Important interactions include:

1. Fresh direct visits to /#/, /#/review and /#/scheduling: all populated with
   the same default dataset; navigation must not create/approve applications.
2. Restore campaign-draft, save/preview/publish and follow Applications. The
   list stays empty until the user explicitly restores review-pending.
3. Invalid fields/timeline/quotas retain entered values and show specific errors.
4. A01/A02 belong to one student; deciding one must not decide the other.
5. Search/filter/sort/pagination, profile close preserving filters, note save/
   discard, actual filtered CSV download and local CV PDF opening.
6. First-fit generation, saved versus unsaved state, regenerate cancellation,
   manual assignment and revalidation of affected people/rooms/time windows.
7. Real overlaps mark both rows; adjacent sessions are allowed. Conflict and
   Unassigned reasons must match the data.
8. Confirmation blocks open applications, pending CV decisions, Unassigned and
   Conflict. schedule-valid confirms and locks edits across routes and reloads.
9. no-shortlisted skips confirmation instead of confirming an empty schedule.
10. Keyboard Tab/Shift+Tab, visible focus, label activation, skip link, dialog
    focus containment/Escape/return focus and accessible names/roles.

Native download, focus/dialog and reload behavior were simulated previously;
they still need actual browser observations. Use disposable demo data only.

## 2. Responsive matrix and screenshots

Measure exactly **360, 768 and 1280 CSS px** for every screen. Record actual
clientWidth, scrollWidth, DPR, unexpected right-edge elements and minimum
standalone tap target height. Require no page-level horizontal scroll/cut-off;
the scheduling table's own scrolling wrapper is allowed. Standalone actions
must be at least 44 px tall at 360 px. Inspect long names/titles, open details,
expanded interviewer inputs, error messages and dialogs.

Save actual, full-page browser screenshots:

| Dataset and state | Required files |
| --- | --- |
| campaign-draft, form | screenshots/index-360.png, index-768.png, index-1280.png |
| review-pending, a profile open | screenshots/review-360.png, review-768.png, review-1280.png |
| schedule-conflicts, warnings visible | screenshots/scheduling-360.png, scheduling-768.png, scheduling-1280.png |

Keep the same dataset/UI state for each group of three. Record the selected
profile, reference clock, build asset hashes and source commit. Restore presets
explicitly between groups; do not imply these are one chronological session.
Screenshots must come from the browser, never a reconstructed image or SSR
renderer. Do not rename the 747 × 727 preview into a required evidence file.

Update checks/responsive-checks.md with measured values and actual outcomes.
Use screenshots/README.md as the naming checklist.

## 3. HTML, accessibility, contrast and offline operation

Capture DOCTYPE plus the browser-rendered html.outerHTML for each actual route.
Save it in checks/rendered/<page>.html. Validate those files using the existing
official **local** Nu installation under tmp/html-validator, Java 21 and the
same CLI options used in scripts/validate-html.py. Do not upload project HTML:
automatic approval review rejected the public validator upload in the earlier
execution. Local Nu is the approved safe verification path.

Update the validator runner/report metadata to say browser DOM capture only
after actual browser captures replace SSR. Do not rerun scripts/render-checks.mjs
over these final files: that script deliberately writes SSR output.

Check one h1, no skipped headings, landmarks, visible associated labels,
buttons/anchors, alt/decorative SVG handling, table headers and the browser's
accessibility view. Inspect computed body text, foreground/background contrast
and interaction states. Palette calculations alone are not a final browser audit.

Using supported browser controls, block outside networking while retaining
localhost, then open all three routes directly and verify CSS, CV and exports.
Report exactly what was blocked and what worked. Do not confuse an HTTP asset
integrity check with executing the app offline.

## 4. Fixes and final evidence

Fix only observed failures in scope. Record the defect, the check that caught it
and the correction in AI-LOG.md. Commit genuine changes without rewriting
history or impersonating either student. Rebuild after source changes and
replace affected captures/evidence. Run relevant regression checks; do not
manufacture failures or repeat broad testing without a reason.

Update checks/behavior-checks.md, accessibility-checks.md,
fix-these-checklist.md, execution-status.md, build-metadata.json, PROTOTYPE.md,
plan.md and screenshots/README.md to match actual verified results. Preserve
earlier limits as history while making current status unambiguous.

## 5. Self-assessment and final archive

After browser QA, fill SELF_ASSESSMENT_REPORT.md with seven evidence-based claims
against maxima 20/25/20/10/10/10/5. Link actual screenshots, local Nu results,
check results and commits. Keep What we did not manage / What we would do
differently honest. Sum the actual claims; do not invent a target total.

Create submission/24127037-24127191_<total>.zip containing the working repo,
hidden .git, source, final dist, documents, checks and nine screenshots. Exclude
node_modules, tmp, submission itself, secrets and unrelated user files. The
review packager currently writes ClubFlow-review.zip and sets finalScoredSubmission
false: extend it explicitly for final packaging rather than mislabeling a
review ZIP. Preserve binary PDF/PNG attributes.

Extract to a new directory and verify CRCs, every file byte, git fsck/log and
static serving of all build assets. Confirm images/results match that build.
Classroom submission is a separate action: use only an authorized student
session and confirm the receipt. If no such access exists, deliver the final
ZIP and explicitly leave upload/receipt pending.
