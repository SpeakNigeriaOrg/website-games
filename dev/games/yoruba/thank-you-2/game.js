// The drive at the end: the site's Gate Rally (engine/pieces/rally.js) with this page's own people. It is only fetched and built when somebody wants to play.
// Three kinds of thank you are in it, so the learner has to notice which one is needed, and all but one of them can be heard.
import { SAY, cvs, quiet, tell } from './plates.js';
import { hush } from '../../engine/pieces/sound.js';
import { read } from '../looks/read.js';
const D = await read(), box = document.querySelector('#game .road'), go = Object.assign(document.createElement('button'), { type: 'button', className: 'start', textContent: 'Start driving' }); box.append(go);
const face = (who, z = .3) => { const [l, r, up] = ROOM[who], w = r - l, s = Math.min(150 / w, 150 / (up + 30)), c = cvs(150, 150, 2); g.translate(75 - (l + r) / 2 * s, 146 - 24 * s); g.scale(s, s); INK = () => T.black; reseed(11); ALL[who](); rough(c, 2, .5); return c; };
const near = (who) => { const up = ROOM[who][2], s = who === 'tope' ? .42 : 150 / (up * .56), c = cvs(150, 150, 2); g.translate(who === 'tope' ? 75 : 75 + 55 * s, who === 'tope' ? 138 : up * s + 2); g.scale(s, s); INK = () => T.black; reseed(11); ALL[who](); rough(c, 2, .5); return c; }; // from the waist up
const cut = (k) => ({ audio: SAY[k].audio, cut: SAY[k].clip }), yo = (t) => Object.assign(document.createElement('b'), { lang: 'yo', textContent: t });
const O = { id: 'o', yo: D.words.one.display, label: 'thank you, to one friend', colour: '#dba02c', on: '#211c1b', say: { audio: D.words.one.audio } }, E = { id: 'e', yo: D.words.elder.display, label: 'thank you, to an elder or several people', colour: '#1f4f86', on: '#ffffff', say: cut(D.ese) }, A = { id: 'a', yo: SAY['cut:5acd6221:0-1'].yo.toLowerCase(), label: 'we give thanks', colour: '#1f5a3c', on: '#ffffff', say: cut('cut:5acd6221:0-1') };
const K = { id: 'k', yo: D.work, label: 'greetings for the work', colour: '#7a3f22', on: '#ffffff', say: null }; // not recorded yet, so it goes by in silence
for (const x of [O, E, A, K]) x.show = () => yo(x.yo);
const ASKS = [
  { who: 'friend', here: 'Your friend kept you half his orange.', opts: [O, E], right: O, yes: `He is one person, and your own age, so {${O.yo}}.`, no: `He is one friend, your own age, so his “you” is {o}. Here he comes again.` },
  { who: 'gran', here: 'Grandma gives you a plate of food.', opts: [O, E], right: E, yes: `She is your elder, so {${E.yo}}.`, no: `She is only one person, but she is your elder, so her “you” is {ẹ}. Here she comes again.` },
  { who: 'painter', here: 'A man is hard at work, painting a sign.', opts: [A, K], right: K, yes: `You greeted him for his work: {${K.yo}}.`, no: `He hasn’t asked you anything. He is working, so you greet him for the work. Here he comes again.` },
  { who: 'uncle', here: 'Your uncle asks how you are.', opts: [A, E], right: A, yes: `He asked how you are, so you give thanks: {${A.yo}}.`, no: `He hasn’t given you anything. He only asked how you are, so you say that you are giving thanks. Here he comes again.` },
  { who: 'many', here: 'The neighbours have carried your mattress up the stairs.', opts: [E, O], right: E, yes: `There are three of them, so {${E.yo}}.`, no: `There are three of them, and for several people the “you” is {ẹ}. Here they come again.` },
  { who: 'girl', here: 'Your little cousin asks how you are.', opts: [E, A], right: A, yes: `It doesn’t matter who is asking. The answer is {${A.yo}}.`, no: `She only asked how you are. That is when you say that you are giving thanks. Here she comes again.` },
  { who: 'maker', here: 'Your best friend has made you a stool.', opts: [E, O], right: O, yes: `She did something for you, and she is one friend, so {${O.yo}}.`, no: `She is one friend, your own age, so her “you” is {o}. Here she comes again.` }];
tell.push(hush);
go.onclick = async () => { go.disabled = true; quiet(); const { mount } = await import('../../engine/pieces/rally.js'); go.remove(); window.RALLY = mount(box, { next: 'Who is next?', again: 'Drive it again', end: 'You had the right words for all seven of them.', asks: ASKS.map((a) => ({ here: a.here, yes: a.yes, no: a.no, picture: () => face(a.who), options: a.opts, right: a.right.id, say: a.right.say })) }); };
// ---- the painted numbers, and the strip that says which part you are in
for (const n of document.querySelectorAll('.num')) { const i = +n.dataset.num - 1, c = cvs(52, 58, 2); g.translate(8, 52); g.scale(.46, .46); word(n.dataset.num, { face: ['#a3281f', '#1f4f86', '#2b2422', '#1f5a3c', '#7a3f22', '#a3281f'][i], shade: i === 2 ? '#9a5f3f' : T.black, throw: [6, 6] }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', n.dataset.num); n.replaceChildren(c); }
// ---- beside each line of the list, somebody you will meet in that part
for (const li of document.querySelectorAll('#more li')) { const c = near(li.dataset.who); c.setAttribute('aria-hidden', 'true'); li.prepend(c); }
const parts = [...document.querySelectorAll('.part')], links = [...document.querySelectorAll('.where a')]; let at = null;
const where = () => { const p = parts.findLast((x) => x.getBoundingClientRect().top < innerHeight * .5), k = box.getBoundingClientRect().top < innerHeight * .75 ? -1 : +(p?.dataset.part ?? 0); /* -1: the drive, which needs the whole window */ if (k === at) return; at = k; document.querySelector('.where').classList.toggle('away', at < 0); links.forEach((a, i) => (i + 1 === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }; addEventListener('scroll', where, { passive: true }); addEventListener('resize', where); where();
