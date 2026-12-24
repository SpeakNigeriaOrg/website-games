// What every film of the series shares: small gestures, the captions, and the painted wall (a word, its picture, its voice as a line).
// A film's own shots file has its people, its places and its story; films.js lists the films.
import { EASED } from './stage.js';
import { fx } from './sound.js';
export const HAPPY = { mouth: 'beam', eN: 'happy', eF: 'happy' }, OPEN = { eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0 }, WIDE = { eN: 'wide', eF: 'wide', bN: 6, bF: 6 };
export const hop = (t, h = 22, ms = 150) => t.to(ms, { up: h }, 'out').to(ms, { up: 0 }, 'in');
export const wordCap = (w) => ({ yo: w.display }), fullCap = (w, en) => ({ yo: w.display, en: w.english, note: en }) /* the one meaning the picture shows, not the whole entry */;

// ---- the painted wall: the word, its picture and its voice as a line
export const INK = '#1b1210', FACE = "'Andika', sans-serif";
/** The word in paint. mark: how far each tone mark has come down onto its letter from above, 0..1 (one number, or one for each mark); the bare
 * letters are always there. */
export function lettering(w, x, y, size, mark = 1, col = INK) {
  g.font = `700 ${size}px ${FACE}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = col; const M = [mark].flat(), whole = M.every((m) => m >= 1); if (whole || w.bare === w.display) { g.fillText(whole ? w.display : w.bare, x, y); return; }
  // an i loses its dot under a mark, so it is drawn without one as soon as its mark is on the way
  const A = [...w.display.normalize('NFD')], at = A.flatMap((c, i) => (c === '\u0301' || c === '\u0300' ? [i] : [])).map((i, n) => i - 1 - n), under = [...w.bare]; at.forEach((i, n) => { if (under[i] === 'i' && (M[n] ?? M[0]) > 0) under[i] = 'ı'; }); g.fillText(under.join(''), x, y);
  at.forEach((i, n) => {
    const m = M[n] ?? M[0]; if (m <= 0) return; const v = under[i], left = g.measureText(w.bare.slice(0, i)).width, wide = g.measureText(v).width, top = y - g.measureText(v).actualBoundingBoxAscent - 1, up = (1 - EASED(m)) * size * .5;
    g.save(); g.beginPath(); g.rect(x + left - 2, top - size - up, wide + 4, size); g.clip(); g.fillStyle = up > .5 ? '#a33a2a' : col; g.fillText(w.display, x, y - up); g.restore();
  });
}
/** Semitones to a height, straight between the three painted lines and squeezed outside them, so that the voice stays on the board. */
const height = (v, L, y) => (v > L.high ? y.high - Math.min(20, (v - L.high) * 7) * (y.mid - y.high) / 51 : v > L.mid ? y.mid + (y.high - y.mid) * (v - L.mid) / (L.high - L.mid) : v > L.low ? y.low + (y.mid - y.low) * (v - L.low) / (L.low - L.mid) * -1 : y.low + Math.min(12, (L.low - v) * 7) * (y.low - y.mid) / 51);
/** The voice, drawn as it is measured. t: seconds into the word (from where the voice begins). The dot waits on the middle line. A word of
 * several syllables (w.parts: how many readings each has) is drawn as one stroke for each. */
export function voiceLine(w, L, y, x, wide, t, lit, k = 1) {
  const P = w.pitch.map(([s, v]) => [s - w.from, height(v, L, y)]), a = P[0][0], b = P.at(-1)[0], X = (s) => x + (s - a) / (b - a) * wide, done = P.filter(([s]) => s <= t), starts = new Set((w.parts ?? []).map((_, i, A) => A.slice(0, i).reduce((x, y) => x + y, 0))); let dot = null;
  if (t < a) { const u = EASED((t - a + .16) / .16); dot = [x, y.mid + (P[0][1] - y.mid) * u]; } else if (t < b) { const [s0, y0] = done.at(-1), [s1, y1] = P[done.length], u = (t - s0) / (s1 - s0); dot = [X(t), y0 + (y1 - y0) * u]; done.push([t, dot[1]]); } else dot = [X(b), P.at(-1)[1]];
  if (done.length > 1) { g.lineCap = g.lineJoin = 'round'; for (const [c, z] of [[INK, 15], [lit ? T.yellow : mix(T.yellow, T.white, .45), 9.5]]) { g.strokeStyle = c; g.lineWidth = z * k; g.beginPath(); done.forEach(([s, h], i) => (i && !starts.has(i) ? g.lineTo(X(s), h) : g.moveTo(X(s), h))); g.stroke(); } }
  for (const [c, r] of [[INK, 10.5], [T.red, 7.5]]) { g.fillStyle = c; g.beginPath(); g.arc(dot[0], dot[1], r * k, 0, 7); g.fill(); }
}
export function card(s, id, x, y, z, turn = 1) { // turn -1: its cloth back; 1: its picture
  on(x + 70 * z, y, 0, z * Math.max(.02, Math.abs(turn)), z, () => on(-70, 0, 0, 1, 1, () => { put(turn > 0 ? 'card' : 'cardback'); if (turn <= 0 || !id) return; g.save(); g.beginPath(); g.rect(10, 10, 121, 134); g.clip(); s.cards[id](); g.restore(); }));
}
export const label = (text, x, y, size, col = INK, align = 'center') => { g.font = `700 ${size}px ${FACE}`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(text, x, y); };
export const tag = (text, x) => { g.font = `700 24px ${FACE}`; const size = Math.min(24, 24 * 44 / g.measureText(text).width); g.fillStyle = BOARD; g.fillRect(x - 25, 270, 48, 34); label(text, x - 1, 296, size, CHALK); }; // over the middle line
/** When each tone mark comes: with the start of its own syllable, in seconds after the first. */
const marksAt = (w) => { if (!w.parts) return [0]; const S = []; let n = 0; for (const [i, k] of w.parts.entries()) { if (w.marked[i]) S.push(w.pitch[n][0] - w.pitch[0][0]); n += k; } return S; };
/** For a film whose pictures are made by cardPeople(s, ids) (it fills s.cards): wall(id, first, note, name), one word on the wall: heard and drawn, its mark arriving with it, then its picture, then heard again. first: the word already standing there. */
export const wallOf = (cardPeople) => (id, first, note, name) => ({ name, place: 'wall',
  plan(say, W) { const a = say(id, first ? 1.55 : 1.3), show = a.off + .3, b = say(id, Math.max(a.end + .1, show + 1)), dur = b.off + .85; return { voices: [a, b], show, dur, caps: [[first ? .55 : 0, dur, fullCap(W[id], note)]], stills: [[0, first ? 0 : .5], [a.on - .1, dur - .05]] }; },
  make(s) { cardPeople(s, [id, first].filter(Boolean)); }, act(s, c) { if (first) s.at(420, () => fx.flip()); s.at(c.show * 1000, () => fx.flip()); },
  draw(s, t) {
    const { W, L, show, voices: [a, b] } = s.c, w = W[id], o = first && W[first], v0 = w.pitch[0][0] - w.from; g.font = `700 100px ${FACE}`; const full = g.measureText(w.bare).width, size = full > 184 ? 100 * 172 / full : 100, x = 104 - full * size / 200, y = 134;
    if (o && t < .75) { const u = EASED((t - .4) / .3); lettering(o, x, y, size, o.bare === o.display ? 1 : .999 * (1 - u)); } else lettering(w, x, y, size, marksAt(w).map((m) => EASED((t - a.on - v0 - m) / .3)));
    const shown = Math.min(1, Math.max(-1, (t - show) / .13 - 1)), gone = o ? Math.min(1, Math.max(-1, 1 - (t - .4) / .13)) : -1; if (gone > -1) card(s, first, 206, 22, 1, gone); else card(s, id, 206, 22, 1, shown);
    if (shown > 0) label(w.english, 104, 178, 26, '#6d2a1f'); else if (o && t < .5) label(o.english, 104, 178, 26, '#6d2a1f');
    if (o) { voiceLine(o, L, LEVEL, 76, 84, 9, false); tag(o.display, 42); }
    const X = o ? 240 : 76, again = t >= b.on - .16 && t < b.off + .1; voiceLine(w, L, LEVEL, X, 84, again ? t - b.on : t - a.on, true); if (t > a.off) tag(w.display, X - 34);
  } });

export const CLOSING = 'Same letters, another tune, another word.';
/** The closing sign, once it has come down to y. */
export const signText = (y) => { label('Same letters, another tune,', 180, y + 36, 22); label('another word.', 180, y + 65, 22); };
