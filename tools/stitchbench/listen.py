"""Writes out/listen.html from out/results.json: each frame's stitched examples next to a whole natural recording.   python listen.py"""
import html, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); R = json.load(open(os.path.join(HERE, 'out/results.json'), encoding='utf-8')); e = html.escape
VERDICT = json.load(open(os.path.join(HERE, 'verdicts.json'), encoding='utf-8'))
def player(f): return f'<span class="pl"><audio controls preload="metadata" src="{e(f)}" onerror="this.parentNode.className=\'pl gone\'"></audio><span class="miss">Sound file not here. The wav files are not committed: run bench.py to make them.</span></span>'
def tones(written, heard):
    if not written or not heard: return ''
    return ''.join(f'<span class="{"ok" if a == b else "no"}">{b}</span>' for a, b in zip(written, heard))
out = ['''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Stitch bench: listen</title><style>
body{font:16px/1.5 system-ui,sans-serif;margin:0;background:#f6f3ee;color:#1d1b18}main{max-width:860px;margin:0 auto;padding:20px 16px 60px}
h1{font-size:1.5rem;margin:.2em 0}h2{font-size:1.15rem;margin:1.6em 0 .2em}p{margin:.4em 0}.v{display:inline-block;padding:2px 10px;border-radius:99px;font-weight:600;font-size:.85rem;color:#fff}
.as{background:#1f7a4d}.ctx{background:#b26a00}.whole{background:#a3302b}.card{background:#fff;border-radius:12px;padding:12px 14px;margin:10px 0;box-shadow:0 1px 3px #0002}
.yo{font-size:1.25rem;font-weight:600}.row{display:grid;grid-template-columns:92px 1fr;gap:6px 10px;align-items:center;margin-top:6px}.lab{font-size:.8rem;color:#5b564e}
audio{width:100%;height:36px}.m{font-size:.82rem;color:#5b564e}.ok{color:#1f7a4d}.no{color:#a3302b;font-weight:700;text-decoration:underline}.tn{font-family:ui-monospace,monospace;letter-spacing:.12em}
.pl{display:block;min-width:0}.miss{display:none;font-size:.82rem;color:#a3302b}.gone audio{display:none}.gone .miss{display:block}.warn{display:inline-block;margin-top:4px;padding:1px 8px;border-radius:6px;background:#fbe9e7;color:#a3302b;font-size:.8rem;font-weight:600}
table{border-collapse:collapse;font-size:.85rem;margin:8px 0;width:100%}td,th{border-bottom:1px solid #e3ded5;padding:4px 6px;text-align:right}td:first-child,th:first-child{text-align:left}.scroll{overflow-x:auto}small{color:#5b564e}</style><main><h1>Stitch bench: listen</h1>
<p>Each card is one sentence built from single-word recordings exactly as the games build them, and under it a whole natural recording of the same or the nearest sentence where the project has one. Nobody fluent has judged any of this; the notes are measurements.</p>
<p class="m">Tone letters: H high, M mid, L low, as the tone model reads each syllable; a red underlined letter differs from the spelling. The model is right about 78% of the time on natural sentences, so one red letter proves nothing.</p>''']
for f in R['frames']:
    v = VERDICT.get(f['key'], {})
    out.append(f'<h2>{e(f["frame"])} <span class="v {e(v.get("class", ""))}">{e(v.get("verdict", ""))}</span></h2><p>{e(v.get("why", ""))}</p>'
               f'<p class="m">Sensible combinations: {f["sensible"]}; all words in the main voice: {f["sameVoice"]}; and all with measured cut points: {f["sameVoiceAligned"]}. '
               f'Stitched pace {f["rateStitched"]} syllables a second (natural sentences: {R["rate"]["naturalSylPerS"][1]}).</p>')
    for h in f['heard']:
        wrong = '<div><span class="warn">Wrong form on purpose: the low take where speech has the verb mid. Not for children.</span></div>' if f['key'] == '8b_V_obj_low' else ''
        out.append(f'<div class="card"><div class="yo">{e(h["text"])}</div>{wrong}<div class="row"><span class="lab">stitched<br>{h["seconds"]} s</span>{player(h["file"])}</div>'
                   f'<div class="m">voices: {e(", ".join(h["voices"]))}{"" if h["allAligned"] else "; a word has no measured cut points, so its whole clip plays"} · model reads <span class="tn">{tones(h["tones"], h["modelHears"])}</span></div>')
        if h.get('naturalFile'):
            out.append(f'<div class="row"><span class="lab">natural<br>{h["naturalSeconds"]} s</span>{player(h["naturalFile"])}</div><div class="m">{e(h["naturalText"])} · model reads <span class="tn">{tones(h["naturalTones"], h["naturalModelHears"])}</span></div>')
        else: out.append('<div class="m">No whole natural recording of this sentence or a near one exists yet.</div>')
        out.append('</div>')
out.append('<h2>A fix tried: the opening cut from one natural sentence, plus one single word</h2><p>The first two words were cut out of one whole recording and joined to a single-word take, then compared with a different whole recording that begins the same way. Ten were chosen by hand and can be heard below.</p>')
A = R.get('chunkAutoSummary')
if A:
    row = lambda name, v: (f'<tr><td>{e(name)}</td><td>{v["trials"]}</td><td>{v["chunkStepAbsDiff"]} / {v["kitStepAbsDiff"]}<br><small>closer in {v["openingCloserOnStep"]} of {v["n"]}</small></td>'
                           f'<td>{v["chunkGapRatio"]} / {v["kitGapRatio"]}</td><td>{round(100 * v["wordReadAsWritten"]["opening"])}% / {round(100 * v["wordReadAsWritten"]["plain"])}%</td></tr>')
    hand = R['chunkSummary']
    out.append(f'<p>Then the same trial was run on every opening the example sentences allow ({A["all"]["trials"]} trials, {len(A["byOpening"])} openings). It fixes the timing. It helps the pitch less than the ten hand-picked trials suggested, and the tone model reads the added word no better than in a plain stitch. Floor for the pitch step: {R["floors"][1]["stepAbsDiffMedian"]} semitones (same voice, same two words, two sentences).</p>'
               '<p class="m">In each cell: opening + word / plain word-by-word stitch.</p><div class="scroll"><table><tr><th>Trials</th><th>n</th><th>Pitch step off by (semitones)</th><th>Join length &times; natural</th><th>Added word read as written</th></tr>'
               + row('The ten chosen by hand', hand) + row('Every opening the examples allow', A['all'])
               + ''.join(row(o, v) for o, v in sorted(A['byOpening'].items(), key=lambda kv: -kv[1]['trials']) if v['n'] >= 6) + '</table></div>')
for c in R.get('chunks', []):
    out.append(f'<div class="card"><div class="yo">{e(c["says"])}</div><div class="row"><span class="lab">opening + word<br>{c["seconds"]} s</span>{player(c["file"])}</div>'
               f'<div class="m">opening cut from: {e(c["chunkFrom"])} · compare with the natural: {e(c["natural"])} · plain word-by-word stitch would take {c["kitSeconds"]} s · model reads <span class="tn">{tones(c["written"], c["chunkTones"])}</span></div></div>')
out.append('<p><small>Sentences marked natural are the project\'s own recordings. Sound files in this folder are not committed (see .gitignore).</small></p></main></html>')
open(os.path.join(HERE, 'out/listen.html'), 'w', encoding='utf-8').write('\n'.join(out)); print('wrote out/listen.html')
