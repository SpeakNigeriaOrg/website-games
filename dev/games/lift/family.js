// The family of gbé, done with the hands. Nothing here is wrong: whatever is lifted is lifted. Where Yorùbá has made a word of it, the word forms and
// its meaning happens to her; where no source we have knows such a word, the card says so, and she simply carries it.
//   strength     every word found, and every request met, makes her stronger. A rock takes ROCK of them, the elephant ELEPHANT.
//   the order    try things -> the rock (agbára) -> three requests from her father -> the elephant (alágbára) -> the end
import { confetti, finale } from '../engine/engine.js';
import { Track } from '../artkit/core.js';
import { actor } from '../artkit/puppet.js';

const ROCK = 4, ELEPHANT = 8, ASKS = 3;
/** The words that can be made. tell: what is said once it has happened. ask: how her father asks for it, in English; the learner works out which act it is. hint: how the card offers it. */
export const FAMILY = {
  gbera: { tell: 'She lifted her body, and off she went. A bus or an aeroplane that leaves does {gbera} too.', ask: 'The bus is about to leave without her. Get her going!', hint: 'Take hold of her and lift her a little.' },
  gbera_ga: { tell: 'Look at her now! And the pride itself is {igberaga}, with {i} in front.', ask: 'She came first in the race. How does she carry herself now?', hint: 'Now lift her as high as she will go.' },
  igbese: { tell: 'One foot up, and that is a step.', ask: 'Shh, the baby is asleep on the mat. She may take one step, and only one.', hint: 'Try her foot.' },
  gbadun: { tell: 'All that sweetness, and she is enjoying herself.', ask: 'It is her birthday. I want her to have a good time!', hint: 'There is honey in the jar. Give her some sweetness to carry.' },
  agbawo: { tell: '{a} in front means the one that. The one that carries the dish is the one who brings your food.', ask: 'We have guests, and nobody is bringing them their food.', hint: 'Somebody has to carry that dish.' },
  gbokan_le: { tell: 'Her heart is resting on her father. She trusts him.', ask: 'She is a little afraid. I want her to know that she can count on me.', hint: 'Take her heart, and put it on her father.' },
  gbese_le: { tell: 'She put her foot on it, and that is the end of that noise.', ask: 'That radio again! Nobody is allowed to play it at this hour.', hint: 'Lift her foot, and put it down on that noisy radio.' },
};
const LAST = { agbara: 'Something has to carry the body that carries the rock. That is her strength.', alagbara: '{oni} is the one who has. Joined to {agbara}, it shrinks to a short sound at the front: {alagbara}, the one who has strength.' };

