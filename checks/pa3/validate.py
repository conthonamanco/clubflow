"""Validate the rendered Chrome pages listed by the final verification run."""
from pathlib import Path
import hashlib
import json
import os
import subprocess

root = Path(__file__).resolve().parents[2]
evidence = root / "checks" / "pa3"
rendered = json.loads((evidence / "browser.json").read_text(encoding="utf-8"))["html"]
paths = [root / "tmp" / "pa3-html" / name for name in rendered]
jar = os.environ.get("CLUBFLOW_VNU_JAR", str(root / "tmp/html-validator/node_modules/vnu-jar/build/dist/vnu.jar"))
java = os.environ.get("CLUBFLOW_JAVA", "java")
run = subprocess.run([java, "-jar", jar, "--format", "json", "--stdout", *map(str, paths)],
                     capture_output=True, text=True, encoding="utf-8", check=False)
result = json.loads(run.stdout)
result["captureMethod"] = "Chrome document.documentElement.outerHTML, with a doctype"
result["files"] = [{"name": file.name, "sha256": hashlib.sha256(file.read_bytes()).hexdigest()} for file in paths]
(evidence / "html.json").write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
errors = [message for message in result["messages"] if message["type"] == "error"]
print(f'Nu {result["version"]} checked {len(paths)} rendered pages and found {len(errors)} errors.')
if errors:
    print(json.dumps(errors, indent=2))
raise SystemExit(run.returncode or bool(errors))
