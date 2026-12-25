// The new year sentence as a string of lanterns, hung in the wrong order. The learner listens and lights them in the order they are heard; each one lit takes its place and says what it means.
// A lantern touched too early only swings; after two of those the one to touch glows. When all are lit the sentence is said whole.
import { btn, bump, el, mute, text, yo } from './ui.js';
import { news, sentence, words } from './words.js';
import { say, tick, whoosh } from './sound.js';
import { calm, person, scene } from './stage.js';
export default function year(host, G) {
  const { W } = G, Q = W.newyear, t = Q.tokens, box = el('div', { class: 'scene night' }), sky = el('canvas', { class: 'sky', 'aria-hidden': 'true' }), lamps = el('div', { class: 'lamps' }), tell = el('div', { class: 'why', 'aria-live': 'polite' }), row = el('div', { class: 'row' });
  const GROUPS = [[0, 0, 'we', Q.cuts.a], [1, 1, 'give thanks', Q.cuts.dupe], [2, 3, 'to God', null], [4, 4, 'for', null], [5, 6, 'the new year', Q.cuts.odun_tuntun]];
  const back = el('div', { class: 'panel say-back', 'data-new': W.kotope.yo }, el('h3', {}, 'What can they say back?'), words(W.kotope.yo, { cls: 'large' }), el('p', {}, '“You’re welcome, don’t mention it.”'), news(['kò', 'tọ́pẹ́']), mute(), el('p', { class: 'small' }, 'This one is from Wiktionary. We still have to ask speakers how often they say it, and whether it changes for an elder.')); host.append(news(['lọ́wọ́', 'ọlọ́run', 'ọdún', 'tuntun']), el('div', { class: 'duo' }, el('div', {}, el('div', { class: 'panel over' }, tell, row), box), back)); const wide = box.clientWidth > 500, vw = wide ? 1240 : 860, vh = wide ? 930 : 1230, S = scene(box, { view: [-vw / 2, 90 - vh, vw, vh], place: 'night', title: 'A family outside at night, under lanterns' });
  const folk = [['girl', -300], ['aunt', -150], ['gran', 20], ['brother', 150], ['teacher', 280]].map(([id, x]) => S.add(person(id, { x: wide ? x * 1.35 : x * .98, face: 'neutral' }))); box.append(sky, lamps);
  const MIXED = [[4, 2, 0, 3, 1], [3, 1, 4, 0, 2], [2, 4, 1, 0, 3]]; let n = 0, missed = 0, round = 0, mine = 0;
  const bs = GROUPS.map(([a, b, en, cut], i) => { const m = el('small', {}, en), e = btn('lamp', { 'data-i': i, onclick: () => touch(i) }, el('span', { lang: 'yo' }, t.slice(a, b + 1).join(' ').replace(/\.$/, '')), m); return { e, m, en, cut, a, b }; });
  /** The lit lanterns stand in front, in order; the rest hang as they were mixed. */
  const hang = () => lamps.replaceChildren(...bs.slice(0, n).map((x) => x.e), ...MIXED[round % MIXED.length].filter((i) => i >= n).map((i) => bs[i].e));
  const whole = () => { const all = n === GROUPS.length, me = ++mine; return say(Q.audio, { began: () => { folk.forEach((f, i) => { if (i % 2) f.nod(2); }); if (!all) return; for (const x of bs) setTimeout(() => { if (me === mine) bs.forEach((y) => y.e.classList.toggle('now', y === x)); }, Q.times[x.a][0] * 1000); setTimeout(() => { if (me !== mine) return; bs.forEach((y) => y.e.classList.remove('now')); fire(); folk.forEach((f, i) => { f.face('joy').hop(2, 20 + i * 3); }); }, Q.ms); } }); };
  function start() { n = missed = 0; mine++; for (const x of bs) { x.e.classList.remove('lit', 'now', 'glow'); } hang(); tell.textContent = `“${Q.gloss}” Press the button and listen. Which piece do you hear first?`; row.replaceChildren(btn('hear', { onclick: whole }, 'Hear the sentence')); }
  function touch(i) {
    const x = bs[i], word = (k) => `{${bs[k].e.firstChild.textContent}}`; tick(); mine++; bs.forEach((y) => y.e.classList.remove('now'));
    if (i < n) { if (x.cut) say(Q.audio, { cut: x.cut }); return; }
    if (i > n) { missed++; bump(x.e, [{ transform: 'none' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'none' }], 500); text(tell, n ? `That one comes later. Listen for what follows ${word(n - 1)}.` : 'That one comes later. Listen for how it begins.'); if (missed > 1) { bs[n].e.classList.add('glow'); tell.append(' It is the one that glows.'); } whole(); return; }
    x.e.classList.remove('glow'); x.e.classList.add('lit'); n++; missed = 0; hang(); x.e.focus({ preventScroll: true }); folk[i].face('smile').nod(1);
    if (n < GROUPS.length) { text(tell, `${word(i)}, ${x.en}. What comes next?`); if (x.cut) say(Q.audio, { cut: x.cut }); return; }
    G.done.add('year'); tell.replaceChildren(sentence(Q, { hear: false })); row.replaceChildren(btn('hear', { onclick: whole }, 'Hear all of it'), btn('hear quiet', { onclick: () => { mine++; say(Q.audio, { cut: Q.cuts.adupe }); } }, 'Only ', yo(W.adupe.yo)), btn('plain', { onclick: () => { round++; start(); } }, 'Mix them up again')); whole();
  }
  // fireworks: a few sparks, drawn plainly
  function fire() { whoosh(); if (calm()) return; const r = box.getBoundingClientRect(), z = Math.min(2, devicePixelRatio || 1), c = sky.getContext('2d'), P = []; sky.width = r.width * z; sky.height = r.height * z; for (let b = 0; b < 5; b++) for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, v = 60 + Math.random() * 70; P.push({ x: r.width * (.14 + b * .18), y: r.height * (.36 + (b % 2) * .12), a: Math.cos(a) * v, b: Math.sin(a) * v, t: -b * .28, c: ['#ffdc7c', '#f08a6b', '#9cc7ef', '#fff3d6'][b % 4] }); }
    let last = performance.now(); const f = (n) => { const d = Math.min(.05, (n - last) / 1000); last = n; c.setTransform(z, 0, 0, z, 0, 0); c.clearRect(0, 0, r.width, r.height); let on = false; for (const p of P) { p.t += d; if (p.t < 0) { on = true; continue; } if (p.t > 1.5) continue; on = true; const e = 1 - Math.exp(-p.t * 3); c.globalAlpha = Math.max(0, 1 - p.t / 1.5); c.fillStyle = p.c; c.beginPath(); c.arc(p.x + p.a * e, p.y + p.b * e + p.t * p.t * 26, 2.8, 0, 7); c.fill(); } if (on) requestAnimationFrame(f); else c.clearRect(0, 0, r.width, r.height); }; requestAnimationFrame(f); }
  start();
  return { touch, bs, get n() { return n; } };
}
