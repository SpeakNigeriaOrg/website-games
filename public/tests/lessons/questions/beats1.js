// Beats 1 to 4: the bend and the pull, ṣé, yes and no, the market.
import { G, node, yo, word, line, say, board, hush, silent, mute, sfx, picture, wait, confetti, nudge, spoken, ear, tell, glide, draggable, over, chips, finished, reducedMotion } from './kit.js';
import { SAID, scene, shutters, actor, animalActor, prop, put, drawn, plate, KID, ADULT } from './scenes.js';
import { sign } from '../../artkit/props.js';

// ---------------------------------------------------------------- 1. the end of a line, pulled up
const NS = 'http://www.w3.org/2000/svg';
/** A handle that goes up and down. set(v): 0 is low, 1 is high. */
function handle(svg, knob, { from = 128, to = 34, set, settle }) {
  let v = 0, held = false; const box = () => svg.getBoundingClientRect(), H = svg.viewBox.baseVal.height;
  const at = (e) => { const b = box(); return Math.max(0, Math.min(1, (from - (e.clientY - b.top) / b.height * H) / (from - to))); };
  const go = (x) => { v = x; set(v); knob.setAttribute('aria-valuenow', Math.round(v * 100)); };
  svg.addEventListener('pointerdown', (e) => { const b = box(); if ((e.clientX - b.left) / b.width < .5) return; held = true; svg.setPointerCapture(e.pointerId); go(at(e)); e.preventDefault(); });
  svg.addEventListener('pointermove', (e) => { if (held) go(at(e)); });
  for (const t of ['pointerup', 'pointercancel']) svg.addEventListener(t, () => { if (held) { held = false; settle(v, go); } });
  knob.addEventListener('keydown', (e) => { const s = { ArrowUp: .25, ArrowRight: .25, ArrowDown: -.25, ArrowLeft: -.25, Home: -1, End: 1 }[e.key]; if (!s) return; e.preventDefault(); go(Math.max(0, Math.min(1, v + s))); settle(v, go, s); });
  return go;
}
const KNOB = '<g class="knob" tabindex="0" role="slider" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><circle r="32" class="reach"/><circle r="17"/><path d="M-6 -4L0 -10L6 -4M-6 4L0 10L6 4"/></g>';
export function bend(host) {
  const f = node('div.card.string'); f.innerHTML = `<svg viewBox="0 0 400 170"><path id="cord" class="cord"/><text class="ride" dy="-13"><textPath href="#cord" startOffset="8">The dog is sleeping<tspan class="end">.</tspan></textPath></text>${KNOB}</svg>`;
  const svg = f.firstChild, cord = svg.querySelector('#cord'), knob = svg.querySelector('.knob'), end = svg.querySelector('.end'), out = node('p.tell', {}, 'Your voice comes down. That is a statement.'); knob.setAttribute('aria-label', 'The end of the sentence. Move it up or down.'); f.append(out); host.append(f);
  let last = 0, asked = false;
  const set = (v) => { const y = 128 - v * 82; cord.setAttribute('d', `M14 118C120 116 210 ${122 - v * 4} 268 ${116 - v * 26}S340 ${y + 8} 366 ${y}`); knob.setAttribute('transform', `translate(366 ${y})`); if (Math.abs(v - last) > .12) { sfx._tone(200 + v * 260, .09, 'sine', .07, 1 + (v - last) / 2); last = v; } const q = v > .5; if (q !== asked) { asked = q; end.textContent = q ? '?' : '.'; f.classList.toggle('asks', q); out.textContent = q ? 'Your voice climbs. The words are the same, and now it asks.' : 'Your voice comes down. That is a statement.'; if (q) sfx.pop(); } };
  handle(svg, knob, { from: 128, to: 46, set, settle: (v, go) => { G.beats.bend = asked; } })(0);
}
const PULLS = [
  { low: { id: 'wa_drive', en: 'to drive', pic: 'moto_automobile' }, high: { id: 'wa_come', en: 'come', pic: 'wa_come' }, at: [0, 1] },
  { low: { id: 'mu_to_drink', en: 'to drink', pic: 'mu_to_drink' }, high: { id: 'mu_take', en: 'to take, to catch hold of', pic: 'mu_take' }, at: [.5, 1] },
  { low: { id: 'ra_buy', en: 'to buy', pic: 'ra_buy' }, high: { id: 'ra_crawl', en: 'to crawl', pic: 'ra_crawl' }, at: [0, 1] },
];
export function pull(host) {
  const f = node('div.card.string.word'); f.innerHTML = `<svg viewBox="0 0 400 226"><g class="rails"><path d="M20 74H384M20 128H384M20 182H384"/><g class="pegs"></g><text x="20" y="68">high</text><text x="20" y="122">middle</text><text x="20" y="176">low</text></g><path class="cord"/>${KNOB}<text class="big yo" lang="yo" x="276" text-anchor="middle"></text></svg><div class="means"><img alt="" width="104" height="104"><p class="tell"></p></div>`;
  const svg = f.firstChild, cord = svg.querySelector('.cord'), knob = svg.querySelector('.knob'), big = svg.querySelector('.big'), img = f.querySelector('img'), out = f.querySelector('.tell'); knob.setAttribute('aria-label', 'How high the word is said');
  let P = PULLS[0], now = null, i = 0; const met = PULLS.map(() => new Set());
  const y = (v) => 182 - v * 108, show = (k, sound) => { const w = word(P[k].id, 'tone'); now = k; big.textContent = w.text; img.src = picture(P[k].pic); nudge(img, 'fresh'); tell(out, yo(w.text), ` means ${P[k].en}.`, w.url ? null : mute(true)); met[i].add(k); if (!sound) return; say(w); if (met[i].size > 1 && c.tick(i)) { finished(1); } };
  const set = (v) => { const Y = y(v); cord.setAttribute('d', `M96 128C160 128 170 ${Y} 228 ${Y}S330 ${Y} 356 ${Y}`); knob.setAttribute('transform', `translate(356 ${Y})`); big.setAttribute('y', Y - 13); const k = v > (P.at[0] + P.at[1]) / 2 ? 'high' : 'low'; if (now && k !== now) show(k, true); };
  const settle = (v, go, key) => { const to = key ? P.at[key > 0 ? 1 : 0] : now === 'high' ? P.at[1] : P.at[0]; let t = 0, a = v; if (reducedMotion()) return go(to); const step = () => { t += .14; go(t >= 1 ? to : a + (to - a) * (1 - (1 - t) ** 3)); if (t < 1) requestAnimationFrame(step); }; step(); };
  const go = handle(svg, knob, { from: 182, to: 74, set, settle }), c = chips(PULLS.map((p) => yo(word(p.low.id).text)), (k) => { i = k; P = PULLS[k]; now = null; svg.querySelector('.pegs').innerHTML = P.at.map((v) => `<circle cx="356" cy="${y(v)}" r="8"/>`).join(''); go(P.at[0]); show('low', f.isConnected && G.ready); }, 'Three words to pull');
  img.onclick = () => say(word(P[now].id, 'tone')); host.append(c.row, f); c.go(0); G.beats.pull = { go, chip: c.go };
}

