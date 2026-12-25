// Four people, four things, and one verb. Lift a thing, and the person whose sentence it is comes and does what the sentence says. The sentences are whole
// recordings (content/examples.json), read through the trail's own reader; en: the English of each word, for whoever touches it; mark: which word is gbé.
import { finale } from '../engine/engine.js';
import { Track } from '../artkit/core.js';
import { actor } from '../artkit/puppet.js';
import { load } from '../bundle/words.js';

export const THINGS = [
  { k: 'book', ex: '76006ca9-fffc-42d6-8806-204a1d1fb08c', who: 'beads', en: ['I', 'lifted, put', 'book', 'my', 'to', 'the top of', 'table'], mark: 1, goal: 'table', at: [0, -212], hold: 252 },
  { k: 'pillow', ex: 'b07dd0d0-6855-42b7-b6ae-0dd1d9db4a2d', who: 'father', en: ['Father', 'lifted, put', 'pillow', 'to', 'the top of', 'bed'], mark: 1, goal: 'bed', at: [-104, -134], hold: 446 },
  { k: 'sack', ex: '463564ef-308e-4f07-b12d-485db28bd509', who: 'mother', en: ['porter', 'the', 'carried', 'load', 'go', 'to', 'market'], mark: 2, goal: 'stall', at: [-70, -52], hold: 424 },
  { k: 'bucket', ex: 'b7c3a3fd-055b-47dd-b089-dc1c55d21b98', who: 'lowcut', en: ['child', 'the', 'lifted', 'water', 'carry on the head'], mark: 2, goal: null, head: true, hold: 462 },
];
export async function things(box) {
  const { $, G, S, W, audio, card, node, rest, sfx, speak, wait } = box, book = await load({ vocab: {} }), done = (G.done = new Set()), T = {}, line = {}; let cast = null, now = null;
  for (const t of THINGS) { T[t.k] = new Track({ x: 0, y: 0, r: 0, s: 1 }); line[t.k] = book.sentence(t.ex); if (line[t.k].words.length !== t.en.length) throw new Error('the English of ' + t.ex); }
  const L = {}, Y = () => S.y0 + 96;
  S.placed = () => { THINGS.forEach((t, i) => { L[t.k] = [S.W * (i + .5) / 4, Y()]; if (now !== t) Object.assign(T[t.k].cut().p, { x: L[t.k][0], y: L[t.k][1], r: 0, s: 1 }); }); };
  function settle() { audio.stop(); if (cast) S.actors.splice(S.actors.indexOf(cast.a), 1); cast = null; now = null; S.cam.to(120, { z: 1 }, 'io'); S.placed(); }
  /** The sentence, each word to be touched. The recording lights the words it is sure of. */
  function show(t) {
    const s = line[t.k], l = node('div', 'line'); l.lang = 'yo'; s.words.forEach((w, i) => { const b = node('button', i === t.mark ? 'gbe' : '', w); b.type = 'button'; b.onclick = () => { $('tell').textContent = ''; for (const q of l.children) q.classList.remove('asked'); b.classList.add('asked'); $('means').textContent = `${w.replace(/[.,]/g, '')}: ${t.en[i]}`; if (i === t.mark) speak(W.gbe); }; l.append(b); }); $('bricks').replaceChildren(l); card.shown = 's:' + t.k; $('lit').textContent = ''; $('means').textContent = ''; $('more').textContent = ''; $('tell').textContent = s.en.replace('water water', 'water'); return l;
  }
  async function say(t, l, mine) { const s = line[t.k], t0 = performance.now(), id = setInterval(() => { const q = (performance.now() - t0) / 1000; [...l.children].forEach((b, i) => b.classList.toggle('on', box.live(mine) && !!s.at[i] && q >= s.at[i][0] && q < s.at[i][1])); }, 40); G.said.push(t.ex); await Promise.race([audio.play(s.url).catch(() => {}), wait(s.ms + 500)]); clearInterval(id); for (const b of l.children) b.classList.remove('on'); }
  async function make(k) {
    const t = THINGS.find((x) => x.k === k), mine = box.begin(), live = () => box.live(mine); settle(); now = t; const a = actor(t.who, { face: 'smile', s: 1 }), goalX = t.goal ? Math.max(216, S.W * .27) : 0, end = t.goal ? goalX + (t.goal === 'table' ? 190 : 200) : S.W * .3; a.x = S.W * .62; a.y = S.y0; cast = { a, t, goalX }; S.actors.push(a);
    const tr = T[k]; tr.cut(); a.pose(t.head ? 'cheer' : 'carry', 200); a.face(t.k === 'sack' ? 'puffed' : 'smile'); tr.to(320, { x: a.x - (t.head ? 0 : 26), y: a.y - t.hold, s: .95 }); sfx.whoosh(); const l = show(t); G.sentence = t.ex;
    const voice = say(t, l, mine); await wait(420); if (!live()) return; const ms = Math.max(900, (a.x - end) * 3.4); a.go(end - a.x, ms); tr.to(120, {}).to(ms, { x: end - (t.head ? 0 : 26) }, 'lin'); await wait(ms + 260); if (!live()) return;
    if (t.goal) { tr.cut().to(300, { x: goalX + t.at[0], y: S.y0 + t.at[1], s: .95 }, 'io'); await wait(320); if (!live()) return; sfx.bump(); a.pose('stand', 220).face('joy'); } else { a.face('joy').hop(1, 10); }
    done.add(k); await voice; if (!live()) return; await wait(500); if (!live()) return; await speak(W.gbe); if (!live()) return; $('means').textContent = `${W.gbe.text}: lift, carry, put somewhere`; $('more').textContent = 'Touch any word to see what it means.'; if (done.size < THINGS.length) { rest(9000); return; }
    { const b = node('button', 'hear', 'Go on ➜'); b.type = 'button'; b.onclick = () => { if (live()) finish(); }; $('more').append(b); } // when they have read it
  }
  function finish() { G.finished = true; const f = node('div'), p = node('p', 'fin-say', 'A book, a pillow, a load and a bucket of water, and the same little word lifted them all.'), w = Object.assign(node('div', 'fin'), { lang: 'yo' }); w.append(node('span', '', W.gbe.text)); f.append(w, p); finale(f.innerHTML, () => { G.finished = false; done.clear(); settle(); card.say('Lift one of them again.'); rest(); }, { best: false }); }

  const hit = (x, y) => { for (const t of [...THINGS].reverse()) if (Math.abs(x - T[t.k].p.x) < 84 && Math.abs(y - T[t.k].p.y) < 78) return t.k; return null; };
  function drag(h) { const t = T[h.k].p; t.x = L[h.k][0] + h.x - h.x0; t.y = L[h.k][1] + h.y - h.y0; }
  function drop(h) { if (h.far < 14 || h.y0 - h.y > 34) return void make(h.k); settle(); card.say('Up! Lift it off the ground and let go.'); }
  function draw() { if (cast?.t.goal === 'table') { S.prop('table', cast.goalX, S.y0); } else if (cast?.t.goal) S.thing(cast.t.goal, cast.goalX, S.y0); if (cast && !cast.t.goal) S.thing(cast.t.k, T[cast.t.k].p.x, T[cast.t.k].p.y, T[cast.t.k].p.s); if (cast) S.person(cast.a); for (const t of THINGS) { const p = T[t.k].p; if (cast?.t === t && !t.goal) continue; S.thing(t.k, p.x, p.y, p.s, p.r); } }
  const hint = () => { const t = THINGS.find((x) => !done.has(x.k) && x !== now); return t ? { from: L[t.k], to: [L[t.k][0], L[t.k][1] - 180], line: done.size ? 'Lift another one, and listen for the same little word.' : null } : null; };
  $('found').style.display = 'none'; document.body.classList.add('things');
  return { start() { S.placed(); card.say('Lift one of these, and somebody will come and carry it for you.'); }, hit, take(h) { box.card.pieces(['gbe']); speak(W.gbe); }, drag, drop, settle, hint, step: (ms) => { for (const t of Object.values(T)) t.step(ms); }, draw, make, THINGS };
}
