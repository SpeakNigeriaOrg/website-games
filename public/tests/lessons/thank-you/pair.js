// ẹ slides in front of something you can say, and who it is for changes. Then the ear's turn: who is Femi speaking to?
import { btn, bump, draggable, el, text, yo } from './ui.js';
import { ese, eseSound } from './ese.js';
import { sentence, words } from './words.js';
import { chime, pop, say } from './sound.js';
import { person, portrait, scene, thing, walkTo } from './stage.js';
export default function pair(host, G) {
  const { W } = G, pic = el('div', { class: 'scene' }), slot = btn('slot', { 'aria-label': 'The gap in front' }), rest = el('span', { class: 'rest' }), token = btn('token', { lang: 'yo', 'aria-label': W.e.yo + ', put it in front' }, W.e.yo), frame = el('div', { class: 'frame' }, slot, rest, token), why = el('p', { class: 'why', 'aria-live': 'polite' }), hear = el('div', { class: 'row' });
  // plain: to one friend; with: with ẹ in front. who: who comes. Only a recording is ever played
  const P = [
    { en: 'Sit down', w: W.sit.yo, plain: { hear: W.sit, why: 'To your friend, you only say {jókòó}, sit down. As in English, there is no “you” in it.' }, with: { who: 'gran', hear: W.sitdown, why: 'To your grandmother you put {ẹ} in front. That makes it respectful, so in English we write “please sit down”. It would be the same for three friends.' } },
    { en: 'Hello', w: W.nle.yo, plain: { hear: W.nle, why: 'To your friend, you only say {ǹlẹ́}, hello.' }, with: { who: 'group', line: W.hello, why: 'To a whole group you put {ẹ} in front. It would be the same for one elder. Here is Femi greeting a group:' } },
    { en: 'Thank you', w: W.ese.yo.split(' ')[1], plain: { slot: W.o.yo, hear: W.ose, why: 'To your friend, {o ṣé}. A thank you always has a “you” in front, so {o} is there until {ẹ} takes its place.' }, with: { who: 'gran', ese: true, why: 'To your grandmother, {ẹ ṣé}.' } }];
  let k = 0, on = false; const seen = new Set(), tabs = el('div', { class: 'tabs' }, ...P.map((p, i) => btn('tab', { onclick: () => { k = i; on = false; pop(); show(); } }, p.en)));
  const quiz = el('div', {}); host.append(el('div', { class: 'duo' }, pic, el('div', {}, el('div', { class: 'panel' }, tabs, frame, why, hear), quiz)));
  const wide = pic.clientWidth > 500, vw = wide ? 1180 : 860, S = scene(pic, { view: [-vw / 2, -690, vw, 770], place: 'parlour', title: 'A parlour, and whoever you are speaking to' }), chair = { gran: S.add(thing('chair', { x: 0, y: 0, s: 1.08 })), friend: S.add(thing('smallChair', { x: 0, y: 0, s: .8 })) };
  const who = { friend: [person('friend')], gran: [person('gran')], group: ['pal', 'girl', 'brother'].map((id) => person(id)) };
  for (const l of Object.values(who)) for (const a of l) { a.t.p.x = vw / 2 + 200; S.add(a); }
  function show(first) {
    const p = P[k], s = on ? p.with : p.plain, me = on ? s.who : 'friend'; [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    slot.className = 'slot ' + (on ? 'e' : s.slot ? 'o' : ''); slot.textContent = on ? W.e.yo : s.slot ?? ''; slot.lang = 'yo'; rest.replaceChildren(words(p.w)); frame.dataset.new = why.dataset.new = p.w; token.classList.toggle('used', on); text(why, s.why, p.w);
    hear.replaceChildren(...(s.ese ? [eseSound()] : s.line ? [sentence(s.line, { keys: ['gbogbo', 'yín:you'], as: { 'yín': 'yín:you' } })] : [btn('hear', { onclick: () => say(s.hear.audio) }, 'Hear it')]), ...(on ? [btn('plain back', { onclick: off }, 'Take ', yo(W.e.yo), ' out')] : []));
    for (const c in chair) chair[c].t.p.x = k || c !== me ? 9999 : 10;
    for (const [id, l] of Object.entries(who)) l.forEach((a, i) => { if (id !== me) return walkTo(a, vw / 2 + 200, 800); walkTo(a, (i - (l.length - 1) / 2) * 200, first ? 1 : 900); if (k === 0) a.t.to(500, {}).do(() => a.pose('sit', 380)); else a.nod(1).face(k === 2 ? 'joy' : 'smile'); });
    if (!first) { const q = s.ese ? ese() : s.line ?? s.hear; say(q.audio, { cut: q.cut }); }
  }
  function off() { on = false; pop(); show(); } const put = () => { on = true; pop(); show(); bump(slot); seen.add(k); if (seen.size === 3 && !G.done.has('pair')) { G.done.add('pair'); setTimeout(chime, 900); } };
  draggable(token, () => [slot], put); slot.onclick = () => (on ? off() : put()); show(true);

  // ---- who is it for? Only the first word has to be caught; the rest is written out, with its new words, once it is answered
  const ELDER = 'gran', ASK = [[W.sitdown, ELDER, [], 'Right. It began with {ẹ}.'], [W.goodjob, 'friend', [], 'Right. It began with {o}, so it is for one friend.'], [W.morning, ELDER, ['káàárọ̀', 'bàbá'], 'Right. {ẹ} again. He is one man, but an elder: {bàbá} is “father”, and here a polite “sir”.'], [W.sit, 'friend', [], 'Right. There was no {ẹ} in front.'], [W.hello, ELDER, ['gbogbo', 'yín:you'], 'Right. It began with {ẹ}, for a whole group.'], [W.ose, 'friend', [], 'Right. It began with {o}.'], [W.help, ELDER, [], 'Right. That is your {ẹ ṣé}, in a whole sentence. And that was the last one.']]; let n = 0, listened = false;
  const heard = () => (listened = true, say(ASK[n][0].audio, { cut: ASK[n][0].cuts?.line })), PLAIN = { [W.sit.yo]: 'Sit down.', [W.ose.yo]: 'Thank you.' };
  const q = el('p', {}), out = el('div', { class: 'why', 'aria-live': 'polite' }), two = el('div', { class: 'two' }), next = btn('go', { hidden: true, onclick: () => { n = (n + 1) % ASK.length; ask(true); } }, 'Next');
  const ask = (sound) => { q.textContent = `${n + 1} of ${ASK.length}. This is for your ears. Listen to how it begins, then choose.`; listened = false; out.replaceChildren(); next.hidden = true; for (const b of two.children) b.classList.remove('yes'); if (sound) heard(); };
  const pick = (id) => {
    const [w, right, keys, line] = ASK[n]; if (!listened) { out.replaceChildren(text(el('p'), 'Listen first. Here it is.')); heard(); return; } if (id !== right) { out.replaceChildren(text(el('p'), id === 'friend' ? 'Listen once more. There is an {ẹ} at the front, so it is not for one friend.' : w === W.sit ? 'Listen once more. It goes straight to {jókòó}, with no {ẹ} in front, so it is for one friend.' : 'Listen once more. It begins with {o}, so it is for one friend.')); heard(); return; }
    chime(); two.querySelector(`[data-id=${id}]`).classList.add('yes'); out.replaceChildren(sentence({ ...w, gloss: PLAIN[w.yo] ?? w.gloss }, { keys, hear: false, as: w === W.hello ? { 'yín': 'yín:you' } : {} }), text(el('p'), line)); next.hidden = false; next.textContent = n === ASK.length - 1 ? 'Start again' : 'Next'; if (n === ASK.length - 1) G.done.add('ear');
  };
  for (const id of ['friend', ELDER]) two.append(btn('pick', { 'data-id': id, onclick: () => pick(id) }, portrait(id), id === ELDER ? 'an elder, or a group' : 'one friend'));
  quiz.append(el('p', { class: 'sub ask' }, 'Who is Femi talking to?'), el('div', { class: 'panel' }, q, el('div', { class: 'row' }, btn('hear', { id: 'askhear', onclick: heard }, 'Hear it')), two, out, next)); ask(false);
  return { P, ASK, put, get on() { return on; }, get n() { return n; } };
}
