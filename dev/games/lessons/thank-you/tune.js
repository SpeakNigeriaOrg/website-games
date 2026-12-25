// Two beads, three heights, nine tunes, and a word for each. Below: Femi says the word and leaves a gap for you.
import { btn, bump, el, yo } from './ui.js';
import { chime, drum, hush, say, wait } from './sound.js';
import { words } from './words.js';
import { portrait } from './stage.js';
import { media } from '../../engine/media.js';
const NAMES = { H: 'high', M: 'middle', L: 'low' }, ROW = ['H', 'M', 'L'], NS = 'http://www.w3.org/2000/svg', pic = (f) => media(new URL('../../content/' + f, import.meta.url).href);
const s = (tag, a) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
const GLOSS = { fila_hat: 'cap', aga_chair: 'chair', keke_bicycle: 'bicycle', keru_carry_load: 'to carry a load', fun_mi_give_me: 'give me: fún is “give” here, and mi is “me”. The word for “for” is spelled the same way', kele_quietly: 'quietly', bata_shoe: 'shoe', ekun_leopard: 'leopard', erin_elephant: 'elephant', o_se_thank_you: 'thank you, to one friend' };
export default function tune(host, G) {
  const { W, T } = G, found = new Set(['MH']), at = ['M', 'H']; let later = 0, moved = 0;
  const board = el('div', { class: 'board' }), names = el('div', { class: 'names', 'aria-hidden': 'true' }, ...ROW.map((r) => el('span', {}, NAMES[r]))), svg = s('svg', {}), link = s('line', { stroke: '#211c1b', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-dasharray': '1 14' }); svg.append(link); board.append(names, svg);
  const tracks = [0, 1].map((i) => {
    const bead = el('span', { class: 'bead', lang: 'yo' }), t = el('div', { class: 'track' }, ...ROW.map((r) => btn('rung', { 'aria-label': `${i ? 'Second' : 'First'} part ${NAMES[r]}`, onclick: () => put(i, r) })), bead); let on = false;
    const row = (v) => { const b = t.getBoundingClientRect(); return ROW[Math.max(0, Math.min(2, Math.floor((v.clientY - b.top) / b.height * 3)))]; };
    t.addEventListener('pointerdown', (v) => { on = true; t.classList.add('held'); put(i, row(v)); }); addEventListener('pointermove', (v) => { if (on && row(v) !== at[i]) put(i, row(v)); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (on) { on = false; t.classList.remove('held'); } });
    board.append(t); return { t, bead };
  });
  const card = el('div', { class: 'found', 'aria-live': 'polite' }), count = el('p', { class: 'count' }), tray = el('div', { class: 'tray', role: 'group', 'aria-label': 'The nine tunes' });
  const face = (w) => (w.id === 'o_se_thank_you' ? portrait('friend', 'joy') : el('img', { src: pic(w.img), alt: '' })), now = () => T.find((x) => x.tune === at.join(''));
  function show(quiet) {
    const w = now(), top = (r) => (ROW.indexOf(r) + .5) / 3 * 100; tracks.forEach(({ t, bead }, i) => { bead.style.top = top(at[i]) + '%'; bead.textContent = w.syl[i]; [...t.children].slice(0, 3).forEach((b, k) => b.setAttribute('aria-pressed', ROW[k] === at[i])); });
    const b = board.getBoundingClientRect(), x = (t) => { const r = t.getBoundingClientRect(); return r.left - b.left + r.width / 2; }; link.setAttribute('x1', x(tracks[0].t)); link.setAttribute('x2', x(tracks[1].t)); link.setAttribute('y1', top(at[0]) / 100 * b.height); link.setAttribute('y2', top(at[1]) / 100 * b.height);
    const mine = w.id === 'o_se_thank_you'; board.parentElement.dataset.new = w.yo; card.replaceChildren(face(w), el('div', {}, words(w.yo, { cls: 'tw', as: w.id === 'fun_mi_give_me' ? { 'fún': 'fún:give' } : {} }), el('p', {}, GLOSS[w.id]), mine ? el('p', {}, 'Middle, then high. ', yo(W.ese.yo), ' has this tune too.') : null, btn('hear', { onclick: () => say(w.audio) }, 'Hear it')));
    found.add(w.tune); void quiet; for (const c of tray.children) { c.classList.toggle('got', found.has(c.dataset.tune)); c.setAttribute('aria-current', c.dataset.tune === w.tune); }
    count.textContent = found.size === 9 ? 'All nine, and a word for each. Two beats can make nine tunes and no more.' : `Two beats can make nine tunes. Each square shows one of them, a dot for each beat. You have heard ${found.size}. Touch a square to hear another.`;
  }
  function put(i, r) { const had = at[i] === r; if (had && moved && later) return; at[i] = r; moved++; drum(r); const fresh = !found.has(at.join('')); show(); clearTimeout(later); later = setTimeout(async () => { later = 0; const w = now(); if (fresh) bump(card); if (await drum(w.tune)) { if (fresh && w.id === 'o_se_thank_you') chime(); await wait(120); if (now() === w && !later) say(w.audio); } if (found.size === 9) G.done.add('tune'); }, 420); }
  for (const w of T) { // each chip shows its tune until the word has been found
    const g = s('svg', { viewBox: '0 0 60 60' }), y = [...w.tune].map((k) => 15 + ROW.indexOf(k) * 15); g.append(s('line', { x1: 19, y1: y[0], x2: 41, y2: y[1], stroke: '#9fb8d2', 'stroke-width': 4 }), ...[19, 41].map((x, i) => s('circle', { cx: x, cy: y[i], r: 7, fill: '#f3e8cd' })));
    const b = btn('chip', { 'data-tune': w.tune, 'aria-label': [...w.tune].map((k) => NAMES[k]).join(', then ') }, g, face(w)); b.onclick = () => { at[0] = w.tune[0]; put(1, w.tune[1]); }; tray.append(b);
  }
  // ---- say it along
  const X = (t) => 20 + t / .7 * 560, Y = (p) => 172 - p * 27, P = W.ose.pitch, line = s('svg', { viewBox: '0 0 600 196', role: 'img', 'aria-label': 'Femi’s voice in this recording: level in the middle, then a jump up that falls away a little' }), dot = s('circle', { r: 11, fill: '#a33a2a', cx: X(.12), cy: Y(.2) });
  const runs = W.ose.spans.map(([a, b]) => P.map((p, i) => [i * .02, p]).filter(([t, p]) => p !== null && t >= a - .02 && t <= b + .02));
  W.ose.syl.forEach((x, i) => { const r = runs[i], t = s('text', { x: X((r[0][0] + r.at(-1)[0]) / 2), y: i ? 56 : 134, 'text-anchor': 'middle', 'font-size': 36, 'font-weight': 700, 'font-family': 'Andika', fill: '#211c1b', lang: 'yo' }); t.textContent = x.yo; line.append(s('polyline', { points: r.map(([a, p]) => `${X(a)},${Y(p)}`).join(' '), fill: 'none', stroke: '#27609c', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), t); }); line.append(dot);
  const all = runs.flat(), run = (ms) => { const t0 = performance.now(); const f = () => { const t = (performance.now() - t0) / 1000, k = all.findLast(([a]) => a <= t) ?? all[0]; dot.setAttribute('cx', X(k[0])); dot.setAttribute('cy', Y(k[1])); if (t * 1000 < ms) requestAnimationFrame(f); }; f(); };
  const turn = el('p', { class: 'turnis', 'aria-live': 'polite' }, 'This line is Femi’s voice. The higher the line, the higher the voice. ṣé starts well above o, and that step up is what matters. It falls away a little as it ends.'), go = btn('hear', {}, 'Say it after Femi, three times'); let going = 0;
  go.onclick = async () => { const me = ++going; if (go.classList.contains('on')) { hush(); go.classList.remove('on'); go.textContent = 'Say it after Femi, three times'; turn.textContent = 'Whenever you like.'; return; } go.classList.add('on'); go.textContent = 'Stop'; for (let i = 0; i < 3; i++) { turn.textContent = 'Femi says it.'; await say(W.ose.audio, { began: run }); if (me !== going) return; await wait(250); if (me !== going) return; turn.textContent = 'Now you say it. (The page does not listen.)'; run(760); await wait(1900); if (me !== going) return; } go.classList.remove('on'); go.textContent = 'Again'; turn.textContent = 'That was three times.'; G.done.add('along'); };
  host.append(el('div', { class: 'duo even' }, el('div', { class: 'panel along' }, line, turn, el('div', {}, go)), el('div', {}, el('p', { class: 'lead' }, 'The tune is part of the word. Here is ', yo(W.ose.yo), ' again, on two beads. Slide a bead up or down, or touch a line. It is not thank you any more: another word with that tune takes its place. The plain notes are a drum, to show how high each beat is.'), el('div', { class: 'panel tuner' }, board, card), count, tray)));
  show(true); new ResizeObserver(() => show()).observe(board); return { at, found, put };
}
