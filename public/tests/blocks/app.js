// Word Bricks: a word is a row of toy bricks, one for each piece it is built from. Touch a brick and it comes away: the
// stretch of the WHOLE recording that is that piece plays, then the piece's own recording, and its picture turns up (or a
// drawn symbol where no picture can exist: symbols.js). Then the pieces go back together and the letters that are lost in
// the join fall off.
//
// A round: meet any piece that has no word to be met in, pull two or three words apart, build one or two of them from
// loose pieces by ear, and then the point of it all: a word never shown, made of pieces just met. Which picture is it?
// That last answer is kept (localStorage 'yo-blocks-v1'): the share of first-try right answers is the transfer measure.
//
// Data: blocks.json, made by tools/blocks/derive.mjs (letters and spans for each piece, and why a word cannot be played).
// The family button opens every word of a piece, and for a grown-up the whole list with what each word still needs.
//   ?decode=<word id>  choose the last word     ?word=<id>  open one word to pull apart     ?panel  open the list
import { createShell, sfx, audio, el, onTap, animate, confetti, finale, shuffle, pick, memory, path, progressStrip, realTime, reducedMotion, sleep, ghost } from '../engine/engine.js';
import { symbol } from './symbols.js';
import { usable as kitUsable } from '../engine/recording.js';
import { media } from '../engine/media.js';

const C = new URL('../content/', import.meta.url).href, PAL = ['#e4572e', '#3f7cd9', '#29a36a', '#b05ad6', '#c98a12'], Q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id), topEl = $('top'), wordEl = $('word'), trayEl = $('tray'), waveEl = $('wave'), joinEl = $('join'), famEl = $('fam'), panelEl = $('panel');
const { ctx } = audio;
let trail = null; // opened by a word trail (bundle/): its English under every brick, its line after every word, and its sentences to build
let data, byId = {}, turn = null, turns = [], strip, gen = 0, finished = false, streak = 0;

// ---------------------------------------------------------------- what this child has done here
const store = { key: 'yo-blocks-v1', read() { try { return JSON.parse(localStorage.getItem(this.key)) ?? {}; } catch { return {}; } }, write(s) { try { localStorage.setItem(this.key, JSON.stringify(s)); } catch {} },
  word(id, what) { const s = this.read(); ((s.words ??= {})[id] ??= {})[what] = Date.now(); this.write(s); },
  piece(id) { const s = this.read(); const p = ((s.pieces ??= {})[id] ??= { n: 0 }); p.n++; p.t = Date.now(); this.write(s); },
  decode(id, first, taught) { const s = this.read(); (s.decode ??= []).push({ id, first, t: Date.now(), taught }); this.write(s); } };
const met = (id) => { const s = store.read(); return !!(s.words?.[id] || memory.read()[id]); };

// ---------------------------------------------------------------- sound: any stretch of any recording, one voice at a time
const bufs = new Map(), load = (url) => { if (!bufs.has(url)) bufs.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b))); return bufs.get(url); };
let voice = 0, live = null, ticker = null;
function hush() { voice++; clearInterval(ticker); if (live) { try { live.stop(); } catch {} live = null; } wave.now = null; drawWave(); wordEl.querySelectorAll('.on').forEach((e) => e.classList.remove('on')); }
/** Plays url from a to b (seconds; the whole file without a range). onTime(t) while it plays. Resolves true if it reached the end. */
async function say(url, range, onTime) {
  hush(); const mine = voice; let buf; try { buf = await load(url); } catch { return false; } if (mine !== voice) return false;
  const a = range ? Math.max(0, range[0]) : 0, b = range ? Math.min(buf.duration, range[1]) : buf.duration, d = Math.max(0.06, b - a), t0 = ctx.currentTime + 0.02;
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf;
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + 0.012); g.gain.setValueAtTime(1, t0 + Math.max(0.02, d - 0.025)); g.gain.linearRampToValueAtTime(0, t0 + d);
  src.connect(g).connect(audio.bus.speech); src.start(t0, a, d); live = src;
  return new Promise((res) => { ticker = setInterval(() => { if (mine !== voice) { res(false); return; } const t = ctx.currentTime - t0; if (t >= d) { clearInterval(ticker); live = null; onTime?.(null); res(true); } else onTime?.(a + Math.max(0, t)); }, 25); });
}
const range = (w) => w.play ?? null;
/** A piece's stretch inside the whole, with a little air, kept inside the word. */
const stretch = (w, p) => { const lo = w.play?.[0] ?? 0, hi = w.play?.[1] ?? w.durationS; return [Math.max(lo, p.span[0] - 0.025), Math.min(hi, p.span[1] + 0.035)]; };
const ownOk = (p) => !!p.url && !p.fault, unheard = (p) => !p.bound && !ownOk(p); // unheard: no recording of its own that may be played

