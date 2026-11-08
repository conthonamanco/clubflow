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


def audit_current():
    capture = read_json(ROOT / 'checks/browser-qa/captures.json')
    behavior = read_json(ROOT / 'checks/browser-qa/behavior.json')
    axe = read_json(ROOT / 'checks/browser-qa/axe.json')
    computed = read_json(ROOT / 'checks/browser-qa/computed-accessibility.json')
    validators = read_json(ROOT / 'checks/validator-summary.json')
    manifest = read_json(ROOT / 'checks/rendered/capture-metadata.json')
    errors, failures, images, assets = [], [], [], []
    expected = {f'screenshots/{page}-{width}.png' for page in ['index', 'review', 'scheduling'] for width in [360, 768, 1280]}
    if len(capture['images']) != 9 or {r['path'] for r in capture['images']} != expected:
        errors.append('Expected exactly the required nine current screenshots.')
    for row in capture['images']:
        path = local_file(row['path'])
        data = path.read_bytes()
        layout = row['layout']
        dimensions = list(struct.unpack('>II', data[16:24]))
        checks = {
            'pngHashMatchesCapture': digest(path) == row['sha256'],
            'nativePngSignature': data[:16] == b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR',
            'dimensionsMatchCapture': dimensions == [row['rasterWidth'], row['rasterHeight']],
            'rasterWidthMatchesCssWidth': dimensions[0] == row['width'],
            'fileSizeMatchesCapture': len(data) == row['bytes'],
            'measuredWidthMatchesRequest': layout['clientWidth'] == layout['innerWidth'] == row['width'],
            'noPageHorizontalOverflow': layout['scrollWidth'] == layout['clientWidth'],
            'captureAtPageOrigin': layout['scrollX'] == layout['scrollY'] == 0,
            'fullPageRecorded': row['fullPage'] is True,
            'noUnexpectedRightEdge': not layout['unexpectedRightEdge'],
            'standaloneTargetsAtLeast44': not layout['targetsBelow44'],
            'bodyTextAtLeast16': float(layout['bodyFont'].replace('px', '')) >= 16,
            'visibleLabels': not layout['unlabeledControls'],
            'detailsDoNotOverlapList': layout['detailsDoNotOverlapList'],
            'oneH1': sum(h['level'] == 1 for h in layout['headings']) == 1,
            'sequentialHeadings': all(b['level'] <= a['level'] + 1 for a, b in zip(layout['headings'], layout['headings'][1:])),
            'landmarks': all(layout['landmarks'].get(t) == 1 for t in ['header', 'nav', 'main', 'footer']),
            'axeNoViolations': row['axeViolations'] == 0,
        }
        errors.extend(f'{row["path"]}: {name}' for name, passed in checks.items() if not passed)
        images.append({'path': row['path'], 'dimensions': dimensions, **checks})
        if not checks['noPageHorizontalOverflow']:
            failures.append({'page': row['page'], 'clientWidth': layout['clientWidth'], 'scrollWidth': layout['scrollWidth']})
    for row in capture['buildAssets']:
        path = local_file(row['path'])
        matched = digest(path) == row['sha256'] and path.stat().st_size == row['bytes']
        assets.append({'path': row['path'], 'matchesCapturedBuild': matched})
        if not matched or not row['httpMatchesLocal']:
            errors.append(f'{row["path"]}: build mismatch')
    if {p.relative_to(ROOT).as_posix() for p in (ROOT / 'dist').rglob('*') if p.is_file()} != {r['path'] for r in assets}:
        errors.append('Current dist inventory differs from captured build.')
    expected_cases = {f'TC-{i:02}' for i in range(1, 15)} | {'KEYBOARD', 'DOWNLOAD-OFFLINE'}
    if {r['id'] for r in behavior['results']} != expected_cases or any(r['status'] != 'pass' for r in behavior['results']):
        errors.append('The required real-browser behavioral checks did not all pass.')
    component = read_json(ROOT / 'checks/component-checks.json')
    if len(component['results']) != 17 or any(r['status'] != 'pass' for r in component['results']):
        errors.append('Component regression checks did not all pass.')
    domain = (ROOT / 'checks/domain-tests.txt').read_text(encoding='utf-8-sig')
    if not all(text in domain for text in ['tests 16', 'pass 16', 'fail 0']):
        errors.append('The saved domain test result is not 16 pass / 0 fail.')
    if behavior['pageErrors'] or capture['pageErrors']:
        errors.append('Browser JavaScript errors were recorded.')
    if len(capture['extraStates']) != 9 or any(r['layout']['scrollWidth'] != r['width'] or r['axeViolations'] for r in capture['extraStates']):
        errors.append('An error/dialog responsive check failed or is missing.')
    if len(axe['states']) != 18 or any(s['violations'] for s in axe['states']):
        errors.append('An axe state has violations or is missing.')
    incomplete = {(s['state'], json.dumps(n['target'])) for s in axe['states'] for i in s['incomplete'] for n in i['nodes']}
    resolved = {(r['state'], json.dumps(r['target'])) for r in computed['results'] if r['pass'] and r['ratio'] >= 4.5}
    if incomplete != resolved or len(computed['accessibilityTrees']) != 3:
        errors.append('Incomplete contrast checks or Chromium AX evidence remain unresolved.')
    if len(validators) != 6 or any(v['errors'] or v['warnings'] or v['sourceCommit'] != capture['sourceCommit'] for v in validators):
        errors.append('Six matching browser-DOM Nu results are required.')
    for entry in manifest['files']:
        path = local_file(entry.get('path', f'checks/rendered/{entry["page"]}.html'))
        if digest(path) != entry['sha256']:
            errors.append(f'Browser HTML hash mismatch: {path.name}')
        if not any(v['page'] == entry['page'] and v['sha256'] == entry['sha256'] for v in validators):
            errors.append(f'Nu result does not match browser HTML: {entry["page"]}')
    runtime = ['src', 'public', 'package.json', 'package-lock.json', 'vite.config.js', 'index.html']
    changed = subprocess.run(['git', '-c', f'safe.directory={ROOT.as_posix()}', 'diff', '--name-only', capture['sourceCommit'], '--', *runtime], cwd=ROOT, capture_output=True, text=True, check=True).stdout.splitlines()
    changed += subprocess.run(['git', '-c', f'safe.directory={ROOT.as_posix()}', 'ls-files', '--others', '--exclude-standard', '--', *runtime], cwd=ROOT, capture_output=True, text=True, check=True).stdout.splitlines()
    if changed:
        errors.append('Runtime source has changed since final capture.')
    return {'auditedAtUtc': datetime.now(timezone.utc).isoformat(),
            'method': 'Read-only native-PNG/build hashes, current source comparison and actual saved browser/axe/computed-color/AX/Nu reports; does not rerun a browser',
            'captureSourceCommit': capture['sourceCommit'], 'integrityPassed': not errors, 'integrityErrors': errors,
            'runtimeChangesSinceCapture': changed, 'images': images, 'buildAssets': assets,
            'observedResponsiveFailures': failures, 'finalQaComplete': not errors, 'pending': [] if not errors else errors,
            'classroomSubmitted': False,
            'limitation': 'Verified in the stated Chromium environment; no screen-reader announcement or universal-browser certification. Classroom upload remains separate.'}


def audit():
    if (ROOT / 'checks/browser-qa/captures.json').exists():
        return audit_current()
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
