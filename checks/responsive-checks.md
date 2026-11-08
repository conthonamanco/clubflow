# Responsive checks

Source changes completed: mobile-first layouts, wrapping candidate cards,
in-flow profile details, desktop sidebar/summary, table-only horizontal scroll,
44 px minimum standalone buttons/links and internal decorative bounding boxes.

Actual viewport measurements and full-page screenshots: **not yet run** because
there is no connected Browser. No cells below are marked passed from CSS alone.

| Screen | 360 px | 768 px | 1280 px |
| --- | --- | --- | --- |
| Campaign | Pending | Pending | Pending |
| Review with open details | Pending | Pending | Pending |
| Scheduling with conflicts | Pending | Pending | Pending |

For each cell record dataset, UI state, source commit/build, actual clientWidth,
scrollWidth, any unexpected right-edge elements, minimum standalone target
height and screenshot filename. Check errors, dialogs, long Vietnamese names,
long position titles and expanded interviewer availability as well as defaults.

```js
document.documentElement.clientWidth
document.documentElement.scrollWidth > document.documentElement.clientWidth
[...document.querySelectorAll('body *')].filter(e =>
  e.getBoundingClientRect().right > document.documentElement.clientWidth)
```

Require the requested clientWidth and no page horizontal scroll. Timetable
content inside its explicitly scrolling wrapper is the intended exception.
Do not hide accidental overflow. Inspect at 360 px that independently actionable
targets are at least 44 px tall and text wraps without zoom.