// ---------------------------------------------------------------- the recording drawn under the word
const wave = { peaks: null, r0: 0, r1: 1, spans: [], est: false, now: null, lit: null };
async function setWave(w) {
  wave.peaks = null; wave.spans = w.parts.map((p, k) => ({ a: p.span[0], b: p.span[1], k })); wave.est = w.spanSource === 'estimated'; wave.lit = null; wave.now = null; waveEl.classList.toggle('est', wave.est); drawWave();
  const mine = gen; let buf; try { buf = await load(w.url); } catch { return; } if (mine !== gen) return;
  const [r0, r1] = w.play ?? [0, buf.duration], ch = buf.getChannelData(0), n = 72, i0 = Math.floor(r0 * buf.sampleRate), i1 = Math.min(ch.length, Math.floor(r1 * buf.sampleRate)), step = Math.max(1, Math.floor((i1 - i0) / n));
  const peaks = []; for (let i = 0; i < n; i++) { let m = 0; for (let j = i0 + i * step; j < i0 + (i + 1) * step && j < i1; j += 8) m = Math.max(m, Math.abs(ch[j])); peaks.push(m); }
  const top = Math.max(0.05, ...peaks); wave.peaks = peaks.map((p) => p / top); wave.r0 = r0; wave.r1 = r1; drawWave();
}
function drawWave() {
  const d = Math.min(2, devicePixelRatio || 1), W = waveEl.clientWidth, H = waveEl.clientHeight; if (!W) return; if (waveEl.width !== W * d) { waveEl.width = W * d; waveEl.height = H * d; }
  const g = waveEl.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); if (!wave.peaks) return;
  const n = wave.peaks.length, bw = W / n, T = (i) => wave.r0 + ((i + 0.5) / n) * (wave.r1 - wave.r0);
  for (let i = 0; i < n; i++) {
    const t = T(i), own = wave.spans.filter((s) => t >= s.a && t < s.b), h = Math.max(3, wave.peaks[i] * (H - 6)), x = i * bw + bw * 0.18, w = bw * 0.64, played = wave.now !== null && t <= wave.now;
    const dim = wave.lit !== null && !own.some((s) => s.k === wave.lit);
    g.globalAlpha = dim ? 0.28 : played || wave.lit !== null ? 1 : 0.8;
    if (!own.length) { g.fillStyle = '#cbbfae'; g.beginPath(); g.roundRect(x, (H - h) / 2, w, h, w / 2); g.fill(); continue; }
    own.forEach((s, j) => { g.fillStyle = PAL[s.k % 5]; g.beginPath(); g.roundRect(x, (H - h) / 2 + (h / own.length) * j, w, h / own.length, w / 2); g.fill(); }); // a syllable two pieces share is drawn in both colours
  }
  g.globalAlpha = 1;
  if (wave.now !== null) { const x = ((wave.now - wave.r0) / (wave.r1 - wave.r0)) * W; g.fillStyle = '#2b2118'; g.fillRect(x - 1.5, 0, 3, H); }
}

