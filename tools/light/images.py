"""Encode every PNG of dev/games as WebP and AVIF at a ladder of qualities, and measure each encode against the PNG.

  <venv>/bin/python tools/light/images.py <src dir> <cache dir> [--workers 3]

Needs Pillow >= 11.3 (AVIF built in), numpy, scipy. Nothing is written into the source tree: encodes and
`ladder.json` go under <cache dir>/img/<sha1 of the png>/, so a second run only does new or changed pictures.

The measure is SSIM (Wang et al. 2004: 11x11 Gaussian window, sigma 1.5, K1 0.01, K2 0.03) per RGB channel.
Two things are specific to this art:
- A sprite is drawn over other pictures, so it is compared composited over white AND over a dark colour, and the
  worse of the two counts. The mean is taken only where the sprite is (alpha > 8, grown by the window), so a large
  empty margin cannot flatter the score.
- `p5` is the 5th percentile of the local SSIM map: the worst twentieth of the picture. A picture can have a fine
  mean and one ruined face; p5 is what the worst-case sheets are sorted by.
A smaller rendition (scale 0.75, 0.5) is scored after scaling it back up to the PNG's size, i.e. as it would look
stretched to the same box.
"""
import hashlib, io, json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, maximum_filter

WEBP_Q = [30, 45, 55, 65, 75, 82, 88, 94]
AVIF_Q = [25, 35, 45, 55, 65, 75, 85]
SCALED = {'webp': [55, 75, 88], 'avif': [45, 65]}   # the smaller renditions are only for the budget question
SCALES = [1.0, 0.75, 0.5]
VERSION = 3  # bump to throw the cache away
BACKS = [(255, 255, 255), (28, 30, 58)]
# Added in review. WebP and Pillow's default AVIF halve the colour resolution (4:2:0), which is what softens thin
# outlines and saturated edges on the small game cards: 15 pictures could not reach the bar at any quality. A picture
# with no full-size encode at the bar gets extra AVIF rungs with full colour resolution (4:4:4). Rows carry sub: '444'.
BAR = (0.98, 0.92)            # mean SSIM, worst twentieth: build.mjs's defaults
TOPUP_Q = [65, 75, 85, 92]


def needs_topup(rows):
    full = [r for r in rows if r['scale'] == 1]
    return not any(r.get('sub') for r in full) and not any(r['ssim'] >= BAR[0] and r['p5'] >= BAR[1] for r in full)


def topup(ref, d, rows):
    im = ref.convert('RGB') if np.asarray(ref)[..., 3].min() == 255 else ref
    for q in TOPUP_Q:
        buf = io.BytesIO(); im.save(buf, 'AVIF', quality=q, speed=5, subsampling='4:4:4'); b = buf.getvalue()
        name = f's100q{q}x444.avif'
        open(os.path.join(d, name), 'wb').write(b)
        mean, p5 = score(ref, Image.open(io.BytesIO(b)).convert('RGBA'))
        rows.append({'file': name, 'fmt': 'avif', 'q': q, 'sub': '444', 'scale': 1.0, 'bytes': len(b), 'ssim': round(mean, 5), 'p5': round(p5, 5)})


def ssim_map(a, b):
    """a, b: float32 HxWx3 in 0..255. Returns the HxW map (mean over channels)."""
    C1, C2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    out = np.zeros(a.shape[:2], np.float32)
    for c in range(3):
        x, y = a[..., c], b[..., c]
        g = lambda v: gaussian_filter(v, 1.5, truncate=3.5)
        mx, my = g(x), g(y)
        sx, sy, sxy = g(x * x) - mx * mx, g(y * y) - my * my, g(x * y) - mx * my
        out += ((2 * mx * my + C1) * (2 * sxy + C2)) / ((mx * mx + my * my + C1) * (sx + sy + C2))
    return out / 3


def over(rgba, back):
    a = rgba[..., 3:4] / 255.0
    return rgba[..., :3] * a + np.array(back, np.float32) * (1 - a)


