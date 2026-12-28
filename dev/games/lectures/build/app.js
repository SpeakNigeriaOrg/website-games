// A word being built, for a lecture: it plays by itself from beginning to end.
//   ?w=fire      which film (FILMS in words.js)
// Each piece comes with its picture and its voice. Then the pictures come together, the letters close up, those that are lost fall, and what is left is the new word.
// Colour shows which piece a letter came from. window.__film is what tools/film/export.mjs asks for.
import { audio } from '../../engine/engine.js';
import { media } from '../../engine/media.js';
import { usable } from '../../engine/recording.js';
import { T, line, mix, paint, reseed, use } from '../../artkit/core.js';
import { FILMS, letters, load, match } from './words.js';
import { PIC, at, beat, cast, fire, hunger, pen, person, smoke, step, swat, yard, own } from './pictures.js';
const NAME = new URLSearchParams(location.search).get('w') ?? 'fire', film = FILMS[NAME]; if (!film) throw new Error('no such film: ' + NAME);
const W = 1280, H = 720, G = 446, MID = W / 2, cv = document.getElementById('c'), x = cv.getContext('2d'), INK = '#211c1b', COL = [T.red, T.blue, T.green], ctx = audio.ctx;
const json = (f) => fetch(new URL(f, import.meta.url)).then((r) => r.json()), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), io = (v) => { v = clamp(v); return v * v * (3 - 2 * v); }, part = (u, a, b) => clamp((u - a) / (b - a)), back = (v) => { v = clamp(v) - 1; return 1 + v * v * (2.7 * v + 1.7); }, mixn = (a, b, t) => a + (b - a) * t;
const lex = await load(json, usable, media); await Promise.all([document.fonts.load('700 30px Andika', 'ẹọṣáà'), document.fonts.load('400 30px Andika', 'ẹọṣáà')]);

// ---- sound: recordings, or a stretch of one, and three small noises
const buf = new Map(), fetchBuf = async (u) => { if (u && !buf.has(u)) { buf.set(u, null); buf.set(u, await ctx.decodeAudioData(await (await fetch(u)).arrayBuffer())); } };
const cues = [], heard = (t, f) => cues.push({ t, f });
const voice = (w) => (T0) => { const b = buf.get(w.url); if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(), [a, z] = w.cut ?? [0, b.duration]; s.buffer = b; s.connect(g).connect(ctx.destination); g.gain.setValueAtTime(0, T0); g.gain.linearRampToValueAtTime(1, T0 + .012); g.gain.setValueAtTime(1, T0 + z - a - .03); g.gain.linearRampToValueAtTime(0, T0 + z - a); s.start(T0, a, z - a); };
const noise = (len, vol, freq) => (T0) => { const n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(ctx.destination); s.start(T0); };
const thwack = noise(.09, .5, 900), hiss = noise(.9, .09, 6000), puff = noise(.16, .16, 700);
const say = (t, w) => { if (w.url) heard(t, voice(w)); }, long = (w) => (w.url ? (w.cut ? w.cut[1] - w.cut[0] : buf.get(w.url).duration) : .7);

// ---- letters
const F = (z, b = 700) => `${b} ${z}px Andika`, wide = (s, z, b) => { x.font = F(z, b); return x.measureText(s).width; };
const text = (s, X, Y, z, col = INK, a = 1, b = 700) => { if (a <= 0) return; x.save(); x.globalAlpha = a; x.font = F(z, b); x.textAlign = 'center'; x.fillStyle = col; x.fillText(s, X, Y); x.restore(); };
const spread = (s, z) => { const L = letters(s), all = wide(s, z); return L.map((ch, i) => ({ ch, x: wide(L.slice(0, i).join(''), z) + wide(ch, z) / 2 - all / 2 })); };
const YW = 560, YG = 618, YL = 672, Z = 96;

