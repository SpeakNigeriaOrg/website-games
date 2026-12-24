"""python tests/test_check.py        a few seconds; needs numpy, torch, parselmouth and ffmpeg, but no models and no recordings.

The sounds are made here: buzzes at three pitches with gaps between them, not anybody's voice. The stand-in model reads tone straight off the
pitch the real feature code measured, so everything but the trained weights is exercised: decoding, features, in-place scoring, placing the
syllables, thresholds, the command itself. The last class checks the saved models themselves and is skipped where they aren't installed."""
import sys, pathlib, tempfile, unittest, wave, io, contextlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import check, judge, calibrate
from judge import *
REF = 150.; HZ = dict(H=190., M=150., L=118.); torch.set_num_threads(1)

def buzz(tones, path, lead=.15, vowel=.18, gap=.07):
    """one steady vowel-like buzz per tone; '|' is a longer gap"""
    rng = np.random.default_rng(0); out = [np.zeros(int(lead * R))]; at = []; t = lead
    for c in tones:
        if c == '|': out.append(np.zeros(int(.1 * R))); t += .1; continue
        n = int(vowel * R); k = np.arange(n) / R; y = sum(np.sin(2 * np.pi * HZ[c] * h * k) / h for h in range(1, 20)); r = int(.015 * R); e = np.ones(n); e[:r] = np.linspace(0, 1, r); e[-r:] = np.linspace(1, 0, r)
        at.append((t, t + vowel)); out += [y * e * .3, np.zeros(int(gap * R))]; t += vowel + gap
    x = np.concatenate(out + [np.zeros(int(lead * R))]); x = x + rng.normal(0, 1e-4, len(x))
    with wave.open(str(path), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    return at

def pitch_model(x):
    """[1, frames, 43] -> [1, frames / 2, K]: a voiced frame is any vowel, its tone the nearest of three pitches; an unvoiced one is blank"""
    f = x[0, ::2]; octave = f[:, 40] / 3; want = torch.tensor([np.log2(HZ[t] / REF) for t in 'HML'], dtype=torch.float32); s = torch.full((len(f), K), -6.); v = f[:, 41] > 0; s[~v, 0] = 6.
    for t in range(3): s[v, 1 + t::3] = (3 - 60 * (octave[v] - want[t]) ** 2)[:, None]
    return s.log_softmax(-1)[None]

T = dict(version=0, enrolled=['main'], word=dict(confirm=2., contradict=-2.), wordWithSlow=dict(confirm=2., contradict=-2.), sentence=dict(confirm=2., contradict=-2.), models={}, run='none')

class Synthetic(unittest.TestCase):
    def setUp(s):
        d = tempfile.TemporaryDirectory(); s.addCleanup(d.cleanup); s.d = pathlib.Path(d.name); s.c = check.Checker(T, lambda kind, text: ([pitch_model], True), {'main': dict(word=REF, slow=REF, sentence=REF)})
    def call(s, *a):
        o, e = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(o), contextlib.redirect_stderr(e): code = check.main([*map(str, a), '--thresholds', '-', '--json'], s.c)
        return code, json.loads(o.getvalue())['results'], o.getvalue()
    def test_right_word_is_confirmed_and_wrong_one_contradicted(s):
        buzz('LMH', s.d / 'w.wav'); code, r, _ = s.call(s.d / 'w.wav', '--text', 'àgadá', '--voice', 'main'); s.assertEqual((code, r[0]['verdict'], r[0]['judgedAs']), (0, 'confirmed', 'word'))
        code, r, _ = s.call(s.d / 'w.wav', '--text', 'ágadá', '--voice', 'main'); s.assertEqual((code, r[0]['verdict'], r[0]['words'][0]['heard']), (1, 'contradicted', 'LMH')); s.assertLess(r[0]['words'][0]['margin'], -2)
    def test_sentence_points_at_the_wrong_word_only(s):
        buzz('MH|H|L', s.d / 's.wav'); code, r, _ = s.call(s.d / 's.wav', '--text', 'Ajá ń sùn.', '--voice', 'main'); s.assertEqual((code, r[0]['verdict'], r[0]['judgedAs']), (0, 'confirmed', 'sentence'))
        code, r, _ = s.call(s.d / 's.wav', '--text', 'Ajá ń sún', '--voice', 'main'); s.assertEqual(code, 1); s.assertEqual([w['verdict'] for w in r[0]['words']], ['confirmed', 'confirmed', 'contradicted']); s.assertEqual(r[0]['words'][2]['heard'], 'L')
    def test_syllables_are_placed_inside_their_sounds(s):
        at = buzz('MH|H|L', s.d / 's.wav'); r = s.call(s.d / 's.wav', '--text', 'Ajá ń sùn', '--voice', 'main')[1]; got = [t for w in r[0]['words'] for t in w['at']]; s.assertEqual(len(got), 4)
        for t, (a, b) in zip(got, at): s.assertTrue(a - .03 <= t <= b + .03, (t, a, b))
    def test_a_voice_not_enrolled_is_neither_passed_nor_refused(s):
        buzz('LH', s.d / 'w.wav')
        for text in ('ìlú', 'ílù'): code, r, _ = s.call(s.d / 'w.wav', '--text', text, '--voice', 'second', '--ref-hz', REF); s.assertEqual((code, r[0]['verdict']), (0, 'unverified')); s.assertIn('margin', r[0]['words'][0])
    def test_slow_take_adds_its_evidence(s):
        buzz('LH', s.d / 'w.wav'); buzz('LH', s.d / 'slow.wav', vowel=.35, gap=.2); one = s.call(s.d / 'w.wav', '--text', 'ìlú', '--voice', 'main')[1][0]; two = s.call(s.d / 'w.wav', '--text', 'ìlú', '--voice', 'main', '--slow', s.d / 'slow.wav')[1][0]
        s.assertEqual(two['judgedAs'], 'wordWithSlow'); s.assertGreater(two['words'][0]['margin'], one['words'][0]['margin'])
    def test_folder_manifest_and_what_cannot_be_scored(s):
        buzz('LH', s.d / 'a.wav'); (s.d / 'a.txt').write_text('ìlú'); buzz('H', s.d / 'b.wav'); (s.d / 'c.wav').write_bytes(b'not audio'); (s.d / 'c.txt').write_text('ìlú'); code, r, _ = s.call(s.d, '--voice', 'main')
        s.assertEqual((code, [x['verdict'] for x in r]), (2, ['confirmed', 'not scored', 'not scored'])); s.assertEqual([x.get('why') for x in r][1:], ['no text given', 'the recording cannot be read'])
        (s.d / 'manifest.json').write_text(json.dumps([dict(audio='a.wav', text='ìlú 3', voice='main'), dict(audio='b.wav', text='ìgbàlódé ilé ìwé gíga jùlọ ní ìlú náà lónìí', voice='main')])); s.assertEqual([x['why'] for x in s.call(s.d)[1]], ['digits in the text: write them as words', 'too short for its text'])
    def test_same_input_same_bytes(s): buzz('MH|H|L', s.d / 's.wav'); a = ['--text', 'Ajá ń sùn', '--voice', 'main']; s.assertEqual(s.call(s.d / 's.wav', *a)[2], s.call(s.d / 's.wav', *a)[2])

class Pieces(unittest.TestCase):
    def test_decomposed_and_composed_spelling_read_the_same(s): s.assertEqual(labels(U.normalize('NFD', 'ọ̀pọ̀lọ́')), labels(U.normalize('NFC', 'ọ̀pọ̀lọ́'))); s.assertEqual([t for _, t in labels('ọ̀pọ̀lọ́')], [2, 2, 0])
    def test_in_place_agrees_with_whole_word_scoring(s):
        lp = torch.randn(30, K, generator=torch.Generator().manual_seed(1)).log_softmax(-1); l = labels('ìlú'); a, b = in_place([lp], [('ìlú', l)])[0], score([lp], l); s.assertEqual(set(a), set(b)); [s.assertAlmostEqual(a[k], b[k], 3) for k in a]
    def test_saved_model_comes_back_and_a_changed_one_is_refused(s):
        with tempfile.TemporaryDirectory() as d:
            home, check.HOME = check.HOME, pathlib.Path(d); s.addCleanup(setattr, check, 'HOME', home); torch.manual_seed(0); n = Net(); n.eval(); f = pathlib.Path(d) / 'm.pt'; torch.save(dict(sd=n.state_dict()), f); x = torch.randn(1, 40, 43); c = check.Checker(T, None, {})
            with torch.no_grad(): s.assertTrue(torch.equal(n(x), c.net(dict(file='m.pt', sha256=sha(f)))(x)))
            with s.assertRaises(SystemExit): check.Checker(T, None, {}).net(dict(file='m.pt', sha256='0' * 64))
    def test_thresholds_follow_the_policy(s):
        rng = np.random.default_rng(0); rows = [(i, (0,), {(0,): float(g), (1,): 0., (2,): -1.}) for i, g in enumerate(rng.normal(4, 2, 2000))]; t = calibrate.setting(rows); s.assertAlmostEqual(t['rates']['goodContradicted'], .03, 2) if t['contradict'] < 0 else s.assertLessEqual(t['rates']['goodContradicted'], .031); s.assertLessEqual(t['rates']['wrongConfirmed'], .0101)

FROZEN = HERE / 'thresholds.json'; frozen = json.loads(FROZEN.read_text()) if FROZEN.exists() else None
@unittest.skipUnless(frozen and all((HOME / m['file']).exists() for m in frozen['models']['sentence'] + frozen['models']['word']), 'the trained models are not installed here')
class Installed(unittest.TestCase):
    def test_models_are_the_ones_the_thresholds_were_set_with(s):
        for m in frozen['models']['sentence'] + frozen['models']['word']: s.assertEqual(sha(HOME / m['file']), m['sha256'], m['file'])
    def test_command_runs_with_them(s):
        with tempfile.TemporaryDirectory() as d:
            buzz('MH|H|L', d + '/s.wav'); o = io.StringIO()
            with contextlib.redirect_stdout(o): check.main([d + '/s.wav', '--text', 'Ajá ń sùn', '--voice', 'main', '--json'])
            s.assertEqual(len(json.loads(o.getvalue())['results'][0]['words']), 3)

if __name__ == '__main__': unittest.main()
