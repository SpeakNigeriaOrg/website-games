"""Draws the app icons and the tiny AVIF the service worker uses to ask "can this browser decode AVIF?".
  <venv>/bin/python tools/light/make_assets.py      (writes tools/light/assets/; run once, outputs are kept in the repo)
The icon is drawn here, nothing commissioned: a speech bubble holding three dots at three heights (low, mid, high:
the three tones), on the games' warm orange. No letters, so it serves every language the app will carry."""
import os
from PIL import Image, ImageDraw

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
os.makedirs(HERE, exist_ok=True)


def icon(size, maskable):
    S = size * 4  # draw large, scale down: smooth edges
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if maskable:
        d.rectangle([0, 0, S, S], fill=(240, 128, 40, 255))
    else:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=(240, 128, 40, 255))
    k = 0.62 if maskable else 0.74  # a maskable icon keeps its drawing inside the safe middle
    cx, cy, w, h = S / 2, S * 0.47, S * k, S * k * 0.74
    box = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]
    d.rounded_rectangle(box, radius=int(h * 0.36), fill=(255, 248, 232, 255))
    d.polygon([(cx - w * 0.22, cy + h / 2 - 2), (cx - w * 0.30, cy + h / 2 + h * 0.30), (cx - w * 0.02, cy + h / 2 - 2)], fill=(255, 248, 232, 255))
    r = w * 0.085
    for i, (dy, col) in enumerate([(0.17, (40, 110, 160)), (0.0, (48, 150, 96)), (-0.17, (214, 72, 48))]):
        x, y = cx + (i - 1) * w * 0.27, cy + dy * h
        d.ellipse([x - r, y - r, x + r, y + r], fill=col + (255,))
    return im.resize((size, size), Image.LANCZOS)


for s in (192, 512):
    icon(s, False).save(os.path.join(HERE, f'icon-{s}.png'), optimize=True)
    icon(s, True).save(os.path.join(HERE, f'maskable-{s}.png'), optimize=True)
Image.new('RGB', (16, 16), (240, 128, 40)).save(os.path.join(HERE, 'probe.avif'), 'AVIF', quality=30)
print({n: os.path.getsize(os.path.join(HERE, n)) for n in sorted(os.listdir(HERE))})
