// The walls after the first. Each word stands on three chalk lines at the heights its own marks give it (tune.js), painted in the letters of the first wall. A touch
// takes a word apart: every letter goes to its place in the pieces, and the marks travel by themselves, so a vowel can be seen to drop out while its note stays.
// Touch a piece and the same piece is lit wherever else it is on the page. The words, meanings, sounds and sources are in words.json (build.mjs); here is only the painting.
import { align, parse } from './tune.js';
import { sound } from './sound.js';
import { hush as hushPieces, onHush } from '../../engine/pieces/sound.js';
const DATA = await (await fetch('words.json')).json(), SAY = DATA.say, still = matchMedia('(prefers-reduced-motion: reduce)').matches, vw = () => document.documentElement.clientWidth;
while (!window.PAGE) await new Promise((r) => setTimeout(r, 30)); // the first wall is painted first: its page.js runs here unchanged

// ---- colours: blue is somebody (you, we, me), red is doing, green is thanks, brown is the hand; everything else is black
const BLUE = '#1f4f86', RED = '#a3281f', LIT = '#fff6dc', INKY = '#2b2422', FACE = { do: RED, thanks: '#1f5a3c', hand: '#7a3f22', you: BLUE, you2: BLUE, you3: BLUE, you4: BLUE, we: BLUE };
const STEM = { do: ['ṣe', 'to do'], thing: ['ohun', 'a thing'], thanks: ['ọpẹ́', 'thanks'], hand: ['ọwọ́', 'a hand'], spend: ['ná', 'to spend'], enough: ['tó', 'to be enough'] }; // the pieces that light up; spellings checked against words.json below
// ---- who stands on which wall: x and size on an upright phone, then lying down; f: looks to the right
const PIC = {
  maker: [{ n: 'maker', x: [236, .74], s: [.27, .43], act: 'row1' }], oranges: [{ n: 'giver', f: 1, x: [130, .7], s: [.31, .44], act: 'row0' }], many: [{ n: 'many', x: [180, .8], s: [.27, .38], act: 'whole' }], me: [{ n: 'me', x: [190, .78], s: [.27, .43], act: 'put' }],
  visit: [{ n: 'uncle', f: 1, x: [96, .67], s: [.27, .41], act: 'row0' }, { n: 'boy', x: [262, .87], s: [.29, .42], act: 'row1' }], did: [{ n: 'painter', x: [66, .61], s: [.235, .38], act: 'pick' }, { n: 'gran', x: [200, .78], s: [.25, .4], act: 'pick' }, { n: 'uncle', x: [306, .925], s: [.24, .38], act: 'pick' }],
  reply: [{ n: 'gran', f: 1, x: [112, .7], s: [.27, .41], act: 'open' }, { n: 'girl', x: [270, .88], s: [.31, .45], act: 'ese' }], names: [{ n: 'tope', x: [66, .6], s: [.3, .4], act: 'pick' }, { n: 'modupe', x: [180, .765], s: [.3, .4], act: 'pick' }, { n: 'oluwaseun', x: [296, .925], s: [.3, .4], act: 'pick' }],
  again: [{ n: 'gran', f: 1, x: [70, .66], s: [.25, .38], act: 'thanks' }, { n: 'oranges', x: [192, .8], s: [.2, .3], act: 'thanks' }, { n: 'girl', x: [304, .93], s: [.29, .42], act: 'ese' }],
  year: [{ n: 'sparks', x: [182, .795], s: [.5, .5], up: [150, 236], act: 'whole' }, { n: 'uncle', f: 1, x: [118, .72], s: [.24, .34], act: 'whole' }, { n: 'girl', x: [250, .87], s: [.29, .38], act: 'whole' }],
  bless: [{ n: 'uncle', f: 1, x: [112, .38], s: [.29, .44], act: 'none' }, { n: 'ruth', x: [262, .62], s: [.31, .46], act: 'none' }],
  map: [{ n: 'gran', f: 1, x: [92, .34], s: [.3, .42], act: 'none' }, { n: 'boy', x: [276, .66], s: [.35, .47], act: 'none' }]
};
const ALT = { giver: 'Grandma holding out a basin heaped with oranges', boy: 'The boy, waving back', ruth: 'Ruth with an armful of barley', sparks: 'Fireworks', maker: 'A girl with the stool she has made', oranges: 'A basin heaped with oranges', many: 'The neighbours carrying the mattress', me: 'A woman whose boxes are stacked higher than her head', painter: 'A sign-writer with his brush and a tin of paint', gran: 'Grandma holding out a plate of food', uncle: 'An uncle in a blue gown, waving', friend: 'The boy with the orange', girl: 'A girl holding out both hands', modupe: 'Modúpẹ́, in a blue headtie', oluwaseun: 'Olúwaṣeun, with a short beard', tope: 'Your cousin Tọ́pẹ́, in glasses' };

// ---- one voice at a time, on every wall
let voice = null, turn = 0;
const quiet = () => { turn++; if (voice) { voice.a.pause(); const p = voice.plate; voice = null; p?.go(); } }, hushFirst = () => { for (const a of Object.values(PAGE.el)) a.pause?.(); };
const tell = []; // what else on the page has to fall silent: the film
function speak(key, plate = null, on = null) { quiet(); hushFirst(); hushPieces(); for (const f of tell) f(); if (!key) return; const mine = turn; sound(key, SAY[key]).then((a) => { if (mine !== turn) return; a.currentTime = 0; const v = voice = { a, key, plate, on }; a.onended = () => { if (voice === v) { voice = null; plate?.go(); } }; a.play().catch(() => { if (voice === v) voice = null; }); plate?.go(); }).catch((e) => console.warn(e)); }
onHush(quiet);
// the first wall says ẹ ṣé with the words cut from a recorded sentence, not with the joined stand-in
sound(DATA.ese, SAY[DATA.ese]).then((a) => Object.defineProperty(PAGE.el, DATA.words.elder.display, { get: () => a, set() { }, enumerable: true, configurable: true }));
document.querySelector('.wall').addEventListener('pointerdown', () => { quiet(); if (lit) light(null); });
for (const a of document.querySelectorAll('[data-say]')) a.onclick = (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); speak(a.dataset.say); };
document.querySelector('main').addEventListener('click', (e) => { if (e.target.closest('.answer [data-k], .answer button')) quiet(); }, true);

