"""Read-only integrity audit of existing browser captures; never creates images."""
from datetime import datetime, timezone
from pathlib import Path
import hashlib
import json
import struct
import subprocess

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / 'checks/browser-evidence'


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def local_file(relative):
    path = (ROOT / relative).resolve()
    if not path.is_relative_to(ROOT) or not path.is_file():
        raise ValueError(f'Invalid or missing evidence file: {relative}')
    return path


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def audit():
    integrity = read_json(EVIDENCE / 'capture-integrity.json')
    captures = read_json(EVIDENCE / 'capture-metrics.json')
    expected = {f'screenshots/{page}-{width}.png'
                for page in ['index', 'review', 'scheduling']
                for width in [360, 768, 1280]}
    errors = []
    images = []
    failures = []
    if {row['path'] for row in integrity['images']} != expected or len(integrity['images']) != 9:
        errors.append('Integrity inventory must contain exactly the required nine PNGs.')
    if {row['screenshot'] for row in captures} != expected or len(captures) != 9:
        errors.append('Capture metrics must contain exactly the required nine states.')
    metrics = {row['screenshot']: row for row in captures}
    for row in integrity['images']:
        png = local_file(row['path'])
        original = local_file(row['original'])
        data = png.read_bytes()
        if data[:16] != b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR':
            raise ValueError(f'Not a PNG with an IHDR header: {row["path"]}')
        dimensions = list(struct.unpack('>II', data[16:24]))
        current = metrics[row['path']]
        layout = current['liveLayout']
        checks = {
            'pngHashMatchesCapture': digest(png) == row['pngSha256'],
            'originalHashMatchesCapture': digest(original) == row['originalSha256'],
            'dimensionsMatchCapture': dimensions == [row['rasterWidth'], row['rasterHeight']],
            'fileSizesMatchCapture': len(data) == row['pngBytes'] and original.stat().st_size == row['originalBytes'],
            'measuredWidthMatchesRequest': layout['clientWidth'] == current['width'] == row['actualClientWidth'],
            'metricsMatchIntegrity': layout['scrollWidth'] == row['pageScrollWidth'],
            'captureAtPageOrigin': current['scrollPositionBeforeCapture']['scrollX'] == current['scrollPositionBeforeCapture']['scrollY'] == 0,
            'fullPageRecorded': current['fullPage'] is True,
        }
        for check, passed in checks.items():
            if not passed:
                errors.append(f'{row["path"]}: {check}')
        images.append({'path': row['path'], 'dimensions': dimensions, **checks})
        if layout['scrollWidth'] > layout['clientWidth']:
            failures.append({'page': current['page'], 'clientWidth': layout['clientWidth'],
                             'scrollWidth': layout['scrollWidth'], 'evidence': row['path'],
                             'status': 'Unresolved in supplied capture; not a fresh browser measurement'})
    assets = []
    for row in integrity['servedBuildAssets']:
        path = local_file(row['path'])
        matched = digest(path) == row['sha256'] and path.stat().st_size == row['bytes']
        assets.append({'path': row['path'], 'matchesCapturedBuild': matched})
        if not matched:
            errors.append(f'{row["path"]}: current build differs from captured build')
    current_assets = {p.relative_to(ROOT).as_posix() for p in (ROOT / 'dist').rglob('*') if p.is_file()}
    if current_assets != {row['path'] for row in assets}:
        errors.append('Current dist file inventory differs from captured build.')
    runtime_paths = ['src', 'public', 'package.json', 'package-lock.json', 'vite.config.js', 'index.html']
    changed = subprocess.run(['git', '-c', f'safe.directory={ROOT.as_posix()}', 'diff',
                              '--name-only', integrity['sourceCommit'], '--', *runtime_paths],
                             cwd=ROOT, capture_output=True, text=True, check=True).stdout.splitlines()
    untracked = subprocess.run(['git', '-c', f'safe.directory={ROOT.as_posix()}', 'ls-files',
                                '--others', '--exclude-standard', '--', *runtime_paths],
                               cwd=ROOT, capture_output=True, text=True, check=True).stdout.splitlines()
    if changed or untracked:
        errors.append('Runtime source has changed since capture; new browser evidence is required.')
    return {
        'auditedAtUtc': datetime.now(timezone.utc).isoformat(),
        'method': 'Existing file hashes, PNG headers, supplied metrics and Git source comparison; no browser execution',
        'captureSourceCommit': integrity['sourceCommit'],
        'integrityPassed': not errors,
        'integrityErrors': errors,
        'runtimeChangesSinceCapture': changed + untracked,
        'images': images,
        'buildAssets': assets,
        'observedResponsiveFailures': failures,
        'finalQaComplete': False,
        'pending': ['Resolve and remeasure QA-SHOT-01', 'Native behavioral/keyboard/dialog/download checks',
                    'Browser DOM capture and local Nu validation', 'Computed accessibility/state contrast audit',
                    'Outside-network-blocked browser execution', 'Evidence-based final self-assessment'],
        'classroomSubmitted': False,
        'limitation': 'Integrity success does not imply responsive acceptance or completion of the pending QA.'
    }


if __name__ == '__main__':
    result = audit()
    (ROOT / 'checks/evidence-audit.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({key: result[key] for key in ['integrityPassed', 'integrityErrors', 'observedResponsiveFailures', 'finalQaComplete']}, indent=2))
    raise SystemExit(0 if result['integrityPassed'] else 1)