// ---------------------------------------------------------------- drawing words and pieces
const letterHtml = (l) => `<i class="${l.dropped ? 'gone' : l.as ? 'chg' : ''}">${l.t}</i>`;
function meaning(p, small = false) { const m = el('span', 'mean' + (small ? ' small' : '')); if (p.img) m.innerHTML = `<img src="${p.img}" alt="" draggable="false">`; else { const s = symbol(p); m.innerHTML = s.html; m.classList.add('drawn'); } return m; }
/** The whole word as joined bricks: one segment for each piece's own letters. Returns the segments. */
function renderWord(w, { hollow = false } = {}) {
  wordEl.innerHTML = ''; wordEl.className = 'word' + (hollow ? ' hollow' : ''); const segs = []; let cur = null;
  w.letters.forEach((l) => {
    const k = l.p[0];
    if (!cur || cur.k !== k || l.gap) { if (l.gap && cur) wordEl.append(el('span', 'sp')); cur = { k, el: el('span', `seg c${k % 5}${w.parts[k].bound ? ' bound' : ''}`) }; cur.el.dataset.k = k; wordEl.append(cur.el); segs.push(cur); }
    const s = el('i', 'l' + (l.p.length > 1 ? ' sh' : '') + (l.how === 'tone' ? ' tn' : '') + (l.added ? ' ad' : ''), l.t); if (l.p.length > 1) s.style.setProperty('--sh', PAL[l.p[1] % 5]); cur.el.append(s);
  });
  fit(w); return segs;
}
const roomy = () => innerWidth >= 1000 && innerHeight >= 640 && innerWidth > innerHeight; // a computer: everything larger
function fit(w) { const n = w.letters.length + w.letters.filter((l) => l.gap).length * 0.5 + w.parts.length * 0.9, avail = $('bench').clientWidth - 8; wordEl.style.fontSize = Math.max(17, Math.min(innerHeight * (roomy() ? .11 : .075), roomy() ? 104 : 60, avail / (n * 0.62))) + 'px'; }
function pieceCard(p, k, { hidden = false, adult = false } = {}) {
  const c = el('button', `piece c${k % 5}${p.bound ? ' bound' : ''}`); c.dataset.k = k; c.dataset.id = p.id; c.setAttribute('aria-label', p.display);
  const brick = el('span', 'brick', p.letters.map(letterHtml).join('')), tile = parseFloat(trayEl.style.getPropertyValue('--tile')) || 96; brick.style.fontSize = Math.max(13, Math.min(roomy() ? 52 : 40, tile * 0.3, (tile * 1.5) / Math.max(1, p.letters.length))) + 'px'; c.append(brick);
  const m = hidden ? el('span', 'mean face-down', '<b>?</b>') : meaning(p); c.append(m);
  if (trail) { const n = el('span', 'note en', `${esc(trail.en(p.id) || p.en || '')}${unheard(p) ? SILENT : ''}`); n.lang = 'en'; c.append(n); }
  else if (adult) c.append(el('span', 'note', `${p.gloss ? esc(p.gloss.slice(0, 46)) : ''}${p.bound ? ' · never said alone' : p.fault ? ` · <em>${p.fault === 'no recording' ? 'recording needed' : 'new take needed'}</em>` : ''}`));
  return c;
}
const esc = (s) => (s ?? "").replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function showWhole(w, { hidden = false } = {}) {
  topEl.innerHTML = ''; topEl.className = 'top';
  const card = el('div', 'whole card-pic' + (hidden ? ' face-down' : ''));
  if (hidden) card.innerHTML = '<b>?</b>'; else if (w.img) card.innerHTML = `<img src="${w.img}" alt="" draggable="false">`; else { card.classList.add('sum'); w.parts.forEach((p, i) => { if (i) card.append(el('span', 'plus', '+')); card.append(meaning(p, true)); }); }
  topEl.append(card); return card;
}
const fly = (node, from, ms = 320) => { const to = node.getBoundingClientRect(); return animate(node, [{ transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${Math.min(1.6, Math.max(0.5, from.height / Math.max(1, to.height)))})` }, { transform: 'translate(0,0) scale(1.08)', offset: 0.8 }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'none' }); };
const traySize = (n) => { trayEl.style.setProperty('--tile', Math.floor(Math.max(54, Math.min(innerHeight > innerWidth * 1.6 ? 148 : roomy() ? 184 : 112, (trayEl.clientWidth - 10 * (n - 1) - 8) / n, trayEl.clientHeight - 64))) + 'px'); };
const karaoke = (w, segs) => (t) => { wave.now = t; drawWave(); for (const s of segs) { const p = w.parts[s.k]; s.el.classList.toggle('on', t !== null && t >= p.span[0] && t < p.span[1]); } };

// ---------------------------------------------------------------- the pieces going back together
async function joinUp(w, cards) {
  const mine = gen; joinEl.hidden = true; shell.lock(); hush(); sfx.whoosh();
  const segs = [...wordEl.querySelectorAll('.seg')];
  // the letters the join loses fall off the pieces first: that is the rule made visible
  const lost = cards.flatMap((c) => [...c.querySelectorAll('.brick .gone')]);
  for (const g of lost) { const r = g.getBoundingClientRect(), f = document.body.appendChild(el('i', 'falling', g.textContent)); f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; f.style.fontSize = getComputedStyle(g).fontSize; f.animate(reducedMotion() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 60}px, ${innerHeight * 0.3}px) rotate(${(Math.random() - 0.5) * 300}deg)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.4,0,.9,.6)' }).finished.then(() => f.remove()); g.style.visibility = 'hidden'; }
  if (lost.length) { sfx.tick(); await realTime(140); }
  await Promise.all(cards.map((c) => { const seg = segs.find((s) => s.dataset.k === c.dataset.k); if (!seg) return null; const from = c.querySelector('.brick').getBoundingClientRect(); seg.classList.remove('out'); c.classList.add('spent'); return fly(seg, from, 300); }));
  if (mine !== gen) return; wordEl.classList.remove('hollow'); wordEl.classList.add('whole-again'); sfx.boing(); navigator.vibrate?.(12);
  const r = wordEl.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, 18);
  topEl.querySelector('.whole')?.animate([{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], { duration: 380 });
  wave.lit = null; shell.unlock(); await say(w.url, range(w), karaoke(w, segs.map((e) => ({ k: +e.dataset.k, el: e }))));
}

// ---------------------------------------------------------------- turn: pull a word apart
/** `free`: opened from the list, by a grown-up: any word, with what it lacks said in words; nothing is scored. */
function explore(w, { free = false } = {}) {
  return new Promise((done) => {
    const mine = ++gen; turn = { type: 'explore', id: w.id, parts: w.parts.map((p) => p.id), pulled: [], state: 'pull' };
    showWhole(w); const segs = renderWord(w); setWave(w); trayEl.innerHTML = ''; trayEl.className = 'tray pulled'; traySize(w.parts.length);
    const slots = w.parts.map((p, k) => trayEl.appendChild(el('span', 'slot'))), cards = []; let auto = null, joining = false;
    const sayWhole = () => say(w.url, range(w), karaoke(w, segs));
    shell.replay = sayWhole;
    const pull = async (k) => {
      if (mine !== gen || joining || !w.parts[k].span) return; shell.touched(); clearTimeout(auto); const p = w.parts[k], first = !turn.pulled.includes(k);
      if (first) {
        turn.pulled.push(k); store.piece(p.id); sfx.pop(); sfx.step(turn.pulled.length - 1); navigator.vibrate?.(8);
        const from = segs.find((s) => s.k === k).el.getBoundingClientRect(); for (const s of segs) if (s.k === k) s.el.classList.add('out');
        const c = pieceCard(p, k, { adult: free }); c.classList.add('waiting'); slots[k].replaceWith(c); cards[k] = c; onTap(c, () => pull(k)); fly(c, from);
      }
      wave.lit = k; const mineV = voice + 1; cards[k].classList.add('speaking');
      // the piece inside the whole. On a trail a piece nobody has recorded is not cut out and played as if it were itself: the whole word is said, and lights up where the piece is
      const through = await say(w.url, trail && unheard(p) ? range(w) : stretch(w, p), (t) => { wave.now = t; drawWave(); });
      cards[k]?.classList.remove('waiting'); if (first) sfx.tap();
      if (through && mine === gen) { await realTime(90); if (voice === mineV && ownOk(p)) await say(p.url, p.play); else if (voice === mineV && p.bound) sfx.soft(); } // then the piece itself
      cards[k]?.classList.remove('speaking'); if (voice === mineV || !live) { wave.lit = null; drawWave(); }
      if (mine === gen && turn.pulled.length === w.parts.length && !joining) { turn.state = 'join'; joinEl.hidden = false; auto = setTimeout(() => join(), trail ? 9000 : 2600); }
    };
    const join = async () => { if (joining || mine !== gen) return; joining = true; clearTimeout(auto); turn.state = 'joining'; await joinUp(w, cards.filter(Boolean)); if (mine !== gen) return; if (!free) { store.word(w.id, 'explored'); strip.add(starOf(w)); if (trail) { turn.state = 'told'; await tell(w); if (mine !== gen) return; } } turn.state = 'done'; await realTime(free ? 200 : 260); if (mine === gen) done(); };
    for (const s of segs) onTap(s.el, () => pull(s.k));
    joinEl.__tap = join; turn.pull = pull; turn.join = join;
    shell.prompt(async () => { await realTime(120); await sayWhole(); }, { answerable: true });
  });
}
/** What the trail says about a word once it is whole again. It stays until it has been read. */
async function tell(w) {
  const box = el('div', 'told'), line = trail.says(w.id), go = el('button', 'told-go', 'Go on ➜'); if (!line) return; go.type = 'button'; go.lang = 'en'; box.append(line, go); trayEl.innerHTML = ''; trayEl.className = 'tray telling'; trayEl.append(box); turn.go = go; await new Promise((r) => { onTap(go, r); });
}
/** The sentence is built: it is heard once more, and then it is the learner's to say. Nobody listens and nobody marks it. */
async function aloud(w, again) {
  const box = el('div', 'told', '<p>Say it out loud, together with the recording or after it.</p>'), row = el('div', 'told-row'), hear = el('button', 'told-go quiet', 'Hear it'), go = el('button', 'told-go', 'I said it ➜'); for (const b of [hear, go]) { b.type = 'button'; b.lang = 'en'; } box.lang = 'en'; row.append(hear, go); box.append(row);
  trayEl.innerHTML = ''; trayEl.className = 'tray telling'; trayEl.append(box); turn.go = go; onTap(hear, again); await new Promise((r) => { onTap(go, r); });
}
/** A sentence of the trail as something to build: one brick for each of its words, in the words' own colours. Its recording is whole and is never cut. */
function phrase({ ex, keys, extra = [], pic = null }) {
  const { K } = trail, s = K.sentence(ex), part = (key) => { const v = K.word(key); return { id: v.kit ?? key, key, display: v.text, en: v.en, img: v.img, url: v.url, fault: v.url ? null : 'no recording', bound: false, gloss: v.en, letters: [...v.text.normalize('NFC').matchAll(/\P{M}\p{M}*/gu)].map(([t]) => ({ t })) }; };
  const parts = keys.map((k, i) => ({ ...part(k), span: s.at[i] ?? [-1, -1] })), letters = s.words.flatMap((t, k) => [...t.replace(/[.,!?]/g, '').normalize('NFC').matchAll(/\P{M}\p{M}*/gu)].map(([c], i) => ({ t: c, p: [k], gap: i === 0 && k > 0 })));
  return { w: { id: ex, sentence: true, pic: pic && trail.picture(pic), display: s.text, en: s.en, url: s.url, play: null, durationS: s.ms / 1000, img: null, parts, letters }, extra: extra.map(part) };
}
const SILENT = `<i class="silent" role="img" aria-label="not recorded yet" title="not recorded yet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`; // a small crossed-out speaker: nobody has recorded this piece by itself yet
const starOf = (w) => (w.sentence && w.pic ? `<img src="${w.pic}" alt="">` : w.img ? `<img src="${w.img}" alt="">` : '🧱');

// ---------------------------------------------------------------- turn: meet one piece that no word here introduces
function meetPiece(p) {
  return new Promise((done) => {
    const mine = ++gen; turn = { type: 'meet', id: p.id, state: 'tap' }; hush(); wave.peaks = null; drawWave();
    const fake = { ...p, img: p.img, parts: [p] }; showWhole(fake); wordEl.innerHTML = ''; wordEl.className = 'word'; const seg = wordEl.appendChild(el('span', 'seg c0', `<i class="l">${p.display}</i>`)); fit({ letters: [...p.display], parts: [p] }); trayEl.innerHTML = ''; trayEl.className = 'tray';
    const sayIt = () => say(p.url, p.play); shell.replay = sayIt; let tapped = false;
    const tap = async () => { if (mine !== gen || tapped) return; tapped = true; shell.lock(); sfx.pop(); store.piece(p.id); seg.animate([{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 300 }); shell.unlock(); await sayIt(); if (mine !== gen) return; strip.add(starOf(p)); sfx.step(0); done(); };
    onTap(seg, tap); onTap(topEl.querySelector('.whole'), tap); turn.tap = tap;
    shell.prompt(async () => { await realTime(120); await sayIt(); }, { answerable: true });
  });
}

// ---------------------------------------------------------------- turn: build a word from loose pieces, by ear
function build(w, extra) {
  return new Promise((done) => {
    const mine = ++gen; let next = 0, missed = false, slipped = null; turn = { type: 'build', id: w.id, parts: w.parts.map((p) => p.id), get next() { return w.parts[next]?.id; }, state: 'build' };
    const card = w.sentence ? askFor(w) : showWhole(w, { hidden: true }); const segs = renderWord(w, { hollow: true }); for (const s of segs) s.el.classList.add('out'); if (w.sentence) { hush(); wave.peaks = null; drawWave(); } else setWave(w);
    const loose = shuffle([...w.parts.map((p, k) => ({ p, k })), ...extra.map((p) => ({ p: { ...p, letters: p.letters.map((l) => ({ t: l.t })) }, k: -1 }))]); turn.tray = loose.map((x) => x.p.id);
    trayEl.innerHTML = ''; trayEl.className = 'tray' + (w.sentence ? ' words' : ''); traySize(loose.length); const cards = [];
    const sayWhole = () => say(w.url, range(w), (t) => { wave.now = t; drawWave(); }); shell.replay = sayWhole;
    const place = async (x, c) => {
      if (mine !== gen || c.classList.contains('spent')) return; shell.touched();
      const want = w.parts[next], right = x.k === next || (x.k >= 0 && x.p.id === want.id && !c.classList.contains('spent'));
      if (!right) { // not this one, not now: it says what it is and goes back
        if (!missed) { missed = true; slipped = want.id; streak = 0; } sfx.bump(); c.classList.remove('wobble'); void c.offsetWidth; c.classList.add('wobble', 'tried'); if (ownOk(x.p)) say(x.p.url, x.p.play); return;
      }
      const k = next++; sfx.step(k); navigator.vibrate?.(8); c.classList.add('spent'); c.dataset.k = k; store.piece(want.id);
      const from = c.querySelector('.brick').getBoundingClientRect(); for (const s of segs) if (s.k === k) { s.el.classList.remove('out'); fly(s.el, from, 260); }
      wave.lit = k;
      if (w.sentence && next < w.parts.length) { wave.lit = null; if (ownOk(want)) say(want.url, want.play); return; }
      if (next < w.parts.length) { say(w.url, stretch(w, want), (t) => { wave.now = t; drawWave(); }); return; }
      // complete
      shell.lock(); turn.state = 'joining'; wordEl.classList.remove('hollow'); wordEl.classList.add('whole-again'); sfx.boing(); if (!missed) sfx.cheer();
      if (w.sentence) { card.classList.add('said'); setWave(w); } else {
      card.classList.remove('face-down'); card.innerHTML = ''; if (w.img) card.innerHTML = `<img src="${w.img}" alt="" draggable="false">`; else { card.classList.add('sum'); w.parts.forEach((p, i) => { if (i) card.append(el('span', 'plus', '+')); card.append(meaning(p, true)); }); } }
      if (!w.sentence) card.animate([{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 260 }); const r = wordEl.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, missed ? 10 : 26);
      wave.lit = null; realTime(300).then(() => { if (mine === gen) shell.unlock(); }); await say(w.url, range(w), karaoke(w, segs)); if (mine !== gen) return;
      if (w.sentence) { for (const p of w.parts) if (p.img) memory.seen(p.id, p.id !== slipped, { kind: 'made', choices: loose.length }); /* only the word that was not found is a miss, not the whole sentence */ if (trail) await aloud(w, sayWhole); else await realTime(700); } else { memory.seen(w.id, !missed); store.word(w.id, 'built'); } if (!missed || path.gentle) strip.add(starOf(w)); turn.state = 'done'; await realTime(260); if (mine === gen) done();
    };
    loose.forEach((x, i) => { const c = pieceCard(x.p, w.sentence ? (x.k < 0 ? w.parts.length : x.k) % 5 : (i + 3) % 5); /* a word of a sentence keeps its colour when it is placed; else colour by place on the table: it must not tell which pieces belong */ if (w.sentence) c.classList.add('word-only'); /* the words by themselves: what they mean is the question, and a wrong one answers it */ trayEl.append(c); cards.push(c); onTap(c, () => place(x, c)); });
    cards.forEach((c, i) => c.animate([{ translate: '0 40px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 260, delay: i * 50, fill: 'backwards', easing: 'ease-out' }));
    turn.place = (id) => { const i = loose.findIndex((x, j) => x.p.id === id && !cards[j].classList.contains('spent')); if (i >= 0) place(loose[i], cards[i]); };
    shell.prompt(async () => { await realTime(160); if (!w.sentence) await sayWhole(); }, { answerable: true }); // a sentence is asked for in English: hearing it is the hint, on the speaker
  });
}
/** What is to be said, in English, with the picture of the word it turns on. */
function askFor(w) { topEl.innerHTML = ''; topEl.className = 'top'; const c = el('div', 'whole card-pic ask'), p = w.pic ?? [...w.parts].reverse().find((x) => x.img)?.img; if (p) c.append(Object.assign(el('img'), { src: p, alt: '', draggable: false })); const t = el('span', 'ask-en'); t.lang = 'en'; t.textContent = w.en; c.append(t); topEl.append(c); return c; }

// ---------------------------------------------------------------- turn: a word never met, made of pieces just met. Which picture?
function decode(w, foils, taught) {
  return new Promise((done) => {
    const mine = ++gen; let missed = false; const choices = shuffle([w, ...foils]); turn = { type: 'decode', id: w.id, want: w.id, choices: choices.map((c) => c.id), parts: w.parts.map((p) => p.id), state: 'choose', firstTry: null };
    topEl.innerHTML = ''; topEl.className = 'top choices';
    const segs = renderWord(w); setWave(w); trayEl.innerHTML = ''; trayEl.className = 'tray pulled'; traySize(w.parts.length); const slots = w.parts.map(() => trayEl.appendChild(el('span', 'slot ghosty'))), cards = [];
    const sayWhole = () => say(w.url, range(w), karaoke(w, segs)); shell.replay = sayWhole;
    // a piece may be heard, inside the word and alone, as often as wanted; what it means stays face-down until a wrong guess
    const hear = async (k) => { if (mine !== gen || turn.state !== 'choose') return; shell.touched(); const p = w.parts[k]; sfx.tap(); if (!cards[k]) { const c = pieceCard(p, k, { hidden: !missed }); slots[k].replaceWith(c); cards[k] = c; onTap(c, () => hear(k)); c.animate([{ scale: '.6', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 200 }); } wave.lit = k; const v = voice + 1; const ok = await say(w.url, stretch(w, p), (t) => { wave.now = t; drawWave(); }); if (ok && voice === v && ownOk(p)) { await realTime(90); if (voice === v) await say(p.url, p.play); } if (voice === v) { wave.lit = null; drawWave(); } };
    for (const s of segs) onTap(s.el, () => hear(s.k));
    const reveal = () => w.parts.forEach((p, k) => { const c = pieceCard(p, k); (cards[k] ?? slots[k]).replaceWith(c); cards[k] = c; onTap(c, () => hear(k)); c.animate([{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 240, delay: k * 70, fill: 'backwards' }); });
    const choose = async (c, node) => {
      if (mine !== gen || turn.state !== 'choose' || node.classList.contains('no')) return; shell.touched();
      if (c.id !== w.id) { if (!missed) { missed = true; streak = 0; store.decode(w.id, false, taught); turn.firstTry = false; reveal(); } sfx.bump(); node.classList.add('no', 'wobble'); sayWhole(); return; }
      turn.state = 'won'; shell.lock(); if (!missed) { store.decode(w.id, true, taught); turn.firstTry = true; streak++; } node.classList.add('yes'); sfx.cheer(); navigator.vibrate?.(15); const r = node.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, missed ? 14 : 40);
      topEl.querySelectorAll('.choice:not(.yes)').forEach((n) => n.classList.add('no')); if (!missed) reveal();
      realTime(300).then(() => { if (mine === gen) shell.unlock(); }); await sayWhole(); if (mine !== gen) return; memory.seen(w.id, !missed); store.word(w.id, 'decoded'); if (!missed) strip.add(starOf(w)); await realTime(420); if (mine === gen) done();
    };
    for (const c of choices) { const n = el('button', 'choice card-pic', `<img src="${c.img}" alt="" draggable="false">`); n.dataset.choice = c.id; n.setAttribute('aria-label', 'a picture'); topEl.append(n); onTap(n, () => choose(c, n)); }
    [...topEl.children].forEach((n, i) => n.animate([{ scale: '.3', opacity: 0 }, { scale: '1.05', opacity: 1, offset: 0.8 }, { scale: '1' }], { duration: 280, delay: i * 70, fill: 'backwards' }));
    turn.choose = (id) => { const n = topEl.querySelector(`[data-choice="${id}"]`); if (n) choose(byId[id] ?? data.foilById[id], n); }; turn.hear = hear;
    shell.prompt(async () => { await realTime(260); await sayWhole(); }, { answerable: true });
  });
}

// ---------------------------------------------------------------- the round
const usable = (w) => w.playable && w.parts.every((p, k) => w.letters.some((l) => l.p[0] === k));
// a piece's own picture is a fair wrong answer only when the other piece changes what is seen, and the two pictures are not the same kind of thing (hand and palm)
const nearFoilOk = (w, p) => p.img && p.img !== w.img && p.category !== w.category && w.parts.some((o) => o !== p && !o.bound && o.category !== 'pronoun');
// The data has no field for "a child can see this" (ilé ìdáná is house + cooking; àmọ̀tẹ́kùn is a five-step riddle; ẹkùn
// is a prefix on "growl" only for a linguist). Until it has one, a child's round leaves out the two riddles by name, and
// any word with no picture that hangs on a piece never said alone (ìfẹ́, àná): those stay in the list for grown-ups.
const RIDDLE = new Set(['amotekun_cheetah', 'ekun_leopard']);
const forChild = (w) => usable(w) && !RIDDLE.has(w.id) && (w.img || w.parts.every((p) => !p.bound));
const targetsOf = (play) => play.filter((w) => w.img && w.parts.some((p) => !p.bound && play.some((x) => x.id !== w.id && (x.id === p.id || x.parts.some((q) => q.id === p.id)))));
function planRound() {
  const play = data.words.filter(forChild), s = store.read(), tried = (id) => (s.decode ?? []).filter((d) => d.id === id).length;
  const sibs = (d, p) => play.filter((w) => w.id !== d.id && (w.id === p.id || w.parts.some((x) => x.id === p.id)));
  // a word list (?path=..&focus=<kit ids>): each of those words that has pieces is pulled apart, then built, and nothing else is asked
  if (trail) { // the step's words are pulled apart, then its sentences are built. ?gaps lets in a word with a piece nobody has recorded
    const list = path.focus.map((id) => byId[id]).filter((w) => w && !trail.step.builds?.length && (usable(w) || (path.gaps && !takeBad(w) && w.parts.every((p, k) => p.span && w.letters.some((l) => l.p[0] === k)))));
    return { D: list.at(-1), list: [...list.map((w) => ({ type: 'explore', w })), ...(trail.step.builds ?? []).map((b) => ({ type: 'build', ...phrase(b) }))] };
  }
  const mine = path.active ? path.focus.map((id) => byId[id]).filter((w) => w && usable(w)) : [];
  if (mine.length) return { D: mine.at(-1), list: mine.flatMap((w) => [{ type: 'explore', w }, { type: 'build', w, extra: [] }]) };
  const targets = targetsOf(play);
  const D = byId[Q.get('decode')] ?? shuffle(targets).sort((a, b) => tried(a.id) - tried(b.id) || +met(a.id) - +met(b.id))[0];
  const teach = [], meets = [], covered = () => new Set(teach.flatMap((w) => [w.id, ...w.parts.map((p) => p.id)]));
  for (const p of D.parts) { if (covered().has(p.id)) continue; const c = sibs(D, p).filter((w) => !teach.includes(w)).sort((a, b) => +(b.id === p.id) - +(a.id === p.id) || +!!b.img - +!!a.img || a.parts.length - b.parts.length || Math.random() - 0.5); if (c.length && teach.length < 3) teach.push(c[0]); else if (!p.bound && ownOk(p)) meets.push(p); }
  const builds = shuffle(teach).slice(0, meets.length ? 1 : 2);
  const strays = (w) => { const pool = [...new Map([...teach, D].flatMap((x) => x.parts).filter((p) => !w.parts.some((q) => q.id === p.id || q.display === p.display)).map((p) => [p.id, p])).values()]; return shuffle(pool).slice(0, w.parts.length > 2 ? 1 : pool.length > 1 && innerWidth > 380 ? 2 : 1); };
  // foils: a pictured piece of the word itself when that is fair (má sunkún against sunkún: the child must have heard má), a word just pulled apart, then anything far
  const near = [...D.parts.filter((p) => nearFoilOk(D, p)).map((p) => ({ id: p.id, img: p.img })), ...teach.filter((w) => w.img && w.img !== D.img).map((w) => ({ id: w.id, img: w.img }))];
  const far = shuffle(data.foils.filter((f) => f.img !== D.img && !near.some((n) => n.img === f.img) && !D.parts.some((p) => p.img === f.img)));
  const own = near.filter((n) => D.parts.some((p) => p.id === n.id)); const foils = [...new Map([...(own.length ? shuffle(own) : shuffle(near)).slice(0, 1), ...far].map((f) => [f.img, f])).values()].slice(0, 2);
  return { D, list: [...meets.map((p) => ({ type: 'meet', p })), ...teach.map((w) => ({ type: 'explore', w })), ...builds.map((w) => ({ type: 'build', w, extra: strays(w) })), { type: 'decode', w: D, foils, taught: [...teach.map((w) => w.id), ...meets.map((p) => p.id)] }] };
}
async function round() {
  finished = false; streak = 0; const { D, list } = planRound(); turns = list; strip = progressStrip(shell, list.length, '🧱'); famEl.hidden = !!trail; // the lists of families hold words a trail has not come to
  for (const t of list) { if (t.type === 'meet') await meetPiece(t.p); else if (t.type === 'explore') await explore(t.w); else if (t.type === 'build') await build(t.w, t.extra); else await decode(t.w, t.foils, t.taught); }
  if (trail) { finished = true; turn = { type: 'end', state: 'end' }; finale(D ? `<div class="fin">${D.img ? `<img src="${D.img}" alt="">` : ''}<div class="word fin-word">${wordEl.innerHTML}</div></div>` : `<img class="fin-pic" src="${trail.picture(trail.step.builds?.at(-1)?.pic ?? 'ate')}" alt="">`, () => round(), { best: false }); return; }
  // the end: the family of the busiest piece of the last word, with the new word in it
  const star = [...D.parts].sort((a, b) => famPlay(b.id) - famPlay(a.id) || famSize(b.id) - famSize(a.id))[0]; turn = { type: 'family', id: star.id, state: 'family' };
  await family(star.id, { child: true }); finished = true; turn = { type: 'end', state: 'end' };
  finale(`<div class="fin">${D.img ? `<img src="${D.img}" alt="">` : ''}<div class="word fin-word">${wordEl.innerHTML}</div></div>`, () => round(), { best: false });
}

// ---------------------------------------------------------------- families, and the list for a grown-up
const famPlay = (id) => [...(data.pieces[id]?.words ?? []), ...(data.pieces[id]?.inside ?? [])].filter((x) => byId[x] && usable(byId[x])).length;
const famSize = (id) => (data.pieces[id]?.words.length ?? 0) + (data.pieces[id]?.inside.length ?? 0);
const mini = (w, hot) => `<span class="word mini">${(() => { let h = '', cur = null; for (const l of w.letters) { const k = l.p[0]; if (cur !== k || l.gap) { if (cur !== null) h += '</span>'; if (l.gap) h += '<span class="sp"></span>'; h += `<span class="seg c${hot ? 0 : k % 5}${hot && w.parts[k].id !== hot ? ' cool' : ''}">`; cur = k; } h += `<i class="l">${l.t}</i>`; } return h + '</span>'; })()}</span>`;
/** Every word that holds this piece. For a child: words met are bright, the rest wait as pale bricks (still touchable). */
function family(id, { child = false } = {}) {
  return new Promise((done) => {
    const p = data.pieces[id]; hush(); panelEl.hidden = false; panelEl.className = 'panel fam' + (child ? ' child' : ''); panelEl.innerHTML = '';
    const head = el('div', 'fam-head'); const me = el('button', 'piece c0 big' + (p.bound ? ' bound' : '')); me.append(el('span', 'brick', `<i>${p.display}</i>`), meaning({ ...p, img: p.image && media(C + p.image) })); head.append(me);
    if (!child) head.append(el('div', 'fam-note', `<b>${esc(p.display)}</b> ${esc(p.gloss || '')}${p.bound ? '<br>Never said alone: it is heard inside the words below.' : p.fault ? `<br><em>${p.fault === 'no recording' ? 'Recording needed' : 'New take needed (' + esc(p.fault) + ')'}</em>` : ''}`));
    const list = el('div', 'fam-list'), all = [...p.words.map((x) => [x, false]), ...p.inside.map((x) => [x, true])];
    onTap(me, () => { sfx.pop(); if (p.audio && !p.fault) say(media(C + p.audio), p.play); });
    for (const [wid, nested] of all) {
      const w = byId[wid]; if (!w) continue; const ok = usable(w), known = met(wid), part = w.parts.find((q) => q.id === id);
      const b = el('button', 'fam-word' + (ok ? '' : ' blocked') + (known || !child ? ' known' : ' waiting') + (nested ? ' nested' : ''), `${w.img ? `<img src="${w.img}" alt="">` : '<span class="nopic"></span>'}${mini(w, id)}${child && !ok ? '<span class="needs" aria-label="waiting for a recording"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M8.500 21h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>' : ''}${child ? '' : `<span class="fam-gloss">${esc(w.gloss)}${nested ? ' · holds it inside another piece' : ''}${ok ? '' : `<br><em>${esc(w.why.join('; '))}</em>`}</span>`}`);
      b.dataset.id = wid; list.append(b);
      onTap(b, async () => { sfx.tap(); b.classList.add('speaking'); if (part?.span && !takeBad(w)) { const v = voice + 1; const okk = await say(w.url, stretch(w, part)); if (okk && voice === v) { await realTime(120); await say(w.url, range(w)); } } else if (!takeBad(w)) await say(w.url, range(w)); b.classList.remove('speaking'); }, { drag: true });
    }
    const foot = el('div', 'fam-foot'); const go = el('button', 'round-btn go', child ? '✓' : '←'); go.setAttribute('aria-label', child ? 'Done' : 'Back'); foot.append(go); if (!child) { const more = el('button', 'text-btn', 'All pieces and words'); foot.append(more); onTap(more, () => { listPanel(); }); }
    panelEl.append(head, list, foot); onTap(go, () => { hush(); panelEl.hidden = true; done(); });
    if (child) { sfx.win(); [...list.children].forEach((n, i) => n.animate([{ translate: '0 30px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 260, delay: 80 * i, fill: 'backwards' })); if (p.audio && !p.fault) say(media(C + p.audio), p.play); }
    turn && (turn.done = () => { hush(); panelEl.hidden = true; done(); });
  });
}
const takeBad = (w) => w.why.some((y) => /^whole: take/.test(y));
/** The list, in English, for whoever is building or checking: every piece that makes two or more words, every decomposed word and what it lacks. */
function listPanel() {
  hush(); panelEl.hidden = false; panelEl.className = 'panel list'; const s = store.read(), dec = s.decode ?? [], play = data.words.filter(usable);
  const fams = Object.values(data.pieces).filter((p) => famSize(p.id) >= 2).sort((a, b) => famSize(b.id) - famSize(a.id));
  const badge = (w) => (usable(w) ? `<b class="ok">${w.spanSource === 'aligned' ? 'plays' : w.spanSource === 'hand' ? 'plays · timed by hand' : 'plays · spans estimated'}</b>` : `<b class="no">${esc(w.why[0])}</b>`);
  panelEl.innerHTML = `<div class="list-head"><button class="round-btn go" aria-label="Back">←</button><div><h1>Word Bricks: every word and its pieces</h1><p>${play.length} of ${data.words.length} decomposed kit words can be played today (Put It Together plays 9). ${play.filter((w) => w.spanSource === 'estimated').length} of them use estimated spans. Nobody has listened to any stretch. A child's round draws on ${data.words.filter(forChild).length} of them; ${targetsOf(data.words.filter(forChild)).length} can be the unseen last word.</p><p>Decode turns on this device: ${dec.length}; right at the first try: ${dec.filter((d) => d.first).length}.</p></div></div>
  <h2>Families</h2><div class="chips">${fams.map((p) => `<button class="chip" data-fam="${p.id}"><i>${p.display}</i> <span>${famSize(p.id)}</span></button>`).join('')}</div>
  <h2>Words</h2><div class="rows">${data.words.map((w) => `<button class="row" data-word="${w.id}">${mini(w)}<span class="row-parts">${w.parts.map((p) => p.letters.map(letterHtml).join('')).join(' + ')}</span><span class="row-gloss">${esc((w.gloss ?? "").slice(0, 60))}</span><span class="row-state">${badge(w)} · letters ${w.confidence}${w.joins.some((j) => !['phrase', 'joined'].includes(j.type)) ? ' (' + [...new Set(w.joins.map((j) => j.type).filter((t) => !['phrase', 'joined'].includes(t)))].join(', ') + ')' : ''}</span></button>`).join('')}</div>`;
  onTap(panelEl.querySelector('.go'), () => { panelEl.hidden = true; if (broken) { broken = false; round(); } });
  panelEl.querySelectorAll('[data-fam]').forEach((b) => onTap(b, () => family(b.dataset.fam), { drag: true }));
  panelEl.querySelectorAll('[data-word]').forEach((b) => onTap(b, () => { const w = byId[b.dataset.word]; if (!w.parts.every((p) => p.span) || !w.parts.every((p, k) => w.letters.some((l) => l.p[0] === k))) { sfx.bump(); return; } panelEl.hidden = true; freeWord(w); }, { drag: true }));
}
let broken = false; // a word opened from the list takes the table: the round starts again afterwards
async function freeWord(w) { broken = true; joinEl.hidden = true; document.body.classList.add('free'); await explore(w, { free: true }); document.body.classList.remove('free'); listPanel(); }

// ---------------------------------------------------------------- start
const onTrail = path.trail(); onTrail.then((t) => { if (t) document.body.classList.add('of-trail'); }); // the painted room, from the moment the page is there
const shell = createShell({ answerable: true, replay: null, onIdle: () => { if (turn?.type === 'meet' && turn.state === 'tap') ghost.tap(wordEl.querySelector('.seg')); else if (turn?.type === 'explore' && turn.state === 'pull' && !turn.pulled.length) ghost.tap(wordEl.querySelector('.seg')); else shell.doReplay(); },
  onStart: async () => {
    trail = await onTrail;
    data = await (await fetch('blocks.json')).json();
    for (const w of data.words) { w.url = media(C + w.audio); w.img = trail?.pic(w.id) ?? (w.image && media(C + w.image)); for (const p of w.parts) { p.url = p.audio && media(C + p.audio); p.img = trail?.pic(p.id) ?? (p.image && media(C + p.image)); } byId[w.id] = w; }
    // blocks.json has its own list of faults, and it lets through takes the kit has ruled out since. On a trail the kit decides (engine/recording.js)
    if (trail) for (const w of data.words) for (const p of w.parts) { const row = trail.K.byId[p.id]; if (!p.bound) p.fault = row && kitUsable(row) ? null : 'no recording that may be played'; }
    data.foilById = {}; for (const f of data.foils) { f.img = media(C + f.image); data.foilById[f.id] = f; } for (const p of Object.values(data.pieces)) if (p.image && !data.foilById[p.id] && !byId[p.id]) data.foilById[p.id] = { id: p.id, img: media(C + p.image) };
    onTap(joinEl, () => joinEl.__tap?.()); onTap(famEl, () => { if (turn?.type === 'family') return; hush(); const w = byId[turn?.id], p = w ? [...w.parts].sort((a, b) => famSize(b.id) - famSize(a.id))[0] : null; if (p && famSize(p.id) > 1 && turn?.type !== 'decode') family(p.id); else listPanel(); });
    addEventListener('resize', () => { const w = byId[turn?.id]; if (w) fit(w); drawWave(); });
    if (Q.has('word') && byId[Q.get('word')]) { strip = progressStrip(shell, 0); famEl.hidden = false; freeWord(byId[Q.get('word')]); return; }
    if (Q.has('panel')) { strip = progressStrip(shell, 0); famEl.hidden = false; listPanel(); return; }
    round();
  } });
shell.lock();
window.__game = { get turn() { return turn; }, get turns() { return turns.map((t) => ({ type: t.type, id: (t.w ?? t.p).id })); }, get locked() { return shell.locked; }, get finished() { return finished; }, get store() { return store.read(); }, get data() { return data; }, family, listPanel, get panelOpen() { return !panelEl.hidden; }, get counts() { const c = data.words.filter(forChild); return { playable: data.words.filter(usable).length, forChild: c.length, targets: targetsOf(c).map((w) => w.display) }; } };
