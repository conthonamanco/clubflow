# ClubFlow

A local React prototype for a student club's recruitment workflow.

```powershell
npm ci
npm run dev
```

Open the URL printed by Vite. For the already-built submission, no npm command
is required:

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173/#/ with JavaScript enabled.

- [Prototype guide](PROTOTYPE.md): routes, datasets, saving and scope.
- [Acceptance checks](checks/behavior-checks.md): tested behavior and limits.
- [Execution status](checks/execution-status.md): work completed and still pending.
- [Plan](plan.md): approved scope and schedule.

The final build passes the documented local Chromium QA, with nine current
native screenshots and browser-DOM Nu results. The prepared archive is
`submission/24127037-24127191_98.zip` (98 is the team's self-assessment, not an
official mark). Classroom upload and receipt remain pending. See the execution
report and external `submission/package-final.json` for exact verification scope.
