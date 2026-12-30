# The two weights of Andika that the class slides use, with only the letters of Nigerian languages and of English: a third of the size.
#   uv run --with fonttools --with brotli python tools/slides/fonts.py
# The licence (OFL, fonts/OFL-Andika.txt) keeps the name Andika for the unchanged font, so the small one has a name of its own.
import pathlib
from fontTools import subset
from fontTools.ttLib import TTFont
G = pathlib.Path(__file__).parents[2] / 'dev/games'
R = lambda a, b: range(a, b + 1)
KEEP = {*R(0x20, 0x7E), *R(0xA0, 0x17F), 0x186, 0x187, 0x188, 0x189, 0x18A, 0x18E, 0x190, 0x198, 0x199, 0x19D, 0x1B3, 0x1B4, 0x1DD, 0x1F8, 0x1F9, *R(0x1CD, 0x1D4), 0x253, 0x254, 0x256, 0x257, 0x259, 0x25B, 0x272, 0x2BC, 0x2BB, *R(0x300, 0x304), 0x308, 0x30C, 0x323, 0x329, 0x32D, 0x331, *R(0x1E00, 0x1EFF), *R(0x2010, 0x2015), *R(0x2018, 0x201E), 0x2022, 0x2026, 0x2032, 0x2033, 0x2039, 0x203A, 0x20A6, 0x20AC, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x2260, 0x2713}
for name in ('Regular', 'Bold'):
    src = next((G / 'fonts').glob(f'Andika-{name}-*.woff2')); f = TTFont(src); o = subset.Options(); o.layout_features = ['ccmp', 'mark', 'mkmk', 'kern', 'liga']; o.hinting = False; o.flavor = 'woff2'; o.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]
    s = subset.Subsetter(o); s.populate(unicodes=KEEP); s.subset(f)
    for r in f['name'].names:
        if r.nameID in (1, 3, 4, 6): r.string = 'ClassLetters' + ('' if r.nameID == 1 else '-' + name)
    f.flavor = 'woff2'; to = G / f'slides/fonts/class-{name.lower()}.woff2'; f.save(to); print(to.name, src.stat().st_size, '->', to.stat().st_size, len(f.getBestCmap()), 'letters')