// ---------------------------------------------------------------- 2. ṣé
/** Two friends, one recording: she asks, he says yes. Then find the two words that did it. */
export function talk(host) {
  const it = line('6fa48926'), s = scene('yard', { title: 'Two friends, one of them asking', back: '' }), a = s.add(actor('rows', { x: -230, y: 10, s: KID, face: 'smile', facing: 'right' })), c = s.add(actor('lowcut', { x: 230, y: 10, s: KID, face: 'smile', facing: 'left' })), out = node('p.tell'), b = board(it), turnAt = it.at[4][0] * 1000; let want = 0, late = 0; const FIND = [0, 4], ASK = [['Which word made it a question? Touch it.', [yo('Ṣé'), ', right at the front. Everything after it is an ordinary statement.']], ['And which word says yes?', [yo('Bẹ́ẹ̀ni'), '. Then comes the same sentence as a fact, with ', yo('mo'), ' for I.']]];
  const hear = () => { clearTimeout(late); a.leanIn(); a.say(turnAt); late = setTimeout(() => { c.say(it.ms - turnAt); c.nod(2); }, turnAt); return say(it, b.spans); }; b.onclick = b.play = hear;
  const next = () => { const l = want < 2 ? ASK[want][0] : ''; return l; };
  b.spans.forEach((w, k) => w.addEventListener('click', (e) => { if (want > 1) return; e.stopPropagation(); if (k !== FIND[want]) { sfx.soft(); nudge(w); tell(out, want ? 'That word is part of the sentence. Yes comes straight after the question mark.' : 'That word is part of the statement. Look at the very front.'); return; } w.classList.add('found'); sfx.pop(); confetti(w, 10); const said = ASK[want][1]; want++; tell(out, ...said, ' ', next()); hear(); }));
  tell(out, 'Press the line to hear them. ', next()); host.append(s.host, b, out); G.beats.talk = { spans: b.spans, get want() { return want; } };
}
/** The words of a statement, with the seat in front of it. */
function statement(it) { const spans = it.tokens.map((t) => node('span.wd', {}, t)), row = node('span.yo.words', { lang: 'yo' }), end = node('span', {}, '.'), first = it.tokens[0]; spans.forEach((s, k) => { if (k) row.append(' '); row.append(s); }); row.append(node('span.last', {}, spans.at(-1), end)); return { row, spans, asks(on) { spans[0].textContent = on ? first[0].toLowerCase() + first.slice(1) : first; end.textContent = on ? '?' : '.'; } }; }
const seTile = () => node('button.tile.red', { 'aria-label': 'ṣé, not recorded yet' }, yo('ṣé', 'span'), mute());
export function se(host) {
  const KEYS = ['dog', 'play', 'book', 'mum'], view = node('div.view'), seat = node('div.seat'), hear = node('button.board.open'), tray = node('div.tray'), tile = seTile(), en = node('p.english'), out = node('p.tell'); let s = null, sh = null, q = null, on = false, S = null, i = 0;
  const words = (k) => { const w = (on ? S.ask : S.en)[k]; return w; };
  const english = () => { // the same three pieces, in another order
    const parts = [...en.querySelectorAll('span.e')], [a, is, rest] = parts; glide(parts, () => { en.replaceChildren(...(on ? [is, ' ', a, ' ', rest] : [a, ' ', is, ' ', rest]), on ? '?' : '.'); a.textContent = on ? S.ask[1] : S.en[0]; is.textContent = on ? S.ask[0] : S.en[1]; }, { arc: [is], ms: 620 }); is.classList.toggle('moved', on); };
  const put = (to) => { if (on === to) return; hush(); on = to; glide([tile], () => (on ? seat : tray).append(tile)); q.asks(on); english(); sh.shut(on); on ? sfx.pop() : sfx.tap(); seat.classList.toggle('full', on); if (on) { tell(out, 'Now you are asking, so you do not know yet, and the shutters are closed. One word came in and the rest did not move. Take ', yo('ṣé'), ' off to look.'); if (c.tick(i)) { finished(2); tell(out, 'Four statements, four questions, and it was the same small word every time.'); } } else { tell(out, 'A statement again.'); say(line(S.id), q.spans); } };
  const show = (k) => { i = k; s?.end?.(); s?.stop(); S = SAID[KEYS[k]]; const it = line(S.id); s = S.make(); sh = shutters(s.host); view.replaceChildren(s.host); on = false; tray.append(tile); seat.classList.remove('full'); q = statement(it); hear.replaceChildren(q.row); hear.setAttribute('aria-label', 'Hear: ' + it.text); hear.onclick = () => say(it, q.spans); en.replaceChildren(...S.en.flatMap((w, j) => [j ? ' ' : '', node('span.e', {}, w)]), '.'); tell(out, 'Put ', yo('ṣé'), ' in the empty place at the front. Drag it or tap it.'); if (G.ready) say(it, q.spans); };
  draggable(tile, { onDrop: (x, y) => { const near = over(seat, x, y, 44) || over(hear, x, y, 0); if (near !== on) { tile.style.transform = ''; put(near); return true; } return false; }, onTap: () => { put(!on); if (on) silent(tile); } });
  const c = chips(KEYS.map((k) => SAID[k].en[0]), show, 'Four statements'); host.append(c.row, view, node('div.sentence', {}, seat, hear), en, tray, out); c.go(0); G.beats.se = { put, chip: c.go };
}

