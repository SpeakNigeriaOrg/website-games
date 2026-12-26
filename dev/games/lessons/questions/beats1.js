// The parts that are this page's own (plan/lesson-pieces.md: nothing else on the site does them): the bent English line, and one sentence with four questions.
import { G, node, yo, first, word, line, board, hush, silent, mute, sfx, tell, finished, reducedMotion } from './kit.js';
import { scene, actor, put, drawn, ADULT } from './scenes.js';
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
  const svg = f.firstChild, cord = svg.querySelector('#cord'), knob = svg.querySelector('.knob'), end = svg.querySelector('.end'), out = node('p.tell', {}, 'Your voice comes down at the end, so this is a plain sentence.'); knob.setAttribute('aria-label', 'The end of the sentence. Move it up or down.'); f.append(out); host.append(f);
  let last = 0, asked = false;
  const set = (v) => { const y = 128 - v * 82; cord.setAttribute('d', `M14 118C120 116 210 ${122 - v * 4} 268 ${116 - v * 26}S340 ${y + 8} 366 ${y}`); knob.setAttribute('transform', `translate(366 ${y})`); if (Math.abs(v - last) > .12) { sfx._tone(200 + v * 260, .09, 'sine', .07, 1 + (v - last) / 2); last = v; } const q = v > .5; if (q !== asked) { asked = q; end.textContent = q ? '?' : '.'; f.classList.toggle('asks', q); out.textContent = q ? 'Your voice climbs at the end. The words are just the same, but now it asks something.' : 'Your voice comes down at the end, so this is a plain sentence.'; if (q) sfx.pop(); } };
  handle(svg, knob, { from: 128, to: 46, set, settle: (v, go) => { G.beats.bend = asked; } })(0);
}
// ---------------------------------------------------------------- 3. the market
const EGGS = [[-60, -168], [0, -168], [60, -168], [-32, -152], [28, -152], [86, -152]];
const FINDS = { ta: { q: 'ta ni', en: 'who', full: 'Who bought six eggs?', tok: [0], at: [-335, -235, 118, 260], got: () => [yo('mo'), ', “I”. That is the woman in blue, who is speaking.'] }, ki: { q: 'kí ni', en: 'what', full: 'What did she buy?', tok: [2], at: [12, -178, 130, 62], got: () => [yo('ẹyin'), ', “eggs”.'] }, melo: { q: 'mélòó ni', en: 'how many', full: 'How many eggs did she buy?', tok: [3], at: [12, -178, 130, 62], got: () => [yo('mẹ́fà'), ', “six”. The number comes after the thing you are counting.'] }, nibo: { q: 'níbo ni', en: 'where', full: 'Where did she buy them?', tok: [4, 5], at: [10, -215, 262, 255], got: () => [yo('ní ọjà'), ', “at the market”.'] } };
export function market(host) {
  const it = line('58661ebd'), rec = word('oja_market').raw, eggs = EGGS.map(([x, y], k) => `<g class="egg" style="--k:${k}">${drawn('egg', x, y, .86)}<text x="${x}" y="${y - 14}">${k + 1}</text></g>`).join('');
  const s = scene('market', { title: 'A woman at a market stall with six eggs', front: `${drawn('bench', 10, 0)}${drawn('tray', 12, -152)}${eggs}${drawn('stall', 10, 0)}${put(sign(rec, { ground: '#23523a' }), -66, -538, 152)}<g class="dark"><defs><mask id="hole"><rect x="-500" y="-540" width="1000" height="600" fill="#fff"/><ellipse id="spot" fill="#000" cx="0" cy="-200" rx="600" ry="500"/></mask></defs><rect x="-500" y="-540" width="1000" height="600" fill="#1b1210" mask="url(#hole)"/></g>` });
  s.add(actor('father', { x: 60, y: 6, s: ADULT * .87, face: 'smile' })); const she = s.add(actor('mother', { x: -335, y: 12, s: ADULT, face: 'smile', facing: 'right' }));
  const b = board(it, { actor: she }), out = node('p.tell'), boards = node('div.boards'), spot = s.host.querySelector('#spot'), dark = s.host.querySelector('.dark'), seen = new Set(), asks = {}; let raf = 0, cur = [0, -200, 600, 500];
  const light = (to) => { cancelAnimationFrame(raf); dark.classList.toggle('on', !!to); if (!to) return; const from = cur, t0 = performance.now(), f = () => { const t = reducedMotion() ? 1 : Math.min(1, (performance.now() - t0) / 420), e = 1 - (1 - t) ** 3; cur = from.map((v, k) => v + (to[k] - v) * e); ['cx', 'cy', 'rx', 'ry'].forEach((a, k) => spot.setAttribute(a, cur[k])); if (t < 1) raf = requestAnimationFrame(f); }; f(); };
  const mark = (k) => { b.spans.forEach((x, j) => x.classList.toggle('found', !!k && FINDS[k].tok.includes(j))); s.host.classList.toggle('count', k === 'melo'); for (const [n, t] of Object.entries(asks)) t.setAttribute('aria-pressed', n === k); };
  const find = (k) => { hush(); const F = FINDS[k]; seen.add(k); mark(k); light(F.at); sfx.pop(); tell(out, first(F.q[0].toUpperCase() + F.q.slice(1) + '?'), ` ${F.full} `, ...F.got()); if (seen.size === 4) finished(3); };
  for (const k of Object.keys(FINDS)) { const F = FINDS[k], t = asks[k] = node('button.tile.ask', { onclick: () => { find(k); if (!t.dataset.told) { t.dataset.told = 1; silent(t); } } }, first(F.q, 'span'), mute(), node('small', {}, F.en)); boards.append(t); }
  b.spans.forEach((x, j) => x.addEventListener('click', (e) => { const k = Object.keys(FINDS).find((q) => FINDS[q].tok.includes(j)); if (k) find(k); else { mark(null); light(null); tell(out, yo('ra'), ' is “buy”. None of these four questions asks about that word.'); } }));
  tell(out, 'Touch a question word to see which part of the sentence it asks about. Or touch a part of the sentence to find its question.'); host.append(b, s.host, boards, out); G.beats.market = { find };
}
