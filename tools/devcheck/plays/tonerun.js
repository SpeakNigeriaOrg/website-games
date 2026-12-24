// Run the Tune: one whole run (the third: three syllables, all but the first in the dust), driven through the page's own keys.
// Checks that every word's ground is the tones of its kit spelling, that a faultless run gets three stars, and that the run ends by itself.
// @query stage=3
const bad = (m) => { throw new Error(m); };
const kit = (await (await fetch('../content/content.json')).json()).words, G = window.__game, LANE = { low: -1, mid: 0, high: 1 };
const key = (type, code) => dispatchEvent(new KeyboardEvent(type, { code, bubbles: true })); let held = null;
const off = () => { if (held) key('keyup', held); held = null; }, press = (code) => { off(); key('keydown', code); held = code; };
const at = (lane) => { if (lane) press(lane > 0 ? 'ArrowUp' : 'ArrowDown'); else off(); }; // a plank in sight: be at its height
const answer = (d) => { const base = d.i ? d.it.decks[d.i - 1].lane : 0, way = Math.sign(d.lane - base); press(way ? (way > 0 ? 'ArrowUp' : 'ArrowDown') : 'Space'); off(); }; // a hidden one: which way did the voice go?
for (let i = 0; i < 100 && !G.run; i++) await new Promise((r) => setTimeout(r, 100));
if (!G.run) bad('the run did not start');
const run = G.run, ground = new Map(); let mid = false;
while (!run.over) {
  for (const it of run.items) if (!ground.has(it)) ground.set(it, it.decks.map((d) => d.lane));
  const d = run.decks.find((q) => q.state === 'ahead' && !q.given);
  if (d?.dusty) { if (d.it.said && !d.sent && (!d.i || d.it.decks[d.i - 1].state !== 'ahead')) { d.sent = true; answer(d); if (d.choice !== d.lane) bad(`${d.it.word.display}: the key for ${d.lane} meant ${d.choice}`); } } else if (d && d.at - run.t < 0.2 && !d.sent) { d.sent = true; at(d.lane); } else if (!d || d.at - run.t > run.beat * 1.3) off();
  if (!mid && ground.size > 8 && d && d.at - run.t < 0.3) { mid = true; window.__shot('mid'); }
  await new Promise((r) => requestAnimationFrame(r));
}
off();
for (const [it, lanes] of ground) { // read the spelling again here, without the game's own code
  const w = kit.find((x) => x.id === it.word.id), want = w.syllables.map((s) => { const n = s.text.normalize('NFD'); return n.includes('\u0300') ? 'low' : n.includes('\u0301') ? 'high' : 'mid'; });
  if (it.word.display !== w.display) bad(`${w.id} is shown as ${it.word.display}, the kit has ${w.display}`);
  if (w.inclusion.pathTone === 'excluded' || !w.tone?.learner?.matchesWritten) bad(`${w.display}: its recording is not one that may teach a tune`);
  if (want.map((t) => LANE[t]).join() !== lanes.join()) bad(`${w.display}: ground ${lanes} but spelling says ${want}`);
}
// a hand that goes to the wrong height just before a plank arrives must never be counted right (it once was)
const { Run } = await import('../tonerun/run.js'), one = { word: G.words.find((w) => w.tones.join() === 'mid'), help: 'blank', hidden: [true] }; let given = 0;
for (const early of [0.02, 0.05, 0.09, 0.2]) for (const hold of [0.05, 0.3, 2]) { given = 0; const r = new Run({ beat: 0.9, next: () => (given++ ? null : one) }), d = r.decks[0]; while (!r.over) { if (r.t >= d.at - early && !r.pressed) r.hand(-1); if (r.pressed && r.held === -1 && r.real - r.pressed >= hold) r.hand(0); r.step(1 / 60); } if (r.steps) bad(`low ${early} s before a middle plank, held ${hold} s, was counted in step`); }
await new Promise((r) => setTimeout(r, 600));
// a street that waits must wait for ever, say nothing is wrong, and go on at the first answer
{ let g = 0; const w = G.words.find((q) => q.tones.join() === 'mid,high'), r = new Run({ beat: 0.9, next: () => (g++ ? null : { word: w, help: 'ear', hidden: [false, true], open: [[-1, 0, 1], [-1, 1]], wait: Infinity }) }); for (let i = 0; i < 60 * 40; i++) r.step(1 / 60);
  if (r.misses || r.over || !r.stopped) bad('the street did not wait for an answer'); r.flick(1); for (let i = 0; i < 60 * 8; i++) r.step(1 / 60); if (!r.over || r.steps !== 1) bad('it did not go on once answered'); }
const stars = document.querySelectorAll('.stars .on').length, tiles = document.querySelectorAll('.tile').length;
if (run.misses) bad(`a faultless player missed ${run.misses}`); if (run.lates) bad(`a faultless player was late ${run.lates} times`); if (stars !== 3) bad(`${stars} stars for a faultless run`); if (!tiles) bad('no words to hear again');
return `${ground.size} words, ${run.total} syllables, ${run.steps} in step, ${stars} stars, every ground matches its spelling`;
