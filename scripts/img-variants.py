# Smaller copies of the project pictures for phones, thumbnails and 1x screens (Prototype 9 and 10 load them through srcset;
# the original file stays the largest size). Run from the repo root: python3 scripts/img-variants.py
# Writes public/p5/work/<id>-<w>.webp for each width below the original's, and prints a tiny blurred preview
# (base64 webp) for the pictures that show first, used as the frame's background while the real one loads.
import base64, io, os, sys
from PIL import Image

WORK = 'public/p5/work'
IDS = [f'{p}-{n}' for p in ('np', 'ae', 'hh', 'pp') for n in range(1, 7)]
WIDTHS = (480, 960, 1440)
made = 0
for i in IDS:
    src = os.path.join(WORK, i + '.webp')
    if not os.path.exists(src):
        continue
    im = Image.open(src).convert('RGB')
    for w in WIDTHS:
        if w >= im.width:
            continue
        out = os.path.join(WORK, f'{i}-{w}.webp')
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(out, 'WEBP', quality=78 if w == 480 else 82, method=6)
        made += 1
print('variants', made, file=sys.stderr)

def lqip(path):
    im = Image.open(path).convert('RGB')
    im.thumbnail((24, 24))
    b = io.BytesIO(); im.save(b, 'WEBP', quality=50)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

for p in sys.argv[1:]:
    print(p, lqip(p))