export async function family(box) {
  const { $, G, S, W, art, card, into, node, rest, sfx, speak, wait } = box, KEYS = Object.keys(FAMILY), found = G.found = [], asked = G.asked = { list: [], n: 0, now: null };
  const girl = actor('beads', { face: 'smile', x: 0, s: 1 }), dad = actor('father', { face: 'smile', facing: 'left', s: 1 }); S.actors.push(dad, girl);
  const home = { ...girl.t.p }, dadHome = { ...dad.t.p }, T = {}, fx = { sparks: 0, barred: 0, noise: 1, banned: 0 }; let queue = Promise.resolve(), inHand = null, walk = 0, came = false;
  for (const k of ['rock', 'jar', 'dish', 'radio', 'heart', 'elephant']) T[k] = new Track({ x: 0, y: 0, r: 0, s: 1, on: 1 });
  const baby = actor('bunches', { pose: 'sleep', face: 'sleeping', s: .4 }); let busX = -420; S.actors.push(baby);
  const L = {}; // where everything lives
  S.placed = () => { const y = S.y0 + 104, w = S.W; Object.assign(L, { girl: [w * .43, S.y0], dad: [Math.min(w - 96, w * .84), S.y0 - 12], rock: [Math.max(96, w * .12), y], jar: [w * .36, y], dish: [w * .59, y + 4], radio: [w - Math.max(88, w * .12), y], elephant: [came ? Math.max(92, w * .12) : -260, S.y0 - 8] }); if (!inHand) place(); };
  const chest = () => [girl.x + girl.t.p.x + 4, girl.y - 262 - girl.t.p.up * girl.c.small], dadChest = () => [dad.x - 6, dad.y - 420];
  function place() { [girl.x, girl.y] = L.girl; [dad.x, dad.y] = L.dad; for (const k of ['rock', 'jar', 'dish', 'radio', 'elephant']) { const t = T[k]; t.cut(); Object.assign(t.p, { x: L[k][0], y: L[k][1], r: 0, s: 1, on: 1 }); } T.heart.cut(); const [x, y] = chest(); Object.assign(T.heart.p, { x, y, s: .8, r: 0, on: 0 }); }
  const strength = () => found.length + asked.n; G.strength = strength; G.T = T; G.girl = girl; G.dad = dad; G.L = L;

  // ---- acting. alive(): this turn is still the one being told
  const act = (key, mine) => ({
    async gbera() { girl.face('joy'); const d = girl.x + 260; girl.c.flip = 1; girl.go(-d, 760, 'run'); await wait(900); if (!box.live(mine)) return; girl.t.p.x = S.W - girl.x + 200; girl.go(-(S.W - girl.x + 200), 1500, 'run'); await wait(1800); },
    async gbera_ga() { girl.face('smile'); dad.face('unsure'); girl.joints({ lean: 7, hr: 15, hy: -6, gy: -.8, up: 0, fx: home.fx - 16, nx: home.nx + 16 }, 260); await wait(260); if (!box.live(mine)) return; for (const [f, dx] of [[1, -150], [-1, 210], [1, -60]]) { if (!box.live(mine)) return; girl.c.flip = f; const p = girl.t.p; girl.t.to(80, { go: 1 }).to(Math.abs(dx) * 7, { x: p.x + dx, ph: p.ph + Math.abs(dx) / 15 }, 'lin').to(80, { go: 0 }); await wait(Math.abs(dx) * 7 + 170); } girl.c.flip = 1; },
    async igbese() { const p = girl.t.p; girl.joints({ lx: home.lx - 46, ly: home.ly - 34, rx: home.rx, ry: home.ry }, 160); girl.t.to(240, { lx: home.lx - 60, ly: home.ly, x: p.x - 30, lean: -3 }, 'io').to(260, { lx: home.lx, rx: home.rx, x: p.x - 62, lean: 0 }, 'io'); await wait(420); sfx.drum(.8); await wait(420); },
    async gbadun() { T.jar.to(200, { x: girl.x + 118, y: girl.y - 300, s: .8 }); girl.pose('cheer', 200).face('joy').hop(4, 34, 190); fx.sparks = 1; for (const a of [8, -8, 8, -8, 0]) girl.t.to(150, { rot: a }, 'io'); dad.face('joy'); await wait(1900); },
    async agbawo() { girl.pose('carry', 150).face('smile'); await wait(180); if (!box.live(mine)) return; girl.c.flip = -1; const to = dad.x - 150 - girl.x, ms = Math.max(600, to * 4); T.dish.cut(); T.dish.p.on = 2; girl.go(to, ms); await wait(ms + 260); if (!box.live(mine)) return; T.dish.p.on = 1; T.dish.p.x = girl.x + to + 70; T.dish.p.y = girl.y - 246; T.dish.to(320, { x: dad.x - 28, y: dad.y - 452 }, 'io'); dad.pose('carry', 300).face('joy').nod(2); girl.pose('stand', 260); },
    async gbokan_le() { if (G.trusts) { const e = T.elephant.p; T.heart.p.on = 1; T.heart.to(260, { x: e.x, y: e.y - 150, s: 1 }).to(200, { s: 1.35 }).to(200, { s: 1 }).to(200, { s: 1.3 }).to(200, { s: 1 }); girl.face('joy'); girl.go(-46, 420); dad.face('surprised'); fx.sparks = 1; await wait(2000); return; } const [x, y] = dadChest(); T.heart.p.on = 1; T.heart.to(260, { x, y, s: 1 }).to(200, { s: 1.35 }).to(200, { s: 1 }).to(200, { s: 1.3 }).to(200, { s: 1 }); dad.face('joy'); girl.c.flip = -1; girl.face('joy'); girl.go(dad.x - 128 - girl.x, 620); await wait(860); if (box.live(mine)) girl.joints({ lean: 9, hr: 14 }, 260); fx.sparks = 1; await wait(900); },
    async gbese_le() { const x = girl.x + 74; T.radio.cut(); T.radio.to(240, { x, y: girl.y - 34 }, 'out'); girl.joints({ rx: home.rx + 58, ry: home.ry - 128 }, 180, 'out'); await wait(300); if (!box.live(mine)) return; girl.t.to(130, { rx: home.rx + 60, ry: home.ry - 92 }, 'in'); await wait(140); if (!box.live(mine)) return; fx.barred = fx.banned = 1; fx.noise = 0; sfx.bump(); S.cam.to(40, { shake: 5 }).to(220, { shake: 0 }); girl.face('smile'); dad.face('joy').nod(2); await wait(900); },
  })[key]();
  const [sw, sh] = girl.c.b.sh, arm = girl.c.b.arm[0] + girl.c.b.arm[1], HANDS = { fx: -sw - arm * .4, fy: sh - arm * .87, nx: sw + arm * .4, ny: sh - arm * .87, hF: 'up', hN: 'up', rF: 200, rN: 160, bend: 1, bendN: -1 }; // flat, over her head
  const above = (lift) => { const need = 470 + lift; S.cam.to(260, { z: Math.min(1, (S.y0 - 14) / need) }, 'io'); };
  async function overhead(k, y, face = 'joy') { above(k === 'elephant' ? 330 : k === 'father' ? 640 : 150); girl.pose('cheer', 1).joints(HANDS, 220).face('puffed'); T[k]?.cut().to(320, { x: girl.x, y: girl.y - y, r: 0 }); await wait(420); girl.face(face); }

  /** Home again on her own feet, when an act has taken her somewhere. */
  function back() { const p = girl.t.p, d = -p.x; if (Math.abs(d) < 8) return; const { x, ...still } = home; void x; girl.t.to(160, still); girl.t.do(() => { girl.c.flip = d < 0 ? 1 : -1; T.heart.p.on = 0; }); girl.go(d, Math.max(420, Math.abs(d) * 3.4)); girl.t.do(() => { girl.c.flip = 1; girl.face('smile'); }); }

  // ---- a word is made
  const chip = (key) => { const b = node('button', 'new'); b.type = 'button'; b.dataset.key = key; b.append(Object.assign(node('b', '', W[key].text), { lang: 'yo' }), node('span', '', W[key].en)); b.onclick = () => { box.begin(); settle(); rest(9000); make(key, true); }; $('found').prepend(b); $('found').scrollLeft = 0; };
  async function make(key, again = false) {
    $('ask').style.opacity = ''; const mine = box.begin(), live = () => box.live(mine), fresh = !found.includes(key); const wanted = asked.now; inHand = key; G.making = key; if (fresh) found.push(key);
    const mark = asked.now === key ? asked.now : null; if (mark) granted();
    const said = (async () => { if (LAST[key]) await wait(3200); for (const p of W[key].parts) { if (!live()) return; if (W[p].url) await speak(W[p]); } })();
    if (key === 'agbara' || key === 'alagbara') { const k = key === 'agbara' ? 'rock' : 'elephant'; card.pieces(['gbe', k]); overhead(k, k === 'rock' ? 452 : 402); await speak(W.gbe); if (!live()) return; await speak(W[k]); await wait(500); } if (!live()) return;
    await card.join(key, mine); if (!live()) return; if (fresh) { chip(key); G.fresh = key; } await wait(500); if (!live()) return;
    const acting = FAMILY[key] ? act(key, mine) : (async () => { fx.sparks = 1; dad.face('surprised').hop(1, 18); S.cam.to(60, { shake: 6 }).to(300, { shake: 0 }); confetti(...S.toPage(girl.x, girl.y - 400), 26); })();
    await wait(420); if (!live()) return; card.means(key, key === 'gbokan_le' && G.trusts ? 'Her heart is resting on an elephant. That is a great deal of trust.' : FAMILY[key]?.tell ?? LAST[key]); sfx.cheer(); void said; await acting; if (!live()) return; G.making = null; back();
    if (again && !mark) return; if (fresh) await wait(1300); else await wait(600); if (live()) next(key, live, wanted);
  }
  /** What comes after a word: how strong she is, a request, or somebody big. */
  async function next(key, live, wanted) {
    if (key === 'alagbara') { G.ending = true; $('ask').hidden = false; $('ask').className = 'done'; $('ask').textContent = 'My own daughter! Put it down gently.'; await wait(1200); if (live()) $('more').textContent = 'Touch the yard when you have seen enough.'; return; }
    if (found.includes('agbara') && !asked.list.length) { await wait(key === 'agbara' ? 6500 : 1200); /* her moment first; whoever goes on lifting is asked after that */ if (!live()) return; settle(); asked.list = KEYS.slice().sort((a, b) => found.includes(b) - found.includes(a) || (a === last ? 1 : 0) - (b === last ? 1 : 0)).slice(0, ASKS); ask(); return; }
    if (asked.n >= ASKS && !came) { elephantComes(); return; }
    if (!found.includes('agbara') && G.fresh === key) { G.fresh = null; const more = ROCK - strength(); $('more').textContent = more > 0 ? `${more === 1 ? 'One more word' : `${more} more words`} and she can lift the rock.` : 'She looks strong enough for the rock now.'; }
    if (wanted && wanted === asked.now && key !== wanted) { // what he was asking for when it was done, not what he has asked for since
      dad.face('unsure').shake(2); $('ask').textContent = `Very nice, but that is not what I meant. ${FAMILY[asked.now].ask}`; }
    last = key;
  }
  let last = null;
  function ask() { G.prop = asked.list[asked.n]; const key = (asked.now = asked.list[asked.n]); if (!key) return; asked.seen = null; card.say(''); rest(9000); if (key === 'gbese_le') fx.banned = 0; if (key === 'gbokan_le') girl.face('sad'); const a = $('ask'); a.className = ''; a.hidden = false; a.textContent = FAMILY[key].ask; a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; dad.say(1500); sfx.soft(); }
  function granted() { const a = $('ask'); asked.n++; asked.now = null; a.className = 'done'; a.textContent = 'That is it! Thank you.'; setTimeout(() => { if (asked.now || asked.big) return; G.prop = null; if (asked.n < ASKS) ask(); else a.hidden = true; }, 5200); }
  function elephantComes() { came = true; S.placed(); T.elephant.cut(); T.elephant.p.x = -240; T.elephant.p.y = L.elephant[1]; T.elephant.to(2600, { x: L.elephant[0] }, 'lin'); sfx.boing(); dad.face('surprised'); const a = $('ask'); a.className = ''; a.hidden = false; a.textContent = 'Now who let that in? She will never lift an elephant. Will she?'; asked.big = true; }
  /** Lifted, and no word comes of it. */
  async function plain(k, line) { const mine = box.begin(); inHand = k; card.pieces(['gbe', k]); overhead(k, k === 'radio' ? 436 : k === 'father' ? 0 : 500); (async () => { await speak(W.gbe); if (box.live(mine)) await speak(W[k]); })(); if (k === 'father') { dad.face('surprised'); dad.t.cut(); dad.x = girl.x; dad.t.to(320, { up: 412 / dad.c.small }); $('ask').style.opacity = 0; } await wait(800); if (!box.live(mine)) return; into($('tell'), line); await wait(4200); if (box.live(mine)) settle(); }
  async function strain(k, line) { const mine = box.begin(); inHand = k; card.pieces(['gbe', k]); girl.face('puffed').joints({ lean: 8, up: -6 }, 160); for (let i = 0; i < 4; i++) girl.t.to(70, { rot: 2 }, 'io').to(70, { rot: -2 }, 'io'); T[k]?.to(120, { r: -3, y: L[k][1] - 12 }).to(500, { r: 2 }, 'io').to(140, { r: 0, y: L[k][1] }, 'in'); speak(W.gbe); await wait(700); if (!box.live(mine)) return; sfx.bump(); into($('tell'), line); girl.face('sad'); }

  function settle() { S.cam.cut(); S.cam.p.shake = 0; S.cam.p.z = 1; $('ask').style.opacity = ''; for (const a of [girl, dad]) { a.t.cut(); a.c.flip = a === girl ? 1 : a.c.flip; } Object.assign(girl.t.p, home); Object.assign(dad.t.p, dadHome); Object.assign(fx, { sparks: 0, barred: fx.banned ? 1 : 0, noise: fx.banned ? 0 : 1 }); if (G.prop === 'gbokan_le' && asked.now) girl.face('sad'); inHand = null; place(); }
  const words = (n) => (n === 1 ? 'one more word' : `${n} more words`);

  // ---- the hand
  const near = (x, y, X, Y, r) => Math.hypot(x - X, y - Y) < r;
  function hit(x, y) { const [hx, hy] = chest(), gx = girl.x + girl.t.p.x; if (near(x, y, hx, hy, 36)) return 'heart'; for (const k of ['radio', 'dish', 'jar', 'rock']) if (Math.abs(x - T[k].p.x) < 86 && Math.abs(y - T[k].p.y) < 74) return k; if (Math.abs(x - gx) < 88 && y > girl.y - 118 && y < girl.y + 34) return 'foot'; if (Math.abs(x - gx) < 96 && y > girl.y - 470 && y < girl.y) return 'body'; if (came && Math.abs(x - T.elephant.p.x) < 170 && y > girl.y - 220 && y < girl.y + 30) return 'elephant'; if (G.prop === 'igbese' && Math.abs(x - baby.x) < 100 && Math.abs(y - baby.y + 20) < 60) return 'baby'; if (Math.abs(x - dad.x) < 84 && y > dad.y - 640 && y < dad.y + 20) return 'father'; return null; }
  const NAME = { body: 'ara', foot: 'ese', heart: 'okan', jar: 'adun', dish: 'awo' }, HIGH = 150, up = (h) => Math.max(0, h.y0 - h.y);
  const overRadio = (h) => near(h.x, h.y, T.radio.p.x, T.radio.p.y - 30, 150) || (h.x > girl.x + 130 && h.y > girl.y - 150), overDad = (h) => Math.abs(h.x - dad.x) < 130 && h.y < dad.y + 40, overElephant = (h) => came && Math.abs(h.x - T.elephant.p.x) < 170 && h.y > girl.y - 260;
  const pieces = (h) => ['gbe', NAME[h.k] ?? h.k, ...(h.k === 'body' && up(h) > HIGH ? ['ga'] : []), ...((h.k === 'foot' && overRadio(h)) || (h.k === 'heart' && (overDad(h) || overElephant(h))) ? ['le'] : [])];
  function take(h) { if (h.k === 'baby') return into($('tell'), 'Shh! Let the baby sleep.'); inHand = h.k; card.pieces(pieces(h)); speak(W[NAME[h.k] ?? h.k]); if (h.k === 'heart') { T.heart.p.on = 1; } if (h.k === 'body') { girl.face('surprised'); $('ask').style.opacity = .25; } }
  function drag(h) {
    if (h.k === 'baby') return;
    const dx = h.x - h.x0, u = up(h), p = girl.t.p; card.pieces(pieces(h));
    if (h.k === 'body') { p.up = Math.min(230, u) / girl.c.small; p.x = dx * .25; const w = Math.sin(S.clock / 130) * 9; p.lx = home.lx + (u > 20 ? w : 0); p.rx = home.rx - (u > 20 ? w : 0); return; }
    if (h.k === 'foot') { p.ry = home.ry - Math.min(130, u); p.rx = home.rx + Math.max(-50, Math.min(96, dx)); p.lean = -Math.min(6, u / 18); if (overRadio(h)) { T.radio.p.r = Math.sin(S.clock / 40) * 3; } return; }
    if (h.k === 'father' || ((h.k === 'rock' && strength() < ROCK) || (h.k === 'elephant' && strength() < ELEPHANT))) { const t = T[h.k]?.p; if (t) { t.y = L[h.k][1] - Math.min(12, u * .1); t.r = Math.sin(S.clock / 45) * Math.min(3, u / 20); } else dad.t.p.up = Math.min(8, u * .06); return; }
    const t = T[h.k].p, l = h.k === 'heart' ? chest() : L[h.k]; t.x = h.k === 'heart' ? h.x : l[0] + dx; t.y = h.k === 'heart' ? h.y : l[1] + (h.y - h.y0);
  }
  /** Let go. A touch without a pull is a lift too, and so is a thing brought to her sideways: nobody has to find out how high is high enough. */
  function drop(h) {
    if (h.k === 'baby') return;
    const tap = h.far < 14, u = up(h), lifted = tap || u > 34 || (Math.abs(h.x - girl.x) < 150 && h.far > 34);
    if (!lifted && h.k !== 'heart' && h.k !== 'foot') { settle(); card.say(h.k === 'body' || h.k === 'father' ? 'Lift, do not pull! Up, and then let go.' : 'Up! Lift it off the ground and let go.'); return; }
    if (h.k === 'body') return void make(tap ? 'gbera' : u > HIGH ? 'gbera_ga' : 'gbera');
    if (h.k === 'foot') return void make(tap ? 'igbese' : overRadio(h) ? 'gbese_le' : 'igbese');
    if (h.k === 'radio') fx.banned = 0; if (h.k === 'jar') return void make('gbadun'); if (h.k === 'dish') return void make('agbawo');
    if (h.k === 'heart') { if (tap || overDad(h) || overElephant(h)) { G.trusts = !overDad(h) && overElephant(h) && !tap ? 'elephant' : null; return void make('gbokan_le'); } settle(); card.pieces(['gbe', 'okan']); return into($('tell'), 'A heart needs somebody to rest on. Who does she trust?'); }
    if (h.k === 'rock') return void (strength() >= ROCK ? make('agbara') : strain('rock', `Too heavy for her yet. ${cap(words(ROCK - strength()))}, and she will have the strength. Every word you find gives her more.`));
    if (h.k === 'elephant') return void (strength() >= ELEPHANT && found.includes('agbara') ? make('alagbara') : strain('elephant', `She is not strong enough for an elephant yet. ${cap(words(ELEPHANT - strength()))} should do it.`));
    if (h.k === 'father') return void (found.includes('agbara') ? plain('father', 'She is carrying her father! There is no word just for that, as far as we know. {gbe} does the job by itself.') : strain('father', 'He laughs. She will need more strength than that.'));
    plain('radio', 'Up goes the radio. There is no word just for that, as far as we know. {gbe} does the job by itself.');
  }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  function end() {
    G.finished = true; $('ask').hidden = true; G.ending = false; const f = node('div'), l = node('div', 'fin'), p = node('p', 'fin-say', KEYS.every((k) => found.includes(k)) ? 'Her body, her foot, her heart and a dish of oranges: she lifted them all, and each time there was a word for it.' : `You made these words with your own hands. ${KEYS.filter((k) => !found.includes(k)).length === 1 ? 'There is one more word' : 'There are more words'} in this yard, if you want to go back and look.`); for (const k of found) { const w = node('span'); w.append(Object.assign(node('b', '', W[k].text), { lang: 'yo' }), node('small', '', W[k].en)); l.append(w); } f.append(l, p);
    finale(f.innerHTML, () => { G.finished = false; asked.n = Math.max(asked.n, ELEPHANT); box.begin(); settle(); card.say('Lift whatever you like. She is strong enough for all of it now.'); rest(); }, { best: false });
  }
  /** What the pointing hand offers: what is asked for, what has not been found, the rock when she can, the elephant. */
  function hint() {
    if (G.making || G.ending || asked.n >= ELEPHANT) return null; const y = girl.y, way = { gbera: [[girl.x, y - 150], [girl.x, y - 240]], gbera_ga: [[girl.x, y - 150], [girl.x, y - 380]], igbese: [[girl.x + 20, y - 20], [girl.x + 20, y - 120]], gbese_le: [[girl.x + 20, y - 20], [T.radio.p.x - 20, T.radio.p.y - 40]], gbadun: [L.jar, [L.jar[0], L.jar[1] - 190]], agbawo: [L.dish, [L.dish[0], L.dish[1] - 190]], gbokan_le: [chest(), dadChest()] };
    if (came && !found.includes('alagbara') && strength() >= ELEPHANT) return { from: [L.elephant[0], y - 90], to: [L.elephant[0], y - 260], line: 'Now lift the elephant. She has found her strength.' };
    if (!found.includes('agbara') && strength() >= ROCK) return { from: L.rock, to: [L.rock[0], L.rock[1] - 200], line: 'She looks strong enough for the rock now.' };
    if (asked.now && asked.seen !== asked.now) { asked.seen = asked.now; return { line: 'Listen to her father. What would she have to lift for that?' }; } const key = asked.now ?? KEYS.find((k) => !found.includes(k)); if (!key) return null; const other = { gbera: 'gbera_ga', gbera_ga: 'gbera', igbese: 'gbese_le', gbese_le: 'igbese' }[key], both = other && found.includes(other) && !asked.now, LINE = { gbera: 'Lift her again, but only a little this time. That is another word.', gbera_ga: 'Now lift her as high as she will go. That is another word.', igbese: 'Now lift her foot and just let it go. That is another word.', gbese_le: FAMILY.gbese_le.hint }; return { from: way[key][0], to: way[key][1], line: both ? LINE[key] : FAMILY[key].hint };
  }

  // ---- drawing
  const step = (ms) => { for (const t of Object.values(T)) t.step(ms); if (T.elephant.busy && came) walk += ms / 150; };
  function draw() {
    const e = T.elephant.p, r = T.radio.p, pulse = 1 + Math.sin(S.clock / 210) * .08; if (came && inHand !== 'alagbara') S.thing((c) => { c.scale(-1, 1); art.elephant(c, walk); }, e.x, e.y, 1.35 * e.s, e.r);
    if (G.held === 'body') { const y = Math.max(50, girl.y - 440 - HIGH); S.thing('bar', girl.x, y, 1.7, 0, .9); S.words(`${W.ga.text}  ${W.ga.en}`, girl.x - 170, y + 9); } // as high as this, and it is gbéra ga
    if (G.prop === 'gbera') { busX += ((G.making === 'gbera' ? -420 : 118) - busX) * .035; S.thing('bus', busX, girl.y - 4, 1.15 + (Math.sin(S.clock / 60) > 0 ? .004 : 0)); } else busX = -420; if (G.prop === 'igbese') { baby.x = Math.max(104, girl.x - 226); baby.y = girl.y + 2; S.thing('mat', baby.x, baby.y + 6); S.person(baby); }
    S.person(dad); if (inHand === 'alagbara') S.thing((c) => art.elephant(c, 0, true), e.x, e.y, 1.25, e.r); if (inHand === 'agbara' || (inHand === 'rock' && strength() >= ROCK)) S.thing('rock', T.rock.p.x, T.rock.p.y, 1, T.rock.p.r); if (inHand === 'radio' && !G.held) S.thing('radio', r.x, r.y, 1, r.r); S.person(girl);
    for (const k of ['rock', 'jar', 'dish', 'radio']) { if ((k === 'rock' && inHand === 'agbara') || (k === 'radio' && inHand === 'radio' && !G.held)) continue; /* behind her head, between her hands */ const t = T[k].p; if (t.on === 2) S.thing(k, girl.x + girl.t.p.x + 34 * -girl.c.flip, girl.y - 246, .9); else S.thing(k, t.x, t.y, t.s, t.r); }
    if (fx.barred) S.thing('barred', r.x, r.y, 1.05); if (fx.noise && !(inHand === 'radio')) for (let i = 0; i < 2; i++) { const u = ((S.clock / 1500 + i / 2) % 1); S.thing(art.note, r.x - 20 + i * 44 + Math.sin(u * 7) * 8, r.y - 62 - u * 66, 1.5, Math.sin(u * 6) * 14, 1 - u); }
    if (T.heart.p.on) S.thing('heart', T.heart.p.x, T.heart.p.y, T.heart.p.s, 0); else { const [x, y] = chest(); if (girl.t.p.run < .5 && girl.t.p.rot === 0) S.thing('heart', x, y, .52 * pulse); }
    if (fx.sparks) for (let i = 0; i < 7; i++) { const u = (S.clock / 900 + i / 7) % 1, a = i * 2.4; S.thing('sparkle', girl.x + girl.t.p.x + Math.cos(a) * (120 + u * 60), girl.y - 260 + Math.sin(a) * 170 - u * 40, .7 + Math.sin(u * 3.1), u * 90, 1 - u); }
  }
  $('found').dataset.empty = 'The words you find will stay here.';
  return { start() { S.placed(); card.say('A girl, a yard, and plenty to lift. Take hold of anything, her too, and lift it.'); }, hit, take, drag, drop, settle, hint, step, draw, make, end, keys: KEYS, ROCK, ELEPHANT };
}
