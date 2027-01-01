// Every line of English on the wall. {name} is a form from the kit, put in when the line is painted: no Yorùbá is typed here.
// Two lines at a time. The first says what happened, the second what to do or notice.
'use strict';
const KIT = { // name on this page: id in content.json, or in examples.json for the sentence
  egbon: 'egbon_older_sibling', aburo: 'aburo_younger_sibling', bro: 'aburo_lokunrin_younger_brother'
};
const TALL = '8efa3cc3-b4b9-458c-8ca2-1195b5048613'; // "my older sibling is tall"
const REVIEW = { status: 'waiting', since: '2026-12-23' }; // no fluent reader has passed this page
const HE = { a: ['she', 'her', 'girl'], b: ['he', 'him', 'boy'], d: ['he', 'him', 'boy'] };
const LINES = {
  start: ['You are the one in yellow.', 'Touch the other three.'],
  a: { egbon: ['She came first, so: {egbon}.', 'Never mind that she is short.'], aburo: ['She came after you: {aburo}.', 'Her arms are still folded.'] },
  b: { egbon: ['A boy, and still {egbon}.', 'He was also here before you.'], aburo: ['Behind you now, so: {aburo}.', 'He is not saying anything.'] },
  d: { egbon: ['Ahead of you now, so: {egbon}.', 'At last he looks it.'], aburo: ['He came after you: {aburo}.', 'He can be as tall as he likes.'] },
  tallA: ['You have called her tall.', 'She is on her toes.'],
  tall: ['You have called him tall.', 'He stands up straighter.'],
  move: ['Move yourself along the line.', 'Watch what they become.'],
  front: ['Nobody here is your {egbon}.', 'Enjoy it.'],
  back: ["You are everybody's {aburo}.", 'All can send you for bread.'],
  ends: ['Try the front of the line.', 'Then try the back.'],
  door: ['Grandma is at the door.', 'She will want somebody soon.'],
  call: ['Grandma wants one of them.', 'Listen, then send the right one.'],
  sent: ['She did not say what it was for.', 'It will be the remote.', 'The remote has fallen again.', 'Now they can all come out.'],
  which: ['Which of them is a brother?', 'The word has not told you.'],
  bro: ['{bro}: younger brother.', 'Say it only if somebody asks.'],
  mother: ['Your mother has her own line.', 'Touch her.'],
  paper: ['At dinner: who is your {egbon}?', 'The first-born has no answer.']
};
const passed = (n, rel) => rel === 'aburo' ? [`Now you were born before ${HE[n][1]}.`, `Same ${HE[n][2]}, and ${HE[n][0]} is {aburo} now.`] : [`Now ${HE[n][0]} was born before you.`, `Same ${HE[n][2]}, and ${HE[n][0]} is {egbon} now.`];
const off = (n, i) => [`Off ${HE[n][0]} goes.`, LINES.sent[i]];
const wrong = (rel, want) => [`That is your {${rel}}.`, `She said {${want}}.`];
const ABOUT = { a: 'A short girl with her arms folded', b: 'A boy with a hand on his hip', d: 'A tall boy in a school blazer' };
const PLACE = ['first', 'second', 'third', 'last'];

