"""Build the games' web fonts: Andika (in the games) and Noto Serif + Noto Sans
(landing page, matching speaknigeria.org).

One file per face, holding every character we need, so a letter and its
underdot and tone mark always come from the same file and the font's own mark
positioning applies. (Google's split files put "o" in one file and the
combining marks in another, and a browser can't position marks across files.)

Sources (put them in one folder):
  Andika-{Regular,Medium,SemiBold,Bold}.ttf   SIL release, github.com/silnrsi/font-andika
  NotoSans[wdth,wght].ttf, NotoSerif[wdth,wght].ttf
                                              github.com/google/fonts, ofl/notosans and ofl/notoserif

Usage (from the repo root):
    uv run --with fonttools --with brotli python -I tools/build-fonts.py <source dir> dev/games/fonts
Then copy dev/games/fonts to public/fonts (tools/assemble_site.mjs does this too).
Prints the @font-face rules to paste into fonts.css; filenames carry a content hash.
"""
import hashlib
import io
import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)

UNICODES = (
    "U+0000-00FF,"   # Basic Latin + Latin-1
    "U+0100-024F,"   # Latin Extended-A/B: ǹ, ƙ, ƴ
    "U+0250-02AF,"   # IPA Extensions: ɓ ɗ ɛ ɔ ŋ
    "U+02B0-02FF,"   # Spacing modifiers: ʼ (Hausa glottal stop)
    "U+0300-036F,"   # All combining marks: tone marks, underdot, macron
    "U+1E00-1EFF,"   # Latin Extended Additional: ẹ ọ ṣ ṅ ị ụ
    "U+A720-A7FF,"   # Latin Extended-D: ꞌ saltillo
    "U+2000-206F,"   # Punctuation: dashes, quotes, ellipsis
    "U+20A6,U+20AC," # Naira, euro
    "U+2122,U+2190-21FF,U+2212,U+2215,U+2605,U+2606,U+FEFF,U+FFFD"  # arrows, stars
)

# (source file, output name, family, CSS weight, variable-axis limits or None)
FONTS = [
    ("Andika-Regular.ttf", "Andika-Regular", "Andika", "400", None),
    ("Andika-Medium.ttf", "Andika-Medium", "Andika", "500", None),
    ("Andika-SemiBold.ttf", "Andika-SemiBold", "Andika", "600", None),
    ("Andika-Bold.ttf", "Andika-Bold", "Andika", "700", None),
    ("NotoSans[wdth,wght].ttf", "NotoSans", "Noto Sans", "400 700", {"wght": (400, 700), "wdth": 100}),
    ("NotoSerif[wdth,wght].ttf", "NotoSerif", "Noto Serif", "400 600", {"wght": (400, 600), "wdth": 100}),
]

rules = []
for filename, name, family, weight, axes in FONTS:
    path = src / filename
    if not path.exists():
        print(f"skip {filename} (not in {src})")
        continue
    font = TTFont(path)
    if axes:
        font = instancer.instantiateVariableFont(font, axes)
        # Round-trip through bytes: subsetting the instancer's in-memory result
        # fails on lazily loaded tables.
        buf = io.BytesIO()
        font.save(buf)
        buf.seek(0)
        font = TTFont(buf)
    opts = subset.Options()
    opts.flavor = "woff2"
    # fontTools defaults: ccmp, locl, mark, mkmk, kern, liga, calt and the rest of
    # the standard set. Dropping "*" leaves out SIL's optional alternate shapes
    # (ss01..., cv..): about a third of Andika's size, none of them used here.
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.drop_tables += ["DSIG", "Silf", "Glat", "Gloc", "Feat", "Sill"]  # SIL Graphite tables: browsers use OpenType
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=subset.parse_unicodes(UNICODES))
    sub.subset(font)
    tmp = out / f"{name}.tmp.woff2"
    font.flavor = "woff2"
    font.save(tmp)
    digest = hashlib.sha256(tmp.read_bytes()).hexdigest()[:10]
    final = out / f"{name}-{digest}.woff2"
    for old in out.glob(f"{name}-*.woff2"):
        if old.name.count("-") == name.count("-") + 1:
            old.unlink()
    tmp.rename(final)
    print(f"{final.name}  {final.stat().st_size // 1024} KB")
    rules.append(
        f"@font-face {{\n  font-family: '{family}'; font-style: normal; font-weight: {weight}; font-display: swap;\n"
        f"  src: url(\"{final.name}\") format(\"woff2\");\n}}"
    )

print("\n" + "\n".join(rules))