def score(ref, test):
    """ref, test: PIL RGBA images of the same size. Worst of the two backgrounds."""
    r, t = np.asarray(ref, np.float32), np.asarray(test, np.float32)
    has_alpha = r[..., 3].min() < 255
    mask = maximum_filter(r[..., 3] > 8, size=11) if has_alpha else None
    best = None
    for back in (BACKS if has_alpha else BACKS[:1]):
        m = ssim_map(over(r, back), over(t, back))
        v = m[mask] if mask is not None and mask.any() else m.ravel()
        s = (float(v.mean()), float(np.percentile(v, 5)))
        best = s if best is None or s[0] < best[0] else best
    return best


def encode(im, fmt, q):
    buf = io.BytesIO()
    if fmt == 'webp':
        im.save(buf, 'WEBP', quality=q, method=6, alpha_quality=min(100, q + 15))
    else:
        im.save(buf, 'AVIF', quality=q, speed=5)
    return buf.getvalue()


def one(job):
    src, cache = job
    data = open(src, 'rb').read()
    key = hashlib.sha1(data + bytes([VERSION])).hexdigest()
    d = os.path.join(cache, 'img', key)
    lj = os.path.join(d, 'ladder.json')
    if os.path.exists(lj):
        L = json.load(open(lj))
        if needs_topup(L['rows']):
            topup(Image.open(io.BytesIO(data)).convert('RGBA'), d, L['rows'])
            json.dump(L, open(lj, 'w'))
        return src, L
    os.makedirs(d, exist_ok=True)
    ref = Image.open(io.BytesIO(data)).convert('RGBA')
    opaque = np.asarray(ref)[..., 3].min() == 255
    rows = []
    for scale in SCALES:
        im = ref if scale == 1 else ref.resize((max(1, round(ref.width * scale)), max(1, round(ref.height * scale))), Image.LANCZOS)
        if opaque:
            im = im.convert('RGB')
        for fmt, qs in (('webp', WEBP_Q if scale == 1 else SCALED['webp']), ('avif', AVIF_Q if scale == 1 else SCALED['avif'])):
            for q in qs:
                b = encode(im, fmt, q)
                name = f's{int(scale * 100)}q{q}.{fmt}'
                open(os.path.join(d, name), 'wb').write(b)
                back = Image.open(io.BytesIO(b)).convert('RGBA')
                if scale != 1:
                    back = back.resize(ref.size, Image.LANCZOS)
                mean, p5 = score(ref, back)
                rows.append({'file': name, 'fmt': fmt, 'q': q, 'scale': scale, 'bytes': len(b), 'ssim': round(mean, 5), 'p5': round(p5, 5)})
    if needs_topup(rows):
        topup(ref, d, rows)
    out = {'key': key, 'png': len(data), 'w': ref.width, 'h': ref.height, 'alpha': not opaque, 'rows': rows}
    json.dump(out, open(lj, 'w'))
    return src, out


if __name__ == '__main__':
    src_root, cache = sys.argv[1], sys.argv[2]
    workers = int(sys.argv[sys.argv.index('--workers') + 1]) if '--workers' in sys.argv else 3
    skip = ('art_candidates', 'pond', 'videos', 'eq-listen', 'numbers')
    pngs = sorted(os.path.join(dp, f) for dp, _, fs in os.walk(src_root) for f in fs if f.lower().endswith('.png')
                  and not any(s in os.path.relpath(dp, src_root).split(os.sep) for s in skip))
    res = {}
    with Pool(workers) as pool:
        for i, (src, out) in enumerate(pool.imap_unordered(one, [(p, cache) for p in pngs])):
            res[os.path.relpath(src, src_root)] = out
            if i % 20 == 0:
                print(f'{i + 1}/{len(pngs)}', flush=True)
    json.dump(res, open(os.path.join(cache, 'images.json'), 'w'), indent=0, sort_keys=True)
    print(f'{len(res)} pictures -> {os.path.join(cache, "images.json")}')