;
// Brother or sister: four children in the order they were born, and you can stand anywhere among them.
'use strict';
(() => {
const $ = s => document.querySelector(s), cv = $('#c'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const COL = { egbon: '#a3281f', aburo: '#1f4f86', bro: '#23523a' }, SIB = ['a', 'b', 'd'], ALL = ['a', 'b', 'you', 'd'];
let L, bg, guides = {}, words = {}, raf = 0, last = 0, sayC = null;

// ---- the forms. The page's own text carries them, copied from the kit; the kit replaces them and brings the recordings.
const FORM = {}; for (const e of document.querySelectorAll('.answer [data-k]')) { const k = e.dataset.k; FORM[k] ??= { text: e.textContent, syls: (e.dataset.s || '').split(' ').filter(Boolean), dur: 1 }; }
let eng = null, S = null;
const ready = (async () => {
  await new Promise(r => { window.paintedOnce = r; });
  const m = await import('../engine/engine.js'), c = await m.loadContent();
  for (const k in KIT) { const w = c.byId[KIT[k]]; if (!w?.audio) throw new Error('not in the kit: ' + KIT[k]); FORM[k] = { ...FORM[k], text: w.display, syls: w.syllables.map(s => s.text), url: w.audio, dur: w.durationS, times: w.naturalSyllables?.map(s => [s.startS, s.endS]) }; }
  eng = m; m.setPace(1); m.audio.preload(Object.keys(KIT).map(k => FORM[k].url)); PAGE.kit = c; return m;
})(); ready.catch(e => console.error(e.message));
const sentences = () => (S ??= ready.then(async () => { const m = await import('../engine/sentences.js'); await m.loadSentences(PAGE.kit); await m.preloadSentences([TALL]); return m; }));
const wake = () => { try { eng?.audio.ctx.resume(); } catch { } }; addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true); addEventListener('click', wake, true);
const heard = () => !!eng && eng.audio.ctx.state === 'running';

// ---- what is so ---------------------------------------------------------------
const st = { beat: 0, order: [...ALL], word: null, focus: null, rows: 0, joined: 0, wipe: 1, tags: 1, met: new Set(), moves: 0, ends: new Set(), lines: LINES.start, arrow: null, sent: 0, gone: null, want: null, asks: 0, open: 0, tries: 0, calls: [], after: 0, trail: null, flash: 0, tall: null };
const PAGE = window.PAGE = { st, FORM, LINES, done: 0 };
const who = {}; for (const n of ['a', 'b', 'you', 'd', 'gran', 'mum']) who[n] = { x: 0, tx: 0, y: 0, ty: 0, hr: 0, thr: 0, lift: 0, tlift: 0, nod: -9e3, gx: -.3, tgx: -.3, mouth: 'calm', here: 1, sit: 0, sway: 0, tag: null, was: null, flip: -9e3 };
const idx = n => st.order.indexOf(n), rel = n => idx(n) < idx('you') ? 'egbon' : 'aburo', slots = () => st.order.length === 4 ? L.slots : L.three;
let clock = []; const later = (ms, f) => clock.push(setTimeout(f, ms)), quiet = () => { clock.forEach(clearTimeout); clock = []; }, pause = ms => new Promise(r => setTimeout(r, ms));
const met = k => { if (KIT[k]) ready.then(m => m.memory.seen(KIT[k], undefined, { kind: 'shown' }), () => { }); };

// ---- the two lines, painted and announced
const parts = s => s.split(/(\{\w+\})/).filter(Boolean).map(p => p[0] === '{' ? { k: p.slice(1, -1) } : { t: p });
function write(l) {
  st.lines = l; const live = $('.live'); live.replaceChildren(...l.flatMap(s => [...parts(s).map(p => { if (p.t) return document.createTextNode(p.t); const e = document.createElement('span'); e.lang = 'yo'; e.textContent = FORM[p.k].text; return e; }), document.createTextNode(' ')]));
  paintLines(); go();
}
function paintLines() {
  const was = g, [, , z0, lh, max] = L.say; sayC = cvs(max + 24, lh * 2 + 22, SC); reseed(3);
  st.lines.forEach((s, i) => {
    const P = parts(s), wide = z => { g.font = YO(21 * z / 1.12); return P.reduce((w, p) => w + (p.t ? [...p.t].reduce((q, c) => q + (HG[c]?.[0] ?? 0) + 1.5, 0) * z : g.measureText(FORM[p.k].text).width + 1), 0); }, z = Math.min(z0, z0 * max / wide(z0)), y = 21 + i * lh; let x = 2;
    for (const p of P) if (p.t) { const lead = p.t.length - p.t.trimStart().length; handText(p.t.trim(), x + lead * 5.4 * z, y, z, T.black, 2); x += [...p.t].reduce((q, c) => q + (HG[c]?.[0] ?? 0) + 1.5, 0) * z; } else x += small(FORM[p.k].text, x, y, 21 * z / 1.12, COL[p.k]) + 1;
  }); use(was);
}
const wordOf = (k, chalk) => words[k + (chalk ? '?' : '')] ??= setWord(FORM[k].syls, L.z, L.gap, COL[k], chalk && CHALK);
const row = i => { const k = 'row' + i; if (words[k]) return words[k]; const s = FORM.bro.syls; return words[k] = i === 2 ? setWord(s.slice(3), 56, 13, COL.bro, CHALK) : setWord(i ? s.slice(3) : s.slice(0, 3), 56, 13, i ? COL.bro : COL.aburo); };
const rowLow = i => L.low - 84 + i * 90;

// ---- saying ---------------------------------------------------------------------
let turn = 0;
// Says a form, and draws the voice along its tune at the speed it was said. Resolves true when over, false if something else was said.
async function say(k, speaker) {
  const mine = ++turn; st.trail = null; S?.then?.(m => m.stopSentence()).catch(() => { }); eng?.audio.stop();
  if (!eng) await Promise.race([ready.catch(() => { }), pause(4000)]); if (mine !== turn) return false;
  const f = FORM[k]; if (eng && f.url) { wake(); eng.audio.play(f.url).catch(() => { }); }
  PAGE.said = (PAGE.said || []).concat(k); st.trail = { k, t0: performance.now(), dur: f.dur * 1e3 }; if (speaker) who[speaker].mouth = 'oh'; go();
  await pause(f.dur * 1e3 + 60); if (speaker) who[speaker].mouth = 'calm'; if (mine === turn) go(); return mine === turn;
}
function show(k, n) { st.focus = n; st.tall = null; if (st.word !== k || st.wipe < 1) st.wipe = calm.matches ? 1 : 0; st.word = k; }
const look = () => { const to = st.focus && who[st.focus]; for (const n of ['a', 'b', 'you', 'd', 'mum', 'gran']) { const p = who[n]; p.tgx = !to || to === p ? -.3 : Math.max(-1, Math.min(1, (to.tx - p.tx) / 60)); } };
const nod = n => { who[n].nod = performance.now(); };
function tags() { for (const n of SIB) { const p = who[n], t = rel(n); if (p.tag !== t) { p.was = p.tag; p.tag = t; p.flip = p.was && !calm.matches ? performance.now() : -9e3; } } }
function stand(now) { const s = slots(); st.order.forEach((n, i) => { const p = who[n]; if (n !== held) p.tx = s[i]; p.here = 1; if (now) { p.x = p.tx; p.y = p.ty; } }); look(); boxes(); go(); }

// ---- touching somebody
function touch(n) {
  if (st.beat === 3) return send(n);
  if (st.beat === 4) { nod(n); go(); return; }
  quiet(); const k = rel(n), again = st.focus === n && k === 'egbon' && st.word === 'egbon' && !st.tall; if (!st.beat) st.beat = 1;
  nod(n); if (n !== st.focus) who[n].tlift = 0; for (const m of SIB) { who[m].tlift = 0; who[m].mouth = 'calm'; }
  if (again) return tall(n);
  show(k, n); look(); write(LINES[n][k]); met(k); st.met.add(n); say(k).then(() => next()); if (k === 'egbon') sentences().catch(() => { });
}
async function tall(n) { // the second time, you say something about them
  const mine = ++turn; let m; try { m = await Promise.race([sentences(), pause(3000)]); } catch { } if (mine !== turn) return;
  const e = m?.sentence(TALL); if (!e) return say('egbon').then(() => next()); eng.audio.stop();
  st.tall = { words: e.words, i: -1, head: m.placesOf(TALL, KIT.egbon) }; st.arrow = null; who[n].tlift = 15; who[n].mouth = 'smile'; write(n === 'a' ? LINES.tallA : LINES.tall);
  $('.live').append(Object.assign(document.createElement('span'), { lang: 'yo', textContent: e.display })); PAGE.said = (PAGE.said || []).concat('tall'); go();
  const end = await Promise.race([m.playSentence(TALL, { onWord: i => { if (st.tall) { st.tall.i = i; go(); } } }), pause(e.durationS * 1e3 + 900)]); if (mine === turn && end !== false) next();
}
function next() { // nothing presses: the wall waits until the hand has rested
  quiet(); if (st.beat <= 1) { if (st.met.size === 3) later(2300, () => { st.beat = 2; st.arrow = 'you'; write(LINES.move); }); else if (st.met.size === 2) later(9000, () => { st.beat = 2; st.arrow = 'you'; write(LINES.move); }); }
  else if (st.beat === 2) { if (st.moves >= 3 && st.ends.size) later(3400, calls); else if (st.moves) later(8000, () => { if (st.ends.size) calls(); else { st.arrow = 'you'; write(LINES.ends); } }); }
}

// ---- moving yourself
let held = null, drag = null;
function move(to) {
  const from = idx('you'); to = Math.max(0, Math.min(3, to)); if (to === from) return;
  quiet(); if (st.beat < 2) st.beat = 2; st.arrow = null; st.tall = null; for (const m of SIB) { who[m].tlift = 0; who[m].mouth = 'calm'; }
  const rest = st.order.filter(n => n !== 'you'), n = to < from ? rest[to] : rest[to - 1]; rest.splice(to, 0, 'you'); st.order = rest; st.moves++; if (to === 0 || to === 3) st.ends.add(to);
  const k = rel(n); show(k, n); nod(n); tags(); stand(); write(to === 0 ? LINES.front : to === 3 ? LINES.back : passed(n, k)); met(k); say(k).then(() => next());
}

// ---- Grandma calls. One of the three is always in with her already, so you are in the middle of three and each of her two words can
// only mean one person. Which person, and which word, changes every time: neither your place nor their faces give it away.
async function calls() {
  quiet(); st.beat = 3; st.arrow = null; st.word = null; st.focus = null; st.tall = null; st.sent = 0; st.calls = []; st.tags = 0; st.open = 0; st.back = who.d.sit; for (const n of SIB) who[n].tlift = 0;
  st.gone = eng ? eng.pick(SIB) : 'd'; let w; do w = [0, 1, 2, 3].map(() => Math.random() < .5 ? 'egbon' : 'aburo'); while (new Set(w).size < 2); st.plan = w; leave(st.gone); ask();
}
function leave(n) { const p = who[n]; st.gone = n; p.tx = L.door[0] + (L.wide ? 70 : 80); p.out = 1; }
async function ask() {
  const mine = st.run = (st.run || 0) + 1; const [m, y] = SIB.filter(n => n !== st.gone); st.order = [m, 'you', y]; st.want = st.plan[st.sent]; st.asks = 0; st.tries = 0; st.shown = 0; st.open = 0; st.word = null; st.focus = 'gran'; st.trail = null;
  const back = st.order.map(n => who[n]).filter(p => p.out); for (const p of back) p.out = 0; write(LINES.call); stand(); await pause(calm.matches ? 500 : 1100); if (mine === st.run) call(mine);
}
async function call(mine) { // twice by ear. After that, or when there is no sound to hear, her word is written up too, and the turn is a reading turn
  quiet(); st.asks++; if (st.asks > 2 || !heard()) { st.shown = 1; show(st.want, 'gran'); announce(st.want); } nod('gran'); if (st.asks === 1) st.open = 0;
  await say(st.want, 'gran'); if (mine !== st.run) return; st.open = 1; boxes(); if (st.asks < 5) later(6000, () => mine === st.run && st.open && call(mine));
}
const announce = k => $('.live').append(Object.assign(document.createElement('span'), { lang: 'yo', textContent: ' ' + FORM[k].text }));
async function send(n) {
  if (!st.open || n === st.gone) { nod(n); go(); return; } quiet(); st.open = 0; const mine = st.run, k = rel(n), ok = k === st.want, p = who[n], home = p.tx; nod(n); st.focus = n; look();
  if (!st.tries++) { const shown = st.shown; st.calls.push({ want: st.want, sent: n, ok, shown }); ready.then(m => m.memory.seen(KIT[st.want], ok, shown ? { kind: 'shown' } : { kind: 'chosen', choices: 2 })); }
  if (ok) { show(k, n); st.focus = null; write(off(n, st.sent)); st.sent++; leave(n); boxes(); go(); await pause(calm.matches ? 900 : 1900); if (mine !== st.run) return; st.sent < 4 ? ask() : brother(); return; }
  p.tx = L.door[0] - (L.wide ? 20 : 34); write(wrong(k, st.want)); show(k, n); st.focus = null; await pause(calm.matches ? 100 : 420); p.tx = home; if (!await say(k)) return; if (mine !== st.run) return; await pause(260); show(st.want, null); st.shown = 1; await say(st.want, 'gran'); if (mine !== st.run) return; st.open = 1; boxes();
}

// ---- which of them is a brother
async function brother() {
  st.run++; st.order = [...ALL]; for (const n of SIB) who[n].out = 0; st.want = null;
  if (st.after) return photo();
  st.beat = 4; st.word = null; st.focus = 'd'; st.rows = 1; st.joined = 0; st.tags = 0; st.arrow = 'join'; who.a.sit = who.b.sit = 1; who.d.ty = 9; write(LINES.which); stand();
}
let piece = { x: 0, y: 0, tx: 0, ty: 0 };
function join() {
  if (st.joined || st.beat !== 4) return; st.joined = 1; st.arrow = null; piece.tx = 0; piece.ty = 0; st.word = 'bro'; write(LINES.bro); nod('d'); boxes(); go();
  ready.then(m => m.memory.seen(KIT.bro, true, { kind: 'made', choices: 1 }), () => { }); // one piece and one place for it: made, and proof of nothing
  say('bro').then(() => { quiet(); later(4200, photo); });
}

// ---- the photograph, and the ways on
function photo() {
  quiet(); st.after = 1; st.beat = 5; st.rows = 0; st.tags = 1; st.arrow = null; for (const n of SIB) who[n].sit = 0; who.d.ty = 0; for (const n of ALL) who[n].mouth = 'smile'; st.word = 'egbon'; st.focus = 'mum'; st.wipe = 1; st.flash = calm.matches ? 0 : performance.now(); PAGE.done = 1; tags(); write(LINES.mother); stand();
}

// ---- drawing ----------------------------------------------------------------------
const spr = (p, x, y) => g.drawImage(p.c, x, y, p.c.width / SC, p.c.height / SC);
const bump = u => u * u * (3 - 2 * u);
function tune(W, x, low, k, a0, a1) { // the brush along the lines the syllables stand on, climbing between them; then the voice over it in white
  const F = [], seg = W.W.map(([a, b], i) => [x + a, x + b, low + W.S[i][2] + W.z * .06]); seg.forEach(([a, b, y], i) => { const m = Math.min(9, (b - a) * .22); if (i) { const [, , q] = seg[i - 1]; for (let u = 0; u <= 6; u++) F.push([a - m + 2 * m * u / 6, q + (y - q) * bump(u / 6)]); } else F.push([a - 7, y + 1]); F.push([(a + b) / 2, y]); if (i === seg.length - 1) F.push([b + 7, y + 1]); });
  stroke(F, mix(T.green, T.yellow, .18), W.z * .088, { dry: .14, hair: .9 }); return seg;
}
function voice(segs, now) { // segs: every syllable of what is being said, in order
  const t = st.trail, f = FORM[t.k], s = (now - t.t0) / 1e3, n = segs.length, T1 = f.times?.length === n ? f.times : segs.map((_, i) => [f.dur * (.04 + .9 * i / n), f.dur * (.04 + .9 * (i + 1) / n)]); let P = [];
  const flush = () => { if (P.length > 1) line(P, T.white, 3.6, { t0: .7, t1: .6 }); P = []; };
  segs.forEach(([a, b, y], i) => { const u = Math.min(1, (s - T1[i][0]) / (T1[i][1] - T1[i][0])); if (u <= 0) return; if (i && Math.abs(a - segs[i - 1][1]) > 40) flush(); P.push([a + 4, y]); P.push([a + 4 + (b - a - 8) * u, y]); }); flush(); return s < f.dur + .1;
}
function draw(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1e3 || .016); last = now; let more = !!drag; const quick = calm.matches;
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21);
  const ease = (o, k, to, r = 14) => { const d = to - o[k]; if (Math.abs(d) < .3 && Math.abs(d) < .02 + Math.abs(to) * .01 + .25) { if (o[k] !== to) { o[k] = to; more = true; } return; } o[k] = quick ? to : o[k] + d * (1 - Math.exp(-dt * r)); more = true; };
  // the word
  if (st.rows) {
    const G = guides.row ??= lines3(L.x0, L.x0 + 212, 0, 13); for (const i of [0, 1]) spr(G, G.x, rowLow(i) + G.y);
    const A = row(0), B = row(1); ease(piece, 'x', piece.tx); ease(piece, 'y', piece.ty); const s0 = tune(A, L.x0, rowLow(0)); spr(A, L.x0 - A.ox, rowLow(0) - A.oy);
    if (st.joined) { const s1 = tune(B, L.x0 + piece.x, rowLow(1) + piece.y); spr(B, L.x0 + piece.x - B.ox, rowLow(1) + piece.y - B.oy); if (st.trail?.k === 'bro' && voice([...s0, ...s1], now)) more = true; const d = who.d, x = L.x0 + B.w + 12, y = rowLow(1) - 14, X = d.x, Y = L.wide ? L.foot - headTop('d') - 6 : Math.max(y + 14, L.foot - headTop('d') - 8); if (L.wide) { arrow([[x, y], [(x + X) / 2 - 10, 62], [X - 2, Y - 2]]); handText('a boy', x + 24, y - 4, 1.05, T.black, 2); } else { arrow([[x, y], [X - 16, y + 2], [X, Y]]); handText('a boy', x + 4, y - 9, 1.05, T.black, 2); } }
    else { const Q = row(2); g.save(); g.translate(L.x0 + piece.x, rowLow(1) + piece.y); g.rotate(drag?.piece ? .02 : .05); spr(Q, -Q.ox, -Q.oy); g.restore(); if (st.arrow === 'join' && !drag) { const x = L.x0 + piece.x - 10, y = rowLow(1) - 10; pull([[x, y], [x - 12, y - 1], [x - 24, y]], 1); } }
  } else {
    const G = guides.big ??= lines3(L.x0, L.x1, L.low, L.gap); spr(G, G.x, G.y);
    if (!st.beat) { const c = wordOf('egbon', 1); spr(c, L.x0 + 6 - c.ox, L.low - c.oy); }
    else if (st.word) {
      const W = wordOf(st.word), x = L.x0 + 6; const s = tune(W, x, L.low); if (st.wipe < 1) { st.wipe = Math.min(1, st.wipe + dt * 5); more = true; } g.save(); g.beginPath(); g.rect(x - 12, 0, (W.w + 40) * st.wipe, L.H); g.clip(); spr(W, x - W.ox, L.low - W.oy); g.restore(); if (st.trail?.k === st.word && voice(s, now)) more = true;
      const p = st.focus && who[st.focus]; if (p && SIB.includes(st.focus) && !st.tall && st.wipe >= 1 && !drag && st.arrow !== 'you') relation(p, W, x);
    }
  }
  spr({ c: sayC }, L.say[0] - 2, L.say[1] - 21);
  if (st.after && st.beat === 5) { const [cx, cy, cw] = L.cloth; line(rect(cx + 3, cy + 5, cw - 6, L.foot + 38 - cy - 8, .6), T.white, 5, { closed: 1, even: 1 }); }
  // chalk numbers where they stand: first-born, second, third, last-born
  if (st.beat !== 4) slots().forEach((x, i) => { const z = 1.05; handText(String(i + 1), x - 4, L.foot + 24, z, lt(T.white, .1), 2.4); });
  // Grandma in the doorway, then the line, then your mother in front of the door
  const gr = who.gran, mu = who.mum; for (const n of Object.keys(who)) { const p = who[n]; ease(p, 'gx', p.tgx, 10); ease(p, 'lift', p.tlift, 9); }
  const beatNod = p => { const t = now - p.nod; if (t > 560 || quick) return 0; more = true; return [5, -3, 2, 0][Math.min(3, t / 140 | 0)]; };
  g.save(); g.beginPath(); g.rect(L.door[0] + 2, L.door[1], L.W, L.foot - 16 - L.door[1]); g.clip(); on(L.gran[0], L.gran[1], 0, L.gran[2], L.gran[2], () => drawPerson('gran', { gx: gr.gx, mouth: gr.mouth, hr: beatNod(gr) - 2, L: { plait: { a: 0 } } })); g.restore();
  if (gr.mouth === 'oh') { const x = L.door[0] - 12, y = L.gran[1] - 40 * L.gran[2]; for (const [a, b, c, d] of [[0, -8, -11, -14], [-2, 0, -15, 0], [0, 8, -11, 14]]) line([[x + a, y + b], [x + (a + c) / 2, y + (b + d) / 2], [x + c, y + d]], T.black, 2.6); }
  if (who.a.sit) { for (const n of ['a', 'b']) { const x = who[n].x, y = L.foot - 92 * WHO[n].size * L.s; paint(rect(x - 34, y, 68, 7, .5), T.earth, { coat: .4 }); line(rect(x - 34, y, 68, 7, .3), T.black, 1.8, { closed: 1 }); for (const q of [-28, 24]) paint(rect(x + q, y + 7, 5, L.foot - y - 8, .3), dk(T.earth, .3), { coat: 0 }); } }
  const seq = [...ALL].sort((m, n) => (m === held) - (n === held) || who[m].ty - who[n].ty || (who[n].out | 0) - (who[m].out | 0));
  for (const n of seq) {
    const p = who[n]; if (!p.here) continue; const d = p.tx - p.x; if (n === held) { } else if (Math.abs(d) > .5) { const far = Math.abs(d) > 100 || p.out; p.x = quick ? p.tx : far ? p.x + Math.sign(d) * Math.min(Math.abs(d), 330 * dt) : p.x + d * (1 - Math.exp(-dt * 11)); more = true; } else p.x = p.tx;
    if (p.out && Math.abs(p.tx - p.x) < 1) { p.here = 0; continue; } ease(p, 'y', p.ty); const walk = Math.abs(d) > 6 && !quick ? Math.abs(Math.sin(p.x * .13)) * 5 : 0, sway = Math.max(-26, Math.min(26, d * .5)); ease(p, 'sway', sway, 9);
    const z = WHO[n].size * L.s, up = n === held ? 5 : 0; g.save(); g.translate(p.x, L.foot + p.y); paint([[-20, 1, 1], [-4, -3], [22, -2], [30, 1, 1], [18, 4], [-12, 4]], mix(T.red, T.black, .55), { coat: 0 }); g.scale(z, z); g.translate(0, -(walk + up) / z); drawPerson(n, { gx: p.gx, mouth: p.mouth, hr: beatNod(p) + (walk ? 2 : 0), lift: p.lift, sit: p.sit, eN: p.mouth === 'smile' ? 'open' : 'open', L: { plait: { a: p.sway }, cblink: st.blink === n } }); g.restore();
  }
  on(L.mum[0], L.foot + 6, 0, L.mum[1], L.mum[1], () => on(0, -318, 0, 1, 1, () => drawPerson('mum', { gx: mu.gx, mouth: mu.mouth, hr: beatNod(mu), L: { plait: { a: 0 } } })));
  // each one's name over their head; it turns over when you pass
  if (st.tags && st.beat && !st.tall) for (const n of SIB) { const p = who[n]; if (!p.tag || !p.here || (st.beat === 1 && !st.met.has(n))) continue; const u = (now - p.flip) / 420, mid = u < .5; if (u < 1) more = true; const k = u < 1 && mid && p.was ? p.was : p.tag, sy = u < 1 ? Math.max(.06, Math.abs(Math.cos(u * Math.PI))) : 1; const z = 19; g.font = YO(z); const w = g.measureText(FORM[k].text).width; g.save(); g.translate(p.x, L.foot - headTop(n) - 13 - p.lift * L.s); g.scale(1, sy); small(FORM[k].text, -w / 2, 6, z, COL[k]); g.restore(); }
  if (st.tall) { // what you say, over your own head
    const you = who.you, z = 25, y = L.wide ? 74 : L.tall; g.font = YO(z); const sp = z * .3, w = st.tall.words.reduce((a, t) => a + g.measureText(t).width + sp, -sp); let x = Math.max(L.wide ? L.slots[0] - 24 : L.x0, Math.min(you.x - w / 2, (L.wide ? L.slots[3] - 24 : L.x1 - 30) - w)); const mid = Math.max(x + 12, Math.min(x + w - 12, you.x - 8));
    st.tall.words.forEach((t, i) => { x += small(t, x, y, z, st.tall.i === i ? COL.egbon : T.black) + sp; }); const top = L.foot - headTop('you'); line([[mid, y + 13], [(mid + you.x) / 2 - 3, (y + top) / 2 + 4], [you.x - 3, top - 5]], T.black, 2.2);
  }
  if (st.arrow === 'you' && !drag) { const x = who.you.x, y = L.foot + 33; pull([[x - 22, y], [x, y - 1], [x + 22, y]], 2, lt(T.yellow, .15)); }
  if (st.after && st.beat === 5) { // a paper folded into the wall
    const [px, py] = L.paper; at(px, py, 1.05, 9, () => { paint('0,0! 34,-2! 36,40! 2,42!', T.white, { coat: .4 }); paint('0,0! 34,-2! 35,19! 1,21!', dk(T.white, .14), { coat: 0 }); line('0,0! 34,-2! 36,40! 2,42!', T.black, 1.8, { closed: 1, even: 1 }); line('1,21! 35,19!', T.black, 1.4); for (const y of [27, 33]) line([[9, y], [28, y - 1]], T.blue, 1.8); });
  }
  if (st.flash) { const u = (now - st.flash) / 420; if (u < 1) { g.globalAlpha = 1 - u; g.fillStyle = T.white; g.fillRect(0, 0, L.W, L.H); g.globalAlpha = 1; more = true; } else st.flash = 0; }
  if (more) raf = requestAnimationFrame(draw);
}
const headTop = n => (FOOT + (WHO[n].stand.drop || 0) + ({ a: 104, b: 104, you: 122, d: 124 })[n] - (who[n].sit ? 75 : 0)) * WHO[n].size * L.s;
function relation(p, W, x) { // one arrow from the word to its owner, one along the floor from you to them
  const you = who.you, t = L.foot - headTop(st.focus) - 27, before = st.word === 'egbon', dir = before ? -1 : 1, y = L.foot + 28, from = you.x + dir * 13, to = p.x - dir * 13, lab = before ? 'before you' : 'after you';
  if (L.wide) { const a = x + W.w + 16; arrow(p.tx === L.slots[0] ? [[a, L.low - 24], [(a + p.x) / 2, t + 62], [p.x - 32, t + 24]] : [[a, L.low - 24], [(a + p.x) / 2 - 10, Math.min(t - 16, 74)], [p.x - 3, t]]); }
  else { const y0 = L.low + L.z * .3, x1 = Math.max(x + 20, Math.min(x + W.w - 20, p.x - 14)); if (t - y0 > 16) arrow([[x1, y0], [x1 + 3, (y0 + t) / 2], [p.x, t]]); }
  arrow([[from, y], [(from + to) / 2, y + 3], [to, y]], 2.2, T.white); const w = handW(lab, .82); handText(lab, Math.max(L.ox + 6, Math.min((from + to) / 2 - w / 2, L.slots[3] - w + 20)), Math.min(L.H - 5, y + 17), .82, T.white, 2);
}
const go = () => { if (!raf && bg) raf = requestAnimationFrame(draw); };

