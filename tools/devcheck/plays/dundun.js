// Talking Drum: the first piece from the first stroke to the end card, in real time, by somebody who knows the tunes. Checks that every tune asked
// for is the tones of its kit spelling (read again here, without the game's own code), that every form shown is the kit's, that every recording may
// teach a tune, that a faultless drummer gets three stars, that a wrong stroke is never taken for right, and that the page reaches its end by itself.
// @realtime
const bad = (m) => { throw new Error(m); }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const kit = (await (await fetch('../content/content.json')).json()).words, ex = (await (await fetch('../content/examples.json')).json()).examples, G = window.__game;
for (let i = 0; i < 100 && !G.play?.turn; i++) await wait(100);
if (!G.play?.turn) bad('the piece did not start');
const toneOf = (s) => { const n = s.normalize('NFD'); return n.includes('\u0300') ? 'low' : n.includes('\u0301') ? 'high' : 'mid'; }, bare = (s) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}]/gu, '');
const checkItem = (w) => {
  const k = w.line ? ex.find((e) => e.id === w.id) : kit.find((q) => q.id === w.id); if (!k) bad(`${w.id} is not in the kit`);
  if (k.display !== w.display) bad(`${w.id} is shown as ${w.display}, the kit has ${k.display}`); if (bare(w.syl.join('')) !== bare(k.display)) bad(`${w.display}: its pieces ${w.syl.join('·')} do not spell it`);
  if (w.syl.map(toneOf).join() !== w.tones.join()) bad(`${w.display}: drummed ${w.tones}, spelled ${w.syl.map(toneOf)}`);
  if (w.line ? k.syllables !== w.tones.length || k.captureFault || k.checks.length : k.syllables.map((s) => toneOf(s.text)).join() !== w.tones.join() || k.inclusion.pathTone === 'excluded' || !k.tone?.learner?.matchesWritten) bad(`${w.display}: the kit does not agree, or rules its recording out`);
};
const all = [...G.data.words.values(), ...Object.values(G.data.lines)]; all.forEach(checkItem); if (Object.keys(G.data.lines).length !== 6) bad('a sentence is missing');
// The rules, played by hand on a word of two strokes (middle, high).
const { Play, GAP } = await import('../dundun/play.js'), dog = G.data.words.get('aja_dog');
const word = (gap = 0.9) => { const p = new Play({ plan: { next: () => ({ kind: 'word', item: dog, help: 'ear' }) }, gap, feel: [0, 0.5, 1], on() {} }); p.begins(); return p; };
const find = (p, think = 0.5) => { for (const tone of ['mid', 'high']) { p.to(p.t < p.turn.openAt ? p.turn.openAt + think : p.t + think); p.strike(tone, p.t); } return p.turn.strokes.filter((s) => s.rep === 1); };
const timed = (p, how) => { const u = p.turn, l = find(p); l.forEach((s, i) => { const [off, tone] = how(i); if (tone === null) return; p.to(s.at + off); p.strike(tone ?? s.tone, s.at + off); }); while (p.turn === u) p.to(p.t + 0.05); return l.map((s) => s.state); };
{ const p = word(), u = p.turn; p.to(u.openAt + 15); if (p.turn !== u || u.strokes.some((s) => s.state !== 'ahead')) bad('the beat did not wait for somebody thinking'); p.strike('low', p.t); if (u.strokes[0].state !== 'ahead') bad('a wrong height was taken while finding the tune'); find(p, 4); if (u.strokes[0].state !== 'fixed' || u.strokes[1].state !== 'found') bad('a tune found slowly was not taken'); }
for (const off of [-0.13, 0, 0.13]) if (timed(word(), () => [off]).some((s) => s !== 'spot' && s !== 'good')) bad(`right strokes ${off} s off a slow beat were not taken`);
if (timed(word(), () => [0, 'low']).join() !== 'wrong,wrong') bad('a wrong height was called right');
if (timed(word(0.33), () => [0.14]).join() !== 'loose,loose') bad('a right stroke that was late was not called late');
if (timed(word(), () => [0, null]).join() !== 'miss,miss') bad('a beat nobody struck was not a miss');
{ const p = word(); let was = p.gap; for (let i = 0; i < 40; i++) { timed(p, () => [0]); if (p.gap > was) bad('it slowed down after a clean pass'); was = p.gap; } if (p.gap < GAP.fastest) bad('it runs faster than its limit'); timed(p, (i) => (i ? [0] : [0, 'low'])); if (!(p.gap > was)) bad('it did not slow down after a stumble'); }
let solo = 0, heardThem = false; let shot = false, seen = new Set(); const drummed = [];
while (!G.over) {
  const u = G.play.turn; if (!u) break; if (u.item) seen.add(u.item);
  if (u.kind === 'solo') { solo ||= G.t; const i = [0.6, 0.95].filter((d) => G.t > solo + d).length; if (i > (u.mine ?? 0)) { u.mine = i; G.tap(['low', 'high'][i - 1]); } if (G.t > solo + 3 && !heardThem) { heardThem = true; if (G.scene.S.cards?.[0]?.item.id !== 'keke_bicycle') bad('the yard did not hear low, high as a word of this piece'); document.querySelector('#done').click(); } } else if (/which|same/.test(u.kind)) { if (!u.done && G.t > u.start + 3) G.choose(u.options.indexOf(u.item)); } else { const s = u.strokes.find((q) => q.state === 'ahead'); if (s && (s.at === null ? G.t > (u.kind === 'touch' ? u.start + 1.5 : u.openAt + 0.25 + s.i * 0.35) : G.t >= s.at - 0.012)) { G.tap(s.tone); drummed.push(s); } }
  if (!shot && u.help === 'marks') { shot = true; window.__shot('marks'); } await wait(6);
}
await wait(900);
const wrong = drummed.filter((s) => s.state === 'wrong').length, stars = document.querySelectorAll('.stars .on').length; if (!heardThem) bad('there was no free play'); if (wrong) bad(`${wrong} right strokes were judged wrong`); if (stars !== 3) bad(`${stars} stars for somebody who knew every tune (${G.play.score.toFixed(2)})`); if (document.querySelectorAll('.tiles button').length !== 8) bad('the end card does not list the piece');
const small = [...document.querySelectorAll('#page button')].map((b) => b.getBoundingClientRect()).filter((r) => r.height < 56); if (small.length) bad(`${small.length} buttons under 56 px tall`);
return `${all.length} tunes match their spelling; ${seen.size} asked, ${drummed.length} strokes, ${stars} stars, ${Math.round(G.t)} s; latency ${JSON.stringify(G.latency, (k, v) => (typeof v === 'number' ? +v.toFixed(1) : v))}`;
