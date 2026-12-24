// The Colour Shop (colours/): a tailor and dyer's shop in town, in four short acts.
//   1 sort   things of eleven colours arrive; three basins take them: pupa, dúdú, funfun. Orange and yellow turn out to
//            belong with red, blue and deep green with black, cream and ash with white.
//   2 pick   an order comes in on the phone as a voice note: "aṣọ pupa". The colour is the word that decides, then the
//            thing is, then both: the colour word comes after the noun.
//   3 dye    the same orders, but the thing is undyed: mix the pot from five dyes (a real paint mix), watch which of the
//            three words the pot is as it changes, and dip.
//   4 name   àwọ̀ + a thing names a colour after it: build three, then name three cloths.
// Recordings: none of the colour words is recorded (clips.json is the list; audio/index.json says which files exist, see
// clips.mjs). A word with no recording is never faked: the drum plays its tones, the written word carries a
// crossed-out microphone, and an order that cannot be heard is shown as pictures.
//   ?clips=test   dev server only: stand-in kit recordings for some clips, to exercise the audio path (a banner says so)
//   ?act=pick|dye|name   dev server only: start at that act
import { loadContent, createShell, audio, sfx, el, onTap, animate, confetti, centre, ghost, finale, shuffle, pick, sleep, realTime, memory } from '../engine/engine.js';
import { FAMILIES, FAMILY_ORDER, SHADES, THINGS, SHORT, AWO, DERIVED, TEST_STANDINS, tonesOf } from './content.js';
import { mix, family, apart, DYES, WATER, POT } from './mix.js';
import * as art from './art.js';
import { media } from '../engine/media.js';

const Q = new URLSearchParams(location.search), DEV = ['localhost', '127.0.0.1'].includes(location.hostname);
const PAPER = '#fffaf0';
const g = window.__game = { phase: 'load', act: null, score: 0, done: 0, total: 0, misses: 0, heard: [], item: null, order: null, pot: null, name: null, round: 0 };

