// The small word, from patterns/ (its painted child, its boards, its gap and its two photographs). Put a small word in front of the verb and the picture obeys; put another one in and
// it obeys again. Then it can ask: a picture and a line of English with the place left open, or a sentence for the ear and two photographs that only the small word tells apart.
// A small word put in by mistake is shown and said too, so that the mistake is seen; then the place is open again.
//   sides    [{ id, small: 'ti', en: 'already', colour }]            the boards. small '' : nothing there (it is drawn as an empty place). colour: behind the word
//   scenes   [{ id, en, picture, lines: { <side id>: line } }]       a line only where the lesson has one: a board with no line here says so and changes nothing
//            picture: { kid: 1 to 7, action, food } the painted child, or () => { el, go(state) } any other (also nod(), shake(), step(ms), destroy() if it has them; go may be asked
//            for the state it is in). action: eat drink bathe cook fish (before, during, after; eat has held too) · play (before, during, held; with a ball) · cry sing laugh sleep talk (during, held) · sit (during) · hungry
//            hidden: true: only the tasks use it, for the same action by another child
//   line     { yo, at, en, state, why, audio, cut, times, show, isNew }   at: which word is the small one, or where its empty place is. state: the picture's. why: one line of text.
//            times: [[from, to], …] of its words, to light them. show: () => node in place of words(yo), with one .gw for each word. isNew: words that why explains.
//            No audio: it is marked as not recorded and stays silent. say: (light) => Promise, where a recording has to be played in some other way
//   tasks    [{ scene, side, text, no, ear: true }]    text: what is asked (default: the line's English). no: text, or { <side>: text }. ear: listen, and choose the photograph
//   start    { scene, side } to begin with         lead: the line before the first touch         only: true begins with the tasks, with nothing to try out first
//   turn     the words on the button that leads to the tasks         done: what is said after the last
import { btn, begin, bump, calm, carry, el, rules, text } from './base.js';
rules('smallword', `
.px{container-type:inline-size}.px-view{background:#e6ca92;height:clamp(196px,54cqw,320px)}.px-view>*{position:absolute;inset:0;width:100%;height:100%}.px-photos{background:#c98b4e;display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:10px;height:clamp(230px,62cqw,330px)}
.pc .px-photos>*{position:relative;inset:auto;min-width:0;border:5px solid #f6efdf;outline:3px solid var(--pi);border-radius:4px;padding:0;background:#e6ca92;overflow:hidden}.px-photos>*>:first-child{position:absolute;inset:0;width:100%;height:100%}.px-photos .yes{outline:6px solid #29a36a}.px-photos .no{opacity:.6}.px-photos b{position:absolute;left:4px;top:4px;background:var(--pc);border:2px solid var(--pi);border-radius:8px;padding:0 9px;font-size:20px}
.px-line{margin-top:-4px!important;border-radius:0 0 18px 18px!important;min-height:86px}.px-view,.px-photos{border-radius:18px 18px 0 0!important}.px-said{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}.px-said .big{font-size:29px;font-weight:700;line-height:1.4}.px-said .pc-hear{padding:6px 11px}
.px .px-small{background:var(--sw,#ffd9b8);border-radius:.25em;box-shadow:0 0 0 2px var(--pi)}.px .px-lit{background:linear-gradient(transparent 9%,#ffd23f 9% 90%,transparent 90%);border-radius:7px}.px-gap{display:inline-block;vertical-align:-.15em;width:1.7em;height:1.1em;border:3px dashed #8a7a5c;border-radius:9px;background:rgba(255,255,255,.7);margin:0 .12em}.px-gap.none{width:.8em;opacity:.7}
.px-boards{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px;margin-top:10px}.px-board{color:var(--pi);min-height:62px;border:3px solid var(--pi);border-radius:13px;background:var(--sw,#fff);box-shadow:0 4px 0 var(--pi);padding:3px 2px;line-height:1.15;touch-action:none}.px-board b{display:block;font-size:27px;line-height:1.3}.px-board small{font-size:14px}.px-board[aria-pressed=true]{transform:translateY(3px);box-shadow:0 1px 0 var(--pi);outline:4px solid #ffd23f}.px-board.off{opacity:.45;border-style:dashed;box-shadow:none}.px-board.held{z-index:9;position:relative}.px-board .px-gap{margin:4px auto;display:block;height:.9em}
.px-shelf{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}.px-shelf button{color:var(--pi);min-height:44px;border:3px solid var(--pi);border-radius:22px;background:var(--pc);padding:3px 13px;font-weight:700}.px-shelf [aria-pressed=true]{background:var(--py)}.px .px-why{margin-top:10px;min-height:1.5em;line-height:1.35}.px-shelf{margin-bottom:4px}.px-ask{font-weight:700}
@container(min-width:860px){.px-two{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;align-items:center}.px-board{min-height:74px}}`);