// ---------------------------------------------------------------- 3. yes and no
const ASKED = [{ k: 'play', yes: true }, { k: 'book', wrong: true, no: 'the book is on the floor, not on the table.' }, { k: 'cup', wrong: true, no: 'the cup is on the stool, not beside the plate.' }, { k: 'mum', yes: true }];
export function yesno(host) {
  const YES = spoken('beeni_yes'), NO = spoken('rara_no'), view = node('div.view'), ask = node('div.asked'), out = node('p.tell'), yes = node('button.tile.green', {}, yo('bẹ́ẹ̀ni', 'span'), ear(YES), node('small', {}, 'yes')), no = node('button.tile.blue', {}, yo('rárá', 'span'), ear(NO), node('small', {}, 'no')), next = node('button.go', { hidden: true }, 'Next question'); let i = -1, s, sh, open = false, over_ = false, it, q;
  const peep = () => { if (open) return; open = true; sfx.whoosh(); sh.shut(false); view.classList.add('seen'); tell(out, 'So, which is it?'); };
  const turn = () => { i = (i + 1) % ASKED.length; const A = ASKED[i], S = SAID[A.k]; s?.end?.(); s?.stop(); s = S.make(A.wrong); sh = shutters(s.host); sh.box.classList.add('still'); sh.shut(true); open = over_ = false; view.classList.remove('seen'); view.replaceChildren(s.host); requestAnimationFrame(() => sh.box.classList.remove('still')); let x0 = null;
    const b = node('button.peep', {}, 'Open the shutters'); b.onclick = () => { peep(); b.remove(); }; s.host.append(b); sh.box.onpointerdown = (e) => { x0 = e.clientX; }; sh.box.onclick = b.onclick; it = line(S.id); q = statement(it); q.asks(true); ask.replaceChildren(node('span.words.yo', { lang: 'yo' }, node('span.tag', {}, 'Ṣé'), ' ', q.row), node('span.en', {}, `${S.ask.join(' ')}?`)); next.hidden = true; for (const t of [yes, no]) t.querySelector('small').hidden = i > 1; yes.classList.remove('chosen'); no.classList.remove('chosen'); tell(out, `Question ${i + 1} of ${ASKED.length}. Open the shutters and look.`); };
  const answer = (said) => { const A = ASKED[i]; if (!open) { peep(); view.querySelector('.peep')?.remove(); return; } if (over_) return; const b = said ? yes : no;
    if (said !== !!A.yes) { nudge(b); sfx.soft(); hush(); tell(out, 'Look again: ', A.yes ? 'it is just as the question says. ' : A.no + ' ', yo('Bẹ́ẹ̀ni'), ' is yes, ', yo('rárá'), ' is no.'); return; }
    over_ = true; b.classList.add('chosen'); sfx.cheer(); confetti(b); if (A.yes) { tell(out, yo('Bẹ́ẹ̀ni'), '. Now drop ', yo('ṣé'), ' and you can say it as a fact. Listen.'); (YES ? say(YES) : Promise.resolve(true)).then((on) => on && over_ && say(it, q.spans)); } else { tell(out, yo('Rárá'), ': ', A.no); if (NO) say(NO); } if (i === ASKED.length - 1) { finished(3); next.textContent = 'Go round again'; } else next.textContent = 'Next question'; next.hidden = false; };
  yes.onclick = () => answer(true); no.onclick = () => answer(false); next.onclick = () => { sfx.tap(); hush(); turn(); };
  const like = word('bee_like_that'), hear = node('button.small', { onclick: () => say(like) }, 'Hear ', yo(like.text), ', the first part of yes'); host.append(ask, view, node('div.pair', {}, yes, no), out, next, like.url && !YES ? hear : ''); turn(); G.beats.yesno = { answer, peep, get i() { return i; }, ASKED, next };
}