// ---- the wall behind, painted once
let bg = null; const backdrop = (k) => { bg = document.createElement('canvas'); bg.width = Math.round(W * k); bg.height = Math.round(H * k); const c = bg.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); use(c); reseed(12); const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]]; paint(box(-20, -20, W + 20, G + 10), '#e8d3a4', { dir: 88, bw: 30, coat: .35 }); paint(box(-20, G - 24, W + 20, G + 20), mix(T.earth, T.white, .3), { dir: 1, bw: 12 }); line([[-10, G - 24], [W / 2, G - 25], [W + 10, G - 24]], '#5c4636', 3, { even: 1 }); c.fillStyle = '#fbf4e2'; c.fillRect(0, G + 14, W, H); line([[-10, G + 14], [W / 2, G + 15], [W + 10, G + 14]], INK, 4, { even: 1 }); };

// ---- the pictures coming together. u: 0 to 1; t: seconds; X: where each stood; k: their keys; to: what they make
const pic = (k, X, t, s = 1, o = {}, y = 0) => at(X, G - 6 + y, s, o.r ?? 0, () => PIC[k](t, o));
const burst = (X, u, r = 170) => { if (u <= 0 || u >= 1) return; x.save(); x.globalAlpha = 1 - u; x.strokeStyle = '#fbf4e2'; x.lineWidth = 9 * (1 - u) + 2; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, p = r * (.55 + .6 * io(u)), q = p + 34 * (1 - u); x.beginPath(); x.moveTo(X + Math.cos(a) * p, G - 140 + Math.sin(a) * p * .8); x.lineTo(X + Math.cos(a) * q, G - 140 + Math.sin(a) * q * .8); x.stroke(); } x.restore(); };
/** a turns into b from left to right */
const wipe = (u, a, b) => { const e = MID - 270 + 540 * u; for (const [f, x0, w] of [[a, e, W], [b, 0, e]]) { x.save(); x.beginPath(); x.rect(x0, 0, w, G + 12); x.clip(); f(); x.restore(); } if (u > 0 && u < 1) { x.save(); x.globalAlpha = .6; x.fillStyle = '#fbf4e2'; x.fillRect(e - 4, G - 290, 8, 284); x.restore(); } };
const arrive = (to, u, t) => { burst(MID, u); pic(to, MID, t, .6 + .4 * back(u)); };
const HIT = .5, ACT = {
  swat(u, t, X, k, to) { const tx = mixn(X[1], MID, io(part(u, 0, .3))), lift = io(part(u, 0, .3)); if (u < .2) at(X[0] - 34, G - 20, 2.6 * (1 - u * 5), 0, () => own('fly')); const down = u < .36 ? 0 : u < HIT ? -.25 * Math.sin((u - .36) / .14 * Math.PI) + part(u, .45, HIT) : u < .62 ? 1 : 1 - part(u, .62, .74);
    if (k[1] === 'ina') { const h = 1 - part(u, HIT, .56); at(tx, G - 6, 1, 0, () => { fire(t, h); if (u > HIT) smoke((u - HIT) * 2, 0, -60); }); } else if (u < .74) pic('eja', tx, t, 1, {}, u > HIT ? 40 : 0); else arrive(to, part(u, .74, 1), t);
    if (u < .84) { x.save(); x.globalAlpha = 1 - part(u, .74, .84); at(0, G - 6, 1, 0, () => swat(down, mixn(X[0] - 34, tx, lift), -6)); x.restore(); } if (u > HIT && u < .6) burst(MID, part(u, HIT, .62), 110); },
  twice(u, t, X) { const m = io(part(u, 0, .18)); X.forEach((q, i) => { const hit = i ? .52 : .3, X1 = mixn(q, MID + (i ? 190 : -190), m), go = io(part(u, .66, .86)), h = 1 - part(u, hit, hit + .05); at(mixn(X1, MID + (i ? 120 : -120), go), G - 6, mixn(.86, .5, go), 0, () => { fire(t, h); if (u > hit) smoke((u - hit) * 3, 0, -60); }); const d = u < hit - .1 ? 0 : u < hit ? part(u, hit - .06, hit) : 1 - part(u, hit + .05, hit + .14); if (u > .08 && u < hit + .14 && (i === 0 || u > .34)) at(0, G - 6, 1, 0, () => swat(d, X1, -6)); }); if (u > .68) at(MID, G - 6, .56 * back(part(u, .68, .92)), 0, () => person('fireman', 1)); },
  into(u, t, X, k, to) { const a = io(part(u, 0, .34)), b = io(part(u, .1, .5)), A = mixn(X[0], MID, a); if (u < .5) { pic(k[0], A, t, 1, { moving: a * 240 }); pic(k[1], mixn(X[1], MID, b), t, 1 - .72 * io(part(u, .22, .5)), {}, -Math.sin(b * Math.PI) * 60 - 70 * b); } else if (k[0] === 'oju') arrive(to, part(u, .5, .8), t); else { burst(MID, part(u, .5, .7)); wipe(io(part(u, .54, .92)), () => pic(k[0], MID, t), () => pic(to, MID, t)); } },
  light(u, t, X) { const f = mixn(X[1], MID, io(part(u, 0, .3))), h = u < .45 ? 1 - .9 * io(part(u, .02, .3)) : .1 + .95 * back(part(u, .45, .62)), s = io(part(u, .08, .45)); if (u < .7) at(f, G - 6, 1, 0, () => fire(t, h)); if (u < .5) { x.save(); x.globalAlpha = 1 - part(u, .43, .5); pic('da', mixn(X[0], MID, s), t, 1 - .5 * s, {}, 10 * s); x.restore(); } burst(MID, part(u, .45, .62), 130); if (u >= .62) { const p = part(u, .62, .84); x.save(); if (u < .7) x.globalAlpha = part(u, .62, .7); at(MID, G - 6 - (1 - io(p)) * 130, 1, 0, () => PIC.dana(t)); x.restore(); } },
  frame(u, t, X) { const m = io(part(u, 0, .45)); at(mixn(X[1], MID, m), G - 6 - 48 * io(part(u, .45, .7)), mixn(1, .76, io(part(u, .45, .7))), 0, () => PIC.dana(t)); pic('i', mixn(X[0], MID, io(part(u, .15, .7))), t, 1 + .5 * Math.sin(part(u, .15, .75) * Math.PI)); burst(MID, part(u, .72, .95), 190); },
  person(u, t, X, k, to) { const m = io(part(u, 0, .45)); if (u < .55) { pic('peja', mixn(X[1], MID - 116, m), t, mixn(1, .91, m)); pic('a', mixn(X[0], MID + 70, m), t); } else { x.save(); x.globalAlpha = 1 - part(u, .55, .75); pic('a', MID + 70, t); x.restore(); x.save(); x.globalAlpha = part(u, .55, .75); pic(to, MID, t); x.restore(); burst(MID + 70, part(u, .55, .8)); } },
  young(u, t, X, k, to) { const m = io(part(u, 0, .4)), dx = k[1] === 'ehoro' ? [-60, 110, .9] : [-80, 150, .9]; if (u < .6) { pic(k[1], mixn(X[1], MID + dx[0], m), t, mixn(1, dx[2], m)); const q = part(u, .4, .6); pic('omo', mixn(X[0], MID + dx[1], io(part(u, 0, .42))), t, mixn(1, .55, io(part(u, .3, .55)))); } else { burst(MID + dx[1], part(u, .6, .85), 90); pic(to, MID, t); } },
  sing(u, t, X, k, to) { const m = io(part(u, 0, .5)); if (u < .55) for (const i of [0, 1]) pic(k[i], mixn(X[i], MID, m), t, 1 - .6 * io(part(u, .25, .55)), {}, -Math.sin(m * Math.PI) * 30); else arrive(to, part(u, .55, .85), t); },
  float(u, t, X, k, to) { const m = io(part(u, 0, .4)); if (u < .5) { pic('ojuomi', mixn(X[1], MID, m), t); pic('oko', mixn(X[0], MID, m), t, 1, { moving: m * 240 }, -Math.sin(part(u, 0, .5) * Math.PI) * 90 - 50 * m); } else { burst(MID, part(u, .5, .75), 190); at(0, 14 * Math.sin(part(u, .5, .8) * Math.PI), 1, 0, () => pic(to, MID, t)); } }
};
const BEATS = { swat: [[HIT, thwack], [HIT + .03, hiss]], twice: [[.3, thwack], [.31, hiss], [.52, thwack], [.53, hiss], [.7, puff]], light: [[.45, puff]], frame: [[.72, puff]], into: [[.5, puff]], young: [[.6, puff]], sing: [[.55, puff]], person: [[.55, puff]], float: [[.5, puff]] }, LONG = { twice: 3.2, swat: 2.3 };

