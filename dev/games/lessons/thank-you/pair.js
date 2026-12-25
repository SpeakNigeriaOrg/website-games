// ẹ slides in front of something you can say, and the person it is for changes. Then the ear's turn: who is Femi speaking to?
import { btn, bump, draggable, el, text, yo } from './ui.js';
import { ese, eseSound } from './ese.js';
import { chime, pop, say } from './sound.js';
import { person, portrait, scene, thing, walkTo } from './stage.js';
export default function pair(host, G) {
  const { W } = G, pic = el('div', { class: 'scene' }), slot = btn('slot', { 'aria-label': 'The gap in front' }), rest = el('b', { class: 'rest', lang: 'yo' }), token = btn('token', { lang: 'yo', 'aria-label': W.e.yo + ', put it in front' }, W.e.yo), frame = el('div', { class: 'frame' }, slot, rest, token), why = el('p', { class: 'why', 'aria-live': 'polite' }), hear = el('div', { class: 'row' });
  // plain: to one friend; with: with ẹ in front. Each says what can be heard, and only a recording can
  const [, joo] = W.please.yo.split(' '), P = [
    { en: 'Sit down', plain: { slot: '', rest: W.sit.yo, hear: [['Hear it', W.sit]], why: 'To your friend, it is only {jókòó}.' }, with: { rest: W.sitdown.tokens[1], hear: [['Hear it', W.sitdown]], why: 'To your grandmother, {ẹ jókòó}. It would be the same for three friends.' } },
    { en: 'Please', plain: { slot: '', rest: W.jowo.yo, hear: [['Hear it', { ...W.helpme, cut: W.helpme.cuts.jowo }]], why: 'To your friend, {jọ̀wọ́}. You hear it here from a longer sentence.' }, with: { rest: joo, hear: [['Hear it', W.please]], why: 'To your grandmother, {ẹ jọ̀ọ́}. The word itself changes here too: {jọ̀wọ́} is said shorter after {ẹ}.' } },
    { en: 'Thank you', plain: { slot: W.o.yo, rest: W.ose.yo.split(' ')[1], hear: [['Hear it', W.ose]], why: 'To your friend, {o ṣé}. This one always has a “you”, so {o} makes room for {ẹ}.' }, with: { rest: W.ese.yo.split(' ')[1], ese: true, hear: [], why: 'To your grandmother, {ẹ ṣé}.' } }];
  let k = 0, on = false; const seen = new Set(), tabs = el('div', { class: 'tabs' }, ...P.map((p, i) => btn('tab', { onclick: () => { k = i; on = false; pop(); show(); } }, p.en)));
  const quiz = el('div', {}); host.append(el('div', { class: 'duo' }, pic, el('div', {}, el('div', { class: 'panel' }, tabs, frame, why, hear), quiz)));
  const wide = pic.clientWidth > 500, vw = wide ? 1180 : 860, S = scene(pic, { view: [-vw / 2, -690, vw, 770], place: 'parlour', title: 'A parlour with a chair ready' }), chair = { gran: S.add(thing('chair', { x: 0, y: 0, s: 1.08 })), friend: S.add(thing('smallChair', { x: 0, y: 0, s: .8 })) }, who = { friend: person('friend'), gran: person('gran') };
  for (const id in who) { who[id].t.p.x = vw / 2 + 200; S.add(who[id]); }
  const act = (id) => { const a = who[id]; if (k === 0) { a.t.to(500, {}).do(() => a.pose('sit', 380)); } else a.nod(1).face(k === 2 ? 'joy' : 'smile'); };
  const play = (w) => { say(w.audio, { cut: w.cut }); };
  function show(first) {
    const p = P[k], s = on ? p.with : p.plain, me = on ? 'gran' : 'friend', other = on ? 'friend' : 'gran'; [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    slot.className = 'slot ' + (on ? 'e' : s.slot ? 'o' : ''); slot.textContent = on ? W.e.yo : s.slot; slot.lang = 'yo'; rest.textContent = s.rest; token.classList.toggle('used', on); text(why, s.why); hear.replaceChildren(...s.hear.map(([t, w]) => btn('hear', { onclick: () => play(w) }, t)), on ? btn('plain back', { onclick: off }, 'Take ', yo(W.e.yo), ' out') : ''); if (s.ese) hear.prepend(eseSound());
    for (const c in chair) chair[c].t.p.x = k ? 9999 : c === me ? 10 : 9999; walkTo(who[other], vw / 2 + 200, 800); walkTo(who[me], 0, first ? 1 : 900); act(me); if (!first) play(s.ese ? ese() : s.hear[0][1]);
  }
  function off() { on = false; pop(); show(); } const put = () => { on = true; pop(); show(); bump(slot); seen.add(k); if (seen.size === 3 && !G.done.has('pair')) { G.done.add('pair'); setTimeout(chime, 900); } };
  draggable(token, () => [slot], put); slot.onclick = () => (on ? off() : put()); show(true);

  // ---- who is it for?
  const ELDER = 'gran', ASK = [[W.sitdown, ELDER, 'It began with {ẹ}.'], [W.goodjob, 'friend', 'It began with {o}, so it is for one friend.'], [W.morning, ELDER, '{ẹ} again, and {bàbá} is the “sir”.'], [W.hello, ELDER, 'It began with {ẹ}, and it is for a whole group.'], [W.sit, 'friend', 'Sit down, with nothing in front of it.'], [W.welcome, ELDER, 'The same {ẹ}, this time in a welcome.'], [W.ose, 'friend', 'Thank you, with {o}.'], [W.help, ELDER, 'And there is your {ẹ ṣé}, in a whole sentence. That was all eight.']]; let n = 0;
  const heard = () => say(ASK[n][0].audio, { cut: ASK[n][0].cuts?.line });
  const q = el('p', {}), out = el('p', { class: 'why', 'aria-live': 'polite' }), two = el('div', { class: 'two' }), next = btn('go', { hidden: true, onclick: () => { n = (n + 1) % ASK.length; ask(true); } }, 'Next');
  const ask = (sound) => { q.textContent = `${n + 1} of ${ASK.length}. Listen, then choose.`; out.textContent = ''; next.hidden = true; for (const b of two.children) b.classList.remove('yes'); if (sound) heard(); };
  for (const id of ['friend', 'gran']) two.append(btn('pick', { 'data-id': id, onclick: () => { const [w, who2, line] = ASK[n]; if (id === who2) { chime(); two.querySelector(`[data-id=${id}]`).classList.add('yes'); text(out, `{${w.yo}} ${w.gloss ? w.gloss + (/[.!?]$/.test(w.gloss) ? '' : '.') : ''} ${line}`); next.hidden = false; next.textContent = n === ASK.length - 1 ? 'Start again' : 'Next'; if (n === ASK.length - 1) G.done.add('ear'); } else { text(out, id === 'gran' ? 'Listen to how it begins once more. Is there an {ẹ}?' : 'Listen once more. There is an {ẹ} at the front.'); heard(); } } }, portrait(id), id === ELDER ? 'an elder, or a group' : 'one friend'));
  quiz.append(el('p', { class: 'sub ask' }, 'Who is Femi talking to?'), el('div', { class: 'panel' }, q, el('div', { class: 'row' }, btn('hear', { id: 'askhear', onclick: heard }, 'Hear it')), two, out, next)); ask(false);
  return { P, ASK, put, get on() { return on; }, get n() { return n; } };
}
