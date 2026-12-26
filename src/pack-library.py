"""Build a reproducible offline library from a strict list of distributable files."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json

root = Path(__file__).resolve().parents[1]
library = root / 'out/library'
target = root / 'dist/WorkoutMotion-Library.zip'
files = [
    'index.html', 'studio.html', 'catalog.json', 'gym.html', 'anatomy.html',
    'bench.html', 'studio.js', 'bench.js', 'workout-motion.js',
    'three.min.js', 'THREE-LICENSE.txt'
]
catalog = json.loads((library / 'catalog.json').read_bytes())
assert len(catalog) == len({row['id'] for row in catalog}) > 0
target.parent.mkdir(exist_ok=True)
tmp = target.with_suffix('.zip.part')
with ZipFile(tmp, 'w') as z:
    for name in files:
        data = (library / name).read_bytes().replace(b'\r\n', b'\n')
        if not data:
            raise ValueError(name)
        z.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(tmp, 'r') as z:
    if z.testzip() or z.namelist() != files:
        raise ValueError('Archive integrity check failed')
tmp.replace(target)
print(target.name, target.stat().st_size, 'bytes')