// ---- the film of a chain of words
function chain(steps) {
  let t = .5; const S = steps.map(([p, to, act, lit], i) => { const from = steps[i - 1]?.[1], held = p.indexOf(from), s = { p: p.map((k) => lex[k]), k: p, to: lex[to], act, lit, held, t0: t, X: [MID - 270, MID + 270], seen: [], how: LONG[act] ?? 2.2 }; let q = held < 0 ? t : t + .75;
    p.forEach((k, j) => { if (j === held) { s.seen[j] = t - 10; return; } s.seen[j] = q; say(q + .3, lex[k]); q += Math.max(1.45, long(lex[k]) + .85); }); s.join = q + .15; s.done = s.join + s.how; for (const [u, f] of BEATS[act] ?? []) heard(s.join + u * s.how, f); say(s.done + .1, s.to); t = s.done + .1 + Math.max(2.7, long(s.to) + 1.7);
    s.end = t; s.from = s.p.map((w) => spread(w.text, Z)); s.whole = spread(s.to.text, Z); s.by = match(s.p.map((w) => w.text), s.to.text); s.kept = new Set(s.by.filter(Boolean).map(String)); return s; });
  const last = S.length > 1 ? t : t + .2, end = S.length > 1 ? t + .8 + S.length * .55 + 2.8 : t + .2;
  const row = (s, i, a) => { const n = S.length, y = n > 2 ? 150 + i * 226 : 210 + i * 290, z = n > 2 ? 46 : 54, big = n > 2 ? .36 : .5; x.save(); x.globalAlpha = a; x.translate(0, (1 - io(a)) * 16); const items = [...s.k.map((k, j) => ({ k, j, w: s.p[j] })), { k: s.to.k, w: s.to, big: 1 }], C = [190, 520, 960]; items.forEach((q, j) => { at(C[j], y - (n > 2 ? 10 : 24), big, 0, () => PIC[q.k](1.5, {})); text(q.w.text, C[j], y + 40, z, q.big ? INK : COL[q.j]); text(q.w.en, C[j], y + 74, 27, INK, a, 400); }); text('+', 355, y - 36, 62, INK, a); x.strokeStyle = INK; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(690, y - 56); x.lineTo(760, y - 56); x.moveTo(740, y - 74); x.lineTo(761, y - 56); x.lineTo(740, y - 38); x.stroke(); x.restore(); };
  const draw = (t) => { if (S.length > 1 && t >= last) { x.fillStyle = '#fbf4e2'; x.fillRect(0, 0, W, H); S.forEach((s, i) => { const a = part(t, last + .2 + i * .55, last + .6 + i * .55); if (a) row(s, i, a); }); return; }
    const s = S.findLast((s) => t >= s.t0) ?? S[0], u = part(t, s.join, s.done), next = S[S.indexOf(s) + 1], slot = (j) => (j === s.held ? mixn(MID, s.X[j], io(part(t, s.t0, s.t0 + .6))) : s.X[j]);
    if (t < s.join) s.k.forEach((k, j) => { const a = t - s.seen[j]; if (a < 0) return; const X = slot(j), n = back(part(a, 0, .4)); pic(k, X, j === s.held ? 1 + t - s.t0 : a, .5 + .5 * n, { moving: j === s.held ? X - MID : 0 }); });
    else if (u < 1) ACT[s.act](u, t - s.join + 2, s.X, s.k, s.to.k); else { const q = t - s.done; pic(s.to.k, MID, s.act === 'swat' && s.to.k === 'pana' ? .95 + q : q + (s.act === 'twice' ? 0 : 2 + s.how)); }
    // the words
    const m = io(part(u, .12, .62)), fall = part(u, .3, .75); if (u < .66) s.p.forEach((w, j) => { const a = part(t, s.seen[j], s.seen[j] + .25); if (!a) return; const X = slot(j); text(w.en, X, YG, 40, INK, a * (1 - part(u, 0, .15)), 400); s.from[j].forEach((l, i) => { const h = s.by.findIndex((q) => q && q[0] === j && q[1] === i); if (h < 0) { const lost = /\p{L}/u.test(l.ch), near = (j ? -1 : 1) * 60; text(l.ch, mixn(X + l.x, MID + near, m * .8), YW + fall * fall * 190, Z, COL[j], a * (1 - (lost ? part(fall, .35, 1) : part(u, 0, .1)))); } else text(l.ch, mixn(X + l.x, MID + s.whole[h].x, m), YW, Z, COL[j], a); }); });
    else { s.whole.forEach((l, h) => text(l.ch, MID + l.x, YW, Z, s.by[h] ? COL[s.by[h][0]] : INK)); const a = part(t, s.done - .1, s.done + .3); text(s.to.en, MID, YG, 44, INK, a); if (s.lit && s.lit !== s.to.en) text(`word for word: ${s.lit}`, MID, YL, 30, '#6b5a4c', part(t, s.done + .3, s.done + .7), 400); }
    if (t < s.join || u < .2) text('+', (s.X[0] + s.X[1] + wide(s.p[0].text, Z) / 2 - wide(s.p[1].text, Z) / 2) / 2, YW - 4, 80, '#6b5a4c', part(t, s.seen[s.k.length - 1], s.seen[s.k.length - 1] + .3) * (1 - part(u, 0, .15)));
  };
  return { draw, end };
}

