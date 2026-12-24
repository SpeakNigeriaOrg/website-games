"""Re-encode the speech clips as Opus and check by machine that the tone is not harmed.

  <tone venv>/bin/python tools/light/audio.py check  <src dir> <cache dir> [--every N]   # compare bitrates, write audio_check.json
  <tone venv>/bin/python tools/light/audio.py encode <src dir> <cache dir> --kbps 24     # encode every mp3, write audio.json
  <tone venv>/bin/python tools/light/audio.py tone   <src dir> <cache dir>               # per-syllable pitch, write audio_tone.json

Needs ffmpeg with libopus, and (for `check`) praat-parselmouth and numpy. Nothing is written into the source tree.

What `check` measures, clip by clip, between the MP3 as delivered today and each candidate (both decoded by ffmpeg to
48 kHz mono, the candidate shifted to the lag of best waveform correlation so codec delay is not counted as an error):
  f0 p50/p95   absolute pitch difference in cents over frames voiced in both (Praat autocorrelation, 10 ms step, 75-500 Hz)
  voicing      share of frames voiced in one and unvoiced in the other
  contour      the clip's own pitch shape: correlation of the two pitch tracks in semitones (for clips with >= 8 voiced frames)
  hnr          difference in mean harmonics-to-noise ratio in dB (breathy and creaky voice, which go with low tone,
               show up here and not in pitch)
  lag, dur     shift in ms and difference in decoded length in ms (syllable timings in the kit are in seconds of the clip)
`tone` asks the question that matters for a tone language, on the kit words whose syllables are located in the take
(naturalSyllables, alignStatus ok): is each SYLLABLE's pitch level the same, and is the step from one syllable to the
next the same? For each syllable the median pitch of its voiced frames is taken in the MP3 and in the candidate.
Reported: the difference per syllable in cents, the difference in each syllable-to-syllable step, and how many
exceed 50 and 100 cents (Yoruba's level tones sit roughly 200 to 400 cents apart in these recordings; see
content/melodies.json). A control row runs the same comparison between the MP3 and itself with noise 50 dB below
its level added: that is how much the pitch tracker moves when nothing about the voice has changed.

A candidate "passes" a clip when p95 <= 50 cents (a quarter of the smallest Yoruba tone step is about 50-100 cents),
voicing <= 5% and |hnr| <= 1.5 dB. These limits are engineering choices, not perceptual results: nobody listened.
The source is already MP3, so this is a transcode; the real encode should start from the processor's WAV.
"""
import hashlib, json, os, subprocess, sys
from multiprocessing import Pool

CANDIDATES = [('opus', 12), ('opus', 16), ('opus', 24), ('opus', 32), ('mp3', 48)]
SKIP = ('art_candidates', 'pond', 'videos', 'eq-listen', 'numbers')


def ff(args):
    return subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y'] + args, check=True, capture_output=True)


def enc_args(codec, kbps):
    if codec == 'opus':
        # full-band mono, 20 ms frames; "audio" rather than "voip" so the encoder does not high-pass or band-limit the voice
        return ['-ac', '1', '-c:a', 'libopus', '-b:a', f'{kbps}k', '-vbr', 'on', '-application', 'audio', '-frame_duration', '20']
    return ['-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k']


def key_of(path):
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()


def encode_one(job):
    src, cache, codec, kbps, ext = job
    k = key_of(src)
    d = os.path.join(cache, 'aud', k[:2], k)
    out = os.path.join(d, f'{codec}{kbps}.{ext}')
    if not os.path.exists(out):
        os.makedirs(d, exist_ok=True)
        ff(['-i', src] + enc_args(codec, kbps) + [out + '.tmp.' + ext])
        os.replace(out + '.tmp.' + ext, out)
    return src, out, os.path.getsize(src), os.path.getsize(out)


def mp3s(root):
    return sorted(os.path.join(dp, f) for dp, _, fs in os.walk(root) for f in fs if f.lower().endswith('.mp3')
                  and not any(s in os.path.relpath(dp, root).split(os.sep) for s in SKIP))