// ---------------------------------------------------------------- what this device remembers
const KEY = 'yo-colours-v1';
const store = (() => { try { return { rounds: 0, shades: {}, names: {}, made: [], ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { rounds: 0, shades: {}, names: {}, made: [] }; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
/** A first answer to something: was it right? (Later tries at the same turn are not counted.) */
const note = (group, id, ok) => { const s = (store[group][id] ??= { n: 0, first: 0 }); s.n++; if (ok) s.first++; save(); };

// ---------------------------------------------------------------- the page
const content = await loadContent();
const index = await fetch('audio/index.json').then((r) => r.json()).catch(() => ({ have: [] }));
const have = new Set(index.have ?? []);
const standin = DEV && Q.get('clips') === 'test' ? Object.fromEntries(Object.entries(TEST_STANDINS).map(([k, v]) => [k, content.byId[v]?.audio]).filter(([, v]) => v)) : {};
/** The file for a clip, or null while nobody has recorded it. */
const clipUrl = (id) => (!id ? null : have.has(id) ? media(`audio/${id}.mp3`) : standin[id] ?? null);
const noun = (id) => content.byId[id], artOf = (id) => THINGS.find((t) => t.id === id).art;
const phraseClip = (n, f) => `ph-${SHORT[n]}-${f}`;

const stage = document.body.appendChild(el('div', 'stage'));
const BOLTS = ['adire', 'kente', 'dots', 'plain-r', 'zig', 'adire2', 'plain-y', 'check', 'dots2', 'plain-g'];
stage.innerHTML = `<div class="shop"><div class="shelf">${BOLTS.map((b) => `<i class="bolt b-${b}"></i>`).join('')}</div>
  <div class="sign" lang="yo"><span>${noun('aso_cloth').display.toLocaleUpperCase('yo')}</span></div><div class="window">${art.street()}</div><div class="floor"></div></div>
  <div class="garland"></div><div class="play"><div class="order" hidden></div><div class="mid"></div><div class="dock"></div></div>`;
const $ = (s, r = stage) => r.querySelector(s);
const play = $('.play'), order = $('.order'), mid = $('.mid'), dock = $('.dock'), garland = $('.garland');
if (Object.keys(standin).length) document.body.append(el('div', 'testbar', 'Test audio: stand-in recordings, not the colour words'));
const fit = () => {
  const W = innerWidth, H = innerHeight, land = W > H * 1.15;
  stage.classList.toggle('land', land);
  stage.style.setProperty('--u', (land ? Math.min(W / 860, H / 420) : Math.min(W / 430, H / 770)) + 'px');
};
fit(); addEventListener('resize', fit);

// ---------------------------------------------------------------- voice: recordings where they exist, the drum where not
const PITCH = { low: 0.74, mid: 1, high: 1.36 };
let voice = 0;
const KIT = Symbol('a kit recording');
/** A written word with its tune drawn over it, and a crossed microphone while it has no recording. */
function tag(text, clip, cls = '') {
  const held = clip === KIT || !!clipUrl(clip);
  return `<span class="wd ${cls}${held ? '' : ' unrecorded'}"><span class="tune">${tonesOf(text).map((t) => `<i class="t-${t}"></i>`).join('')}</span><b lang="yo">${text}</b>${held ? '' : `<span class="needs" title="Recording needed">${art.NOMIC}</span>`}</span>`;
}
/** Say a list of parts in order: { url } plays a recording, { tones } plays the word's tune on the drum (never a voice).
 * `node` is lit while its part sounds. A newer utterance cuts an older one off. */
async function utter(parts) {
  const me = ++voice; audio.stop();
  for (const p of parts) {
    if (me !== voice) return false;
    p.node?.classList.add('saying');
    g.heard.push({ what: p.what, how: p.url ? p.how ?? 'clip' : 'drum' });
    if (p.url) await audio.play(p.url);
    else for (const [i, t] of p.tones.entries()) { if (me !== voice) break; sfx.drum(PITCH[t]); const d = p.node?.querySelectorAll('.tune i')[i]; d?.animate([{ scale: '1' }, { scale: '2.1' }, { scale: '1' }], { duration: 230 }); await realTime(i < p.tones.length - 1 ? 215 : 150); }
    p.node?.classList.remove('saying');
    if (me === voice) await realTime(70);
  }
  return me === voice;
}
const colourPart = (f, node) => ({ what: FAMILIES[f].word, url: clipUrl(FAMILIES[f].clip), how: have.has(FAMILIES[f].clip) ? 'clip' : 'standin', tones: tonesOf(FAMILIES[f].word), node });
/** noun + colour: the phrase as one take if it exists, else the kit's noun and then the colour word. */
const phraseParts = (n, f, nodes = {}) => (clipUrl(phraseClip(n, f)) ? [{ what: `${noun(n).display} ${FAMILIES[f].word}`, url: clipUrl(phraseClip(n, f)), how: have.has(phraseClip(n, f)) ? 'phrase' : 'standin', node: nodes.both }]
  : [{ what: noun(n).display, url: noun(n).audio, how: 'kit', node: nodes.noun }, colourPart(f, nodes.col)]);

// ---------------------------------------------------------------- small shared moves
const setC = (node, c) => { node.style.setProperty('--c', c); return node; };
function setAct(name) { g.act = g.phase = name; play.dataset.act = name; order.hidden = true; order.className = 'order'; order.innerHTML = mid.innerHTML = dock.innerHTML = ''; sfx.whoosh(); animate(play, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 260, fill: 'none' }); }
/** Send a picture from one place to another along a little arc; the original is hidden (or removed) at once. */
function fly(node, to, { scale = 0.3, ms = 380, remove = true } = {}) {
  const a = node.getBoundingClientRect(), b = to.getBoundingClientRect(), svg = node.querySelector('svg.art');
  const f = el('div', 'fly', svg ? svg.outerHTML : ''); setC(f, node.style.getPropertyValue('--c') || getComputedStyle(node).getPropertyValue('--c'));
  Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(f); if (remove) node.remove(); else node.style.visibility = 'hidden';
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  return animate(f, [{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx * 0.55}px,${Math.min(dy * 0.4, 0) - 46}px) scale(${(1 + scale) / 2}) rotate(-8deg)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(${scale}) rotate(6deg)` }], { duration: ms, easing: 'ease-in-out' }).then(() => f.remove());
}
const bounce = (n, k = 1.14) => animate(n, [{ scale: '1' }, { scale: String(k) }, { scale: '0.96' }, { scale: '1' }], { duration: 300, fill: 'none' });
const no = (n) => { sfx.soft(); n.classList.remove('wobble'); void n.offsetWidth; n.classList.add('wobble'); };
let streak = 0;
/** One more flag on the line, in the colour just won. Only a clean turn counts towards the score. */
function flag(hex, clean = true) {
  const f = garland.children[g.done++]; if (!f) return;
  setC(f, hex); f.classList.add('on'); bounce(f, 1.5);
  if (clean) { g.score++; sfx.step(streak++); } else { streak = 0; sfx.pop(); }
}

// ---------------------------------------------------------------- act 1: three basins
function actSort() {
  return new Promise((done) => {
    setAct('sort');
    const basins = {};
    for (const f of FAMILY_ORDER) {
      const b = dock.appendChild(el('button', 'basin', art.basin() + '<span class="fan"></span>' + tag(FAMILIES[f].word, FAMILIES[f].clip)));
      setC(b, FAMILIES[f].focal); b.dataset.fam = f; b.dataset.choice = ''; b.setAttribute('aria-label', FAMILIES[f].word); basins[f] = b; onTap(b, () => drop(f));
    }
    // the three everyone guesses first, then the rest with no word twice running where that can be helped
    const rest = shuffle(SHADES.filter((s) => !s.focal)), arts = shuffle(THINGS);
    for (let i = 1; i < rest.length; i++) if (rest[i].fam === rest[i - 1].fam) { const j = rest.findIndex((s, k) => k > i && s.fam !== rest[i - 1].fam); if (j > 0) [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const queue = [...shuffle(SHADES.filter((s) => s.focal)), ...rest].map((s, i) => ({ ...s, thing: arts[i % arts.length], seen: 0 }));
    const line = mid.appendChild(el('div', 'line'));
    const nodes = new Map();
    let cur = null, misses = 0, touched = false;
    const place = () => queue.slice(0, 3).forEach((it, i) => {
      let n = nodes.get(it);
      if (!n) { n = line.appendChild(el('div', 'hang p3', art.thing(it.thing.art))); setC(n, it.hex); nodes.set(it, n); void n.offsetWidth; }
      n.className = 'hang p' + i;
    });
    const show = () => {
      cur = queue[0] ?? null; misses = 0;
      if (!cur) { g.item = null; finish(); return; }
      cur.seen++; place(); g.item = { shade: cur.id, fam: cur.fam, thing: cur.thing.id };
    };
    function drop(f) {
      if (!cur) return;
      touched = true;
      const b = basins[f], it = cur, n = nodes.get(it);
      if (misses === 0 && it.seen === 1) note('shades', it.id, f === it.fam);
      if (f !== it.fam) {
        misses++; g.misses++; streak = 0; no(b); no(n);
        if (misses >= 2) basins[it.fam].classList.add('glow');
        return;
      }
      for (const x of Object.values(basins)) x.classList.remove('glow');
      queue.shift(); nodes.delete(it);
      // clean, or the third time round: the flag is won; else it comes back two things later
      if (misses === 0 || it.seen >= 3) { flag(it.hex, misses === 0 && it.seen === 1); } else { queue.splice(Math.min(2, queue.length), 0, it); sfx.pop(); }
      n.className = 'hang p0';
      fly(n, b.querySelector('.fan'), { scale: 0.26 }).then(() => { bounce(b); sfx.splash(); if (!b.querySelector(`.fan i[data-s="${it.id}"]`)) { const chip = b.querySelector('.fan').appendChild(el('i')); chip.dataset.s = it.id; setC(chip, it.hex); bounce(chip, 1.6); } });
      utter([colourPart(f, b.querySelector('.wd'))]);
      show();
    }
    const finish = async () => {
      // the whole shop sorted three ways: each basin says its word once more over everything it took
      shell.lock(); sfx.cheer();
      for (const f of FAMILY_ORDER) { bounce(basins[f], 1.12); confetti(centre(basins[f]).x, centre(basins[f]).y, 10); await sleep(260); }
      await sleep(500); shell.unlock(); done();
    };
    g.replay = async () => { for (const f of FAMILY_ORDER) { bounce(basins[f]); if (!(await utter([colourPart(f, basins[f].querySelector('.wd'))]))) return; await realTime(120); } };
    g.idle = () => { if (!cur) return; if (!touched) ghost.tap(basins[cur.fam]); else { const n = nodes.get(cur); if (n) bounce(n, 1.1); } };
    show();
    // the three basins say their words once as the first thing swings in; a basin may be touched at any moment
    shell.prompt(() => g.replay(), { answerable: true });
  });
}

// ---------------------------------------------------------------- the phone: an order as a voice note
/** Put an order on the phone. With a recording of the colour word the order is heard and the pictures stay shut
 * until a miss; with none it cannot be heard, so it is shown: the thing, then the stamp of its colour word. */
function showOrder(o) {
  const F = FAMILIES[o.fam], w = noun(o.noun);
  o.listen = !!(clipUrl(phraseClip(o.noun, o.fam)) || clipUrl(F.clip));
  order.hidden = false; order.className = 'order' + (o.listen ? ' listen' : ' look');
  order.innerHTML = `<span class="who">${art.face(o.face ?? 0)}</span><button class="note" aria-label="Hear the order again"><span class="slots"><span class="slot s-noun">${art.thing(artOf(o.noun))}</span><span class="slot s-col">${art.stamp()}</span><span class="shut">${art.EAR}</span></span>
    <span class="said">${tag(w.display, KIT, 'n')} ${tag(F.word, F.clip)}</span>${art.wave()}</button>`;
  setC($('.s-noun', order), PAPER); setC($('.s-col', order), F.focal);
  onTap($('.note', order), () => shell.doReplay());
  animate(order, [{ transform: 'translateY(-30%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 240, fill: 'none' });
  sfx._tone(880, 0.07, 'triangle', 0.1); setTimeout(() => sfx._tone(1175, 0.09, 'triangle', 0.1), 80);
  g.order = { noun: o.noun, fam: o.fam, listen: o.listen };
}
const openOrder = () => order.classList.add('open');
const sayOrder = (o) => { order.classList.add('playing'); return utter(phraseParts(o.noun, o.fam, { both: $('.said', order), noun: $('.said .n', order), col: $('.said .wd:not(.n)', order) })).then((r) => { order.classList.remove('playing'); return r; }); };

// ---------------------------------------------------------------- act 2: the colour decides
function actPick() {
  return new Promise((done) => {
    setAct('pick');
    const shade = (fam, focal) => pick(SHADES.filter((s) => s.fam === fam && (focal === undefined || !!s.focal === focal)));
    const other = (fam) => pick(FAMILY_ORDER.filter((f) => f !== fam));
    const fams = [...shuffle(FAMILY_ORDER), ...shuffle(FAMILY_ORDER).slice(0, 2)], things = shuffle(THINGS.map((t) => t.id));
    const turns = fams.map((fam, i) => {
      const A = things[i % things.length], B = things[(i + 1) % things.length], oth = other(fam);
      const right = { noun: A, shade: shade(fam, i === 0 ? true : false) };
      let wrong;
      if (i === 0) wrong = [{ noun: A, shade: shade(oth, true) }]; // the colour decides, colours anyone would guess
      else if (i === 1) wrong = [{ noun: A, shade: shade(oth, false) }]; // neither is red, black or white
      else if (i === 2) wrong = FAMILY_ORDER.filter((f) => f !== fam).map((f) => ({ noun: A, shade: shade(f, false) })); // one of each word
      else if (i === 3) wrong = [{ noun: B, shade: pick(SHADES.filter((s) => s.fam === fam && s.id !== right.shade.id)) }]; // the thing decides
      else wrong = [{ noun: A, shade: shade(oth) }, { noun: B, shade: pick(SHADES.filter((s) => s.fam === fam && s.id !== right.shade.id)) }, { noun: B, shade: shade(oth) }]; // both words are needed
      return { noun: A, fam, face: i, kind: i < 3 ? 'colour' : i === 3 ? 'noun' : 'both', choices: shuffle([{ ...right, right: true }, ...wrong]) };
    });
    let t = null, misses = 0, n = 0;
    const next = () => {
      t = turns[n++]; misses = 0;
      if (!t) { g.order = null; done(); return; }
      showOrder(t); g.order.kind = t.kind; g.order.right = t.choices.findIndex((c) => c.right);
      mid.innerHTML = ''; mid.dataset.n = t.choices.length;
      t.choices.forEach((c, i) => {
        const b = mid.appendChild(el('button', 'choice', art.thing(artOf(c.noun)))); setC(b, c.shade.hex); b.dataset.choice = ''; b.dataset.i = i;
        b.setAttribute('aria-label', `${noun(c.noun).display}, ${c.shade.en}`);
        animate(b, [{ transform: 'translateY(40%) scale(.7)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1 }], { duration: 260, delay: i * 50, fill: 'none' });
        onTap(b, () => choose(c, b));
      });
      shell.prompt(() => sayOrder(t), { answerable: true });
    };
    function choose(c, b) {
      if (!t || b.classList.contains('out')) return;
      const first = misses === 0;
      if (first) { note('shades', 'pick:' + t.kind, !!c.right); if (t.kind !== 'colour') memory.seen(t.noun, !!c.right); }
      if (!c.right) { misses++; g.misses++; streak = 0; no(b); b.classList.add('out'); openOrder(); shell.prompt(() => sayOrder(t), { answerable: true }); return; }
      voice++; audio.stop(); openOrder();
      flag(c.shade.hex, first); confetti(centre(b).x, centre(b).y, 12);
      for (const x of mid.children) if (x !== b) x.classList.add('out');
      const turn = t; t = null;
      fly(b, $('.who', order), { scale: 0.34, remove: false }).then(() => bounce($('.who', order), 1.25));
      setTimeout(() => { if (turn === turns[n - 1]) next(); }, 620);
    }
    g.replay = () => (t ? sayOrder(t) : null);
    g.idle = () => shell.doReplay();
    next();
  });
}

// ---------------------------------------------------------------- act 3: the dye pot
function actDye() {
  return new Promise((done) => {
    setAct('dye');
    mid.innerHTML = `<div class="lamps">${FAMILY_ORDER.map((f) => `<span class="lamp" data-fam="${f}">${art.stamp()}${tag(FAMILIES[f].word, FAMILIES[f].clip)}</span>`).join('')}</div><div class="vat"><div class="counter"></div><div class="potwrap">${art.pot()}</div></div>`;
    for (const f of FAMILY_ORDER) setC($(`.lamp[data-fam=${f}]`, mid), FAMILIES[f].focal);
    const potEl = $('.potwrap', mid), counter = $('.counter', mid), lamps = $('.lamps', mid);
    const drops = []; let hex = WATER, fam = family(WATER);
    const bottles = {};
    for (const d of Object.keys(DYES)) { const b = dock.appendChild(el('button', 'bottle', art.bottle())); setC(b, DYES[d]); b.dataset.dye = d; b.setAttribute('aria-label', d + ' dye'); bottles[d] = b; onTap(b, () => squirt(d)); }
    const things = shuffle(THINGS.map((t) => t.id));
    const last = pick(['pupa', 'dudu']);
    const turns = [{ noun: things[0], fam: 'pupa', others: [] }, { noun: things[1], fam: 'dudu', others: [things[2]] }, { noun: things[3], fam: 'funfun', others: [things[4]] }, { noun: things[5], fam: last, others: [things[0]] }].map((x, i) => ({ ...x, face: i + 1 }));
    let t = null, n = 0, misses = 0, busy = false;
    const paint = (say = true) => {
      hex = mix(drops); const was = fam; fam = family(hex); setC(potEl, hex);
      for (const l of lamps.children) l.classList.toggle('lit', l.dataset.fam === fam);
      g.pot = { drops: [...drops], hex, fam };
      const lit = fam && $(`.lamp[data-fam=${fam}]`, lamps);
      if (lit) bounce(lit, 1.12);
      if (say && fam && fam !== was) utter([colourPart(fam, lit.querySelector('.wd'))]);
    };
    function squirt(d) {
      drops.push(d); if (drops.length > POT) drops.shift();
      for (const b of Object.values(bottles)) b.classList.remove('glow');
      const b = bottles[d], k = Object.keys(DYES).indexOf(d);
      sfx._tone(330 + k * 70, 0.13, 'sine', 0.17, 1.7); sfx._noise(0.12, 0.05, 2600, 700);
      animate(b, [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-22%) rotate(-16deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: 240, fill: 'none' });
      const a = centre(b), p = potEl.getBoundingClientRect(), blob = document.body.appendChild(el('i', 'blob')); setC(blob, DYES[d]);
      Object.assign(blob.style, { left: a.x + 'px', top: a.y - b.offsetHeight * 0.5 + 'px' });
      animate(blob, [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: `translate(calc(-50% + ${(p.left + p.width / 2 - a.x) * 0.5}px), ${(p.top - a.y) * 0.9 - 40}px) scale(1.2)`, offset: 0.5 }, { transform: `translate(calc(-50% + ${p.left + p.width / 2 - a.x}px), ${p.top + p.height * 0.3 - a.y + b.offsetHeight * 0.5}px) scale(.6)` }], { duration: 230, easing: 'ease-in' }).then(() => blob.remove());
      potEl.classList.remove('stir'); void potEl.offsetWidth; potEl.classList.add('stir');
      paint();
    }
    const next = () => {
      t = turns[n++]; misses = 0; busy = false;
      if (!t) { g.order = null; done(); return; }
      showOrder(t); g.order.things = [t.noun, ...t.others];
      counter.innerHTML = '';
      for (const id of shuffle([t.noun, ...t.others])) {
        const b = counter.appendChild(el('button', 'undyed', art.thing(artOf(id)))); setC(b, WATER); b.dataset.thing = id; b.dataset.choice = ''; b.setAttribute('aria-label', noun(id).display);
        animate(b, [{ transform: 'translateX(-60%)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 240, fill: 'none' });
        onTap(b, () => dip(id, b));
      }
      shell.prompt(() => sayOrder(t), { answerable: true });
    };
    async function dip(id, b) {
      if (!t || busy) return;
      busy = true;
      const first = misses === 0, ok = id === t.noun && fam === t.fam, turn = t, colour = hex;
      if (first) note('shades', 'dye:' + t.fam, ok);
      const p = potEl.getBoundingClientRect(), a = b.getBoundingClientRect(), dx = p.left + p.width / 2 - a.left - a.width / 2, dy = p.top + p.height * 0.1 - a.top - a.height / 2;
      sfx.splash();
      await animate(b, [{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy - 30}px) rotate(-10deg)`, offset: 0.55 }, { transform: `translate(${dx}px,${dy + a.height * 0.3}px) rotate(0)` }], { duration: 330, fill: 'none' });
      setC(b, colour); b.classList.add('dyed');
      if (ok) {
        voice++; audio.stop(); openOrder(); t = null;
        const fresh = store.made.every((m) => apart(m, colour) > 0.07);
        if (fresh) { store.made.push(colour); if (store.made.length > 60) store.made.shift(); save(); }
        flag(colour, first); confetti(centre(potEl).x, centre(potEl).y - 30, fresh ? 26 : 12);
        fly(b, $('.who', order), { scale: 0.34, remove: false }).then(() => bounce($('.who', order), 1.25));
        setTimeout(() => { if (turn === turns[n - 1]) next(); }, 650);
        return;
      }
      misses++; g.misses++; streak = 0; no(b); openOrder();
      if (misses >= 2) { if (id !== t.noun) $(`.undyed[data-thing=${t.noun}]`, counter)?.classList.add('glow'); if (fam !== t.fam) hint(); }
      await sleep(520);
      setC(b, WATER); b.classList.remove('dyed'); sfx._noise(0.25, 0.08, 1800, 500); busy = false;
    }
    /** The lamp to aim for, and one bottle that goes towards it. */
    const hint = () => { if (!t || fam === t.fam) return; $(`.lamp[data-fam=${t.fam}]`, lamps).classList.add('want'); bottles[{ pupa: drops.at(-1) === 'red' ? 'yellow' : 'red', dudu: 'black', funfun: 'white' }[t.fam]].classList.add('glow'); };
    g.replay = () => (t ? sayOrder(t) : null);
    g.idle = () => { hint(); shell.doReplay(); };
    g.squirt = squirt;
    paint(false); next();
  });
}