// ---- letters as pieces of paint: a face, the shade it throws, and the mark, each by itself so that each can move by itself
let SC = 1, ZS = .76; const paintbox = new Map();
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
function blot(what, col) { // what: 'O.' a letter, 'O.*' its shade, 'acute', 'grave'
  const key = what + col; if (paintbox.has(key)) return paintbox.get(key); const was = g, mark = MARK[what], c0 = what[0], w = mark ? 72 : GL[c0][0], c = cvs(w + 24, 166, SC * ZS); reseed(what.charCodeAt(0) * 13 + what.length); g.translate(10, mark ? 146 : 108);
  const black = col === INKY, shade = black ? '#9a5f3f' : T.black, l = { dot: what.includes('.') }, path = () => { if (mark) { g.beginPath(); flat(mark, true).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); } else glyphPath(GL[c0][1], GL[c0].slice(2), l, w); };
  if (mark || what.endsWith('*')) { g.fillStyle = shade; for (let i = 10; i >= 0; i--) { g.save(); g.translate(.6 * i, .6 * i); path(); g.fill('evenodd'); g.restore(); } }
  if (!what.endsWith('*')) { path(); g.fillStyle = col; g.fill('evenodd'); g.save(); path(); g.clip('evenodd'); const up = black ? .07 : .12; for (let i = 0; i < 9; i++) tuft(rr(-10, w * .5), mark ? rr(-140, -105) : rr(-105, 5), rr(20, w), 12, rnd() < .5 ? lt(col, up) : dk(col, .1)); if (!mark && /[BDEFHIKLMNPR]/.test(c0)) stroke([[14, -92], [14, -60], [13, -24]], lt(col, black ? .16 : .3), 5, { dry: .5 }); g.restore(); }
  rough(c, SC * ZS, .8); use(was); const r = { c, w: w + 24, h: 166, ox: 10, oy: mark ? 146 : 108 }; paintbox.set(key, r); return r;
}
const put = (b, x, y, z) => { if (z > .02) g.drawImage(b.c, x - b.ox * z, y - b.oy * z, b.w * z, b.h * z); };
function red(d, ends) { const F = flat(d); stroke(d, T.red, 4.4, { dry: .1 }); for (const [e, p] of ends > 1 ? [[F[0], F[2]], [F[F.length - 1], F[F.length - 3]]] : [[F[F.length - 1], F[F.length - 3]]]) { const a = Math.atan2(e[1] - p[1], e[0] - p[0]), c = Math.cos(a), s = Math.sin(a); paint([[e[0] + c * 8, e[1] + s * 8, 1], [e[0] - s * 6, e[1] + c * 6, 1], [e[0] + s * 6, e[1] - c * 6, 1]], T.red, { coat: 0 }); } }
const play = (x, y, z = 1) => paint([[x - 6 * z, y - 9 * z, 1], [x + 9 * z, y, 1], [x - 6 * z, y + 9 * z, 1]], T.red, { coat: 0 });

// ---- a word: its letters shut and open, side by side, and its marks
const code = (l) => l.c + (l.dot ? '.' : ''), letters = (f) => parse(f).flatMap((w, i) => w.letters.map((l) => ({ ...l, of: i, key: i + ':' + l.syl })));
function makeWord(d) {
  const w = { ...d, open: false }, shut = letters(d.yo), n = shut.length; w.n = n;
  if (d.of) { const open = d.of.flatMap((p, i) => { const ls = letters(p.yo), tail = p.hold ? 3 : 0; return ls.map((l, k) => ({ ...l, key: i + '/' + l.key, piece: i, stem: p.stem ?? (k >= ls.length - tail ? p.hold?.stem : undefined) })); }); w.ents = align(shut, open).map(({ a, b }) => ({ a: a === null ? null : shut[a], b: b === null ? null : open[b], stem: open[b]?.stem })); }
  else w.ents = shut.map((l, i) => ({ a: l, b: null, stem: d.stem ?? (d.hold && i >= n - 3 ? d.hold.stem : undefined) }));
  const A = w.ents.filter((e) => e.a?.up).sort((x, y) => shut.indexOf(x.a) - shut.indexOf(y.a)), B = w.ents.filter((e) => e.b?.up); w.marks = A.map((e, i) => ({ up: e.a.up, a: e, b: d.of ? B[i] : e })); return w;
}
const wide1 = (l) => GL[l.c][0] + 9;
/** the runs a word is written in now: itself, or its pieces */
const runs = (w) => (w.open ? w.of.map((p, i) => ({ w, piece: i, d: p, ents: w.ents.filter((e) => e.b?.piece === i) })) : [{ w, piece: null, d: w, ents: w.ents.filter((e) => e.a) }]);
const letterOf = (w, e) => (w.open ? e.b : e.a), unit = (r) => r.ents.reduce((s, e) => s + wide1(letterOf(r.w, e)), -9);

// ---- the light: one stem at a time, on every wall
let lit = null; const plates = [], holds = (a, stem) => a.stem === stem || a.hold?.stem === stem || !!a.of?.some((p) => p.stem === stem || p.hold?.stem === stem);
function light(stem, from) { lit = stem; if (stem) for (const p of plates) if (p !== from && p.d.pick && p.ready && !p.count(stem)) { const n = Object.keys(p.d.pick).find((k) => holds(p.d.rows[0].words.at(-1).alts[p.d.pick[k].w], stem)); if (n) p.choose(n); } // a word that waits behind somebody comes forward when it holds the piece
  for (const p of plates) { p.note = null; if (p === from && stem) { const n = plates.reduce((s, q) => s + q.count(stem), stem === 'do' ? 1 : 0) - 1; p.note = n > 0 ? [`${STEM[stem][0]}, ${STEM[stem][1]}, is in ${n === 1 ? 'one more word' : (['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? n) + ' more words'} on this page.`] : null; } p.go(); } overFirst(); }
