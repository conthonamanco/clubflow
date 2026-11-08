# Historical desktop capture pass

This folder preserves the first connected in-app Browser capture pass. It found
Scheduling 360 overflow (398 > 360), later reproduced and fixed. Its nine PNG
files now live in screenshots/previous-pass/; JPEG originals remain in
screenshots/originals/. Original metadata still records their paths at capture
time, before final native PNGs replaced the required screenshot names.

The active final evidence is checks/browser-qa/captures.json and screenshots/
root PNGs, verified by python scripts/audit-evidence.py. This historical
verify-captures.ps1 intentionally refuses to overwrite final PNGs. Do not run
the old JPEG conversion as a way to refresh current browser evidence.