// ---------------------------------------------------------------- act 4: àwọ̀ + a thing names a colour
function actName() {
  return new Promise((done) => {
    setAct('name');
    order.hidden = false; order.className = 'order builder';
    order.innerHTML = `<span class="block awo"><span class="swatch"></span>${tag(AWO.word, AWO.clip)}</span><span class="plus" aria-hidden="true">+</span><span class="block slot-part"><span class="hole">?</span></span>`;
    const awo = $('.awo', order), slot = $('.slot-part', order);
    mid.innerHTML = `<div class="rail"><div class="cloth">${art.thing('cloth')}</div></div>`;
    const cloth = $('.cloth', mid); setC(cloth, WATER); setC(awo, WATER);
    const tiles = {};
    const word = (d) => (d.kit ? noun(d.kit).display : d.part), partClip = (d) => (d.kit ? null : d.partClip);
    for (const d of shuffle(DERIVED)) {
      const b = dock.appendChild(el('button', 'tile', art.part(d.art) + tag(word(d), d.kit ? KIT : d.partClip)));
      setC(b, PAPER); b.dataset.part = d.id; b.dataset.choice = ''; b.setAttribute('aria-label', word(d)); tiles[d.id] = b; onTap(b, () => tap(d));
    }
    const sayName = (d) => utter(clipUrl(d.clip) ? [{ what: `${AWO.word} ${word(d)}`, url: clipUrl(d.clip), how: 'phrase', node: order }]
      : [{ what: AWO.word, url: clipUrl(AWO.clip), how: have.has(AWO.clip) ? 'clip' : 'standin', tones: tonesOf(AWO.word), node: awo.querySelector('.wd') },
        d.kit ? { what: word(d), url: noun(d.kit).audio, how: 'kit', node: slot.querySelector('.wd') ?? slot } : { what: word(d), url: clipUrl(d.partClip), how: have.has(d.partClip) ? 'clip' : 'standin', tones: tonesOf(d.part), node: slot.querySelector('.wd') ?? slot }]);
    /** The thing goes beside àwọ̀: the block, the swatch and the cloth all take its colour, and the name is said. */
    const build = (d) => {
      slot.innerHTML = art.part(d.art) + tag(word(d), d.kit ? KIT : d.partClip); slot.classList.add('full');
      setC(slot, d.hex); setC(awo, d.hex); setC(cloth, d.hex); setC(tiles[d.id], d.hex); tiles[d.id].classList.add('bloom');
      bounce(slot, 1.18); bounce(cloth, 1.06); sfx.splash();
      g.name.built = d.id; return sayName(d);
    };
    const clear = () => { slot.innerHTML = '<span class="hole">?</span>'; slot.classList.remove('full'); setC(slot, PAPER); setC(awo, WATER); for (const b of Object.values(tiles)) { setC(b, PAPER); b.classList.remove('bloom', 'out', 'glow'); } };
    const tried = new Set(); let quiz = null, target = null, misses = 0, busy = false, pending = null, since = 0;
    /** What comes next waits for the name to be said, but never shuts the child out: a touch after the first
     * 0.7 s brings it on at once. */
    const later = (fn, ms) => { busy = true; since = performance.now(); const id = setTimeout(() => { if (pending?.id === id) { pending = null; busy = false; fn(); } }, ms); pending = { id, fn }; };
    const skip = () => { if (!pending || performance.now() - since < 700) return; clearTimeout(pending.id); const { fn } = pending; pending = null; busy = false; sfx.pop(); fn(); };
    g.name = { stage: 'explore', target: null, built: null };
    function tap(d) {
      if (busy) { skip(); return; }
      if (!quiz) { // explore: every thing may be tried, as often as wanted
        for (const b of Object.values(tiles)) if (b !== tiles[d.id]) { setC(b, PAPER); b.classList.remove('bloom'); }
        const isNew = !tried.has(d.id); tried.add(d.id); if (isNew) flag(d.hex, true);
        build(d);
        if (tried.size === DERIVED.length && isNew) later(startQuiz, 1500);
        return;
      }
      if (tiles[d.id].classList.contains('out')) { no(tiles[d.id]); return; } // already tried for this cloth: answered, not counted again
      const first = misses === 0;
      if (first) note('names', target.id, d.id === target.id);
      if (d.id !== target.id) { misses++; g.misses++; streak = 0; no(tiles[d.id]); tiles[d.id].classList.add('out'); if (misses >= 2) tiles[target.id].classList.add('glow'); return; }
      flag(target.hex, first); confetti(centre(cloth).x, centre(cloth).y, 14);
      build(d).then(() => {}); later(ask, 1250);
    }
    const startQuiz = () => { quiz = shuffle(DERIVED); g.name.stage = 'quiz'; sfx.whoosh(); ask(); };
    function ask() {
      target = quiz.shift() ?? null; misses = 0; busy = false;
      if (!target) { g.name.target = null; done(); return; }
      voice++; clear(); g.name.target = target.id; g.name.built = null;
      setC(cloth, target.hex);
      animate(cloth, [{ transform: 'translateX(70%) rotate(10deg)', opacity: 0 }, { transform: 'translateX(0) rotate(0)', opacity: 1 }], { duration: 300, fill: 'none' });
      bounce(slot, 1.15);
    }
    g.replay = () => { const d = DERIVED.find((x) => x.id === g.name.built); return d ? sayName(d) : bounce(cloth, 1.08); };
    g.idle = () => { if (!quiz) ghost.hoverEach(Object.values(tiles).filter((b) => !tried.has(b.dataset.part)), 500); else bounce(cloth, 1.08); };
  });
}