// ---- the painted child: patterns/scene.js and what it is painted with. They are plain scripts with one name on the window, Paint; a page that has them already keeps its own
let painter = null; const FILES = ['paint/brush.js', 'paint/kit.js', 'paint/rig.js', 'paint/child.js', 'paint/kids.js', 'paint/food.js', 'scene.js'];
const paint = () => (painter ??= (async () => { if (!window.Paint) for (const f of FILES) await new Promise((ok, no) => { const s = el('script', { src: new URL('../../patterns/' + f, import.meta.url).href }); s.async = false; s.onload = ok; s.onerror = () => no(new Error('no ' + f)); document.head.append(s); }); try { window.Paint.paintKit(Math.min(2.4, 1.2 * Math.min(2, devicePixelRatio || 1))); } catch { /* the page has painted it */ } const p = window.Paint.POSE; p.play ??= { before: { ...p.eat.before }, during: { ...p.laugh.during }, held: { ...p.laugh.held } }; return window.Paint; })());
/** The ball of somebody who is playing, or would like to: patterns/ has no picture for that. */
function ball(x, state, t) { const hop = state === 'during' && !calm() ? Math.abs(Math.sin(t / 210)) * 74 : 0, X = 338, Y = 388 - hop; x.save(); x.fillStyle = 'rgba(40,20,10,.25)'; x.beginPath(); x.ellipse(X, 408, 20 - hop / 9, 5, 0, 0, 7); x.fill(); x.fillStyle = '#d8432f'; x.strokeStyle = '#1b1210'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, 20, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#f3e6cd'; x.lineWidth = 4; x.beginPath(); x.arc(X - 14, Y - 6, 20, -.5, 1.1); x.stroke(); x.restore(); }
const FOODS = ['iresi_rice', 'isu_yam', 'ewa_beans', 'amala_amala'];
/** One child at a table, who obeys. wide: a long table across the picture; a photograph has one too unless it is as narrow as in the game. */
function child({ kid = 3, action, food = FOODS[0] }, state, wide) {
  const c = el('canvas', { 'aria-hidden': 'true' }); let A = null, S = null, now = state, meal = FOODS.indexOf(food), since = 99, clock = 0, gone = false;
  paint().then((p) => { if (gone) return; S = p; A = new p.Actor({ kid, action, state: p.POSE[action][now] ? now : 'during', food }); }).catch(() => {});
  return { el: c, get state() { return now; }, get moving() { return !!A?.moving; },
    go(to) { const was = now; now = to; if (!A) return; if (!S.POSE[action][to]) return; if (action === 'eat' && to === 'before' && was !== 'before') { meal++; A.food = FOODS[meal % FOODS.length]; } to === was ? A.nod() : A.go(to); A.dirty = true; }, nod() { A?.nod(); }, shake() { A?.shake(); },
    step(ms) { if (!A) return; A.step(ms); clock += ms; since += ms; if (!A.moving && !A.dirty && (calm() || since < (action === 'play' && now === 'during' ? 30 : 82)) && !S.waiting()) return; const d = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (!w || !h) return; since = 0; if (S.waiting()) S.pump(3); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); const long = wide || w / h > .62; S.frameOn(c, x, d, long); x.fillStyle = S.WALLS.butter; x.fillRect(-1600, -300, 3800, 1200); A.draw({ table: long ? 'tableL' : 'tableS' }); if (action === 'play') ball(x, A.shown, clock); A.dirty = false; },
    destroy() { gone = true; A = null; } };
}
const picture = (p, state, wide) => (typeof p === 'function' ? p(state) : child(p, state, wide));

