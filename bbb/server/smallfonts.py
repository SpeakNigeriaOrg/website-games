# BigBlueButton's page asks for eight weights of its font at once, 1.1 MB. Here they keep the letters of European and Nigerian languages and are packed as woff2 (browsers look at the contents, not at the ending of the name).
# The original stays beside each as <name>.whole; an update of BigBlueButton brings a new original, and this makes it small again.
import pathlib, shutil, sys
from fontTools import subset
from fontTools.ttLib import TTFont
KEEP = [*range(0x20, 0x7F), *range(0xA0, 0x250), 0x253, 0x254, 0x257, 0x25B, 0x2BC, *range(0x300, 0x334), *range(0x1E00, 0x1F00), *range(0x2010, 0x2050), 0x20A6, 0x20AC, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212]
for f in sorted(pathlib.Path(sys.argv[1]).glob('*.woff')):
    if f.read_bytes()[:4] == b'wOF2': continue
    whole = f.with_name(f.name + '.whole'); shutil.copy2(f, whole); t = TTFont(whole)
    o = subset.Options(); o.layout_features = ['ccmp', 'mark', 'mkmk', 'kern', 'liga', 'locl']; o.hinting = False; s = subset.Subsetter(o); s.populate(unicodes=KEEP); s.subset(t)
    for r in t['name'].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = 'ClassPage-' + f.stem.split('-')[-1]
    t.flavor = 'woff2'; new = f.with_name(f.name + '.new'); t.save(new); shutil.copymode(whole, new); new.replace(f); print(f.name, whole.stat().st_size, '->', f.stat().st_size)