const over = Object.assign(document.createElement('canvas'), { className: 'over' }); document.querySelector('.wall').append(over); over.setAttribute('aria-hidden', 'true');
function overFirst() { // ṣé on the first wall has the same "do" in it
  const c = over.getContext('2d'), L = PAGE.L, k = SC; over.width = Math.round(L.W * k); over.height = Math.round(L.H * k); if (lit !== 'do') return; use(c); g.setTransform(k, 0, 0, k, 0, 0); let x = PAGE.st.bx; const y = PAGE.st.by;
  for (const l of letters(DATA.pieces.se2.text)) { put(blot(code(l), LIT), x, y, L.z); if (l.up) put(blot(l.up, LIT), x + (GL[l.c][0] / 2 - 36) * L.z, y, L.z); x += wide1(l) * L.z; }
}

class Plate {
  constructor(d) {
    this.d = d; this.box = document.querySelector(`#${d.id} .staff`); this.cv = document.createElement('canvas'); this.cv.setAttribute('aria-hidden', 'true'); this.live = Object.assign(document.createElement('p'), { className: 'live' }); this.live.setAttribute('aria-live', 'polite'); this.box.append(this.cv, this.live);
    this.pic = PIC[d.pic] ?? []; this.at = 0; this.nod = {}; this.line = d.line; this.t0 = -1e9; this.put = false; this.wipe = 1; this.make(); this.hits = [];
  }
  make() { this.lines = this.d.rows.map((r) => ({ d: r, words: r.words.map((w) => makeWord(w.alts ? w.alts[this.at] : w)) })); }
  count(stem) { let n = 0; for (const l of this.lines) for (const a of l.words) if (holds(a, stem)) n++; return n; }
  // ---- layout, in the units the first wall was planned in: 360 across a phone, 400 high lying down
  plan() {
    const iw = vw(), ih = innerHeight, wide = iw > ih * 1.15, W = wide ? Math.max(800, Math.min(1000, iw / ih * 400)) : 360, has = this.pic.length;
    const L = this.L = { wide, W, k: iw / W, x0: wide ? 70 : 48, x1: wide ? (has ? W * (this.pic.length > 2 && this.d.pick ? .5 : .57) : W - 60) : 350, lx: wide ? 24 : 12 }, side = wide && !has ? (W - Math.min(W - 60, 592 / (iw / W))) / 2 + 8 : 0, pull = (w) => !!w.of;
    const zMax = (l) => l.d.flat ? (wide ? .56 : .6) : (l.d.small ? (wide ? .4 : .5) : wide ? (this.lines.length > 2 ? .42 : this.lines.length > 1 || !has ? .56 : .74) : .74), zMin = (l) => (l.d.one ? 0 : wide ? .27 : l.d.small ? .3 : .33), need = (ws) => ws.reduce((s, w) => s + unit(runs(w)[0]) + 38, -38);
    if (side) { L.lx = side; L.x0 = side + 46; L.x1 = W - side; } // with nobody beside it, a staff stands over the text it belongs to
    const room = L.x1 - L.x0; let y = this.d.line?.[0] || this.lines.some((l) => !l.d.flat) ? 50 : 14; /* the line about a lit piece needs its place too */ this.rows = [];
    this.lines.forEach((l, li) => {
      const any = (f) => l.d.words.some((w) => w.alts?.some(f)), keep = l.words.map((w) => w.open); l.words.forEach((w) => { w.open = false; }); let best = null; // as few staves as the smallest letters allow, evenly filled
      for (let n = 1; n <= l.words.length && !best; n++) { const cuts = split(l.words, n).map((p) => ({ p, z: Math.min(...p.map((q) => room / need(q))) })).sort((a, b) => b.z - a.z)[0]; if (cuts.z >= zMin(l) || n === l.words.length) best = cuts; }
      const z = Math.min(zMax(l), best.z); l.words.forEach((w, i) => { w.open = keep[i]; });
      for (const ws of best.p) { const flatly = !!l.d.flat, st = flatly ? 0 : Math.max(17, Math.min(40, z * 54)), top = y + 142 * z + (ws.some(pull) || any((a) => a.of) ? 17 : 2), row = { l, li, ix: ws.map((w) => l.words.indexOf(w)), ws, z, y: [top + 2 * st, top + st, top], first: ws === best.p[0], last: ws === best.p.at(-1) }; const lowest = any((a) => letters(a.yo).some((x) => x.tone === 0)) || ws.some((w) => w.ents.some((e) => (e.a?.tone === 0) || (e.b?.tone === 0))); row.g = row.y[0] + (lowest || (flatly && ws.some((w) => w.ents.some((e) => e.a?.dot))) ? 40 * z : flatly ? 8 : Math.max(4, 40 * z - st)) + 19; y = row.g + 8; this.rows.push(row); }
      y += 4;
    });
    const tall = Math.max(0, ...this.pic.map((p) => ROOM[p.n][2] * p.s[wide ? 1 : 0] + (p.up?.[wide ? 1 : 0] ?? 0))), bust = this.d.pic === 'names';
    if (has) { L.H = wide ? Math.max(400, y + 90) : y + tall + (bust ? 44 : 34); L.foot = bust ? L.H - (wide ? 40 : 36) : L.H - 26; L.dado = L.H - (wide ? 84 : 104); } else { L.H = y + 16; } if (this.d.id === 'map') { const up = wide ? 0 : 64; L.H += up; L.foot += up; L.dado += up; }
    this.box.style.height = L.H * L.k + 'px';
  }
  wall() {
    const { W, H, foot, dado, wide } = this.L, w = mix(lt(T.yellow, .3), T.earth, .05), n = plates.indexOf(this); this.bg = cvs(W, H, SC); reseed(40 + n * 17);
    paint(rect(0, 0, W, H, 0), w, { dir: 86, bw: 20, coat: 1.5 });
    for (let i = 0; i < 6; i++) { const x = rr(0, W), y = rr(70, (dado ?? H) - 40), a = rr(16, 50), b = rr(6, 18); paint([[x - a, y], [x - a * .3, y - b], [x + a * .7, y - b * .7], [x + a, y + b * .3], [x, y + b]], mix(w, i % 2 ? T.yellow : T.earth, .11), { coat: .6, dir: 84 }); }
    if (foot) { const bust = this.d.pic === 'names'; paint(rect(-4, dado, W + 8, H - dado + 6, 0), dk(T.green, .28), { dir: 2, bw: 12, coat: 1.4 }); if (!bust) { for (let i = 0; i < W / 7; i++) { const x = rr(0, W); stroke([[x, foot], [x + rr(-2, 2), foot - rr(3, 8)], [x + rr(-3, 3), foot - rr(8, 24)]], mix(T.earth, dk(T.green, .28), rr(.45, .75)), rr(2, 6), { dry: 1 }); } paint(rect(-4, foot - 6, W + 8, H - foot + 12, 0), T.earth, { dir: 1, bw: 8, coat: 1.5 }); line([[0, foot - 6], [W / 2, foot - 4], [W, foot - 6]], T.black, 1.8, { even: 1 }); for (let i = 0; i < W / 9; i++) dab(rr(0, W), rr(foot + 2, H), rr(.8, 2.2), rr(.5, 1.2), i % 3 ? dk(T.earth, .4) : lt(T.earth, .4)); } }
    const ch = mix(T.blue, w, .3), x0 = this.L.lx, x1 = this.L.x1 + 4;
    for (const r of this.rows) if (!r.l.d.flat) { r.y.forEach((y) => { for (let k = 0; k < 3; k++) line([[x0 + rr(0, 3), y + 1.5 + rr(-.5, .5)], [(x0 + x1) / 2, y + 1.5 + rr(-.8, .8)], [x1 - rr(0, 6), y + 1.5 + rr(-.5, .5)]], ch, k ? .5 : 1.2, { t0: .8, t1: .8 }); for (let k = 0; k < 30; k++) dab(rr(x0, x1), y + rr(-1.5, 4), .5, .4, ch); });
      const q = Math.min(1, (r.y[1] - r.y[2]) / 34), m = (y, d) => line(d.map(([x, v]) => [x0 + 10 + x * q, y - 11 * q + v * q]), T.red, 4.6 * q, { t0: .9, t1: .4 }); m(r.y[2], [[-6, 6], [0, 0], [6, -7]]); m(r.y[0], [[6, 7], [0, 0], [-6, -6]]); }
    this.more?.();
    rough(this.bg, SC, 1);
    g.globalCompositeOperation = 'destination-out'; const rag = (y, s) => { for (let x = -4; x < W + 4; x += rr(3, 9)) { const h = rr(0, 1) ** 2 * 9 + 1; g.fillRect(x, s > 0 ? y : y - h, rr(3, 9), h); } }; rag(0, 1); if (!foot) rag(H, -1); g.globalCompositeOperation = 'source-over'; // the brush did not stop in a straight line
  }
  folk() { this.spr = this.pic.map((p) => { const s = p.s[this.L.wide ? 1 : 0], [l, r, t] = ROOM[p.n], bust = this.d.pic === 'names', c = cvs((r - l) * s, (t + (bust ? 130 : 30)) * s, SC); g.scale(s, s); if (p.f) { g.translate(r, t); g.scale(-1, 1); } else g.translate(-l, t); reseed(p.n.length * 7 + 5); if (!bust && p.n !== 'sparks') paint('-90,-6 -20,-12 70,-8 110,4 40,16 -70,12', dk(T.earth, .45), { dir: 2 }); if (p.n === 'many') paint('-230,-4 -120,-12 40,-8 260,-6 270,8 40,16 -220,10', dk(T.earth, .45), { dir: 2 }); ALL[p.n](); rough(c, SC, .8); return { p, c, up: p.up?.[this.L.wide ? 1 : 0] ?? 0, x: this.L.wide ? p.x[1] * this.L.W : p.x[0], l: (p.f ? r : -l) * s, r: (p.f ? -l : r) * s, t: t * s, h: (t + (bust ? 130 : 30)) * s }; }); }
  // ---- where every letter belongs now
  settle(jump) {
    const { L } = this, room = L.x1 - L.x0; this.t0 = jump || still ? -1e9 : performance.now(); this.closing = this.was && !this.lines.some((l) => l.words.some((w) => w.open));
    for (const r of this.rows) {
      const rs = r.ws.flatMap(runs), any = r.ws.some((w) => w.open), gap = (a, b) => (a.w === b.w ? 34 : any ? 58 : 38), hid = (x) => x.w.put && !this.put, U = rs.reduce((s, x, i) => s + unit(x) * (hid(x) ? .8 : 1) + (i ? gap(rs[i - 1], x) : 0), 0), z = r.zNow = Math.min(r.z, room / U); r.runs = rs; let x = L.x0;
      rs.forEach((q, i) => { if (i) x += gap(rs[i - 1], q) * z; q.x = x; for (const e of q.ents) { const l = letterOf(q.w, e); this.send(e, x, r.y[2 - (2 - l.tone)] ?? 0, z, 1); e.to.y = r.y[l.tone]; x += wide1(l) * z * (hid(q) ? .8 : 1); } x -= 9 * z; q.x2 = x; });
      for (const w of r.ws) for (const e of w.ents) if (!letterOf(w, e)) { const p = w.ents, i = p.indexOf(e), nb = p.slice(i + 1).find((o) => letterOf(w, o)) ?? p.slice(0, i).findLast((o) => letterOf(w, o)); this.send(e, nb.to.x, (e.b ? r.y[e.b.tone] : nb.to.y) + 14, z, 0); } // dropped: it goes down where the join is
      for (const w of r.ws) for (const m of w.marks) { const e = w.open ? m.b : m.a, l = letterOf(w, e), x = e.to.x + (GL[l.c][0] / 2 - 36) * z; m.from = m.now ?? { x, y: e.to.y, z }; m.to = { x, y: e.to.y, z }; m.now ??= m.to; m.e = e; }
    }
    this.was = this.lines.some((l) => l.words.some((w) => w.open)); this.hit(); this.go();
  }
  send(e, x, y, z, on) { e.from = e.now ?? { x, y, z, on }; e.to = { x, y, z, on }; e.now ??= e.to; }
  // ---- painting
  go() { if (!this.raf && this.ready) this.raf = requestAnimationFrame((t) => this.draw(t)); }
  draw(now) {
    this.raf = 0; const { L } = this, ms = this.closing ? 1000 : 720, u = Math.max(0, Math.min(1, (performance.now() - this.t0) / ms)); let more = u < 1;
    const ease = (a, b) => { const t = Math.max(0, Math.min(1, (u - a) / (b - a))); return t * t * (3 - 2 * t); }, mixp = (f, t, k) => ({ x: f.x + (t.x - f.x) * k, y: f.y + (t.y - f.y) * k, z: f.z + (t.z - f.z) * k }), kl = this.closing ? ease(0, .5) : ease(0, .85), ky = this.closing ? ease(.62, 1) : ease(0, .85), kd = this.closing ? ease(0, .5) : ease(.25, .9), km = this.closing ? ease(.45, .9) : ease(.1, 1);
    use(this.cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.drawImage(this.bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21);
    for (const s of this.spr) { const t = performance.now() - (this.nod[s.p.n] ?? -1e9), on = t < 560 && !still; g.save(); g.translate(s.x, L.foot - s.up); if (on) { more = true; g.rotate([.03, -.018, .012, 0][Math.min(3, t / 140 | 0)] * (s.p.f ? 1 : -1)); } g.drawImage(s.c, -s.l, -s.t, s.c.width / SC, s.c.height / SC); g.restore(); }
    for (const r of this.rows) for (const w of r.ws) { for (const e of w.ents) { const p = mixp(e.from, e.to, kl); p.y = e.from.y + (e.to.y - e.from.y) * (e.to.on && e.from.on ? ky : kd); p.on = e.from.on + (e.to.on - e.from.on) * kd; e.now = p; } for (const m of w.marks) { if (m.a === m.b) { const e = m.e, c = letterOf(w, e).c; m.now = { x: e.now.x + (GL[c][0] / 2 - 36) * e.now.z, y: e.now.y, z: e.now.z }; continue; } m.now = mixp(m.from, m.to, km); if (u < 1 && km > 0 && km < 1 && Math.abs(m.to.x - m.from.x) > 6) m.now.y -= Math.sin(km * Math.PI) * 9; } }
    if (this.wipe < 1) { this.wipe += .06; more = true; }
    const V = voice?.plate === this ? voice : null; if (V) more = true; g.save(); if (this.wipe < 1) { g.beginPath(); g.rect(0, 0, L.W * this.wipe, L.H); g.clip(); }
    for (const r of this.rows) if (!r.l.d.flat) this.tune(r, V); this.now = V?.on ? this.spoken(V) : null;
    for (const pass of [0, 1, 2]) for (const r of this.rows) for (const w of r.ws) { if (w.put && !this.put) { if (!pass) this.chalk(w); continue; }
      if (pass === 2) { for (const m of w.marks) put(blot(m.up, this.col(w, m.e)), m.now.x, m.now.y, m.now.z); continue; }
      for (const e of w.ents) { const l = u < .55 && this.t0 > 0 ? (w.open ? e.a ?? e.b : e.b ?? e.a) : letterOf(w, e) ?? e.a ?? e.b, z = e.now.z * e.now.on, col = this.col(w, e); put(blot(code(l) + (pass ? '' : '*'), pass ? col : col === INKY ? INKY : ''), e.now.x + GL[l.c][0] * (e.now.z - z) / 2, e.now.y, z); } }
    g.restore();
    if (u >= 1 && this.wipe >= 1) this.words(); 
    if (more) this.go();
  }
  col(w, e) { const s = e.stem; return (s && s === lit) || (this.now && this.now === w) ? LIT : FACE[s] ?? INKY; }
  chalk(w) { const c = mix(T.blue, T.yellow, .12); for (const e of w.ents) { const l = e.a, p = e.now; at(p.x, p.y, p.z * .8, 0, () => { GL[l.c].slice(1).forEach((d) => line(d, c, 4.6, { closed: 1, t0: .8, t1: .7 })); if (l.up) at(GL[l.c][0] / 2 - 36, 0, 1, 0, () => line(MARK[l.up], c, 4.2, { closed: 1, t0: .8, t1: .7 })); }); } }
  /** which word is being said, and how far into it the voice is: from the measured times of a recorded sentence, or evenly through a short stretch */
  where(V) { const o = V.on, s = SAY[V.key], t = V.a.currentTime, dur = V.a.duration || 1; if (s.at && o.ws.length > 1) { const off = s.at.length - o.ws.length, k = s.at.findLastIndex((x) => x <= t), end = s.at[k + 1] ?? s.end; return { word: k < 0 ? -1 : k - off, part: k < 0 ? 0 : Math.min(1, (t - s.at[k]) / (end - s.at[k])) }; } const f = Math.min(1, t / (dur * .86)) * o.ws.length, word = Math.min(o.ws.length - 1, Math.floor(f)); return { word, part: f - word }; }
  spoken(V) { const w = V.on.ws[this.where(V).word], r = this.rows.find((x) => x.ws.includes(w)); return r?.l.d.flat ? w : null; }
  /** the voice: one loaded brush along the lines the letters stand on. While something is being said it is laid down again as it is heard. */
  tune(r, V) {
    const segs = []; for (const q of r.runs) { if (q.w.put && !this.put) { segs.push(null); continue; } let k = null; for (const e of q.ents) { if (e.now.on < .5) continue; const l = letterOf(q.w, e), x2 = e.now.x + GL[l.c][0] * e.now.z; if (k && k.key === l.key) { k.b = x2; k.y = Math.max(k.y, e.now.y); } else segs.push(k = { key: l.key, a: e.now.x, b: x2, y: e.now.y, q }); } if (q.piece !== null) segs.push(null); }
    let upto = null; if (V?.on) { const o = V.on, i = o.ws.findIndex((w) => r.ws.includes(w)); if (i >= 0) { const { word, part } = this.where(V);
      if (o.piece !== undefined) { const q = r.runs.find((x) => x.w === o.ws[0] && x.piece === o.piece); upto = q ? { from: q.x - 12, x: q.x + (q.x2 + 14 - q.x) * part, to: q.x2 + 14 } : null; }
      else { const span = (w) => { const q = r.runs.filter((x) => x.w === w); return q.length ? [q[0].x, q.at(-1).x2] : null; }; const mine = o.ws.filter((w) => r.ws.includes(w)), A = span(mine[0]), Z = span(mine.at(-1)), w = o.ws[word]; let x; if (word < 0 || (w && o.ws.indexOf(mine[0]) > word)) x = A[0] - 14; else if (!w || o.ws.indexOf(mine.at(-1)) < word) x = Z[1] + 14; else { const s2 = span(w); x = s2[0] + (s2[1] + 12 - s2[0]) * part; } upto = { from: A[0] - 14, x, to: Z[1] + 14 }; } } }
    const wid = Math.max(5, 9 * r.zNow / .74), lay = (S) => { if (!S.length) return; const F = [[S[0].a - 9 * r.zNow, S[0].y + 5]]; S.forEach((s, i) => { const n = S[i + 1], w = s.b - s.a; F.push([s.a + w * .3, s.y + 4]); if (!n) { F.push([s.a + w * .8, s.y + 3], [s.b + 11 * r.zNow, s.y + 5]); return; } const x = s.b - w * .22, X = n.a + Math.min(14, (n.b - n.a) * .22); for (let k = 0; k <= 6; k++) { const u = k / 6; F.push([x + (X - x) * u, s.y + 4 + (n.y - s.y) * u * u * (3 - 2 * u)]); } }); stroke(F, mix(T.green, T.yellow, .18), wid, { dry: .12, hair: .9 }); };
    const all = () => { reseed(Math.round(r.y[0])); let S = []; for (const s of [...segs, null]) { if (s) S.push(s); else { lay(S); S = []; } } }; if (!upto) return all();
    for (const [a, b] of [[0, upto.from], [upto.from, upto.x], [upto.to, this.L.W]]) if (b > a) { g.save(); g.beginPath(); g.rect(a, 0, b - a, this.L.H); g.clip(); all(); g.restore(); }
  }
  /** the small lettering: what a word means, what a piece means, where it pulls apart, and one line under the heading */
  words() {
    const { L } = this, gz = L.wide ? 1.02 : 1.04; reseed(5); const say = this.note ?? this.line ?? []; say.forEach((t, i) => t && handText(t, L.wide ? L.lx + 2 : 15, 30 + i * 20, Math.min(1.3, (L.wide ? 480 : 330) / handW(t, 1)), T.black, 2.2)); this.over?.();
    for (const r of this.rows) { const G = []; r.runs.forEach((q, i) => { let t = q.d.en, n = q.d.span ?? 1; if (q.w.put && !this.put) t = 'who?'; if (q.d.stay && this.put) t = 'help'; if (q.d.when && r.ws.some((w) => w.open)) { t = q.d.when; n = 1; } if (!t) return; const e = r.runs[Math.min(r.runs.length - 1, i + n - 1)]; G.push({ t, c: (q.x + e.x2) / 2 }); });
      if (r.l.d.en && r.last) G.push({ t: r.l.d.en, c: (r.runs[0].x + r.runs.at(-1).x2) / 2 });
      const z = Math.min(gz, (L.x1 - 14) / (G.reduce((s, a) => s + handW(a.t, 1), 0) + 14 * G.length)); G.forEach((a) => { a.w = handW(a.t, z); a.x = a.c - a.w / 2; }); G.forEach((a, i) => { const p = G[i - 1]; a.x = Math.max(p ? p.x + p.w + 13 : 14, a.x); }); for (let i = G.length - 1, m = L.x1 + 2; i >= 0; i--) { G[i].x = Math.min(G[i].x, m - G[i].w); m = G[i].x - 13; } G.forEach((a) => handText(a.t, a.x, r.g, z, T.black, 1.9));
      for (const w of r.ws) if (w.of) { const [x, y] = this.seam(r, w); if (w.open) { red([[x - 21, y], [x - 14, y], [x - 9, y]], 1); red([[x + 21, y], [x + 14, y], [x + 9, y]], 1); } else { red([[x - 9, y], [x, y - .5], [x + 9, y]], 2); if (!Plate.opened && this.d.id === 'long') handText('pull', x + 24, y + 5, 1, T.black, 2); } }
      const k = r.first && (r.l.d.say ?? (r === this.rows[0] ? this.d.whole : null)); if (k) play(L.lx + 9, r.y[1] - (r.l.d.flat ? 48 * r.z : 1), Math.min(1, r.z + .4)); }
  }
  seam(r, w) { const y = r.y[2] - 142 * r.z - 8; if (w.open) { const q = r.runs.filter((x) => x.w === w), i = q.length >> 1; return [(q[i - 1].x2 + q[i].x) / 2, y]; } const cut = w.of.length >> 1, e = w.ents.find((o) => o.a && (o.b?.piece ?? 0) >= cut); return [e.to.x - 3, y]; }
  // ---- hands
  hit() {
    for (const h of this.hits) h.remove(); this.hits = []; const { L } = this, k = L.k, add = (x, y, w, h, label, fn, key) => { const min = 44 / k; if (w < min) { x -= (min - w) / 2; w = min; } if (h < min) { y -= (min - h) / 2; h = min; } const b = Object.assign(document.createElement('button'), { type: 'button', onclick: fn }); b.dataset.t = key; b.setAttribute('aria-label', label); x = Math.max(0, x); w = Math.min(w, L.W - x); Object.assign(b.style, { left: x * k + 'px', top: y * k + 'px', width: w * k + 'px', height: h * k + 'px' }); this.box.append(b); this.hits.push(b); return b; };
    for (const s of this.spr ?? []) if (s.p.act !== 'none') { const c = s.p.n === 'many' ? 130 * s.p.s[L.wide ? 1 : 0] : 4, b = add(s.x - s.l + c, L.foot - s.up - s.t, s.l + s.r - c - 4, Math.min(s.h, L.H - L.foot + s.t), ALT[s.p.n], () => this.meet(s.p), 'folk'); if (s.p.act === 'pick') b.setAttribute('aria-pressed', (this.d.pick[s.p.n].w === this.at) + ''); }
    for (const r of this.rows) { const top = r.y[2] - 140 * r.z, bot = r.g - 14;
      for (const q of r.runs) { if (r.l.d.flat && !q.d.say && !(r.l.d.say ?? this.d.whole)) continue; const b = add(q.x - 6, top, q.x2 - q.x + 12, bot - top, `${q.d.yo}${q.d.en ? ', ' + q.d.en : ''}${q.w.of && !q.w.open ? '. Opens into its pieces' : ''}`, () => this.touch(r, q), q.piece === null ? (q.w.of ? 'word' : 'plain') : 'piece'); let x0 = null; b.onpointerdown = (e) => { x0 = e.clientX; }; b.onpointermove = (e) => { if (x0 !== null && q.w.of && !q.w.open && Math.abs(e.clientX - x0) > 14) { x0 = null; this.touch(r, q); } }; b.onpointerup = b.onpointercancel = () => { x0 = null; }; }
      for (const w of r.ws) if (w.of) { const [x, y] = this.seam(r, w), s = add(x - 26, y - 22, 52, 34, w.open ? `Close ${w.yo}` : `Open ${w.yo}`, () => { if (!drag) this.toggle(r, w); drag = 0; }, 'seam'); let x0 = null, drag = 0; s.onpointerdown = (e) => { x0 = e.clientX; drag = 0; try { s.setPointerCapture(e.pointerId); } catch { } }; s.onpointermove = (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 12) { x0 = null; drag = 1; this.toggle(r, w); } }; s.onpointerup = s.onpointercancel = () => { x0 = null; }; }
      const key = r.first && (r.l.d.say ?? (r === this.rows[0] ? this.d.whole : null)); if (key) add(0, r.y[1] - 22 - (r.l.d.flat ? 48 * r.z : 2), 40, 44, 'Hear ' + SAY[key].yo, () => this.hear(key, r.l), 'hear'); }
  }
  hear(key, l) { const ws = key === this.d.whole ? this.lines.flatMap((x) => x.words) : l.words; speak(key, this, { ws }); }
  toggle(r, w) { const o = w.open; w.open = !o; /* the others stay as they are, so that two open words can be compared */ Plate.opened = 1; this.last = null; if (o && lit) light(null); this.note = null; this.settle(); this.live.textContent = w.open ? `${w.yo}: ${w.of.map((p) => p.yo + (p.en ? ', ' + p.en : '')).join('; ')}` : `${w.yo}${w.en ? ', ' + w.en : ''}`; if (w.say) speak(w.say, this, { ws: [w] }); else quiet(); }
  touch(r, q) {
    const w = q.w, stem = q.d.stem ?? q.d.hold?.stem; if (w.of && !w.open) return this.toggle(r, w); if (w.put || r.ws.some((x) => x.put)) return this.meet({ act: 'put' });
    const id = w.yo + q.piece; if (q.piece !== null && this.last === id) return this.toggle(r, w); this.last = id;
    light(STEM[stem] ? stem : null, this); this.live.textContent = this.note?.join(' ') ?? '';
    if (q.piece !== null) { const mates = q.d.say && w.of.filter((p) => p.say === q.d.say).length > 1; return speak(q.d.say, this, mates ? null : { ws: [w], piece: q.piece }); }
    if (w.say) return speak(w.say, this, { ws: r.ws.filter((x) => x.say === w.say) }); const key = r.l.d.say ?? this.d.whole; if (key) this.hear(key, r.l); else quiet();
  }
  meet(p) {
    if (p.n) this.nod[p.n] = performance.now(); this.go(); if (p.act === 'whole') return this.hear(this.d.whole); if (/^row/.test(p.act)) { const l = this.lines[+p.act[3]]; return l.d.say ? this.hear(l.d.say, l) : this.touch(this.rows.find((r) => r.l === l), this.rows.find((r) => r.l === l).runs[0]); }
    if (p.act === 'ese') return speak(DATA.ese, this); if (p.act === 'open') { const r = this.rows.find((x) => x.ws.some((w) => w.of)); return this.toggle(r, r.ws.find((w) => w.of)); }
    if (p.act === 'thanks') { const r = this.rows.find((x) => x.runs.some((q) => q.d.hold?.stem === 'thanks')); return this.touch(r, r.runs.find((q) => q.d.hold?.stem === 'thanks')); }
    if (p.act === 'put') { this.put = !this.put; this.nod.me = performance.now(); this.line = this.put ? ['Jọ̀wọ́, ràn mí lọ́wọ́. Please, help me.'] : this.d.line; this.settle(); const l = this.lines[0]; this.live.textContent = this.put ? this.line[0] : l.d.words.filter((w) => !w.put).map((w) => w.yo).join(' '); return speak(this.put ? l.d.sayIn : l.d.say, this, { ws: this.put ? l.words : l.words.filter((w) => !w.put) }); }
    if (p.act === 'pick') { if (lit) light(null); this.choose(p.n); const w = this.lines.at(-1).words.at(-1); this.live.textContent = `${this.lines.at(-1).words.map((x) => x.yo).join(' ')}: ${w.en}`; if (w.say) speak(w.say, this, { ws: [w] }); else quiet(); }
  }
  choose(n) { const c = this.d.pick[n]; this.at = c.w; this.last = null; this.line = c.line ?? this.d.line; this.make(); for (const r of this.rows) { r.l = this.lines[r.li]; r.ws = r.ix.map((i) => r.l.words[i]); } this.wipe = still ? 1 : .1; this.settle(true); }
  size() { this.at = 0; this.line = this.d.line; this.put = false; this.make(); this.plan(); this.cv.width = Math.round(this.L.W * SC); this.cv.height = Math.round(this.L.H * SC); }
  build() { this.wall(); this.folk(); for (const l of this.lines) for (const w of l.words) { for (const e of w.ents) e.now = null; for (const m of w.marks) m.now = null; } this.ready = true; this.settle(true); for (const k of new Set(JSON.stringify(this.d).match(/(?:cut|ex|kit|syl):[\w:-]+/g) ?? [])) if (SAY[k]) sound(k, SAY[k]).catch(() => { }); }
}
/** every way of writing the words on n staves */
function split(ws, n) { if (n === 1) return [[ws]]; const out = []; for (let i = 1; i <= ws.length - n + 1; i++) for (const r of split(ws.slice(i), n - 1)) out.push([ws.slice(0, i), ...r]); return out; }

