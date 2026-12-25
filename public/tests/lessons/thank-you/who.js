// Ask people over. The thanks at the bottom always fits whoever is standing there.
import { btn, bump, el, text, thanks, yo } from './ui.js';
import { eseSound, sayEse } from './ese.js';
import { chime, pop, say } from './sound.js';
import { CAST, person, portrait, scene, walkTo } from './stage.js';
export default function who(host, G) {
  const { W } = G, pic = el('div', { class: 'scene' }), said = el('div', { class: 'said', 'aria-live': 'polite' }), why = el('p', { class: 'why' }), here = [];
  const guests = el('div', { class: 'guests', role: 'group', 'aria-label': 'People to ask over' });
  const DARES = [['Can you thank just one person with {ẹ ṣé}?', () => here.length === 1 && here[0].elder], ['Can you make it {ẹ ṣé} with no elder there?', () => here.length > 1 && here.every((p) => !p.elder)], ['Send people home until it is {o ṣé} again.', () => here.length === 1 && !here[0].elder && was > 1]];
  let was = 0; const dares = el('ul', { class: 'dares' }, ...DARES.map(([t]) => el('li', {}, text(el('span'), t))));
  let vw = 900; const S = (host.append(el('div', { class: 'duo' }, pic, el('div', { class: 'panel' }, said, why, dares, guests))), vw = pic.clientWidth > 500 ? 1240 : 900, scene(pic, { view: [-vw / 2, -700, vw, 790], place: 'compound', title: 'A swept compound where the people you ask over come to stand' }));
  const line = () => {
    const n = here.length, w = !n ? null : n === 1 && !here[0].elder ? W.ose : W.ese; said.replaceChildren();
    if (!w) { why.textContent = 'Nobody is here yet. Touch somebody to ask them over.'; return; }
    const t = thanks(w); said.append(t); bump(t.firstChild);
    if (w === W.ose) said.append(btn('hear', { onclick: () => { here.forEach((p) => p.a.nod(1)); say(w.audio); } }, 'Hear it')); else { const q = n > 1 ? W.waiting : W.help; said.append(eseSound(() => here.forEach((p) => p.a.nod(1))), el('div', { class: 'line' }, btn('hear quiet', { onclick: () => say(q.audio), 'aria-label': 'Hear the sentence' }, 'In a sentence'), el('p', {}, yo(q.yo), ` ${q.gloss}`))); }
    const p = here[0], up = (s) => s[0].toUpperCase() + s.slice(1);
    text(why, n > 1 ? (here.some((q) => q.elder) ? 'More than one person, so {ẹ}.' : 'They are not elders, but there is more than one of them, so {ẹ}.') : p.elder ? `${up(p.en)} is only one person, but an elder, so {ẹ}.` : p.id === 'brother' ? `One person, and he is younger than you, so {o}.` : `One person your own age, so {o}.`);
  };
  const place = () => here.forEach((p, i) => { const gap = Math.min(230, (vw - 190) / Math.max(1, here.length)); walkTo(p.a, (i - (here.length - 1) / 2) * gap); });
  const toggle = (id, b) => {
    const i = here.findIndex((p) => p.id === id); pop();
    if (i >= 0) { const [p] = here.splice(i, 1); walkTo(p.a, -vw / 2 - 170, 1100); p.a.t.do(() => S.remove(p.a)); } else { const a = person(id, { x: 0 }); a.t.p.x = vw / 2 + 120; S.add(a); here.push({ ...CAST[id], id, a }); a.face('smile'); }
    b.setAttribute('aria-pressed', i < 0); place(); line(); const w = here.length === 1 && !here[0].elder; if (w) say(W.ose.audio); else if (here.length) sayEse();
    DARES.forEach(([, ok], k) => { const li = dares.children[k]; if (ok() && !li.classList.contains('done')) { li.classList.add('done'); setTimeout(chime, 700); for (const p of here) p.a.hop(1, 22).face('joy'); } });
    was = Math.max(was, here.length); if (dares.querySelectorAll('.done').length === 3) G.done.add('who');
  };
  // your friend is there to begin with; nothing is played until somebody touches something
  const toggle0 = () => { const a = person('friend', { x: 0 }); S.add(a); here.push({ ...CAST.friend, id: 'friend', a }); guests.firstChild.setAttribute('aria-pressed', 'true'); line(); };
  for (const id of ['friend', 'pal', 'brother', 'gran', 'aunt', 'teacher']) { const b = btn('guest', { 'data-id': id, 'aria-pressed': 'false', onclick: () => toggle(id, b) }, portrait(id), CAST[id].en); guests.append(b); }
  toggle0(); return { here, S };
}
