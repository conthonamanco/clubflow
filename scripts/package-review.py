"""Create and verify local review/scored archives; never claim Classroom submission."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib, json, subprocess, zipfile, threading, runpy, argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import urlopen
from urllib.parse import quote

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--final', action='store_true', help='Require complete QA and finalized self-assessment; create scored archive')
args = parser.parse_args()
evidence_audit = runpy.run_path(str(root / 'scripts/audit-evidence.py'))['audit']()
assert evidence_audit['integrityPassed'], evidence_audit['integrityErrors']
recorded_audit = json.loads((root / 'checks/evidence-audit.json').read_text(encoding='utf-8'))
assert {k: v for k, v in recorded_audit.items() if k != 'auditedAtUtc'} == {k: v for k, v in evidence_audit.items() if k != 'auditedAtUtc'}, 'Rerun scripts/audit-evidence.py to refresh its report'
output = root / 'submission'
output.mkdir(exist_ok=True)
archive = output / 'ClubFlow-review.zip'
if args.final:
    assessment = json.loads((root / 'checks/self-assessment.json').read_text(encoding='utf-8'))
    assert evidence_audit['finalQaComplete'], 'QA must be complete before final packaging'
    assert assessment['finalized'] is True
    assert [r['maximum'] for r in assessment['criteria']] == [20,25,20,10,10,10,5]
    assert all(0 <= r['claimed'] <= r['maximum'] for r in assessment['criteria'])
    total = sum(r['claimed'] for r in assessment['criteria'])
    assert total == assessment['total']
    assert f'| | Total | 100 | {total} |' in (root / 'SELF_ASSESSMENT_REPORT.md').read_text(encoding='utf-8')
    archive = output / f'24127037-24127191_{total}.zip'
directories = {'.git', 'src', 'public', 'dist', 'checks', 'screenshots', 'tests', 'scripts'}
included = []
for item in root.iterdir():
    if item.is_dir() and item.name in directories:
        included.extend(p for p in item.rglob('*') if p.is_file() and not p.is_symlink())
    elif item.is_file() and (item.suffix in {'.md', '.pdf', '.json', '.html', '.js'} or item.name in {'.gitignore', '.gitattributes'}):
        included.append(item)
assert any(p.relative_to(root).parts[0] == '.git' for p in included), 'Missing Git history'
assert (root / 'dist/index.html') in included, 'Missing build'
with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for path in sorted(included):
        relative = path.relative_to(root)
        assert not any(part in {'node_modules', 'tmp', 'submission'} for part in relative.parts)
        assert not path.name.startswith('.env')
        z.write(path, 'ClubFlow/' + relative.as_posix())
extracted = root / 'tmp' / 'review-extracted' / datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%f')
assert extracted.resolve().is_relative_to((root / 'tmp').resolve())
extracted.mkdir(parents=True)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None, 'CRC failure'
    assert all(not Path(name).is_absolute() and '..' not in Path(name).parts for name in z.namelist())
    z.extractall(extracted)
checkout = extracted / 'ClubFlow'
for name in ['AGENTS.md','PROTOTYPE.md','brief.md','AI-LOG.md','SELF_ASSESSMENT_REPORT.md','dist/index.html','.git/HEAD']:
    assert (checkout / name).is_file(), name
for original in included:
    copied = checkout / original.relative_to(root)
    assert original.read_bytes() == copied.read_bytes(), f'Extracted mismatch: {copied}'
git = subprocess.run(['git', '-c', f'safe.directory={checkout.as_posix()}', 'log', '--format=%h %s'], cwd=checkout, capture_output=True, text=True, encoding='utf-8', check=True)
fsck = subprocess.run(['git', '-c', f'safe.directory={checkout.as_posix()}', 'fsck', '--full'], cwd=checkout, capture_output=True, text=True, encoding='utf-8')
assert fsck.returncode == 0, fsck.stderr
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(checkout / 'dist')))
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
http_files = 0
browser_check = None
try:
    for path in (checkout / 'dist').rglob('*'):
        if not path.is_file():
            continue
        url = f'http://127.0.0.1:{server.server_port}/' + quote(path.relative_to(checkout / 'dist').as_posix())
        with urlopen(url, timeout=10) as response:
            assert response.status == 200
            assert response.read() == path.read_bytes(), f'HTTP mismatch: {path}'
        http_files += 1
    if args.final:
        execution = subprocess.run(['node', str(root / 'scripts/check-extracted.mjs'), f'http://127.0.0.1:{server.server_port}'], cwd=root, capture_output=True, text=True, encoding='utf-8', check=True, timeout=120)
        browser_check = json.loads(execution.stdout)
finally:
    server.shutdown()
    server.server_close()
    thread.join()
expected = [f'{page}-{width}.png' for page in ['index','review','scheduling'] for width in [360,768,1280]]
assert all((checkout / 'screenshots' / name).is_file() for name in expected), 'Missing screenshot'
report = {'artifact': str(archive), 'sha256': hashlib.sha256(archive.read_bytes()).hexdigest(), 'bytes': archive.stat().st_size, 'fileCount': len(included), 'byteComparison': 'pass', 'zipCrc': 'pass', 'extractedGitFsck': 'pass', 'extractedHttpAssets': {'status': 'pass', 'files': http_files, 'method': 'Local static HTTP response/byte comparison, not browser execution'}, 'gitLog': git.stdout.splitlines(), 'extractedDirectory': str(checkout), 'missingScreenshots': [name for name in expected if not (checkout / 'screenshots' / name).exists()], 'screenshotIntegrityPassed': evidence_audit['integrityPassed'], 'observedResponsiveFailures': evidence_audit['observedResponsiveFailures'], 'pendingQa': evidence_audit['pending'], 'finalScoredSubmission': False, 'classroomSubmitted': False}
report.update({'finalScoredSubmission': args.final, 'extractedBrowser': browser_check})
if args.final:
    report['claimedTotal'] = total
(output / ('package-final.json' if args.final else 'package-review.json')).write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=True, indent=2))
