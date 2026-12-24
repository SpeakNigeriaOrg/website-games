// The verb that goes up, walked to the end with real pointer touches: every card heard, both pairs, every guess (two of them wrong on
// purpose). Checks that each form shown is spelled as the kit has it, that a verb's letters stand on the right line, that a wrong guess costs
// nothing, that the covered verb is not given away, and that nothing touchable is under 56 px, covered or off the screen.
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = (m) => { throw new Error(m); }, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const until = async (f, what, ms = 15000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) bad('timeout: ' + what + ' | ' + JSON.stringify(g.LOG.slice(-6))); await wait(20); } };
const pe = (type, n, x, y) => n.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 7, pointerType: 'touch', isPrimary: true }));
let smallest = 999;
async function tap(n, name) {
  if (!n) bad('nothing to tap: ' + name);
  const r = n.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
  if (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad(name + ' is off the screen');
  if (!n.contains(hit)) bad(`${name} is covered by ${hit?.id || hit?.className || hit?.tagName}`);
  smallest = Math.min(smallest, n.offsetWidth, n.offsetHeight); if (Math.min(n.offsetWidth, n.offsetHeight) < 56) bad(`${name} is ${n.offsetWidth} x ${n.offsetHeight}`);
  pe('pointerdown', hit, x, y); await wait(40); pe('pointerup', hit, x, y);
}
const kit = await (await fetch('../content/content.json')).json(), ex = (await (await fetch('../content/examples.json')).json()).examples, bare = (t) => t.replace(/[.,!?;:]/g, '').normalize('NFC');
const forms = new Set(ex.flatMap((e) => e.display.split(/\s+/).map((t) => bare(t).toLowerCase())).concat(kit.words.map((w) => w.display.normalize('NFC')))), tidy = (n) => n.textContent.replace(/\s+/g, ' ').trim();
const fits = () => {
  const l = $('#line'), c = $('#cards').getBoundingClientRect(), b = $('#board').getBoundingClientRect(), r = l.getBoundingClientRect();
  if (l.scrollHeight > l.clientHeight + 2 || r.top < 58) bad('the line of English does not fit: ' + l.textContent);
  if (r.bottom > c.top + 1) bad('the line runs into the cards');
  if (innerWidth < innerHeight && c.bottom > b.top + 8) bad('the cards run into the board');
  for (const t of $$('#board .letter')) if (t.getBoundingClientRect().right > innerWidth) bad('a letter is off the screen');
};
const spelled = () => {
  for (const y of $$('#line .yo')) for (const t of tidy(y).split(' ')) if (!forms.has(bare(t)) && !forms.has(bare(t).toLowerCase())) bad('not a form of the kit: ' + t);
  for (const s of g.sides) if (s.kind === 'sentence' && !s.covered) { const e = ex.find((q) => q.id === s.id); if (tidy(s.b.querySelector('.said')) !== e.display.replace(/\s+/g, ' ')) bad('a sentence is not shown as the kit has it: ' + e.display); if (e.captureFault || !e.releaseOk) bad('a sentence that must not be played: ' + s.id); }
};
await until(() => g.at >= 0, 'the first step'); const kinds = [], seen = []; let wrong = 0, guesses = 0;
while (!$('.finale')) {
  const i = g.at, k = g.steps[i].kind; if (!kinds.includes(k)) kinds.push(k); if (!$('#next').hidden) bad('the arrow is there before anything was heard'); fits();
  if (k !== 'try') {
    for (const [c, s] of g.sides.entries()) {
      await tap(s.b, 'card ' + (c + 1));
      if (c && k === 'show') { await until(() => s.on, 'the verb'); if (!s.els.some((e) => e.classList.contains('now'))) bad('no word is lit'); await wait(120); if (i === 0) window.__shot('climb'); }
      await until(() => s.heard, 'the card to end');
    }
    await until(() => $('#next.ready'), 'the arrow'); await wait(60); await tap(g.sides[0].b, 'card 1 again'); await until(() => !$('.card.lit'), 'the second hearing');
  } else {
    const s = g.sides[1]; if (s.els[s.verb].textContent.trim()) bad('the covered verb can be read'); window.__shot(`ask-${i}`); await wait(450);
    await tap(s.b, 'the covered sentence'); if (s.heard || g.LOG.at(-1)[1] !== 'guess first') bad('the sentence plays before a guess');
    await tap(g.sides[0].b, 'the verb alone'); await until(() => g.sides[0].heard, 'the verb alone');
    const right = s.low ? 'low' : 'mid', lie = guesses === 0 || guesses === 2, pick = lie ? (right === 'low' ? 'mid' : 'low') : right; if (lie) wrong++; guesses++;
    await tap($(`.guess[data-tone="${pick}"]`), 'a guess'); await until(() => $('#next.ready'), 'the answer'); if (lie && /^(yes|no|wrong|try)\b/i.test($('#line').textContent)) bad('a wrong guess is judged');
    if (!s.on || !s.heard) bad('the answer was not played and drawn'); await tap(s.b, 'the sentence again'); await until(() => !$('.card.lit'), 'the second hearing');
  }
  const [, b] = g.sides, l = $$('#board .letter'), y = (n) => +n.getAttribute('y'); if (l.length !== 2) bad('two verbs must stand on the board');
  const up = y(l[1]) < y(l[0]), down = y(l[1]) > y(l[0]); if (k === 'pair' ? !down : b.low ? up || down : !up) bad('a verb stands on the wrong line');
  if ($$('#board .voice').length !== 4) bad('a voice is not drawn'); if (l[1].textContent !== b.text) bad('the letters are not those of the sentence');
  fits(); spelled(); seen.push(g.sides.map((s) => s.text + (s.kind === 'sentence' ? ' ' + s.next : '')).join(' > ')); await wait(300); window.__shot(`${k}-${i}`); await wait(500);
  await tap($('#next'), 'arrow'); await until(() => g.at !== i, 'the next step');
  if (i === 1) { await wait(80); await tap($('#back'), 'back'); await until(() => g.at === 1, 'back'); if (g.sides.some((s) => s.heard)) bad('back must begin again'); for (const s of g.sides) { await tap(s.b, 'card'); await until(() => s.heard, 'card'); } await tap($('#next'), 'arrow'); }
  await wait(120);
}
await wait(600); window.__shot('rule'); await wait(500);
const mem = JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}'); for (const k of Object.keys(mem)) if (mem[k].n) bad(k + ' was counted as known');
if (kinds.join() !== 'show,pair,try') bad('stages: ' + kinds); if (seen.length !== g.steps.length) bad('steps walked: ' + seen.length);
return `${seen.length} steps: ${seen.join(' | ')} || guesses ${guesses}, wrong on purpose ${wrong}, smallest touched ${smallest} px`;
