"""Optimize Pixel-FM assets into public/art as WebP with crisp alpha.
Usage: python3 -I scripts/optimize_assets.py design/Pixel-FM/assets public/art"""
import sys, os
from PIL import Image
import numpy as np
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
def crisp(im):
    a = np.array(im)
    alpha = a[:, :, 3]
    a[:, :, 3] = np.where(alpha >= 110, 255, 0).astype('uint8')
    return Image.fromarray(a)
for f in sorted(os.listdir(src)):
    name, ext = os.path.splitext(f)
    im = Image.open(os.path.join(src, f))
    if name == 'kochi':
        im = im.convert('RGB')
        im.save(os.path.join(out, 'kochi.webp'), quality=84, method=6)
        im.resize((960, round(960 * 941 / 1672)), Image.LANCZOS).save(os.path.join(out, 'kochi-960.webp'), quality=82, method=6)
        continue
    im = im.convert('RGBA')
    if name == 'sruthi':
        im = im.resize((1000, 1000), Image.LANCZOS)
    im = crisp(im)
    im.save(os.path.join(out, name + '.webp'), quality=90, method=6, exact=False)
    if name in ('smile', 'blink', 'talk', 'think', 'cheer', 'wave'):
        crisp(Image.open(os.path.join(src, f)).convert('RGBA').resize((256, 256), Image.LANCZOS)).save(os.path.join(out, name + '-256.webp'), quality=90, method=6)
print('done')