// ---- hands, keys and the list a screen reader hears ------------------------------------
const btn = {}; for (const b of document.querySelectorAll('.wall [data-n]')) btn[b.dataset.n] = b;
function boxes() {
  if (!L) return; const k = L.k, put = (b, x, y, w, h) => Object.assign(b.style, { left: x * k + 'px', top: y * k + 'px', width: w * k + 'px', height: h * k + 'px' }), three = st.order.length === 3, w = three ? 90 : L.wide ? 80 : 76, was = document.activeElement;
  for (const n of ALL) { const b = btn[n], p = who[n], i = idx(n), hid = i < 0; b.hidden = hid; if (hid) continue; const h = headTop(n) + 20, bw = n === 'you' ? 72 : w; put(b, p.tx - bw / 2, L.foot - h, bw, h + 36); }
  for (const n of SIB) { const b = btn[n], i = idx(n); if (i < 0) continue; const k2 = rel(n), quiz = st.beat === 3; b.toggleAttribute('data-choice', quiz); const t = document.createElement('span'); t.lang = 'yo'; t.textContent = FORM[k2].text; b.firstElementChild.replaceChildren(`${ABOUT[n]}. Born ${k2 === 'egbon' ? 'before' : 'after'} you, ${PLACE[i === st.order.length - 1 ? 3 : i]} in the line. `, ...(quiz ? ['Send to Grandma.'] : st.met.has(n) ? ['Your ', t, '.'] : [])); }
  const i = idx('you'); btn.you.setAttribute('aria-valuenow', i + 1); btn.you.setAttribute('aria-valuemax', st.order.length); btn.you.setAttribute('aria-valuetext', `${PLACE[i === st.order.length - 1 ? 3 : i]} in the line`); btn.you.toggleAttribute('aria-disabled', st.beat === 3 || st.beat === 4);
  const [dx, dy] = L.door, my = L.foot - 424 * L.mum[1]; put(btn.gran, dx - 2, dy, L.W - dx + 2, Math.max(56, my - dy + 14)); put(btn.mum, L.wide ? L.mum[0] - 56 : dx - 12, my + 8, L.W - (L.wide ? L.mum[0] - 56 : dx - 12), L.foot - my + 10); btn.mum.hidden = btn.paper.hidden = st.beat !== 5; put(btn.paper, L.paper[0] - 12, L.paper[1] - 14, 62, 68);
  btn.word.hidden = !st.word || st.rows > 0 || (st.beat === 3 && !st.shown); put(btn.word, L.x0, L.low - L.gap * 2 - L.z * .8, (st.word && !st.rows ? wordOf(st.word).w : 200) + 12, L.z * 1.15 + L.gap * 2); if (st.word && !st.rows) btn.word.firstElementChild.textContent = FORM[st.word].text;
  btn.piece.hidden = st.beat !== 4; const B = row(1); put(btn.piece, L.x0 + piece.tx - 8, rowLow(1) + piece.ty - 62, B.w + 20, 88); btn.piece.firstElementChild.replaceChildren(st.joined ? 'Hear ' : 'Put ', Object.assign(document.createElement('span'), { lang: 'yo', textContent: st.joined ? FORM.bro.text : FORM.bro.syls.slice(3).join('') }), st.joined ? '' : ' with his word');
  if (was && was.hidden) (st.beat === 5 ? btn.mum : btn.you.hidden ? btn.gran : btn.you).focus({ preventScroll: true });
}
for (const n of SIB) btn[n].onclick = () => touch(n);
btn.word.onclick = () => { if (st.word) { if (st.beat !== 3) quiet(); say(st.word, st.beat === 3 ? 'gran' : null).then(() => st.beat < 3 && next()); } };
btn.gran.onclick = () => { if (st.beat === 3) { if (st.open) call(st.run); return; } if (st.beat === 4) return; if (st.beat === 5 || (st.beat === 2 && st.moves)) return calls(); nod('gran'); write(LINES.door); };
btn.paper.onclick = () => { write(LINES.paper); st.focus = null; };
btn.you.onpointerdown = e => { if (st.beat > 2 && st.beat < 5) return; try { btn.you.setPointerCapture(e.pointerId); } catch { } drag = { id: e.pointerId, x: e.clientX, x0: who.you.x, moved: 0 }; };
btn.you.onpointermove = e => { if (!drag || drag.piece) return; const dx = (e.clientX - drag.x) / L.k; if (!drag.moved && Math.abs(dx) < 6) return; drag.moved = 1; held = 'you'; st.arrow = null; const s = L.slots, x = Math.max(s[0] - 18, Math.min(s[3] + 18, drag.x0 + dx)); who.you.x = who.you.tx = x; const to = Math.max(0, Math.min(3, Math.round((x - s[0]) / (s[1] - s[0])))); const at = idx('you'); if (to !== at && Math.abs(x - s[at]) > (s[1] - s[0]) * .62) move(at + Math.sign(to - at)); go(); };
const drop = () => { if (!drag || drag.piece) return; const m = drag.moved; drag = null; held = null; if (m) stand(); else { quiet(); nod('you'); st.arrow = 'you'; write(LINES.move); next(); } }; btn.you.onpointerup = drop; btn.you.onpointercancel = drop;
btn.you.onkeydown = e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? 3 : d ? idx('you') + d : null; if (to === null) return; e.preventDefault(); if (st.beat < 3 || st.beat === 5) move(to); };
btn.piece.onpointerdown = e => { if (st.joined) return; try { btn.piece.setPointerCapture(e.pointerId); } catch { } drag = { piece: 1, x: e.clientX, y: e.clientY, x0: piece.x, y0: piece.y, moved: 0 }; };
btn.piece.onpointermove = e => { if (!drag?.piece) return; const dx = (e.clientX - drag.x) / L.k, dy = (e.clientY - drag.y) / L.k; if (!drag.moved && Math.hypot(dx, dy) < 6) return; drag.moved = 1; piece.x = piece.tx = Math.max(-20, Math.min(L.wide ? 160 : 120, drag.x0 + dx)); piece.y = piece.ty = Math.max(-50, Math.min(60, drag.y0 + dy)); if (piece.x < 26 && Math.abs(piece.y) < 40) { drag = null; join(); } go(); };
const let_ = () => { if (!drag?.piece) return; const m = drag.moved; drag = null; if (m) { piece.tx = 96; piece.ty = 8; go(); } }; btn.piece.onpointerup = let_; btn.piece.onpointercancel = let_;
btn.piece.onclick = () => { if (st.joined) say('bro').then(() => { quiet(); later(4200, photo); }); else if (Math.abs(piece.x - piece.tx) < 6) join(); };
// a form in the written answer says itself here, and is an ordinary link to its recording without scripts
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); const k = a.dataset.k; if (KIT[k]) say(k); else ready.then(m => { turn++; m.audio.stop(); m.audio.play(a.href); }); };

