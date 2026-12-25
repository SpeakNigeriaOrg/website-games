// Everything heard. Nobody has recorded these five words yet, so there is no voice here and none is imitated: the tune is played on a talking drum
// (the same three heights as Talking Drum and Tone Run: low, middle and high, a fourth apart), and the drum sings on between strokes, sliding from
// one height to the next as its cords are squeezed. A soft low note underneath stays on the middle, so that "low" and "high" have something to be
// low and high against: without it a word that is low all through would sound just like one that is middle all through.
import { audio, sfx } from '../engine/engine.js';
const ctx = audio.ctx, out = audio.bus.speech, MIDDLE = 262, SEMIS = { L: -5, M: 0, H: 5 };
export const hz = (t) => MIDDLE * 2 ** (SEMIS[t] / 12), BEAT = .27;
export const heard = []; let clock = () => 0;
export const keepTime = (fn) => { clock = fn; };
const note = (what, more) => { heard.push({ t: +clock().toFixed(2), what, ...more }); if (heard.length > 4000) heard.shift(); };
const noise = ctx.createBuffer(1, ctx.sampleRate * .1, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
const skin = (at, vol) => { for (const [f, q, a, len] of [[2100, .9, .5, .014], [520, 1.2, .55, .035]]) { const n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), v = ctx.createGain(); n.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; v.gain.setValueAtTime(a * vol, at); v.gain.exponentialRampToValueAtTime(.001, at + len); n.connect(b).connect(v).connect(out); n.start(at, 0, .06); } };
/** The drum's own note: struck, then held. until: when the next stroke comes. */
let ringing = [];
const stop = () => { for (const g of ringing) { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, .012); } ringing = []; };
function ring(tones, at, beat, vol, size = 1) {
  const g = ctx.createGain(), end = at + tones.length * beat + .28; g.connect(out); ringing.push(g); g.gain.setValueAtTime(0, at);
  tones.forEach((t, i) => { const a = at + i * beat; g.gain.linearRampToValueAtTime(.5 * vol, a + .006); g.gain.exponentialRampToValueAtTime(.2 * vol, a + beat * .85); skin(a, vol); }); g.gain.exponentialRampToValueAtTime(.0008, end);
  for (const [m, a, type] of [[1, 1, 'sine'], [2, .34, 'sine'], [3.01, .1, 'triangle']]) { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; v.gain.value = a; tones.forEach((t, i) => { const s = at + i * beat, f = hz(t) * m * size; if (!i) { o.frequency.setValueAtTime(f * 1.1, s); o.frequency.exponentialRampToValueAtTime(f, s + .03); } else { o.frequency.setValueAtTime(hz(tones[i - 1]) * m * size, s - .02); o.frequency.exponentialRampToValueAtTime(f, s + .05); } }); o.connect(v).connect(g); o.start(at); o.stop(end + .02); }
}
const home = (at, len, vol = .1, size = 1) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = MIDDLE / 2 * size; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .05); g.gain.setValueAtTime(vol, at + len * .7); g.gain.exponentialRampToValueAtTime(.0005, at + len); o.connect(g).connect(out); ringing.push(g); o.start(at); o.stop(at + len + .02); };
/** One note, as it is moved. */
export function touch(t) { note('note', { tone: t }); stop(); ring([t], ctx.currentTime, .16, .7); }
/** A whole tune. why: 'sing', 'hint' or 'drummer'. size: another drum, deeper (under 1) or smaller, whose low, middle and high keep their distance from each other, as they do
 * from one person's voice to the next. beat: how fast. wait: seconds from now. */
export function tune(tones, why = 'sing', { size = 1, beat = BEAT, wait = 0 } = {}) { note('tune', { tune: tones, why, size }); if (!wait) stop(); const at = ctx.currentTime + .01 + wait; home(at, 3 * beat + .3, .1, size); ring([...tones], at, beat, why === 'hint' ? .75 : 1, size); }

const tone = (f, len, type, vol, slide, wait = 0) => (wait ? setTimeout(() => sfx._tone(f, len, type, vol, slide), wait) : sfx._tone(f, len, type, vol, slide)), hiss = (len, vol, a, b, wait = 0) => (wait ? setTimeout(() => sfx._noise(len, vol, a, b), wait) : sfx._noise(len, vol, a, b));
const FX = {
  flood() { hiss(1.7, .42, 260, 2600); hiss(1.6, .3, 3200, 240, 700); tone(120, .9, 'sine', .14, .6); for (let i = 0; i < 6; i++) tone(300 + i * 60, .1, 'sine', .07, 1.7, 700 + i * 150); },
  held() { tone(80, .35, 'sine', .4, .6); hiss(.9, .35, 3600, 300); for (const w of [0, 80, 170]) tone(210 - w * .3, .09, 'square', .05, .7, w); },
  picket(i) { tone(300 + i * 16, .06, 'square', .06, .6); hiss(.03, .14, 2600, 700); },
  rod() { tone(240, .5, 'sawtooth', .06, 2.4); for (let i = 0; i < 5; i++) tone(620 + (i % 2) * 120, .09, 'triangle', .08 - i * .012, 1, 160 + i * 80); },
  rumble() { hiss(1.4, .3, 190, 60); },
  zap() { hiss(.2, .5, 7000, 900); tone(1500, .18, 'sawtooth', .07, .1); hiss(1.8, .42, 420, 60, 120); tone(70, .8, 'sine', .3, .5, 120); },
  lights() { [659, 784, 988, 1319].forEach((f, i) => tone(f, .16, 'triangle', .09, 1, i * 60)); },
  jump() { tone(200, .3, 'sine', .12, 2.2); }, land() { tone(90, .22, 'sine', .4, .5); hiss(.14, .22, 900, 150); },
  heave(n) { tone(110 + n * 20, .55, 'sawtooth', .05, 1.9); [392, 523, 659, 784].forEach((f, i) => tone(f * (1 + n * .12), .18, 'triangle', .11, 1, 420 + i * 80)); },
  bell() { for (const w of [0, 150]) { tone(1180, .5, 'sine', .12, 1, w); tone(1180 * 2.76, .3, 'sine', .045, 1, w); } },
  bid(n) { tone(440 * 2 ** (n / 12), .13, 'square', .05); tone(660 * 2 ** (n / 12), .18, 'triangle', .13, 1, 90); }, glum() { tone(330, .22, 'triangle', .11, .8); tone(247, .4, 'triangle', .11, .75, 200); },
  knock() { tone(190, .07, 'square', .12, .5); hiss(.05, .3, 1800, 400); }, bleat() { for (let i = 0; i < 5; i++) tone(470 - i * 14, .06, 'sawtooth', .035, .93, i * 62); }, hop() { tone(330, .09, 'sine', .07, 1.5); }, splash() { sfx._noise(.4, .2, 2600, 300); }, fall() { for (let i = 0; i < 4; i++) tone(260 - i * 30, .08, 'square', .06, .6, i * 70); },
  shutter() { hiss(.03, .3, 6000, 3000); hiss(.05, .22, 3000, 900, 70); [784, 1175].forEach((f, i) => tone(f, .16, 'triangle', .08, 1, 150 + i * 90)); },
  good() { sfx.cheer(); }, all() { sfx.win(); }, soft() { sfx.soft(); }, paddle() { hiss(.3, .14, 900, 300); hiss(.3, .14, 900, 300, 420); },
};
export function fx(name, n) { note(name); FX[name](n); }
