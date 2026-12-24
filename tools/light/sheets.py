"""Side-by-side sheets of the pictures the encoder hurt most, for a person to look at.

  <venv>/bin/python tools/light/sheets.py <report.json> <cache dir> <src dir> <out dir> [--worst 12]

For the build described by <report.json> (written by build.mjs), the pictures are ranked by `p5` of their chosen
WebP (the SSIM of the worst twentieth of the picture). Each row of a sheet shows one picture three times: the PNG, the
WebP that ships, and the AVIF that ships (or "no AVIF": it was not 10% smaller); under each, the part of the picture
where the WebP differs most, enlarged three times. Transparent sprites are shown on the dark background, where edge
halos show."""
import io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import uniform_filter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from images import ssim_map, over

report, cache, src, out = sys.argv[1:5]
N = int(sys.argv[sys.argv.index('--worst') + 1]) if '--worst' in sys.argv else 12
R = json.load(open(report))
os.makedirs(out, exist_ok=True)
font = ImageFont.load_default(size=15)
BACK = (28, 30, 58)
TH, ZO, CROP = 300, 3, 100   # thumbnail height, zoom, crop size in source pixels


def flat(im):
    return Image.fromarray(over(np.asarray(im.convert('RGBA'), np.float32), BACK).astype(np.uint8))


def row(logical, c):
    ref = Image.open(os.path.join(src, logical)).convert('RGBA')
    d = os.path.join(cache, 'img', c['key'])
    webp = Image.open(os.path.join(d, f"s100q{c['webp']['q']}.webp")).convert('RGBA')
    avif = Image.open(os.path.join(d, c['avif'].get('file') or f"s100q{c['avif']['q']}.avif")).convert('RGBA') if c['avif'] else None
    a, b = np.asarray(flat(ref), np.float32), np.asarray(flat(webp), np.float32)
    m = uniform_filter(ssim_map(a, b), CROP)
    y, x = np.unravel_index(np.argmin(m[CROP // 2:-CROP // 2, CROP // 2:-CROP // 2]), (m.shape[0] - CROP, m.shape[1] - CROP)) if min(m.shape) > CROP * 2 else (0, 0)
    box = (x, y, x + CROP, y + CROP)
    cells = [('PNG', ref, f"{c['png'] / 1024:.0f} KB"),
             ('WebP', webp, f"{c['webp']['bytes'] / 1024:.1f} KB  q{c['webp']['q']}  SSIM {c['webp']['ssim']:.3f}  worst 5% {c['webp']['p5']:.3f}"),
             ('AVIF', avif, f"{c['avif']['bytes'] / 1024:.1f} KB  q{c['avif']['q']}{' 4:4:4' if c['avif'].get('sub') == '444' else ''}  SSIM {c['avif']['ssim']:.3f}  worst 5% {c['avif']['p5']:.3f}" if avif else 'no AVIF kept (not 10% smaller)')]
    tw = max(int(ref.width * TH / ref.height), CROP * ZO)
    W, H = (tw + 16) * 3, 26 + TH + 8 + CROP * ZO + 44
    sheet = Image.new('RGB', (W, H), (245, 245, 245)); dr = ImageDraw.Draw(sheet)
    dr.text((8, 4), f"{logical}   {ref.width}x{ref.height}   (box = where the WebP differs most)", fill=(0, 0, 0), font=font)
    for i, (name, im, label) in enumerate(cells):
        x0 = 8 + i * (tw + 16)
        if im is None:
            dr.text((x0, 26 + TH // 2), label, fill=(120, 0, 0), font=font); continue
        f = flat(im)
        th = f.resize((int(ref.width * TH / ref.height), TH), Image.LANCZOS)
        sheet.paste(th, (x0, 26))
        k = TH / ref.height
        ImageDraw.Draw(sheet).rectangle([x0 + box[0] * k, 26 + box[1] * k, x0 + box[2] * k, 26 + box[3] * k], outline=(255, 40, 40), width=2)
        sheet.paste(f.crop(box).resize((CROP * ZO, CROP * ZO), Image.NEAREST), (x0, 26 + TH + 8))
        dr.text((x0, 26 + TH + 8 + CROP * ZO + 4), name, fill=(0, 0, 0), font=font)
        dr.text((x0, 26 + TH + 8 + CROP * ZO + 22), label, fill=(60, 60, 60), font=font)
    return sheet


worst = sorted(R['images'].items(), key=lambda kv: kv[1]['webp']['p5'])[:N]
rows = [row(l, c) for l, c in worst]
per = 3
for i in range(0, len(rows), per):
    part = rows[i:i + per]
    W, H = max(r.width for r in part), sum(r.height for r in part)
    sheet = Image.new('RGB', (W, H), (245, 245, 245)); y = 0
    for r in part: sheet.paste(r, (0, y)); y += r.height
    f = os.path.join(out, f'worst-{i // per + 1:02d}.png'); sheet.save(f, optimize=True); print(f)
json.dump([{'file': l, **{k: c[k] for k in ('png', 'webp', 'avif')}} for l, c in worst], open(os.path.join(out, 'worst.json'), 'w'), indent=1)