// ---- the film of a sentence turned round: I am hungry -> hunger is killing me, and then you, and him
async function turned() {
  const L = (await import('../../lessons/feelings/lines.js')).L, ex = (await json('../../content/examples.json')).examples, clip = (l) => { const e = l.ex && ex.find((e) => e.id === l.ex), w = l.kit && lexKit.get(l.kit), a = (e ?? w)?.audio; if (!a || (w && !usable(w))) throw new Error('no recording: ' + l.t); return { url: media(new URL('../../content/' + a, import.meta.url).href), cut: l.cut }; };
  const lexKit = new Map((await json('../../content/content.json')).words.map((w) => [w.id, w])), low = (s) => s.replace(/[.]/g, '').toLowerCase().split(' '), rows = [[L.ebi_mi, 'me', 'I am hungry.', 3.1], [L.ebi_e, 'you', 'You are hungry.', 8.6], [L.ebi_a, 'him', 'He is hungry.', 12.2]].map(([l, who, en, t]) => ({ ...clip(l), who, en, t, yo: low(l.t) })), end = 16.4;
  await Promise.all(rows.map((r) => fetchBuf(r.url))); rows.forEach((r, i) => say(r.t + (i ? .9 : 2), r)); heard(4.1, puff); for (const r of rows.slice(1)) heard(r.t + .55, puff);
  const P = { me: [350, 'me', .56], you: [660, 'you', .56], him: [960, 'dad', .56] }, TUMMY = { me: 100, you: 100, him: 126 }, B = [T.blue, T.grey, T.red];
  const board = (s, en, X, Y, col, z, a = 1) => { const w = wide(s, z) + 44; x.save(); x.translate(X, Y); x.globalAlpha = a; x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.roundRect(-w / 2, -58, w, 80, 9); x.fill(); x.stroke(); text(s, 0, 0, z, col === T.grey ? INK : '#fff6de', a); if (en) text(en, 0, 58, 32, INK, a, 400); x.restore(); return w; };
  const draw = (t) => { const r = rows.findLast((r) => t >= r.t), i = rows.indexOf(r), v = io(part(t, 3.1, 4.7)), now = i > 0 ? r : rows[0], turn = i > 0 ? part(t, r.t, r.t + .8) : 1, to = P[now.who], was = P[rows[Math.max(0, i - 1)].who];
    for (const [k, [X, a, s]] of Object.entries(P)) { x.save(); x.globalAlpha = k === 'me' ? 1 : part(t, k === 'you' ? 8 : 11.6, k === 'you' ? 8.5 : 12.1); at(X, G - 6, 1, 0, () => person(a, s)); x.restore(); }
    if (t > 3.7) { const p = i > 0 ? io(turn) : 1, grow = back(part(t, 3.7, 4.3)), X = mixn(i > 0 ? was[0] : to[0], to[0], p), Y = G - mixn(TUMMY[rows[Math.max(0, i - 1)].who], TUMMY[now.who], p) - Math.sin(p * Math.PI) * 150 * (i > 0 ? 1 : 0); hunger(X, Y, 1.75 * grow, t, p === 1); }
    const z = 60, en = ['I', 'am', 'hungry'], yo = [r?.yo[3] ?? '', 'ń pa', 'ebi'], mine = v > .5, gl = [now.who, 'is killing', 'hunger'], a0 = [MID - 230, MID - 60, MID + 150], a1 = [MID + 190, MID, MID - 200], up = [-1, 0, 1]; // each stands somewhere else afterwards: what was first is last
    for (const j of [1, 0, 2]) { const q = Math.sin(v * Math.PI) * up[j] * 84, swap = j === 0 && i > 0, s = mine ? (swap && turn < .5 ? rows[i - 1].yo[3] : yo[j]) : en[j], g = mine ? (swap && turn < .5 ? rows[i - 1].who : gl[j]) : ''; x.save(); if (swap && turn < 1) { const f = Math.abs(1 - 2 * turn); x.translate(0, (1 - f) * -20); } board(s, g, mixn(a0[j], a1[j], v), 556 + q, B[j], z); x.restore(); }
    text(t < 3.1 ? 'English' : 'Yorùbá', 40 + (t < 3.1 ? 58 : 58), 500, 30, '#6b5a4c', t < 3.1 ? 1 : part(v, .6, 1), 400); if (v > .95) text(`“${now.en}”`, MID, 690, 40, INK, i > 0 ? part(turn, .5, 1) : part(t, 4.7, 5.1)); };
  for (const k of ['me', 'you', 'dad']) cast[k].joints({ fx: -26, nx: 26 }, 1); return { draw, end };
}