// ---------------------------------------------------------------- 4. the market
const EGGS = [[-60, -168], [0, -168], [60, -168], [-32, -152], [28, -152], [86, -152]];
const FINDS = { ta: { q: 'ta ni', en: 'who', tok: [0], at: [-335, -235, 118, 260], got: [yo('mo'), ', I. She is the one talking.'] }, ki: { q: 'kí ni', en: 'what', tok: [2], at: [12, -178, 130, 62], got: [yo('ẹyin'), ', eggs.'] }, melo: { q: 'mélòó ni', en: 'how many', tok: [3], at: [12, -178, 130, 62], got: [yo('mẹ́fà'), ', six. It comes after the thing you are counting.'] }, nibo: { q: 'níbo ni', en: 'where', tok: [4, 5], at: [10, -215, 262, 255], got: [yo('ní ọjà'), ', at the market.'] } };
const STAY = { ta: 'who bought them', ki: 'what she bought', melo: 'how many there were', nibo: 'where she was' };
export function market(host) {
  const it = line('58661ebd'), rec = word('oja_market').raw, eggs = EGGS.map(([x, y], k) => `<g class="egg" style="--k:${k}">${drawn('egg', x, y, .86)}<text x="${x}" y="${y - 14}">${k + 1}</text></g>`).join('');
  const s = scene('market', { title: 'A woman at a market stall with six eggs', front: `${drawn('bench', 10, 0)}${drawn('tray', 12, -152)}${eggs}${drawn('stall', 10, 0)}${put(sign(rec, { ground: '#23523a' }), -66, -538, 152)}<g class="dark"><defs><mask id="hole"><rect x="-500" y="-540" width="1000" height="600" fill="#fff"/><ellipse id="spot" fill="#000" cx="0" cy="-200" rx="600" ry="500"/></mask></defs><rect x="-500" y="-540" width="1000" height="600" fill="#1b1210" mask="url(#hole)"/></g>` });
  s.add(actor('father', { x: 60, y: 6, s: ADULT * .87, face: 'smile' })); const she = s.add(actor('mother', { x: -335, y: 12, s: ADULT, face: 'smile', facing: 'right' })), hen = s.add(animalActor('hen', { x: 560, y: -216, s: .74 }));
  const b = board(it, { actor: she }), out = node('p.tell'), boards = node('div.boards'), spot = s.host.querySelector('#spot'), dark = s.host.querySelector('.dark'), seen = new Set(), asks = {}; let raf = 0, cur = [0, -200, 600, 500], gone = null, round = 0, order = ['ki', 'nibo', 'melo', 'ta'];
  const light = (to) => { cancelAnimationFrame(raf); dark.classList.toggle('on', !!to); if (!to) return; const from = cur, t0 = performance.now(), f = () => { const t = reducedMotion() ? 1 : Math.min(1, (performance.now() - t0) / 420), e = 1 - (1 - t) ** 3; cur = from.map((v, k) => v + (to[k] - v) * e); ['cx', 'cy', 'rx', 'ry'].forEach((a, k) => spot.setAttribute(a, cur[k])); if (t < 1) raf = requestAnimationFrame(f); }; f(); };
  const mark = (k) => { b.spans.forEach((x, j) => x.classList.toggle('found', !!k && FINDS[k].tok.includes(j))); s.host.classList.toggle('count', k === 'melo'); for (const [n, t] of Object.entries(asks)) t.setAttribute('aria-pressed', n === k); };
  const find = (k) => { hush(); if (gone) return bring(k); const F = FINDS[k]; seen.add(k); mark(k); light(F.at); sfx.pop(); tell(out, yo(F.q[0].toUpperCase() + F.q.slice(1) + '?', 'b'), ` ${F.en[0].toUpperCase() + F.en.slice(1)}? `, ...F.got.map((x) => (x.cloneNode ? x.cloneNode(true) : x))); if (seen.size === 4 && more.hidden) { more.hidden = false; nudge(more, 'fresh'); } };
  for (const k of Object.keys(FINDS)) { const F = FINDS[k], t = asks[k] = node('button.tile.ask', { onclick: () => { find(k); if (!t.dataset.told) { t.dataset.told = 1; silent(t); } } }, yo(F.q, 'span'), mute(), node('small', {}, F.en)); boards.append(t); }
  b.spans.forEach((x, j) => x.addEventListener('click', (e) => { const k = Object.keys(FINDS).find((q) => FINDS[q].tok.includes(j)); if (gone) return; if (k) { e.stopPropagation(); find(k); } }));
  const more = node('button.go', { hidden: true, onclick: () => { sfx.tap(); steal(); } }, 'Play with the hen');
  const strut = (to) => { const from = hen.x, t0 = performance.now(), f = () => { const t = reducedMotion() ? 1 : Math.min(1, (performance.now() - t0) / 700); hen.x = from + (to - from) * t; hen.y = -216 - Math.abs(Math.sin(t * 12)) * 9; if (t < 1) requestAnimationFrame(f); }; f(); };
  let card = null; const steal = async () => { more.hidden = true; const k = order[round], F = FINDS[k]; gone = k; G.beats.market.gone = k; mark(null); light(null); hush(); strut(222); sfx._noise(.12, .1, 1800, 600); tell(out, 'The hen has walked off with a word. Which question asks for it back?');
    F.tok.forEach((j) => b.spans[j].classList.add('hole')); card = node('span.stolen.yo', { lang: 'yo' }, F.tok.map((j) => it.tokens[j]).join(' ').replace(/[.]$/, '')); s.host.append(card); };
  const bring = async (k) => { const F = FINDS[gone]; if (k !== gone) { nudge(asks[k]); sfx.soft(); tell(out, yo(FINDS[k].q), ` asks ${STAY[k]}, and you still have that. What is missing from the sentence?`); return; }
    const back = gone; gone = null; G.beats.market.gone = null; sfx.cheer(); confetti(card); const holes = FINDS[back].tok.map((j) => b.spans[j]), r = card.getBoundingClientRect(), h = holes[0].getBoundingClientRect(); if (!reducedMotion()) await card.animate([{ transform: 'none' }, { transform: `translate(${(h.left - r.left) / 2}px,${(h.top - r.top) / 2 - 40}px) rotate(-8deg)` }, { transform: `translate(${h.left - r.left}px,${h.top - r.top}px)` }], { duration: 480, easing: 'ease-in-out' }).finished; card.remove(); holes.forEach((x) => x.classList.remove('hole')); strut(560); round++;
    tell(out, yo(F.q), ` asks ${STAY[back]}. That is the word the hen took.`); if (round < 4) { more.textContent = `The hen again (${round + 1} of 4)`; more.hidden = false; } else { round = 0; finished(4); more.textContent = 'Once more with the hen'; more.hidden = false; } b.play(); };
  tell(out, 'Touch a question word, or touch a word in the sentence.'); host.append(b, s.host, boards, out, more); G.beats.market = { find, steal, gone: null, more };
}
