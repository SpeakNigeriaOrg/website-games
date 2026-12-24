"""Where everything that is not in git lives. One setting: TONECHECK_HOME (default ~/Dev/tonecheck-models).

  base/       b1.pt b2.pt        trained on open recordings only; they judge sentences
  adapted/    <run>/*.pt         the same two, adapted to our single words, five folds each; manifest.json beside them
  features/   *.pkl              prepared pitch and spectra (slow to rebuild)
  audio/raw/                     recordings as captured (export_raw.mjs)
  runs/                          results of experiments
  voices.json                    {"<voice label>": "main" | "second" | ...}: the only place a label meets a role
  corpora/                       downloaded open recordings (OpenSLR 86, FLEURS, BibleTTS), only needed to retrain base/"""
import os, json, hashlib, pathlib
HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parent.parent
KIT = REPO / 'dev/games/content'
HOME = pathlib.Path(os.environ.get('TONECHECK_HOME', pathlib.Path.home() / 'Dev/tonecheck-models')).expanduser().resolve()
BASE, ADAPTED, FEATURES, RAW, RUNS, CORPORA, PRIVATE = (HOME / p for p in ('base', 'adapted', 'features', 'audio/raw', 'runs', 'corpora', 'private'))
if HOME == REPO or REPO in HOME.parents: raise SystemExit('TONECHECK_HOME must be outside the repository')
THREADS = int(os.environ.get('TONECHECK_THREADS', '3'))

def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()

def voices():
    f = HOME / 'voices.json'
    return json.loads(f.read_text()) if f.exists() else {}

def ensure(*dirs):
    for d in dirs: d.mkdir(parents=True, exist_ok=True)
