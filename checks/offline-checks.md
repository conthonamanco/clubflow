# Local assets and outside-network blocking

The user explicitly authorized local Playwright with the installed Chrome in
isolated headless profiles. Every browser context blocks HTTP(S) outside the
preview origin; service workers are blocked. No OS firewall or network setting
was changed. A deliberate fetch to example.com/clubflow-offline-probe was aborted
by routing, proving the policy was active; no request reached that destination.

The three production routes opened directly with CSS and data, the local CV
opened as a PDF, and real filtered-application/schedule CSV downloads succeeded.
See browser-qa/behavior.json and its DOWNLOAD-OFFLINE / TC-05 cases. Asset checks
separately compare all five served files against dist bytes (build-assets.json
and browser-qa/captures.json). No CDN/font/API/analytics dependency is present.

The final packager additionally serves dist from its newly extracted directory
and runs nine real direct-route/width checks with outside requests blocked.
Its actual outcome is recorded externally in submission/package-final.json;
this paragraph describes the check, not a Classroom receipt.
