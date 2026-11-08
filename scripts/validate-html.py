"""Run Nu locally. No project content is uploaded to any service."""
from pathlib import Path
import json, os, shutil, subprocess, hashlib

root = Path(__file__).resolve().parents[1]
checks = root / 'checks'
summary = []
java = os.environ.get('CLUBFLOW_JAVA') or next((str(p) for p in [Path('C:/Program Files/Eclipse Adoptium/jdk-21.0.8.9-hotspot/bin/java.exe')] if p.exists()), shutil.which('java'))
jar = Path(os.environ.get('CLUBFLOW_VNU_JAR', str(root / 'tmp/html-validator/node_modules/vnu-jar/build/dist/vnu.jar')))
if not java or not jar.exists():
    raise SystemExit('Install Java 17+ and vnu-jar locally; set CLUBFLOW_JAVA / CLUBFLOW_VNU_JAR if needed.')
version = subprocess.run([java, '-jar', str(jar), '--version'], capture_output=True, text=True, encoding='utf-8', check=True).stdout.strip()
manifest_path = checks / 'rendered/capture-metadata.json'
manifest = json.loads(manifest_path.read_text(encoding='utf-8')) if manifest_path.exists() else None
inputs = manifest['files'] if manifest else [{'page': page} for page in ['index', 'review', 'scheduling']]
for entry in inputs:
    page = entry['page']
    source = root / entry['path'] if 'path' in entry else checks / 'rendered' / f'{page}.html'
    capture_method = manifest['method'] if manifest else 'React server rendering, NOT a browser DOM capture. Browser verification remains required.'
    if manifest and hashlib.sha256(source.read_bytes()).hexdigest() != entry['sha256']:
        raise SystemExit(f'Browser capture hash mismatch: {source}')
    try:
        process = subprocess.run([java, '-jar', str(jar), '--format', 'json', '--stdout', str(source)], capture_output=True, text=True, encoding='utf-8', timeout=60)
        result = json.loads(process.stdout)
        (checks / f'validator-{page}.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        errors = [m for m in result.get('messages', []) if m.get('type') == 'error']
        warnings = [m for m in result.get('messages', []) if m.get('subType') == 'warning']
        lines = [f'Nu HTML Checker result: {page}', f'Local checker version: {version}', 'No HTML was uploaded.', f'Source: {source.relative_to(root).as_posix()}', f'Capture method: {capture_method}', f'SHA-256: {hashlib.sha256(source.read_bytes()).hexdigest()}', f'Errors: {len(errors)}', f'Warnings: {len(warnings)}', '']
        for message in result.get('messages', []):
            lines.append(f"{message.get('type')}: line {message.get('lastLine', '?')}: {message.get('message')}")
        (checks / f'validator-{page}.txt').write_text('\n'.join(lines).rstrip() + '\n', encoding='utf-8')
        summary.append({'page': page, 'errors': len(errors), 'warnings': len(warnings), 'source': capture_method, 'sha256': hashlib.sha256(source.read_bytes()).hexdigest(), 'sourceCommit': manifest['sourceCommit'] if manifest else None})
    except Exception as error:
        summary.append({'page': page, 'status': 'not validated', 'error': str(error)})
(checks / 'validator-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(summary, ensure_ascii=True, indent=2))
if any(row.get('errors', 1) for row in summary):
    raise SystemExit(1)
