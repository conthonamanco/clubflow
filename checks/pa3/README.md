# PA#3 verification

Run the bundled course checker against a fresh mock as described in
[FRONTEND.md](../../FRONTEND.md). The final execution output is in
[contract-check.txt](contract-check.txt). The binary CV response is expected
to produce an informational body note.

From the repository root, run the client unit tests and build with
`npm --prefix client test` and `npm --prefix client run build`.

For Chromium verification, install Playwright separately from the application.
Place it under ignored `tmp/browser-tools/`, or point
`CLUBFLOW_BROWSER_TOOLS` at the tools' package.json. Point `CLUBFLOW_CHROME`
at the local Chromium or Chrome executable if needed. Run
`node checks/pa3/verify.mjs` from the root. This starts and stops its own API,
Vite dev server and preview and requires ports 3001, 5173 and 4173 to be free.
Browser requests outside the local preview are blocked. The script records
route viewport measurements, browser errors, coverage of the mock modes,
and the end-to-end walk in [browser.json](browser.json). Raw HTML captures
live in ignored `tmp/pa3-html/`; the local Nu HTML Checker results are in
[html.json](html.json). The browser and validator are verification tools
outside the runtime dependency list. Use Java 17+ and set `CLUBFLOW_VNU_JAR`
to the local Nu jar before running `python checks/pa3/validate.py`.

After the final commit and client build, `python checks/pa3/package.py`
creates the submission archive from tracked files, the full Git directory
and the production build. It extracts a copy under ignored `tmp/` and
verifies CRC, byte equality and Git ancestry.
