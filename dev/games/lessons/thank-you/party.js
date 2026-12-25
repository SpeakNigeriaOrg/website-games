// The party. Somebody comes with something for you; the right thanks goes to them. A thanks that does not fit is answered kindly and the other one is still there.
import { btn, bump, draggable, el, text, thanks } from './ui.js';
import { sayEse } from './ese.js';
import { chime, pop, say, wait } from './sound.js';
import { tableFrame } from './place.js';
import { calm, carry, person, plateFrame, scene, thing, walkTo } from './stage.js';
export default function party(host, G) {
  const { W } = G, plate = (f) => () => plateFrame(f);
  const COME = [
    { who: ['friend'], gift: plate('osan_orange'), here: 'Your friend has brought you oranges.', yes: 'One friend: {o ṣé}.', no: 'She is one person, and your own age. For her it is {o}.' },
    { who: ['gran'], gift: plate('iresi_rice'), here: 'Your grandmother has cooked rice for you.', yes: 'One person, and your elder: {ẹ ṣé}.', no: 'She is one person, but she is your elder. For her it is {ẹ}.' },
    { who: ['brother'], gift: () => 'ball', here: 'Your little brother wants you to have his ball.', yes: 'He is younger than you: {o ṣé}.', no: 'He is one person, and younger than you. For him it is {o}.' },
    { who: ['aunt', 'aunt2'], gift: () => 'folded', here: 'Your aunties have brought you cloth.', yes: 'Two people, and both your elders: {ẹ ṣé}.', no: 'There are two of them, and they are your elders. For them it is {ẹ}.' },
    { who: ['teacher'], gift: plate('buredi_bread'), here: 'Your teacher has come with bread.', yes: 'Your teacher is senior to you, and that is not only about age: {ẹ ṣé}.', no: 'He is your teacher, so he is senior to you. For him it is {ẹ}.' },
    { who: ['girl'], gift: plate('ogede_banana'), here: 'Your classmate has saved you bananas.', yes: 'One person your own age: {o ṣé}.', no: 'She is one person, and your own age. For her it is {o}.' },
    { who: ['friend', 'pal'], gift: plate('ibepe_papaya'), here: 'Two of your friends have cut up a papaya for you.', yes: 'They are your age, but there are two of them: {ẹ ṣé}.', no: 'They are your friends, but there are two of them, so it is {ẹ}.' }];
  const pic = el('div', { class: 'scene' }), line = el('p', { class: 'why', 'aria-live': 'polite' }), drop = el('div', { class: 'drop' }), bubble = el('div', { class: 'bubble', hidden: true }), foot = el('div', { class: 'row' });
  const O = btn('give o', { 'data-w': 'o', lang: 'yo' }, W.ose.yo), E = btn('give e', { 'data-w': 'e', lang: 'yo' }, W.ese.yo), hand = el('div', { class: 'hand' }, O, E); host.append(el('div', { class: 'duo' }, pic, el('div', { class: 'panel' }, line, hand, foot)));
  const wide = pic.clientWidth > 500, vw = wide ? 1240 : 880, S = scene(pic, { view: [-vw / 2, -740, vw, 880], place: 'party', title: 'An evening party under coloured lights, with a long table' }); const table = S.add(thing(tableFrame(), { x: 0, y: -90, s: vw / 900 })); pic.append(drop, bubble);
  let n = -1, folk = [], gift = null, free = null, busy = false; const kept = [], G2 = { get n() { return n; }, get busy() { return busy; }, COME, kept, over: false };
  const spot = (i) => [(-.5 + (i + .5) / COME.length) * (vw - 50), -96];
  function come() {
    n++; const c = COME[n]; bubble.hidden = true; foot.replaceChildren(); text(line, c.here); hand.hidden = false; for (const b of [O, E]) { b.disabled = false; b.classList.remove('hint'); }
    folk = c.who.map((id, i) => { const a = person(id); a.t.p.x = vw / 2 + 150 + i * 190; S.cast.unshift(a); return a; }); gift = thing(c.gift(), { s: c.gift() === 'ball' ? 2 : 1.35 }); S.cast.splice(S.cast.indexOf(table), 0, gift); free = carry(S, folk[0], gift); folk.forEach((a, i) => walkTo(a, (i - (folk.length - 1) / 2) * 210, 1200)); busy = false;
  }
  async function give(w) {
    if (busy || G2.over) return; const c = COME[n], right = c.who.length > 1 || /gran|aunt|teacher/.test(c.who[0]) ? 'e' : 'o'; pop();
    if (w !== right) { text(line, c.no); folk.forEach((a) => a.face('unsure')); const b = right === 'e' ? E : O; b.classList.remove('hint'); void b.offsetWidth; b.classList.add('hint'); setTimeout(() => folk.forEach((a) => a.face('smile')), 900); return; }
    busy = true; O.classList.remove('hint'); E.classList.remove('hint'); const f = w === 'o' ? W.ose : W.ese; bubble.replaceChildren(thanks(f)); bubble.hidden = false; bump(bubble); text(line, c.yes);
    for (const b of [O, E]) b.disabled = true; free(); gift.t.p.x = gift.x / gift.s; gift.t.p.y = gift.y / gift.s; gift.x = gift.y = 0; S.cast.splice(S.cast.indexOf(gift), 1); S.cast.push(gift); const [x, y] = spot(n); gift.joints({ y: gift.t.p.y - 90 }, 180, 'out').joints({ x: x / gift.s, y: y / gift.s }, 360, 'in'); kept.push(gift); folk.forEach((a) => a.pose('stand', 200).face('joy').hop(1, 20));
    if (w === 'o') await say(f.audio); else await sayEse(); chime(); await wait(350); hand.hidden = true; const last = n === COME.length - 1; foot.replaceChildren(btn('go', { onclick: last ? end : next }, last ? 'Call everybody in' : 'Who is next?')); busy = false; G2.wait = true;
  }
  function next() { G2.wait = false; const gone = folk; gone.forEach((a) => { walkTo(a, -vw / 2 - 240, 1000); a.t.do(() => S.cast.includes(a) && S.remove(a)); }); come(); }
  function end() {
    G2.over = true; G.done.add('party'); hand.hidden = true; bubble.hidden = true; text(line, 'Look at that table. You have thanked every one of them.'); for (const a of folk) S.remove(a);
    ['gran', 'friend', 'aunt', 'brother', 'teacher', 'girl'].forEach((id, i) => { const a = person(id, { x: (-.5 + (i + .5) / 6) * (vw - 60), y: i % 2 ? 0 : -24, s: .92 }); S.cast.unshift(a); a.t.hold(i * 110); a.face('joy').hop(2, 26); }); void calm;
    foot.replaceChildren(btn('go', { onclick: () => { for (const g of kept.splice(0)) S.remove(g); S.cast.filter((a) => a.id).forEach((a) => S.remove(a)); COME.sort(() => Math.random() - .5); n = -1; G2.over = false; come(); } }, 'Have the party again'));
  }
  draggable(O, () => [drop], () => give('o')); draggable(E, () => [drop], () => give('e')); come(); return G2;
}
