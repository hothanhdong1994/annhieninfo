"""Create a portable deployment ZIP: ZIP member names MUST use forward slashes.

PowerShell Compress-Archive writes backslash names on this Windows host.
Python ZipInfo.filename may normalize them on read; validate orig_filename.
"""
from pathlib import Path
import argparse
import json
import zipfile

PROJECT = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser()
parser.add_argument('--source', default='release/netlify-stable')
parser.add_argument('--output', default='review/AN-NHIEN-Netlify-FIX.zip')
parser.add_argument('--source-package', action='store_true')
args = parser.parse_args()
source = (PROJECT / args.source).resolve()
output = (PROJECT / args.output).resolve()
if not source.is_relative_to(PROJECT) or not output.is_relative_to(PROJECT):
    raise SystemExit('Source and archive must stay inside the project.')
if not args.source_package and not (source / 'index.html').is_file():
    raise SystemExit('Deployment folder must contain index.html at its root.')
output.parent.mkdir(parents=True, exist_ok=True)
staged = output.with_suffix('.building.zip')
with zipfile.ZipFile(staged, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for path in sorted(source.rglob('*')):
        if not path.is_file() or not path.resolve().is_relative_to(source):
            continue
        name = path.relative_to(source).as_posix()
        if ('\\' in name or any(part in {'.git', 'node_modules', '.netlify'} for part in path.relative_to(source).parts)
                or any(part.startswith('.env') for part in path.relative_to(source).parts)
                or (not args.source_package and (name.startswith('.') or '/.' in name))):
            continue
        archive.write(path, arcname=name)
with zipfile.ZipFile(staged) as archive:
    names = [entry.orig_filename for entry in archive.infolist()]
    if any('\\' in name or name.startswith('/') or '..' in name.split('/') for name in names):
        raise SystemExit('Non-portable archive path detected.')
    if len(names) != len(set(names)) or archive.testzip() is not None:
        raise SystemExit('Duplicate or corrupt archive member.')
    required = (['package.json', 'src/pages/index.astro'] if args.source_package else
                ['index.html', 'assets/icons/lotus.svg', 'tet/tat-nien/index.html',
                 'lich-viet/index.html', 'van-khan/index.html',
                 'assets/fonts/BeVietnamPro-Regular.woff2', 'assets/fonts/BeVietnamPro-Bold.woff2', 'sw.js', '_headers'])
    if any(name not in names for name in required):
        raise SystemExit('A deployment asset or nested route is missing.')
staged.replace(output)
print(json.dumps({'archive': str(output), 'files': len(names), 'bytes': output.stat().st_size,
                  'portablePaths': True, 'rootIndex': True}, ensure_ascii=False))
