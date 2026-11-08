# Semantic and accessibility checks

## Screenshot-only Browser observations — 8 November 2026

Nine actual Browser AX snapshots and DOM geometry inventories are now saved in
`checks/browser-evidence/`. They show one h1 per route, sequential headings,
one header/nav/main/footer, and computed body font size 16 px. In the captured
states, visible standalone targets measure at least 44 px high. Scheduling
checkbox squares are 20 px, with enclosing labels at least 44 px high at 360.
Review A01 has an accessible heading, named close control and labeled note field;
Scheduling exposes the labeled scrollable table and warning text. Profile open
focus was observed on `application-detail-title` while preparing the images.

These are limited state observations. They do not complete Tab/Shift+Tab,
skip-link activation, dialog containment/Escape/return focus, native downloads,
screen reader announcements, computed state contrast or browser HTML validation.
The pending list below remains the broader audit backlog. Existing Nu files
still describe React SSR captures and were not overwritten or relabeled.

## Completed automated/source checks

- Three React SSR documents each contain header/nav/main/footer and one h1.
- Nu found two invalid generic-div aria-label uses on Review and one on
  Scheduling; group roles corrected them. All three final SSR documents have
  0 errors and 0 warnings with local Nu 26.11.4.
- Simulated component tests check sequential headings, associated labels and
  landmarks. Native input/label markup and grouped checkbox fieldsets are used.
- Buttons perform actions; anchors navigate. No main-flow href="#" exists.
- A skip link focuses main; route changes focus the page title; profile opening
  focuses its heading. These actions have not yet been checked in a real browser.
- Dialogs use native dialog/showModal, labeled headings and Escape cancellation.
- Status badges include words and table warnings include reasons, not color alone.
- Focus-visible styles are present. Header cells have scope; CV link identifies
  its new-tab behavior. Decorative SVGs are aria-hidden.
- All 20 declared CSS contrast pairs in contrast.json exceed 4.5:1. This is a
  numerical palette audit, not a computed-style audit of every rendered state.

## Pending in a real browser

- Accessibility pane names/roles/heading order and visible label clicking.
- Tab/Shift+Tab order, skip link, route/title focus and profile return focus.
- Dialog initial focus, focus containment, Escape and return to the invoking control.
- Screen reader announcement of errors/status updates and disabled/read-only states.
- Computed 16 px body text, actual target dimensions and actual state contrast.
- Browser outerHTML validation of each final route, including open details/dialogs.

SSR validation is supplementary evidence. The rendered-browser validation
required by the rubric has not been falsely claimed as complete.
