"""Create the submission zip and extract an independent verification copy."""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import tempfile
import zipfile

root = Path(__file__).resolve().parents[2]
self_assessment = (root / "SELF_ASSESSMENT_REPORT.md").read_text(encoding="utf-8")
score = int(re.search(r"^Total we claim: (\d+) / 100$", self_assessment, re.M)[1])
target = root / "submission" / f"24127037-24127191_{score}.zip"
target.parent.mkdir(exist_ok=True)
tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=root).decode("utf-8").split("\0")
files = sorted({
    *(root / name for name in tracked if name),
    *(file for file in (root / ".git").rglob("*") if file.is_file()),
    *(file for file in (root / "client" / "dist").rglob("*") if file.is_file()),
})
assert (root / ".git").is_dir() and (root / "client" / "dist" / "index.html").is_file()
assert all("node_modules" not in file.relative_to(root).parts for file in files)
stage = target.with_suffix(".building.zip")

with zipfile.ZipFile(stage, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=4) as archive:
    for file in files:
        archive.write(file, Path("ClubFlow") / file.relative_to(root))
(root / "tmp").mkdir(exist_ok=True)
destination = Path(tempfile.mkdtemp(prefix="pa3-unpacked-", dir=root / "tmp"))
with zipfile.ZipFile(stage) as archive:
    assert archive.testzip() is None
    archive.extractall(destination)
    entries = archive.namelist()
    for name in (".git/HEAD", "client/dist/index.html", "mock/server.mjs", "docs/api/README.md",
                 "AGENTS.md", "brief.md", "AI-LOG.md", "FRONTEND.md", "SELF_ASSESSMENT_REPORT.md"):
        assert "ClubFlow/" + name in entries, name
copy = destination / "ClubFlow"
subprocess.run(["git", "fsck", "--full", "--no-dangling"], cwd=copy, check=True)
baseline = subprocess.run(["git", "merge-base", "--is-ancestor", "24b8488", "HEAD"], cwd=copy, check=False)
assert baseline.returncode == 0
for file in files:
    relative = file.relative_to(root)
    assert (copy / relative).read_bytes() == file.read_bytes(), str(relative)
stage.replace(target)
print(json.dumps({
    "zip": str(target),
    "extracted": str(copy),
    "entries": len(entries),
    "bytes": target.stat().st_size,
    "sha256": hashlib.file_digest(target.open("rb"), "sha256").hexdigest(),
    "zipCrc": "pass",
    "extractedGitFsck": "pass",
    "extractedByteComparison": "pass",
}, ensure_ascii=False, indent=2))