// ---------------------------------------------------------------- the round
const ACTS = { sort: actSort, pick: actPick, dye: actDye, name: actName }, FLAGS = { sort: SHADES.length, pick: 5, dye: 4, name: DERIVED.length * 2 };
async function round() {
  const from = DEV && ACTS[Q.get('act')] ? Object.keys(ACTS).indexOf(Q.get('act')) : 0, acts = Object.keys(ACTS).slice(from);
  g.round++; g.score = g.done = g.misses = 0; streak = 0; g.total = acts.reduce((s, a) => s + FLAGS[a], 0);
  garland.innerHTML = Array.from({ length: g.total }, () => '<i></i>').join('');
  shell.unlock();
  for (const a of acts) await ACTS[a]();
  g.phase = 'end'; g.replay = g.idle = null; store.rounds++; save();
  const z = index.zebra, pic = z && noun(z.kit)?.image;
  const o = finale(`<div class="fin-flags">${[...garland.children].map((f) => `<i style="--c:${f.style.getPropertyValue('--c') || '#ddd'}"></i>`).join('')}</div>` +
    (z ? `<button class="zebra" aria-label="Hear the sentence">${pic ? `<img src="${pic}" alt="">` : ''}<span lang="yo">${z.display}</span></button>` : ''), () => { grown.hidden = true; round(); }, { score: g.score });
  grown.hidden = false;
  if (z) {
    const b = o.querySelector('.zebra'), sayZ = () => { voice++; audio.stop(); g.heard.push({ what: z.display, how: 'example' }); b.classList.add('saying'); audio.play(media('../content/' + z.audio)).then(() => b.classList.remove('saying')); };
    b.addEventListener('click', sayZ); setTimeout(() => { if (o.isConnected) sayZ(); }, 1300);
  }
}

