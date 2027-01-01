// Catch the Fireflies: a whole evening by somebody who knows the words. Touches the firefly that sang the word, once a wrong one first, and touches when the word goes by in a
// sentence. Checks that a firefly which has not sung yet cannot be caught, that there is always exactly one right one, and that the evening ends with all its words listed.
// @query words=3
const G = window.__game, c = document.getElementById('c'), bad = (m) => { throw new Error(m); }, wait = (ms) => new Promise((r) => setTimeout(r, ms)), tap = (x, y) => c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x, clientY: y }));
const t0 = performance.now(); let caught = 0, wrong = false, early = false, pass = null, lines = 0, shot = false;
while (!document.querySelector('.finale')) {
  if (performance.now() - t0 > 600000) bad('too long, stage ' + G.stage); const l = G.flies, k = G.comet, o = l.find((f) => f.ok);
  if (G.stage === 'card') { document.querySelector('#card button')?.click(); await wait(200); continue; }
  if (k?.on) { if (pass !== k.t0 && k.u > (k.a + k.b) / 2) { pass = k.t0; lines++; tap(innerWidth / 2, innerHeight / 2); } }
  else if (G.stage === 'catch' && l.length > 1) {
    if (l.filter((f) => f.ok).length !== 1) bad('not one right firefly');
    if (!early && !o.sang) { early = true; tap(o.x, o.y); await wait(60); if (!G.flies.some((f) => f.ok)) bad('a firefly was caught before it had sung'); continue; }
    const no = l.find((f) => !f.ok && f.sang); if (caught > 2 && !wrong && no) { wrong = true; tap(no.x, no.y); await wait(900); if (!G.flies.some((f) => f.ok)) bad('a wrong one ended the turn'); continue; }
    if (o.sang) { if (!shot) { shot = true; window.__shot('catch'); } await wait(250); const q = G.flies.find((f) => f.ok); if (q) { tap(q.x, q.y); caught++; await wait(300); } }
  }
  await wait(40);
}
const tiles = document.querySelectorAll('.night button').length; if (tiles !== G.words.length) bad(`${tiles} words listed of ${G.words.length}`); if (!wrong) bad('no wrong one was tried');
return `${G.words.length} words, ${caught} caught, ${lines} touches in sentences, ${Math.round((performance.now() - t0) / 1000)} s`;
