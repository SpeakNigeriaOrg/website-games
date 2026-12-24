// Play-through for blocks (Word Bricks): every turn of a round to the finale. Meets a piece, pulls each word apart brick by
// brick and joins it, builds with one wrong piece first, decodes the unseen word (wrong first when the page is opened with
// ?wrongfirst), looks at the family, and checks what was stored.
// @run blocks
// @run blocks --query=wrongfirst
const g = window.__game;
const wait = async (cond, ms = 30000, what = '') => { const t = Date.now(); while (!cond()) { if (Date.now() - t > ms) throw new Error('timeout ' + what + ' at ' + JSON.stringify({ type: g.turn?.type, state: g.turn?.state, id: g.turn?.id })); await new Promise((r) => setTimeout(r, 60)); } };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const wrongFirst = new URLSearchParams(location.search).has('wrongfirst');
await wait(() => g.turn, 15000, 'first turn');
const seen = [], shot = new Set(), once = async (n) => { if (!shot.has(n)) { shot.add(n); window.__shot(n); await pause(280); } };
let wrongs = 0;
for (let i = 0; i < 14 && !g.finished; i++) {
  const t = g.turn; seen.push(t.type + ':' + t.id);
  if (t.type === 'meet') { await pause(500); await once('meet'); t.tap(); }
  else if (t.type === 'explore') {
    await pause(450); await once('explore_whole');
    for (let k = 0; k < t.parts.length; k++) { t.pull(k); await pause(k === 0 ? 420 : 260); if (k === 0) await once('explore_first_piece'); }
    if (t.pulled.length !== t.parts.length) throw new Error('not every piece came away: ' + t.pulled);
    await wait(() => t.state === 'join', 12000, 'join offered'); await once('explore_all_pieces');
    t.join(); await pause(330); await once('explore_joining');
  } else if (t.type === 'build') {
    await pause(500); await once('build_start');
    const stray = t.tray.find((id) => !t.parts.includes(id)), outOfOrder = t.parts.find((id) => id !== t.next);
    if (!wrongs) { t.place(stray ?? outOfOrder); wrongs++; await pause(350); await once('build_wrong'); if (t.state !== 'build') throw new Error('a wrong piece was accepted'); }
    for (let k = 0; k < t.parts.length; k++) { const want = t.next; t.place(want); await pause(300); if (k === 0) await once('build_one_placed'); }
    await pause(250); await once('build_done');
  } else if (t.type === 'decode') {
    await pause(700); await once('decode');
    if (t.choices.length !== 3 || !t.choices.includes(t.want)) throw new Error('bad choices ' + t.choices);
    t.hear(0); await pause(500); await once('decode_hear_piece');
    if (wrongFirst) { t.choose(t.choices.find((c) => c !== t.want)); await pause(500); await once('decode_wrong_revealed'); if (t.firstTry !== false) throw new Error('wrong pick not recorded'); }
    t.choose(t.want); await pause(500); await once('decode_right');
  } else if (t.type === 'family') { await pause(700); await once('family'); t.done(); }
  await wait(() => g.finished || g.turn !== t, 25000, 'turn end');
}
await wait(() => g.finished, 10000, 'finish'); await pause(700); window.__shot('finale');
const s = g.store, last = (s.decode ?? []).at(-1);
if (!last || last.first !== !wrongFirst) throw new Error('decode result not stored: ' + JSON.stringify(last));
return `turns ${seen.join(' | ')} | decode ${last.id} first-try ${last.first} | pieces met ${Object.keys(s.pieces ?? {}).length}`;
