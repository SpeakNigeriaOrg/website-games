// The word on a rope: pull it and what was folded up in it comes out. Four places to stop; let go and it settles at the nearest.
import { btn, bump, el, mute, muteOf, text } from './ui.js';
import { chime, say, tick } from './sound.js';
export default function pull(host, G) {
  const { W } = G, box = el('div', { class: 'word', 'aria-hidden': 'true' }), rope = el('input', { class: 'rope', type: 'range', min: 0, max: 300, value: 0, 'aria-label': 'Pull the word apart' }), tell = el('div', { class: 'pull-t', 'aria-live': 'polite' });
  const [o, short] = W.ose.yo.split(' '), long = [...W.seun.yo], [sh, e, u, n] = long, [o2, h] = [...W.ohun.yo], tall = [...short][1]; // every letter comes out of the forms themselves
  const L = [o, sh, tall, e, o2, h, u, n].map((t) => { const g = el('b', { class: 'g', lang: 'yo' }, t); box.append(g); return g; }), [gO, gS, gT, gE, gO2, gH, gU, gN] = L;
  gO.classList.add('you');
  // each stop: runs of letters, with room between the runs, in ems
  const STOPS = [{ runs: [[gO], [gS, gT]], gap: .3 }, { runs: [[gO], [gS, gE, gU, gN]], gap: .3 }, { runs: [[gO], [gS, gE, gU, gN]], gap: 1.1, caps: ['you', 'act kindly, do a good deed'] }, { runs: [[gO], [gS, gE], [gO2, gH, gU, gN]], gap: .75, caps: ['you', 'do', 'a thing'] }];
  const caps = [0, 1, 2].map(() => { const c = el('span', { class: 'cap' }); box.append(c); return c; });
  let at = [], cx = []; const lay = () => {
    const w = box.clientWidth, f = Math.min(104, w / 6.5); box.style.setProperty('--f', f + 'px'); const wide = new Map(L.map((g) => [g, g.offsetWidth]));
    at = STOPS.map(({ runs, gap }, k) => { const total = runs.flat().reduce((a, g) => a + wide.get(g), 0) + gap * f * (runs.length - 1); let x = (w - total) / 2; const m = new Map(), mid = []; for (const r of runs) { const a = x; for (const g of r) { m.set(g, x); x += wide.get(g); } mid.push((a + x) / 2); x += gap * f; } cx[k] = mid; return m; });
    // a letter that is not out yet waits where it will grow from
    for (const [k, m] of at.entries()) { if (!m.has(gT)) m.set(gT, m.get(gE)); if (!m.has(gE)) m.set(gE, m.get(gT)); const end = m.get(gE) + wide.get(gE); if (!m.has(gU)) { m.set(gU, end); m.set(gN, end + 4); } if (!m.has(gO2)) { m.set(gO2, m.get(gE) + 8); m.set(gH, m.get(gU) - 8); } void k; }
  };
  const shown = (g, k) => STOPS[k].runs.flat().includes(g) ? 1 : 0; let v = 0, stop = -1;
  function draw() { const k = Math.min(2, Math.floor(v)), u = v - k; for (const g of L) { const a = at[k].get(g), b = at[k + 1].get(g); g.style.transform = `translateX(${a + (b - a) * u}px)`; const p = shown(g, k), q = shown(g, k + 1), z = p === q ? p : p + (q - p) * Math.max(0, Math.min(1, u * 2.6 - (q > p ? 1.4 : .2))); g.style.opacity = z; } const near = Math.round(v), off = Math.abs(v - near), c = STOPS[near].caps ?? []; caps.forEach((e2, i) => { e2.textContent = c[i] ?? ''; e2.style.opacity = c[i] ? Math.max(0, 1 - off * 4) : 0; if (c[i]) { const w = e2.offsetWidth; e2.style.transform = `translateX(${Math.max(0, Math.min(box.clientWidth - w, cx[near][i] - w / 2))}px)`; } }); }
  const SAY = [
    () => [text(el('p'), '{o ṣé}, thank you.'), btn('hear', { onclick: () => say(W.ose.audio) }, 'Hear it')],
    () => [text(el('p'), 'This is {o ṣeun}, the longer thank you. {o ṣé} is the same words, cut short. For an elder or a group it is {ẹ ṣeun}.'), mute()],
    () => [text(el('p'), '{o} is you. {ṣeun} is to act kindly, to do a good deed. So the thanks is about what the other person has done.'), el('div', { class: 'line' }, btn('hear', { onclick: () => say(W.kindly.audio) }, 'In a sentence'), text(el('p'), `{${W.kindly.yo}} ${W.kindly.gloss}`)), el('div', { class: 'row' }, muteOf(W.o.yo), muteOf(W.seun.yo))],
    () => [text(el('p'), '{ṣeun} can be opened too: {ṣe}, to do, and {ohun}, a thing. The name {Olúwaṣeun}, “thanks be to the Lord”, ends with the same {ṣeun}.'), el('div', { class: 'row' }, btn('hear', { onclick: () => say(W.se.audio) }, 'Hear ', el('b', { lang: 'yo' }, W.se.yo)), muteOf(W.o.yo), muteOf(W.ohun.yo), muteOf(W.oluwaseun.yo))]];
  const settle = (k) => { if (k === stop) return; if (stop >= 0) tick(); stop = k; tell.replaceChildren(...SAY[k]()); rope.setAttribute('aria-valuetext', ['o ṣé', 'o ṣeun', 'o, ṣeun', 'o, ṣe, ohun'][k]); if (k === 3) { if (!G.done.has('pull')) chime(); G.done.add('pull'); } };
  const to = (x) => { v = Math.max(0, Math.min(3, x)); rope.value = v * 100; draw(); settle(Math.round(v)); };
  let anim = 0; const snap = () => { cancelAnimationFrame(anim); const goal = Math.round(v), f = () => { const d = goal - v; if (Math.abs(d) < .01) return to(goal); to(v + d * .22); anim = requestAnimationFrame(f); }; f(); };
  rope.addEventListener('input', () => { cancelAnimationFrame(anim); to(rope.value / 100); }); rope.addEventListener('change', snap); rope.addEventListener('keydown', (k) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[k.key]; if (d) { k.preventDefault(); to(Math.round(v) + d); } });
  let s = null; box.addEventListener('pointerdown', (q) => { s = { x: q.clientX, v }; cancelAnimationFrame(anim); try { box.setPointerCapture(q.pointerId); } catch { /* a made-up touch */ } }); box.addEventListener('pointermove', (q) => { if (s) to(s.v + (q.clientX - s.x) / (box.clientWidth * .28)); }); for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { if (s) { s = null; snap(); } });
  // ---- the same two small words at work in a recorded sentence
  const Q = W.goodjob, note = el('p', { class: 'note', 'aria-live': 'polite' }, ''), got = new Set(), TOK = ['Yes, {o}, you. It has a capital here because it begins the sentence.', 'Yes, {ṣe}, to do. Here it is “did”.', '{iṣẹ́} is work, or a job.', 'The last two words belong together: {tó dára}, that is good.', 'The last two words belong together: {tó dára}, that is good.'];
  const toks = el('div', { class: 'toks' }, ...Q.tokens.map((t, i) => { const b = btn('tok', { lang: 'yo', onclick: () => { tick(); text(note, TOK[i]); if (i < 2) { b.classList.add('yes'); got.add(i); bump(b); if (got.size === 2) { note.append(' That is both of them.'); say(Q.audio); G.done.add('goodjob'); } } } }, t); return b; }));
  host.append(el('div', { class: 'duo even' }, el('div', { class: 'panel' }, box, rope, tell), el('div', {}, el('p', { class: 'sub' }, 'You know two of the words in this sentence now. Can you find them?'), el('div', { class: 'panel' }, el('p', {}, `“${Q.gloss}”`), toks, note, btn('hear', { onclick: () => say(Q.audio) }, 'Hear the sentence')))));
  lay(); draw(); settle(0); new ResizeObserver(() => { lay(); draw(); }).observe(box); return { to, get v() { return v; }, get stop() { return stop; } };
}