def decode(path):
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def compare(a, b):
    """a: reference samples, b: candidate. Returns the metrics dict."""
    import numpy as np, parselmouth
    n = min(len(a), len(b))
    # lag of best correlation within +-40 ms, on a decimated copy and then refined
    best, lag = -1e18, 0
    for L in range(-1920, 1921, 8):
        x, y = (a[L:n], b[:n - L]) if L >= 0 else (a[:n + L], b[-L:n])
        m = min(len(x), len(y))
        c = float(np.dot(x[:m:4], y[:m:4]))
        if c > best:
            best, lag = c, L
    x, y = (a[lag:], b) if lag >= 0 else (a, b[-lag:])
    m = min(len(x), len(y)); x, y = x[:m], y[:m]
    def track(s):
        snd = parselmouth.Sound(s, 48000)
        f0 = snd.to_pitch_ac(time_step=0.01, pitch_floor=75, pitch_ceiling=500).selected_array['frequency']
        try:
            h = snd.to_harmonicity_cc(time_step=0.01, minimum_pitch=75).values[0]
            h = float(np.mean(h[h > -100])) if (h > -100).any() else None
        except Exception:
            h = None
        return f0, h
    fa, ha = track(x); fb, hb = track(y)
    k = min(len(fa), len(fb)); fa, fb = fa[:k], fb[:k]
    va, vb = fa > 0, fb > 0
    both = va & vb
    out = {'lagMs': round(lag / 48, 2), 'durMs': round((len(b) - len(a)) / 48, 2), 'voiced': int(both.sum()),
           'voicing': round(float((va != vb).sum()) / max(1, int((va | vb).sum())), 4)}
    if both.sum() >= 3:
        cents = np.abs(1200 * np.log2(fb[both] / fa[both]))
        out.update(p50=round(float(np.percentile(cents, 50)), 2), p95=round(float(np.percentile(cents, 95)), 2), max=round(float(cents.max()), 1))
        if both.sum() >= 8:
            sa, sb = 12 * np.log2(fa[both]), 12 * np.log2(fb[both])
            out['contour'] = round(float(np.corrcoef(sa, sb)[0, 1]), 4) if sa.std() > 0.05 and sb.std() > 0.05 else None
    if ha is not None and hb is not None:
        out['hnr'] = round(hb - ha, 2)
    return out


def syllable_pitch(samples, spans):
    """Median F0 in Hz over each (start, end) span in seconds, or None when fewer than 3 voiced frames."""
    import numpy as np, parselmouth
    p = parselmouth.Sound(samples, 48000).to_pitch_ac(time_step=0.005, pitch_floor=75, pitch_ceiling=500)
    t, f = p.xs(), p.selected_array['frequency']
    out = []
    for a, b in spans:
        v = f[(t >= a) & (t <= b) & (f > 0)]
        out.append(float(np.median(v)) if len(v) >= 3 else None)
    return out


def tone_one(job):
    import numpy as np
    src, cache, spans = job
    ref = decode(src)
    base = syllable_pitch(ref, spans)
    rng = np.random.default_rng(1)
    noisy = ref + rng.standard_normal(len(ref)) * (np.sqrt(np.mean(ref ** 2)) * 10 ** (-50 / 20))
    row = {'control': syllable_pitch(noisy, spans)}
    for codec, kbps in CANDIDATES:
        _, out, _, _ = encode_one((src, cache, codec, kbps, 'webm' if codec == 'opus' else 'mp3'))
        row[f'{codec}{kbps}'] = syllable_pitch(decode(out), spans)
    return src, base, row


def check_one(job):
    src, cache = job
    ref = decode(src)
    row = {'src': src, 'bytes': os.path.getsize(src), 'seconds': round(len(ref) / 48000, 3), 'cand': {}}
    for codec, kbps in CANDIDATES:
        _, out, _, size = encode_one((src, cache, codec, kbps, 'webm' if codec == 'opus' else 'mp3'))
        m = compare(ref, decode(out)); m['bytes'] = size
        row['cand'][f'{codec}{kbps}'] = m
    return row


SYL_CENTS = 50
GUARD = 'pitch p95 <= 50 cents, pitch-shape correlation >= 0.95 (where measurable), voicing disagreement <= 10%, |HNR change| <= 1.5 dB; and, for kit words whose syllables are located (run `tone` before `encode`), no syllable level or step moved over 50 cents'


