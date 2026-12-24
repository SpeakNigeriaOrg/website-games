// What can be cooked: the kit's recorded syllables as consonant x vowel x tone, and trays in which every mix is a real recording.
export const VOWELS = ['a', 'e', 'ẹ', 'i', 'o', 'ọ', 'u'], TONES = ['low', 'mid', 'high'];
const MARK = { low: '\u0300', mid: '', high: '\u0301' };
export const write = (c, v, t) => (c + v + MARK[t]).normalize('NFC');
// sounds a learner mixes up, nearest first
const NEAR = { e: 'ẹ', 'ẹ': 'e', o: 'ọ', 'ọ': 'o', s: 'ṣ', 'ṣ': 's', b: 'gb p', gb: 'b g p k', p: 'b gb k', k: 'g p', g: 'k gb', d: 't', t: 'd', m: 'n', n: 'm l', l: 'n r', r: 'l', f: 's b', j: 'ṣ y d', y: 'j w', w: 'y', h: 'w f', i: 'e u', u: 'i o', a: 'ẹ ọ' };
export function pantry(syllables) {
  const has = new Map(); // 'b|a' -> { low, mid, high }
  for (const s of syllables) { const m = /^(gb|[bdfghjklmnprstwyṣ])([aeẹioọu])$/.exec(s.base.normalize('NFC')); if (!m || !s.canonical?.audio || s.canonical.siblingOutlier) continue; const k = m[1] + '|' + m[2]; if (!has.has(k)) has.set(k, {}); has.get(k)[s.tone] = { audio: 'content/' + s.canonical.audio, clear: s.canonical.toneClear === true, text: s.syllable, c: m[1], v: m[2], tone: s.tone }; }
  const at = (c, v) => has.get(c + '|' + v), all = [...has.values()].flatMap((o) => Object.values(o)), cons = [...new Set(all.map((x) => x.c))];
  /** The recording for a mix, in the wanted tone or the nearest there is. */
  const mix = (c, v, tone) => { const o = at(c, v); if (!o) return null; const i = TONES.indexOf(tone); return o[tone] ?? [...TONES].sort((a, b) => Math.abs(TONES.indexOf(a) - i) - Math.abs(TONES.indexOf(b) - i)).map((t) => o[t]).find(Boolean); };
  /** A tray of nc consonants and nv vowels round a target. close: choose sounds that are easily confused; tones: every mix must have all the tones offered. */
  function tray(x, { nc, nv, close, tones = null }) {
    const ok = (c, v) => (tones ? tones.every((t) => at(c, v)?.[t]) : !!at(c, v)), rank = (me, list) => { const near = (NEAR[me] || '').split(' '); return list.filter((q) => q !== me).map((q) => [q, near.includes(q) ? near.indexOf(q) : 5 + Math.random() * 4]).sort((a, b) => (close ? a[1] - b[1] : b[1] - a[1])).map((q) => q[0]); };
    if (!ok(x.c, x.v)) return null; const cs = [x.c], vs = [x.v], C = rank(x.c, cons), V = rank(x.v, VOWELS); let more = true;
    while (more && (cs.length < nc || vs.length < nv)) { more = false; if (vs.length < nv) { const v = V.find((q) => !vs.includes(q) && cs.every((c) => ok(c, q))); if (v) { vs.push(v); more = true; } } if (cs.length < nc) { const c = C.find((q) => !cs.includes(q) && vs.every((v) => ok(q, v))); if (c) { cs.push(c); more = true; } } }
    return cs.length + vs.length >= 3 && cs.length > 1 ? { cs, vs, tones } : null;
  }
  return { all, at, mix, tray };
}