if (film !== 'turn') await Promise.all([...new Set(film.flatMap(([p, to]) => [...p, to]))].map((k) => fetchBuf(lex[k].url)));
const { draw, end } = film === 'turn' ? await turned() : chain(film); cues.sort((a, b) => a.t - b.t);
let began = null, j = 0, past = 0, shown = 0; const go = document.getElementById('go');
function frame(now) { const dt = Math.min(50, Math.max(0, now - past)); past = now; const k = Math.min(2, devicePixelRatio || 1), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k), s = Math.min(w / W, h / H); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } if (!bg || bg.width !== Math.round(W * s)) backdrop(s);
  if (began !== null) { shown = Math.max(0, ctx.currentTime - began); while (j < cues.length && cues[j].t < shown + .15) { cues[j].f(began + cues[j].t); j++; } if (shown >= end) { shown = end; began = null; go.textContent = 'Play it again'; go.hidden = false; } }
  step(dt, now); pen(x); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#fbf4e2'; x.fillRect(0, 0, w, h); x.setTransform(s, 0, 0, s, (w - W * s) / 2, (h - H * s) / 2); x.beginPath(); x.save(); x.rect(0, 0, W, H); x.clip(); x.drawImage(bg, 0, 0, W, H); draw(shown); x.restore(); requestAnimationFrame(frame); }
const start = () => { go.hidden = true; began = ctx.currentTime + .05; j = 0; }; go.onclick = async () => { await ctx.resume(); start(); }; go.hidden = false; requestAnimationFrame(frame);
window.__film = { start, duration: end }; window.__look = (t) => { shown = t; go.hidden = true; }; // __look: a still, for checking
