// The two shots that end every film with one pair of words: both words on their boards, and the closing sign.
import { put1 } from './stage.js';
import { fx } from './sound.js';
import { FACE, card, fullCap, label, lettering, signText, voiceLine } from './parts.js';
/** Both words, one under the other, each said once more. cards(s, ids) makes their pictures. */
export const pairOf = (ids, cards) => ({ name: 'Both words', place: 'two',
  plan(say, W) { const voices = []; let t = 1; for (const id of ids) { const a = say(id, t); voices.push(a); t = Math.max(a.end + .1, a.off + 1.2); } const dur = voices.at(-1).off + 1.4; return { voices, dur, caps: voices.map((v, i) => [i ? v.on - .15 : 0, voices[i + 1] ? voices[i + 1].on - .15 : dur, fullCap(W[v.id])]), stills: voices.map((v, i) => [i ? v.on - .15 : 0, v.off - .02]) }; },
  make(s) { cards(s, ids); },
  draw(s, t) {
    const { W, L, voices } = s.c; voices.forEach((v, i) => {
      const y = ROWS[i], w = W[v.id], lit = t >= v.on - .15 && t < (voices[i + 1]?.on ?? 1e9) - .15, up = lit ? Math.sin(Math.min(1, Math.max(0, (t - v.on + .15) / .3)) * 3.1416) * 4 : 0; if (lit) { g.strokeStyle = T.red; g.lineWidth = 6; g.strokeRect(5, y + 1, 350, 178); }
      card(s, v.id, 14, y + 12 - up, 1); g.font = `700 60px ${FACE}`; const wide = g.measureText(w.display).width; lettering(w, 254 - wide / 2, y + 56, 60); label(w.english, 254, y + 84, 21, '#6d2a1f');
      voiceLine(w, L, { high: y + 114, mid: y + 135, low: y + 156 }, 206, 96, t < v.on - .16 || t > v.off + .1 ? 9 : t - v.on, lit, .7);
    });
  } });
/** Puts the closing sign in a shot: it comes down by itself; s.drawSign() paints it. */
export function signDown(s) { const a = s.thing('sign', 16, Math.min(-110, Y0 - 100)); a.t.hold(200).to(420, { y: 6 }); s.at(420, () => fx.soft()); s.drawSign = () => { put1(a); signText(a.t.p.y); }; }
