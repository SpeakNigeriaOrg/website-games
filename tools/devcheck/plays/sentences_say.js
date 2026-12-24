// What People Say, the speaking turn with a microphone (Chrome's fake one, which beeps). Run with --query="mode=say&as=100" and
// CHROME_ARGS="--use-fake-device-for-media-stream|--use-fake-ui-for-media-stream". Nothing may leave the page or be stored.
// @query mode=say&as=100
// @chrome --use-fake-device-for-media-stream|--use-fake-ui-for-media-stream
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), one = (q) => document.querySelector(q);
const wait = async (c, what, ms = 20000) => { const t = Date.now(); while (!c()) { if (Date.now() - t > ms) throw new Error('timeout: ' + what + ' (state ' + g.speaking?.state + ')'); await pause(15); } };
const tap = (e) => e.__tap({ currentTarget: e, target: e, clientX: 0, clientY: 0 }), ptr = (t) => one('.hold').dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, pointerType: 'touch' }));
const fits = (what) => { const bar = one('.view:not([hidden]) .bar').getBoundingClientRect().top; for (const e of document.querySelectorAll('.view:not([hidden]) :is(.sw, .hold, .promise, .told-you, .plate, .gloss:not([hidden]))')) { const r = e.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth + 1) throw new Error(`off the side: ${what} ${e.className}`); const over = [...document.querySelectorAll('.view:not([hidden]) .plate, .replay-btn')].some((p) => { const q = p.getBoundingClientRect(); return r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; }); if (what !== 'explore' && !e.matches('.plate') && (e.matches('.promise') ? over : r.bottom > bar + 1)) throw new Error(`under the bar: ${what} ${e.className}`); } };
const tap2 = (e) => e.click();
const sent = [], F = window.fetch; window.fetch = (u, o) => { if (o?.body || (o?.method && o.method !== 'GET')) sent.push(String(u)); return F(u, o); };
const B = navigator.sendBeacon?.bind(navigator); navigator.sendBeacon = (u, d) => { sent.push(String(u)); return B(u, d); }; const xs = XMLHttpRequest.prototype.send; XMLHttpRequest.prototype.send = function (b) { if (b) sent.push('xhr'); return xs.call(this, b); };
const store = () => JSON.stringify({ ...localStorage, 'yo-sentences-english': 0 }) + JSON.stringify(sessionStorage); /* the English switch is remembered, as before */ const kept = store(), streams = [], gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async (c) => { const s = await gum(c); streams.push(s); return s; };
const micOff = () => streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended'));
await wait(() => g.speaking || g.nothing, 'the turn'); if (g.nothing) throw new Error('nothing to say');
const id = g.speaking.id, n = g.S.sentence(id).words.length; for (const x of g.sayable) if (!g.S.sentence(x) || g.S.sentence(x).words.length > 7) throw new Error('should not be offered: ' + x);
const lit = []; const eye = setInterval(() => { const i = one('#speak .sentence').words.findIndex((w) => w.classList.contains('lit')); if (i >= 0 && lit.at(-1) !== i) lit.push(i); }, 10);
await wait(() => g.speaking.state === 'ready', 'the model over'); lit.length = 0; g.speaking.hear(); await wait(() => lit.length > 0, 'lighting'); await wait(() => g.speaking.state === 'ready', 'the model again'); clearInterval(eye);
if (lit.join() !== [...Array(n).keys()].join()) throw new Error(`words lit ${lit} of ${n}`);
if (one('#speak .sentence').words.map((c) => c.querySelector('.sw-text').textContent).join(' ') !== g.S.sentence(id).display) throw new Error('text differs');
if (!/never sent or saved/.test(one('.promise').textContent) || one('.promise').hidden) throw new Error('the promise is not on the page');
if (streams.length) throw new Error('microphone opened before a touch'); fits('ready'); window.__shot('say-ready'); await pause(500);
ptr('pointerdown'); await wait(() => g.speaking.state === 'recording', 'recording'); await pause(100); ptr('pointerup'); await wait(() => g.speaking.state === 'ready', 'a short touch'); if (g.speaking.take) throw new Error('a short touch was kept'); if (!micOff()) throw new Error('microphone left open after a short touch');
const go = async () => { ptr('pointerdown'); await wait(() => g.speaking.state === 'recording', 'recording'); await pause(1700); if (micOff()) throw new Error('not recording'); return ptr('pointerup'); };
ptr('pointerdown'); await wait(() => g.speaking.state === 'recording', 'recording'); await pause(700); window.__shot('say-recording'); await pause(1300); ptr('pointerup');
await wait(() => g.speaking.state === 'them', 'the speaker first'); if (!micOff()) throw new Error('microphone still open while listening'); window.__shot('say-them');
await wait(() => g.speaking.state === 'you', 'then the learner'); const len = g.speaking.take.to - g.speaking.take.from; window.__shot('say-you'); await wait(() => g.speaking.state === 'done', 'both heard'); fits('done'); tap2(one('.tag')); await pause(200); if (g.S.sentence(id).words.length < 5) fits('English on'); window.__shot('say-english'); await pause(900); tap2(one('.tag'));
tap(one('.both')); await wait(() => g.speaking.state === 'them', 'both again'); await go(); await wait(() => g.speaking.state === 'you', 'a second take');
const old = g.speaking; tap(one('#speak .next')); if (old.take) throw new Error('the recording outlived its sentence'); await wait(() => g.speaking !== old, 'next'); if (g.speaking.id === id) throw new Error('same sentence'); await pause(400); fits('next');
// left in the middle of a recording
ptr('pointerdown'); await wait(() => g.speaking.state === 'recording', 'recording'); const mid = g.speaking; tap(one('#speak .back')); await pause(300); if (g.view !== 'pick' || !micOff() || mid.take || mid.open) throw new Error('leaving did not close the microphone');
// from a sentence, and back to it
let from = null; for (const w of g.words) { g.open(w); if (one('#say .plate.speak')) { from = g.sentence; break; } } if (!from) throw new Error('no sentence offers the turn'); await pause(300); fits('explore'); if (one('#speak').getClientRects().length) throw new Error('two views at once'); window.__shot('say-door'); await pause(2500);

tap(one('#say .plate.speak')); if (g.speaking?.id !== from) throw new Error('another sentence opened'); tap(one('#speak .back')); if (g.view !== 'say' || g.sentence !== from) throw new Error('did not come back');
// a word on its own always comes through the kit's one door
const { recordingOf } = await import('../engine/recording.js'); let own = 0, held = 0;
for (const w of g.words) { g.open(w); g.alone = null; const at = g.S.placesOf(g.sentence, w); tap(one('.stage-card')); if (at.length === 1 && g.S.playsAlone(g.sentence, at[0])) continue; await wait(() => g.alone, 'the word ' + w, 3000); if (g.alone.url) { own++; if (g.alone.url !== (await recordingOf(w, 'hear')).url) throw new Error('another take of ' + w); } else held++; }
if (sent.length) throw new Error('sent something: ' + sent.join()); if (store() !== kept) throw new Error('stored something'); if (g.recorded?.some((r) => r.kind !== 'shown')) throw new Error('marked something');
return `${g.sayable.length} sentences to say; ${n} words lit in order; a take of ${len.toFixed(1)} s heard after the speaker; microphone closed after every hold; nothing sent or stored; pictures: ${own} words from recordingOf, ${held} rejected takes replaced by the sentence`;
