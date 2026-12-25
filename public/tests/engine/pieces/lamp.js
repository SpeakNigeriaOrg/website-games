// The lamp: who goes first. Two figures stand in the dark, one for each language's first word. Slide the lamp, tap it, tap a figure or tap a language, and the light falls on whoever
// that language puts first, with its sentence below. Several scenes can share one lamp: a row of buttons changes what it shines on. First made for lessons/feelings/.
//   scenes  [{ id, en (its button), figures: [{ en, show: () => node, lit: (node, on) => {} }, { … }],
//              sides: [{ name: 'English', lit: 0, show: () => node, tell: text }, { name: 'Yorùbá', yo: true, lit: 1, show, tell, audio, cut, isNew }] }]
//           figures: what stands left and right. lit: which of the two is in the light on this side. show: the sentence, as the lesson writes it. isNew: the words this side explains
//           a side with quiet: true has nothing to say; one with neither audio nor quiet gets the mark for a form nobody has recorded
//   lead    the line below before the lamp is touched
//   onDone  once the second side of every scene has been seen
import { btn, begin, bump, calm, el, rules, text } from './base.js';
rules('lamp', `
.pl{container-type:inline-size}.pl-dark{height:clamp(190px,52cqw,300px);background:linear-gradient(#141a45,#232c6b 78%,#4a3a52 78%,#33293f)}
.pl-beam{position:absolute;top:-12px;left:50%;width:62%;height:118%;margin-left:-31%;background:linear-gradient(rgba(255,236,150,.9),rgba(255,236,150,.3));clip-path:polygon(45% 0,55% 0,96% 94%,4% 94%);transform-origin:50% 0}
.pc .pl-fig{position:absolute;bottom:4px;width:44%;height:94%;padding:0;border:0;background:none;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px}.pl-fig:first-of-type{left:4%}.pl-fig:last-of-type{right:4%}
.pl-body{flex:1 1 0;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center;filter:brightness(.4) saturate(.6);transition:filter .3s}.pl-fig.lit .pl-body{filter:none}.pl-body>*{max-height:100%;max-width:100%}
.pl-fig b{background:rgba(20,16,30,.78);color:#fff;font-size:15px;line-height:1.3;border-radius:99px;padding:1px 12px}.pl-fig.lit b{background:var(--py);color:var(--pi)}
.pl-rail{display:flex;align-items:center;gap:6px;margin:8px 0}.pc .pl-name{min-height:48px;min-width:48px;border:0;background:none;color:inherit;font-weight:700;padding:0 4px;text-decoration:none}.pc .pl-name[aria-pressed=true]{text-decoration:underline 4px var(--py);text-underline-offset:6px}
.pl-track{flex:1;height:52px;position:relative;cursor:pointer;touch-action:pan-y;margin:0 26px}.pl-track::before{content:"";position:absolute;left:-10px;right:-10px;top:20px;height:12px;border-radius:9px;background:#e4d8bd;border:2px solid var(--pi)}
.pc .pl-knob{position:absolute;top:0;left:0;width:52px;height:52px;margin-left:-26px;border-radius:50%;border:3px solid var(--pi);background:var(--py);padding:9px;touch-action:pan-y;cursor:grab}.pl-knob svg{display:block;width:100%;height:100%}.pl-knob.beckon{animation:pl-nod 1.5s infinite}@keyframes pl-nod{40%{transform:translateX(9px)}}
.pl-scenes{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.pc .pl-scene{min-height:48px;min-width:48px;border:3px solid #d5c49c;border-radius:14px;background:#fff9ea;padding:4px 12px;font-weight:700;line-height:1.2}.pc .pl-scene[aria-pressed=true]{background:#fff2b8;border-color:var(--pi)}.pl-scene.seen::after{content:" ✓"}
.pl-say{min-height:112px;display:grid;align-content:center;gap:4px}.pl-line{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px}`);
const BULB = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 3a9 9 0 0 1 5 16.500V22H10v-2.500A9 9 0 0 1 15 3z" fill="#fffbe0" stroke="#211c1b" stroke-width="2.200" stroke-linejoin="round"/><path d="M11 25h8M13 28h4" stroke="#211c1b" stroke-width="2.200" stroke-linecap="round"/></svg>';
export function mount(container, o) {
  const P = begin(container, 'pl', o), { sound } = P, dark = el('div', { class: 'pc-pic pl-dark' }), beam = el('i', { class: 'pl-beam' }), say = el('div', { class: 'pc-box pl-say', 'aria-live': 'polite' });
  const knob = btn('pl-knob beckon', { role: 'slider', 'aria-label': 'Lamp', 'aria-valuemin': 0, 'aria-valuemax': 1 }), track = el('div', { class: 'pl-track' }, knob), names = [0, 1].map((i) => btn('pl-name', { onclick: () => settle(i) })); knob.innerHTML = BULB;
  const picks = o.scenes.map((s, i) => btn('pl-scene', { 'data-id': s.id, onclick: () => pick(i) }, s.en)), seen = new Set(); let at = 0, side = 0, p = 0, figs = [], turn = 0;
  P.root.append(...(picks.length > 1 ? [el('div', { class: 'pl-scenes', role: 'group', 'aria-label': 'What the lamp shines on' }, ...picks)] : []), dark, el('div', { class: 'pl-rail' }, names[0], track, names[1]), say);
  const swing = (x) => { p = x; knob.style.left = p * 100 + '%'; const w = dark.clientWidth || 340, S = o.scenes[at].sides, spot = (k) => (S[k].lit ? .74 : .26), to = (spot(0) + (spot(1) - spot(0)) * p - .5) * w; beam.style.transform = `rotate(${-Math.atan2(to, dark.clientHeight * .85) * 180 / Math.PI}deg)`; };
  /** The light has fallen on one side. loud: say it. */
  function show(k, loud) {
    side = k; const mine = ++turn, S = o.scenes[at], d = S.sides[k]; knob.setAttribute('aria-valuenow', k); knob.setAttribute('aria-valuetext', `${d.name}: ${S.figures[d.lit].en} in the light`); names.forEach((b, i) => { b.textContent = S.sides[i].name; if (S.sides[i].yo) b.lang = 'yo'; b.setAttribute('aria-pressed', i === k); });
    figs.forEach((f, i) => { f.classList.toggle('lit', i === d.lit); S.figures[i].lit?.(f.firstChild.firstChild, i === d.lit, k); }); d.isNew ? (P.root.dataset.new = d.isNew) : delete P.root.dataset.new;
    say.replaceChildren(el('div', { class: 'pl-line' }, d.show(), d.quiet ? null : P.hear(d, 'Hear it')), d.tell ? text(el('p', { class: 'pc-tell' }), d.tell) : ''); if (loud) { knob.classList.remove('beckon'); bump(say.firstChild); sound.hush(); sound.pop(); if (!d.quiet && d.audio) P.later(() => mine === turn && sound.say(d), 200); }
    if (k === 1 && loud) { seen.add(at); picks[at].classList.add('seen'); if (seen.size === o.scenes.length) P.done(); }
  }
  let raf = 0; function settle(k) { cancelAnimationFrame(raf); const a = p, t0 = performance.now(), go = (t) => { const q = calm() ? 1 : Math.min(1, Math.max(0, (t - t0) / 280)); swing(a + (k - a) * (1 - (1 - q) ** 3)); if (q < 1 && P.alive) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); if (k !== side || !seen.size) show(k, true); }
  function pick(i, loud = true) { at = i; const S = o.scenes[i]; picks.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); figs = S.figures.map((f, j) => btn('pl-fig', { 'aria-label': `Put the light on: ${f.en}`, onclick: () => settle(S.sides.findIndex((d) => d.lit === j)) }, el('span', { class: 'pl-body' }, f.show()), el('b', {}, f.en))); dark.replaceChildren(beam, ...figs); if (loud) sound.hush(); swing(0); show(0, false); if (loud && i) knob.classList.add('beckon'); }
  let from = null; const where = (e) => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
  P.on(track, 'pointerdown', (e) => { if (e.button > 0) return; from = { x: e.clientX, far: false, knob: knob.contains(e.target) }; try { track.setPointerCapture(e.pointerId); } catch { /* a made-up touch */ } cancelAnimationFrame(raf); });
  P.on(track, 'pointermove', (e) => { if (!from) return; if (Math.abs(e.clientX - from.x) > 5) from.far = true; if (from.far) { swing(where(e)); const k = p > .5 ? 1 : 0; if (k !== side) show(k, true); } });
  P.on(track, 'pointerup', (e) => { if (!from) return; const f = from; from = null; settle(f.far ? (p > .5 ? 1 : 0) : f.knob ? 1 - side : where(e) > .5 ? 1 : 0); }); P.on(track, 'pointercancel', () => { if (from) { from = null; settle(side); } });
  P.on(knob, 'keydown', (e) => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: 0, ArrowDown: 0 }[e.key]; if (k !== undefined) { e.preventDefault(); settle(k); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); settle(1 - side); } });
  pick(0, false); if (o.lead) say.append(text(el('p', { class: 'pc-tell' }), o.lead)); P.resize(() => swing(p));
  return { settle, pick, get side() { return side; }, get at() { return at; }, get seen() { return seen.size; }, knob, track, destroy: () => P.destroy(() => cancelAnimationFrame(raf)) };
}