for (const [k, [y]] of Object.entries(STEM)) if (!JSON.stringify(DATA.plates).normalize('NFC').includes(`"yo":"${y.normalize('NFC')}","en"`)) throw new Error(`the piece ${k} is written differently in words.json`);
/** The whole subject in one picture: she has done something for you. A thank you can be about her, about you, about the thing itself, or about what you wish her. */
class Map4 extends Plate {
  places() { const { L } = this, p = this.pic.map((q) => ({ x: L.wide ? q.x[1] * L.W : q.x[0], h: ROOM[q.n][2] * q.s[L.wide ? 1 : 0] * (q.n === 'boy' ? .97 : .94) })), mid = (p[0].x + p[1].x) / 2, z = L.wide ? .42 : .4; return { z, p, mid, at: [[p[0].x - (L.wide ? 92 : 62), L.foot - p[0].h + (L.wide ? 60 : 40)], [p[1].x + (L.wide ? 62 : 40), L.foot - p[1].h + (L.wide ? 50 : 34)], [mid + (L.wide ? 6 : 4), L.foot - (L.wide ? 150 : 112)], [mid - 6, L.foot - Math.max(p[0].h, p[1].h) - (L.wide ? 34 : 46)]] }; }
  more() { const { L } = this, { z, p, mid, at: P4 } = this.places(), top = P4[3][1] + 14; // the wish goes back over their heads
    stroke([[p[1].x - 6, L.foot - p[1].h - 8], [p[1].x - 30, top + 20], [mid + 10, top], [p[0].x + 56, top + 8], [p[0].x + 30, L.foot - p[0].h - 20]], T.red, 5, { dry: .1 }); red([[p[0].x + 36, L.foot - p[0].h - 26], [p[0].x + 31, L.foot - p[0].h - 19], [p[0].x + 27, L.foot - p[0].h - 12]], 1);
    P4.forEach(([x, y], i) => at(x, y, z, 0, () => word('1234'[i], { face: [RED, BLUE, INKY, '#1f5a3c'][i], shade: i === 2 ? '#9a5f3f' : T.black, throw: [6, 6] })));
    [['you', 12, 20], ['me', 14, 20], ['the food', 14, 21], ['a wish', 74, -12]].forEach(([t, x, y], i) => handText(t, P4[i][0] + x - handW(t, 1.1) / 2, P4[i][1] + y, 1.1, T.black, 2)); }
  hit() { super.hit(); const { L } = this, { z, at: P4 } = this.places(); P4.forEach(([x, y], i) => { const b = Object.assign(document.createElement('button'), { type: 'button', onclick: () => document.getElementById('kind-' + (i + 1)).scrollIntoView({ behavior: still ? 'auto' : 'smooth' }) }); b.dataset.t = 'map'; b.setAttribute('aria-label', document.querySelector(`#map ol li:nth-child(${i + 1}) a`).textContent); const w = 48 / L.k; Object.assign(b.style, { left: (x + 36 * z - w / 2) * L.k + 'px', top: (y - 50 * z - w / 2) * L.k + 'px', width: '48px', height: '48px' }); this.box.append(b); this.hits.push(b); }); }
}
for (const d of DATA.plates) plates.push(d.id === 'map' ? new Map4(d) : new Plate(d));
let job = 0;
function build() { const mine = ++job; paintbox.clear(); const L = PAGE.L; SC = Math.min(2, devicePixelRatio || 1) * L.k; ZS = L.wide ? .82 : .76; for (const p of plates) { p.ready = false; p.size(); } light(null);
  const near = () => plates.filter((p) => !p.ready).sort((a, b) => Math.abs(a.box.getBoundingClientRect().top) - Math.abs(b.box.getBoundingClientRect().top))[0], next = () => { if (mine !== job) return; const p = near(); if (!p) { window.WALLS.painted = Math.round(performance.now()); return; } p.build(); setTimeout(next, 16); }; next(); }
export { SAY, speak, quiet, tell, cvs, still, vw };
window.WALLS = { plates, SAY, get lit() { return lit; }, get voice() { return voice; }, painted: 0 };
build(); let iw = vw(), tm; addEventListener('resize', () => { if (vw() === iw) return; clearTimeout(tm); tm = setTimeout(() => { iw = vw(); build(); }, 260); });