export function mount(container, o) {
  const P = begin(container, 'px', o), { sound } = P, side = (id) => o.sides.find((s) => s.id === id), scene = (id) => o.scenes.find((s) => s.id === id) ?? o.scenes[0];
  let at = scene(o.start?.scene), now = o.start?.side ?? Object.keys(at.lines)[0], pic = null, photos = [], turn = 0, n = -1, open = false, words = [], heard = false, again = null; const tried = new Set();
  const view = el('div', { class: 'pc-pic px-view' }), line = el('div', { class: 'pc-box px-line', 'aria-live': 'polite' }), why = el('p', { class: 'pc-tell px-why', 'aria-live': 'polite' }), acts = el('div', { class: 'pc-row' }), shelf = el('div', { class: 'px-shelf', role: 'group', 'aria-label': 'What it is about' }), boards = el('div', { class: 'px-boards', role: 'group', 'aria-label': 'Small words', style: `--n:${o.sides.length}` });
  const B = o.sides.map((s) => { const b = btn('px-board', { 'data-side': s.id, 'data-new': s.small || null, 'aria-label': `${s.small || 'nothing'}, ${s.en}`, style: s.colour ? `--sw:${s.colour}` : null }, s.small ? el('b', { lang: 'yo' }, s.small) : el('i', { class: 'px-gap' }), el('small', {}, s.en)); carry(P, b, { place: (x, y) => { const r = line.getBoundingClientRect(); return y < r.bottom + 14 && y > view.getBoundingClientRect().top; }, drop: () => choose(s.id) }); return b; });
  boards.append(...B); shelf.append(...o.scenes.filter((s) => !s.hidden).map((s) => btn('', { 'data-scene': s.id, onclick: () => go(s.id) }, s.en))); P.root.append(el('div', { class: 'px-two' }, el('div', {}, view, line), el('div', {}, boards, why, shelf.childElementCount > 1 ? shelf : null, acts)));

  // ---- the sentence: written, with its small word marked, or with the place left open
  function write(l, s, gap) {
    const big = l.show?.() ?? P.words(l.yo), own = [...big.querySelectorAll('.gw')], list = l.yo.split(/\s+/); l.isNew ? (P.root.dataset.new = l.isNew) : delete P.root.dataset.new;
    if (own.length === list.length) words = own; else { const plain = el('span', { lang: 'yo' }); words = list.map((t, i) => { const w = el('span', {}, t); if (i) plain.append(' '); plain.append(w); return w; }); big.replaceChildren(plain); } big.classList.add('big');
    const small = s.small ? words[l.at] : null; if (gap) { const hole = el('i', { class: 'px-gap' }); small ? small.replaceWith(hole) : words[l.at]?.before(hole); } else if (small) { small.classList.add('px-small'); if (s.colour) small.style.setProperty('--sw', s.colour); } else words[l.at]?.before(el('i', { class: 'px-gap none' })); return big;
  }
  const light = (i) => words.forEach((w, k) => w.classList.toggle('px-lit', k === i));
  async function say(l, b) { const mine = ++turn; b?.classList.add('on'); light(-1); if (l.say) await l.say((i) => mine === turn && light(i)); else if (l.audio || l.kit) await sound.say(l, { began: () => (l.times ?? []).forEach(([a], i) => P.later(() => mine === turn && light(i), Math.max(0, a - (l.cut?.[0] ?? 0)) * 1000)) }); b?.classList.remove('on'); if (mine !== turn) return false; light(-1); return true; }
  const hear = (l) => { if (!l.audio && !l.say && !l.kit) return el('span', { class: 'pc-none' }, 'not recorded yet'); const b = btn('pc-hear', { onclick: () => { heard = true; say(l, b); } }, 'Hear it'); return b; };
  const put = (l, s) => { line.replaceChildren(el('div', { class: 'px-said' }, write(l, s), hear(l)), el('p', {}, l.en)); };
  function mark() { for (const b of B) { const id = b.dataset.side; b.setAttribute('aria-pressed', !open && id === now); b.classList.toggle('off', !at.lines[id] && !open); } for (const b of shelf.children) b.setAttribute('aria-pressed', b.dataset.scene === at.id); }
  function look(state) { pic?.destroy?.(); photos.forEach((q) => q.pic.destroy?.()); photos = []; view.className = 'pc-pic px-view'; pic = picture(at.picture, state, true); view.replaceChildren(pic.el); }
  function show(first) { const l = at.lines[now]; open = false; put(l, side(now)); text(why, (first && o.lead) || l.why || ''); mark(); }

  // ---- trying it out
  function choose(id) {
    if (again) again(); if (n >= 0 && open) return answer(id); if (!at.lines[id]) { sound.tick(); text(why, o.missing ?? 'Nobody has recorded that sentence for us yet. Try another one.'); bump(B.find((b) => b.dataset.side === id)); return; }
    if (photos.length) look(at.lines[id].state); now = id; sound.pop(); pic.go(at.lines[id].state); show(); bump(line.querySelector('.px-small, .px-gap') ?? line); tried.add(at.id + ' ' + id); say(at.lines[id]);
    if (n < 0 && Object.keys(at.lines).every((k) => tried.has(at.id + ' ' + k))) { if (!o.tasks) P.done(); else if (!acts.childElementCount) acts.append(btn('pc-go', { onclick: () => ask(0) }, o.turn ?? 'Your turn')); }
  }
  function go(id) { at = scene(id); if (!at.lines[now]) now = Object.keys(at.lines)[0]; sound.pop(); look(at.lines[now].state); show(); tried.add(at.id + ' ' + now); say(at.lines[now]); }
  // ---- being asked
  const hole = (t, l) => line.replaceChildren(el('div', { class: 'px-said' }, write(l, side(t.side), true)), text(el('p', { class: 'px-ask' }), t.text ?? l.en)); // again: puts the place open again, while a mistake is being shown
  function ask(k) {
    n = k; again = null; const t = o.tasks[k], l = (at = scene(t.scene)).lines[t.side]; now = t.side; open = true; heard = false; turn++; sound.hush(); acts.replaceChildren(); shelf.hidden = true; boards.hidden = !!t.ear; text(why, '');
    if (!t.ear) { look(l.state); hole(t, l); mark(); return; }
    pic?.destroy?.(); photos.forEach((q) => q.pic.destroy?.()); pic = null; view.className = 'pc-pic px-photos'; const two = (t.sides ?? Object.keys(at.lines).slice(0, 2)).slice(); if (k % 2) two.reverse(); delete P.root.dataset.new;
    photos = two.map((id, i) => { const p = picture(at.picture, at.lines[id].state, false), b = btn('', { 'data-side': id, 'aria-label': `photograph ${i + 1}`, onclick: () => (open ? answer(id) : bump(b)) }, p.el); return { id, b, pic: p }; }); view.replaceChildren(...photos.map((q) => q.b));
    const b = btn('pc-hear', { onclick: () => { heard = true; say(l, b); } }, 'Listen'); words = []; line.replaceChildren(el('div', { class: 'px-said' }, b, text(el('p', { class: 'px-ask' }), t.text ?? 'Which photograph does the sentence go with?')));
  }
  async function answer(id) {
    const t = o.tasks[n], l = at.lines[t.side], other = at.lines[id], ph = photos.find((q) => q.id === id), no = typeof t.no === 'string' ? t.no : t.no?.[id]; if (t.ear && !heard) { heard = true; text(why, 'Listen first, and then choose. Here it is.'); say(l, line.querySelector('.pc-hear')); return; }
    if (id !== t.side) { sound.boing(); text(why, no ?? (t.ear ? 'It isn’t that one. Listen once more for the small word.' : 'Have another look at the picture. What is going on in it?')); if (t.ear) { ph.b.classList.add('no'); ph.pic.shake?.(); say(l, line.querySelector('.pc-hear')); return; }
      if (!other) { bump(B.find((b) => b.dataset.side === id)); return; } open = false; now = id; pic.go(other.state); put(other, side(id)); mark();
      const mine = {}; again = Object.assign(() => { again = null; turn++; sound.hush(); open = true; now = t.side; pic.go(l.state); hole(t, l); mark(); }, { mine }); await Promise.race([say(other), sound.wait(3200)]); await sound.wait(500); if (P.alive && again?.mine === mine) again(); return; }
    open = false; now = id; sound.chime(); if (ph) { ph.b.classList.remove('no'); ph.b.classList.add('yes'); ph.pic.nod?.(); for (const q of photos) if (side(q.id).small) q.b.append(el('b', { lang: 'yo' }, side(q.id).small)); } else pic.go(l.state); put(l, side(id)); mark(); text(why, l.why ?? ''); say(l);
    const last = n === o.tasks.length - 1; acts.replaceChildren(btn('pc-go', { onclick: () => (last ? free() : ask(n + 1)) }, last ? o.again ?? 'Back to trying things out' : `Next (${n + 1} of ${o.tasks.length})`)); if (last) { if (o.done) text(why, o.done); P.done(); }
  }
  function free() { if (o.only) return ask(0); again = null; n = -1; open = false; acts.replaceChildren(); shelf.hidden = boards.hidden = false; at = scene(o.start?.scene); now = o.start?.side ?? Object.keys(at.lines)[0]; tried.clear(); look(at.lines[now].state); show(true); }
  o.only ? ask(0) : (look(at.lines[now].state), show(true), tried.add(at.id + ' ' + now));
  P.frames((ms) => { pic?.step?.(ms); for (const q of photos) q.pic.step?.(ms); });
  return { choose, go, ask, answer, get side() { return now; }, get scene() { return at.id; }, get n() { return n; }, get open() { return open; }, get state() { return pic?.state ?? null; }, get photos() { return photos.map((q) => q.id); }, destroy: () => P.destroy(() => { turn++; pic?.destroy?.(); photos.forEach((q) => q.pic.destroy?.()); }) };
}