def guard(m):
    """True when the Opus encode of a clip is close enough to its MP3 to ship. Limits are engineering choices."""
    return m.get('p95', 0) <= 50 and (m.get('contour') is None or m['contour'] >= 0.95) and m['voicing'] <= 0.10 and abs(m.get('hnr', 0)) <= 1.5


def passes(m):
    return m.get('p95', 0) <= 50 and m['voicing'] <= 0.05 and abs(m.get('hnr', 0)) <= 1.5


if __name__ == '__main__':
    mode, root, cache = sys.argv[1:4]
    files = mp3s(root)
    if mode == 'tone':
        import numpy as np
        kit = json.load(open(os.path.join(root, 'content', 'content.json')))
        jobs = [(os.path.join(root, 'content', w['audio']), cache, [(x['startS'], x['endS']) for x in w['naturalSyllables']])
                for w in kit['words'] if w.get('audio') and w.get('alignStatus') == 'ok' and w.get('naturalSyllables')]
        with Pool(3) as pool:
            res = pool.map(tone_one, jobs, chunksize=4)
        # the same table again for only the clips the guard lets through as Opus (what actually ships)
        aj = os.path.join(cache, 'audio.json')
        shipped = {k for k, v in json.load(open(aj))['files'].items() if v['opus']} if os.path.exists(aj) else None
        summary = {}
        for c in ['control'] + [f'{a}{b}' for a, b in CANDIDATES] + (['shipped:control', 'shipped:opus24'] if shipped is not None else []):
            only = c.startswith('shipped:'); c0 = c
            c = c.split(':')[-1]
            level, step, lost = [], [], 0
            for src_, base, row in res:
                if only and os.path.relpath(src_, root) not in shipped: continue
                cand = row[c]
                cents = [1200 * np.log2(y / x) if x and y else None for x, y in zip(base, cand)]
                lost += sum(1 for x, y in zip(base, cand) if x and not y)
                level += [abs(v) for v in cents if v is not None]
                step += [abs((cents[i + 1]) - (cents[i])) for i in range(len(cents) - 1) if cents[i] is not None and cents[i + 1] is not None]
            q = lambda a, p: round(float(np.percentile(a, p)), 1)
            summary[c0] = {'syllables': len(level), 'unvoicedAfter': lost, 'level_median': q(level, 50), 'level_p95': q(level, 95), 'level_p99': q(level, 99), 'level_max': q(level, 100),
                          'level_over50': int(sum(v > 50 for v in level)), 'level_over100': int(sum(v > 100 for v in level)),
                          'steps': len(step), 'step_median': q(step, 50), 'step_p95': q(step, 95), 'step_p99': q(step, 99), 'step_over50': int(sum(v > 50 for v in step)), 'step_over100': int(sum(v > 100 for v in step))}
        # Added in review: the per-syllable guard. A clip whose Opus encode moves any located syllable's median pitch, or
        # any syllable-to-syllable step, by more than SYL_CENTS stays MP3 (`encode` reads this list). The whole-clip
        # guard cannot see these: one short low final syllable is a few frames of a clip's 95th percentile.
        moved = {}
        for codec, kbps in CANDIDATES:
            if codec != 'opus': continue
            c = f'{codec}{kbps}'; moved[c] = {}
            for src_, base, row in res:
                cents = [1200 * np.log2(y / x) if x and y else None for x, y in zip(base, row[c])]
                lv = [abs(v) for v in cents if v is not None]
                st = [abs(cents[i + 1] - cents[i]) for i in range(len(cents) - 1) if cents[i] is not None and cents[i + 1] is not None]
                lostv = any(x and not y for x, y in zip(base, row[c]))
                if lostv or max(lv + st, default=0) > SYL_CENTS:
                    moved[c][os.path.relpath(src_, root)] = {'cents': [None if v is None else round(float(v)) for v in cents], 'lostVoicing': bool(lostv)}
        json.dump({'words': len(res), 'summary': summary, 'sylCents': SYL_CENTS, 'syllableMoved': moved}, open(os.path.join(cache, 'audio_tone.json'), 'w'), indent=1)
        print(json.dumps({'words': len(res), 'summary': summary}, indent=1))
    elif mode == 'check':
        import numpy as np
        every = int(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 1
        files = files[::every]
        with Pool(3) as pool:
            rows = []
            for i, r in enumerate(pool.imap_unordered(check_one, [(f, cache) for f in files], chunksize=4)):
                r['src'] = os.path.relpath(r['src'], root); rows.append(r)
                if i % 100 == 0: print(f'{i + 1}/{len(files)}', flush=True)
        summary = {}
        for codec, kbps in CANDIDATES:
            c = f'{codec}{kbps}'; ms = [r['cand'][c] for r in rows]
            col = lambda k: [m[k] for m in ms if m.get(k) is not None]
            pc = lambda k, p: round(float(np.percentile(col(k), p)), 3) if col(k) else None
            summary[c] = {'clips': len(ms), 'bytes': sum(m['bytes'] for m in ms), 'pass': sum(passes(m) for m in ms), 'guardPass': sum(guard(m) for m in ms),
                          'p95_median': pc('p95', 50), 'p95_worst5pc': pc('p95', 95), 'p95_max': pc('p95', 100),
                          'p50_median': pc('p50', 50), 'voicing_median': pc('voicing', 50), 'voicing_worst5pc': pc('voicing', 95),
                          'contour_median': pc('contour', 50), 'contour_worst5pc': pc('contour', 5), 'contour_min': pc('contour', 0),
                          'hnr_median': pc('hnr', 50), 'hnr_abs_worst5pc': round(float(np.percentile(np.abs(col('hnr')), 95)), 3),
                          'lag_median': pc('lagMs', 50), 'lag_min': pc('lagMs', 0), 'lag_max': pc('lagMs', 100),
                          'dur_median': pc('durMs', 50), 'dur_max': pc('durMs', 100)}
        out = {'source': {'clips': len(rows), 'bytes': sum(r['bytes'] for r in rows), 'seconds': round(sum(r['seconds'] for r in rows), 1)},
               'limits': 'pass (an earlier, stricter count) = f0 p95 <= 50 cents, voicing disagreement <= 5%, |hnr| <= 1.5 dB; guardPass = the whole-clip guard that decides what ships: ' + GUARD, 'summary': summary, 'rows': rows}
        json.dump(out, open(os.path.join(cache, 'audio_check.json'), 'w'))
        print(json.dumps({'source': out['source'], 'summary': summary}, indent=1))
    else:
        kbps = int(sys.argv[sys.argv.index('--kbps') + 1])
        # The tone guard: a clip is shipped as Opus only when `check` found its Opus encode close to the MP3 (guard()).
        # Any other clip, and any clip `check` has not seen, stays MP3. Run `check` first.
        checked = {}
        cj = os.path.join(cache, 'audio_check.json')
        if os.path.exists(cj) and '--no-guard' not in sys.argv:
            checked = {r['src']: r['cand'].get(f'opus{kbps}') for r in json.load(open(cj))['rows']}
        tj = os.path.join(cache, 'audio_tone.json')
        syl = json.load(open(tj)).get('syllableMoved', {}).get(f'opus{kbps}', {}) if os.path.exists(tj) else {}
        res, kept = {}, 0
        with Pool(3) as pool:
            for src, out, a, b in pool.imap_unordered(encode_one, [(f, cache, 'opus', kbps, 'webm') for f in files], chunksize=8):
                rel = os.path.relpath(src, root)
                m = checked.get(rel)
                ok = '--no-guard' in sys.argv or (m is not None and guard(m) and rel not in syl)
                kept += ok
                res[rel] = {'opus': out if ok else None, 'mp3Bytes': a, 'opusBytes': b, 'guard': 'pass' if ok else ('fail: syllable' if m and guard(m) else 'fail' if m else 'unchecked')}
        json.dump({'kbps': kbps, 'guard': GUARD, 'files': res}, open(os.path.join(cache, 'audio.json'), 'w'), sort_keys=True)
        shipped = sum(v['opusBytes'] if v['opus'] else v['mp3Bytes'] for v in res.values())
        print(f'{len(res)} clips: {kept} as Opus {kbps}k, {len(res) - kept} stay MP3 (tone guard). MP3 {sum(v["mp3Bytes"] for v in res.values())} bytes -> shipped {shipped} bytes (all Opus would be {sum(v["opusBytes"] for v in res.values())})')