// ---- building -------------------------------------------------------------------------
const size = () => [document.documentElement.clientWidth, innerHeight];
const first = innerWidth > innerHeight * 1.15 ? () => { } : firstWords($('.wall'), [{ yo: FORM.egbon.text, en: 'older', play: () => say('egbon') }, { yo: FORM.aburo.text, en: 'younger', col: '#1f4f86', play: () => say('aburo') }]); // held sideways there is no room for it, and the written answer is already in sight
function build() {
  L = plan(...size()); SC = Math.min(2, devicePixelRatio || 1) * L.k; PX = SC * L.s * 1.05; cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px'; guides = {}; words = {}; piece.x = piece.tx = 96; piece.y = piece.ty = 8;
  if (st.joined) piece.x = piece.tx = piece.y = piece.ty = 0; bg = studio(L); for (const n in WHO) buildPerson(n); tags(); who.gran.tx = L.gran[0]; who.mum.tx = L.mum[0]; stand(1); if (st.gone && st.beat === 3) who[st.gone].here = 0; paintLines(); boxes(); first(L.say[0] * L.k, (L.say[1] + L.say[3] + 8) * L.k, 336 * L.k); cancelAnimationFrame(raf); draw(performance.now());
}
let was = size(), tm; addEventListener('resize', () => { const s = size(); if (s[0] === was[0] && Math.abs(s[1] - was[1]) < 140) return; clearTimeout(tm); tm = setTimeout(() => { was = size(); build(); }, 150); });
addEventListener('contextmenu', e => { if (e.target.closest('.wall')) e.preventDefault(); });
setInterval(() => { if (document.hidden || calm.matches || raf) return; const n = ALL[Math.random() * 4 | 0]; st.blink = n; go(); setTimeout(() => { st.blink = null; go(); }, 130); }, 3400);
document.fonts.load('96px Andika', FORM.egbon.text).then(async f => { if (!f.length) throw new Error('Andika did not load'); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); build(); /* the answer is on the screen as text before the painting starts */ document.documentElement.classList.add('painted'); PAGE.painted = Math.round(performance.now()); requestAnimationFrame(() => setTimeout(() => window.paintedOnce(), 0)); }).catch(e => { document.documentElement.classList.remove('js'); console.error(e.message); });
})();