// ---------------------------------------------------------------- for the grown-up: what this teaches, in plain English
const grown = document.body.appendChild(el('button', 'grown', 'For grown-ups'));
function sheet() {
  const row = (s) => (store.shades[s.id] ? ` <em>${store.shades[s.id].first}/${store.shades[s.id].n}</em>` : '');
  const clips = index.clips ?? { total: 0, have: 0 };
  const s = document.body.appendChild(el('div', 'sheet', `<div class="sheet-card" role="dialog" aria-label="For grown-ups"><button class="sheet-x" aria-label="Close">×</button>
    <h2>What the Colour Shop teaches</h2>
    <p><b>Yorùbá has three basic colour words.</b> Each covers a wide range, and they do not line up with the English rainbow.</p>
    <ul class="fams">${FAMILY_ORDER.map((f) => `<li>${`<span class="chip" style="--c:${FAMILIES[f].focal}"></span>`}<b lang="yo">${FAMILIES[f].word}</b> ${FAMILIES[f].en}<span class="chips">${SHADES.filter((x) => x.fam === f).map((x) => `<span><i style="--c:${x.hex}"></i>${x.en}${row(x)}</span>`).join('')}</span></li>`).join('')}</ul>
    <p>So an orange ball and a yellow cap are both <b lang="yo">pupa</b>, and blue jeans and a deep green cloth are both <b lang="yo">dúdú</b>. Colours in between (a pale blue, a pink, a mid grey) are where people compare with a thing or borrow an English word; the dye pot lights no lamp for those. Many speakers today also use borrowed words for blue, yellow and others, so your child may hear a yellow cap called something else at home. That is not a mistake by either of you: this game shows the three-way system that the textbooks we read describe.</p>
    <p><b>The colour comes after the thing.</b> <b lang="yo">${noun('aso_cloth').display} pupa</b> is "red cloth", word for word "cloth red". On the phone the order is drawn in that order too.</p>
    <p><b><span lang="yo">${AWO.word}</span> means colour.</b> Put a thing after it and you have named a colour after that thing:</p>
    <ul>${DERIVED.map((d) => `<li><span class="chip" style="--c:${d.hex}"></span><b lang="yo">${AWO.word} ${d.kit ? noun(d.kit).display : d.part}</b> ${d.en}</li>`).join('')}</ul>
    <h3>What you can hear, and what you cannot yet</h3>
    <p>${clips.have} of the ${clips.total} recordings this game needs exist. The colour words have never been recorded, so nothing pretends to say them: a drum plays each word's tune (its high, mid and low tones), a crossed-out microphone marks the word, and an order on the phone is shown as pictures. The names of the things are our own speakers' recordings. There is no computer voice anywhere.</p>
    ${index.zebra ? `<p>One recorded sentence already uses these words. It plays at the end of a round: <button class="hear" lang="yo">${index.zebra.display}</button> <span class="gloss">${index.zebra.gloss}</span></p>` : ''}
    <h3>Please check before relying on it</h3>
    <p>No fluent speaker has reviewed this game yet. Books and websites disagree about where each word's edge falls and about the names for green, orange and purple. The three words themselves are in every source we read. Where each colour is placed is less sure: deep blue and deep green follow one dictionary entry; brown, pale grey and blue jeans follow one textbook; orange, yellow and cream follow a summary and not a source we read ourselves. The figure beside each colour above is this device's record: first tries that were right, out of times met.</p>
    <p class="tally">Rounds finished here: ${store.rounds}. Colours mixed in the pot: ${store.made.length}.</p></div>`));
  s.querySelector('.sheet-x').addEventListener('click', () => s.remove());
  s.addEventListener('click', (e) => { if (e.target === s) s.remove(); });
  s.querySelector('.hear')?.addEventListener('click', () => { audio.ctx.resume(); voice++; audio.stop(); audio.play(media('../content/' + index.zebra.audio)); });
}
grown.addEventListener('click', sheet);

const shell = createShell({
  onStart: () => { grown.hidden = true; round(); },
  replay: () => g.replay?.(),
  onIdle: () => g.idle?.(),
  answerable: true,
});
g.phase = 'ready';
