"""Converts Blender renders in blender/out to web-ready WebP files in public/p3 (run with any Python that has Pillow)."""
import os, glob
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, '..', 'public', 'p3')
for aspect, q in (('land', 76), ('port', 74)):
    dst = os.path.join(PUB, 'seq', aspect); os.makedirs(dst, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(HERE, 'out', f'hero-{aspect}', '[0-9][0-9][0-9].png'))):
        out = os.path.join(dst, os.path.basename(f)[:-4] + '.webp')
        if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(f):
            Image.open(f).convert('RGB').save(out, 'WEBP', quality=q, method=6)
dst = os.path.join(PUB, 'work'); os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(os.path.join(HERE, 'out', 'work', '*.png'))):
    Image.open(f).convert('RGB').save(os.path.join(dst, os.path.basename(f)[:-4] + '.webp'), 'WEBP', quality=84, method=6)
print('ok')
