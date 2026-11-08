# Required browser screenshots — pending

No PNGs have been created without an actual browser capture. Capture the final
served dist build full-page at exactly these widths, with JavaScript on:

| Dataset and UI state | Filenames |
| --- | --- |
| `campaign-draft`, configuration form | index-360.png, index-768.png, index-1280.png |
| `review-pending`, a profile open | review-360.png, review-768.png, review-1280.png |
| `schedule-conflicts`, warnings visible | scheduling-360.png, scheduling-768.png, scheduling-1280.png |

Use the same state within each group of three. These groups are separate
explicitly restored situations, not three consecutive states in one session.
Record the source commit, build, dataset, reference clock and selected profile
in checks/responsive-checks.md. Rebuild and replace affected evidence after fixes.
