// Up, Goat!: one whole climb by a robot, through the page's own touches. Checks that every step of the way up spells its word as the kit does, that each fork
// has one way up and nothing beside it that is the same, that only steps in the word hold, and that the climb ends by itself with the right height on the card.
//   --query='new&bot=ear'    knows the way once the voice has said the word (the default)      bot=half   mishears one syllable in four
//   --query='new&bot=eye'    knows a syllable only when it is written on the card               bot=wild   jumps at any step          &slow=.35 seconds more over each jump
// @query new&bot=ear
const bad = (m) => { throw new Error(m); }, wait = (ms) => new Promise((r) => setTimeout(r, ms)), Q = new URLSearchParams(location.search), who = Q.get('bot') ?? 'ear', G = window.__game;
const nfc = (t) => t.normalize('NFC'), tight = (t) => nfc(t).toLowerCase().replace(/[\s-]/g, ''), get = (f) => fetch('../content/' + f).then((r) => r.json());
const [kit, { Bot }] = await Promise.all([get('content.json'), import('../climb/bots.js')]), row = Object.fromEntries(kit.words.map((w) => [w.id, w])), sylls = new Set(kit.words.flatMap((w) => w.syllables.map((s) => nfc(s.text))));
for (let i = 0; i < 200 && G.at !== 'play'; i++) await wait(50); if (G.at !== 'play') bad('the climb did not start');
const w = G.world, c = document.getElementById('c'), touch = (type, x) => c.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, clientX: x, clientY: innerHeight * .8 }));
const bot = new Bot(who, Math.random, +(Q.get('slow') ?? 0)), hand = { press: (u) => { const n = w.jumps, up = w.g.on; touch('pointerdown', G.x(u)); if (up && !w.g.spring && w.jumps !== n + 1) bad('a touch from a step made no jump'); }, lift: () => touch('pointerup', 0) };
let checked = 0, forks = 0, shots = 0;
while (G.at === 'play' && w.t < 900) {
  bot.play(w, hand);
  while (checked < w.words.length) {
    const q = w.words[checked++], k = row[q.word.id]; if (nfc(k.display) !== nfc(q.word.display)) bad(`${q.word.id} is ${q.word.display} here and ${k.display} in the kit`);
    if (tight(q.rows.map((r) => r.plats.filter((p) => p.ok).map((p) => p.text).join('?')).join('')) !== tight(k.display)) bad(`the way up does not spell ${k.display}`);
    for (const r of q.rows) { forks++; const t = r.plats.map((p) => nfc(p.text)); if (t.length < 2 || new Set(t).size !== t.length) bad(`${k.display}: a fork with ${t.join(', ')}`); for (const p of t) if (!sylls.has(p)) bad(`${p} is no syllable of the kit`); }
  }
  if (w.g.on && w.g.on.ok === false && w.g.on.state === 'solid') bad(`${w.g.on.text} holds, and it is not in the word`); if (w.top >= 3000 * (shots + 1) && shots < 4) window.__shot?.(`${++shots * 30}m`); await new Promise((r) => requestAnimationFrame(r));
}
if (!w.ended) bad('still climbing after fifteen minutes'); for (let i = 0; i < 100 && G.at !== 'end'; i++) await wait(100); if (G.at !== 'end') bad('no end card');
const n = parseInt(document.querySelector('#card .n').textContent, 10), m = Math.round(w.top / 100); if (n !== m) bad(`the card says ${n} m, the goat was ${m} m up`); if (document.querySelectorAll('.tiles:not(.one) .tile').length !== new Set(w.built.map((q) => q.word.id)).size) bad('a word is missing from the card'); if (who === 'ear' && !w.built.length) bad('the robot finished no word');
return JSON.stringify({ who, metres: m, seconds: Math.round(w.t), words: w.built.length, clean: w.built.filter((q) => !q.wrong).length, wrong: w.wrongs, forks });
