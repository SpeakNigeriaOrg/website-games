"""Subset the site's fonts for the answer pages: the letters English and Yorùbá need and nothing else.

    python3 tools/pages/fonts.py               (needs fonttools and brotli: pip install fonttools brotli)

Reads dev/games/fonts/*.woff2 (Andika and Noto Serif, SIL Open Font License: dev/games/fonts/OFL-*.txt), writes
dev/games/learn/_fonts/. A letter, its underdot and its tone mark stay in one file, so the font's own mark positioning
(mark, mkmk, ccmp) still applies. Add a language's letters to CHARS when it gets pages.
"""
import io, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / 'dev/games/fonts', ROOT / 'dev/games/learn/_fonts'
OUT.mkdir(parents=True, exist_ok=True)
CHARS = (
    ''.join(chr(c) for c in range(0x20, 0x7F))          # Basic Latin
    + '\u00a0\u00a9\u00b7\u00d7'                          # nbsp, copyright, middle dot, times
    + 'àáèéìíòóùúÀÁÈÉÌÍÒÓÙÚńŃǹǸḿḾ'                       # toned vowels and nasals, precomposed
    + 'ẹọṣẸỌṢ'                                           # underdotted letters
    + '\u0300\u0301\u0304\u0323'                          # combining grave, acute, macron, dot below
    + '\u2013\u2014\u2018\u2019\u201c\u201d\u2026\u2192\u2190\u20a6'  # dashes, quotes, ellipsis, arrows, naira
)
FACES = [('Andika-Regular-c4d067fb25.woff2', 'andika-400.woff2'), ('Andika-Bold-a0123b8e5d.woff2', 'andika-700.woff2'),
         ('NotoSerif-0828f9d105.woff2', 'notoserif.woff2')]
for src, out in FACES:
    font = TTFont(SRC / src)
    opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl', 'calt']
    opts.name_IDs = [1, 2, 4, 6]; opts.notdef_outline = True; opts.hinting = False; opts.desubroutinize = True
    s = subset.Subsetter(opts); s.populate(text=CHARS); s.subset(font)
    buf = io.BytesIO(); font.flavor = 'woff2'; font.save(buf); (OUT / out).write_bytes(buf.getvalue())
    print(out, len(buf.getvalue()), 'bytes (from', (SRC / src).stat().st_size, ')')
