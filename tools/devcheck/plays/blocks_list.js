// The grown-up's side of blocks: open with --query=panel. The list of words, one family, then a word with a fused join
// (fọwọ́: the i of fi is dropped) opened to pull apart.
// @run blocks --query=panel
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms));
const wait = async (c, ms = 15000) => { const t = Date.now(); while (!c()) { if (Date.now() - t > ms) throw new Error('timeout'); await pause(60); } };
await wait(() => g.data && g.panelOpen); await pause(300); window.__shot('list'); await pause(300);
const rows = document.querySelectorAll('.row').length, chips = document.querySelectorAll('.chip').length;
if (rows !== g.data.words.length) throw new Error('rows ' + rows);
g.family('ina_fire'); await pause(600); window.__shot('family_ina'); await pause(300);
const fam = document.querySelectorAll('.fam-word').length;
document.querySelector('.fam-foot .go').__tap({}); await pause(200);
g.listPanel(); await pause(200);
document.querySelector('[data-word="fowo_with_hand"]').__tap({}); await wait(() => g.turn?.type === 'explore'); await pause(500);
const t = g.turn; for (let k = 0; k < t.parts.length; k++) { t.pull(k); await pause(350); } window.__shot('free_word'); await pause(300);
await wait(() => t.state === 'join'); t.join(); await wait(() => g.panelOpen, 20000);
const c = g.counts; return `rows ${rows}, families ${chips}, words in the iná family ${fam} | playable ${c.playable}, in a child's round ${c.forChild}, unseen-word targets ${c.targets.length}: ${c.targets.join(', ')}`;
