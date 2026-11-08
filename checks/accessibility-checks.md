# Final semantic and accessibility checks

Source: 08eaa60f03a5e2d21d2d1c6b308afa52759e4537. Three browser DOM documents plus three validation/dialog
documents pass official local Nu 26.11.4: 0 errors and 0 warnings each. See
validator-*.txt/json and rendered/capture-metadata.json. The manifest binds
each actual DOCTYPE/HTML capture to its hash and source commit. No HTML was
uploaded to a public service. Earlier SSR captures are in history/ssr/.

Actual Chromium Accessibility.getFullAXTree snapshots are saved as
browser-qa/index-chromium-ax.json, review-chromium-ax.json and
scheduling-chromium-ax.json. All have one h1 and the expected landmarks/names.
DOM inventories at all nine widths show sequential headings, visible associated
labels, real action buttons and navigation anchors. Decorative SVGs are hidden
from accessibility; the app has no content images requiring missing alt text.

## Keyboard observations

The KEYBOARD case in browser-qa/behavior.json checks Shift+Tab from the brand
to the skip link, its visible 3 px focus outline, Enter focusing main, route
changes focusing h1, initial dialog focus, 18 successive Tab steps plus Shift+Tab,
Escape and return to the exact invoking button. ArrowRight scrolls the timetable
while focus stays in its labeled region. Clicking checkbox label text toggles it.
Profile open/close focus is checked separately in TC-05.

The first actual modal check observed Tab leaving the document at the boundary;
explicit boundary wrapping corrects it. Escape cleanup now restores a connected
invoker, or the page heading when that invoker was removed. Both pass on the final
build. Native disabled/read-only locks are checked after confirmation and reload.

## Rendered contrast and label-in-name

axe-core WCAG 2 A/AA and 2.1 A/AA scans report zero violations in all 18 states:
nine screen/width combinations plus nine error/dialog states. Exact results,
including incomplete items, remain in browser-qa/axe.json. Initial failures are
preserved in axe-before-corrections.json. The desktop nav-number opacity caused
4.32:1 contrast; removing it restores the inherited color. Scheduling action
names now include their visible labels (Xử lý/Sửa lịch/Xếp lịch/Xóa khung giờ).

Thirty incomplete color-contrast items were checked using actual computed text
colors and alpha-composited ancestor backgrounds in the matching browser states.
All exceed 4.5:1 (minimum 5.83:1).
No sampled ancestor opacity or background image makes those calculations
ambiguous. Some table text is intentionally clipped by the internal scroller;
some modal text caused axe overlap uncertainty. The corresponding colors and
three modal viewport images were inspected; incomplete items are not silently
deleted or described as automatic axe passes. See computed-accessibility.json.
The 20-pair declared-color audit is supplementary, not the sole contrast evidence.

## Limits

This is tested Chromium keyboard/DOM/AX/computed-color behavior. No claim of
screen-reader announcements, complete WCAG conformance or all-browser coverage.
Normal, focus, error and modal states were sampled; every conceivable hover or
assistive-technology combination was not exercised.
