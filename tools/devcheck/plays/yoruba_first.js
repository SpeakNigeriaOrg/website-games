// The page about the important word first (yoruba/first/): every picture is played through by its buttons, the signs, the cloths, the lamp and the three questions.
// What is shown on the signs, put together, has to be the sentence that was looked up. Nothing that has no recording may play a sound.
//   node tools/devcheck/check.mjs yoruba/first tools/devcheck/plays/yoruba_first.js
// @realtime
// @run yoruba/first --query=check=one
// @run yoruba/first --query=check=two
// @run yoruba/first --query=check=rest
// @run yoruba/first --query=check=one SIZE=360x640
// @run yoruba/first --query=check=two SIZE=360x640
// @run yoruba/first --query=check=rest SIZE=360x640
// @run yoruba/first --query=check=one SIZE=1280x760
// @run yoruba/first --query=check=two SIZE=1280x760
// @run yoruba/first --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, PARTS = { one: ['pot', 'wash', 'me', 'garden', 'hair'], two: ['firm', 'egg', 'visitor', 'name'] }; // three parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.FIRST?.ready, 'painted'); const { DATA: D, scenes } = FIRST; FIRST.demo.off = true; for (const s of scenes) { s.quiet = false; s.mine = {}; }
const slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
// ---- every sound is a released recording and not a joined one
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop(), real = new Set();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') real.add(name(w.audio)); for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(name(e.audio));
for (const [k, s] of Object.entries(D.say)) { must(real.has(name(s.audio)), k + ' is not a recording that may be played'); must(!stand.includes(name(s.audio)), k + ' is a joined stand-in'); }
const heard = [], play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { heard.push(name(this.dataset.key ? D.say[this.dataset.key].audio : this.src)); return play.call(this); };
const kind = (k) => scenes.filter((s) => s.box.dataset.scene === k), b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }; let n = 0;
const marks = (t) => t.normalize('NFC').toLowerCase().replace(/[.,!?]/g, ''), whole = (r) => marks([r.before, r.pre, r.front, r.glued ? r.ni + r.glued : r.ni, r.rest].filter(Boolean).join(' '));
const rows = [...Object.values(D.tale).flatMap((t) => t.beats.map((x) => x.row)), ...Object.values(D.choose).flatMap((t) => t.picks.map((p) => p.row)), ...D.lamp, ...D.gate.flatMap((q) => [q.ask, q.full]), D.cloth].filter((r) => r?.yo && !r.wrong);
for (const r of rows) must(whole(r) === marks(r.yo), `the signs say ${whole(r)} and not ${r.yo}`);
must(!document.querySelector('[data-scene=seam]'), 'there is still an old cloth on the page'); must($$('h1').length === 1 && !document.body.innerText.includes('undefined'), 'undefined in the text');
/** a picture, its sentence and the hint fit above the bar of a phone */
if (innerWidth < 600) { const bar = document.querySelector('.where').offsetHeight; for (const s of scenes) must(s.box.offsetHeight <= innerHeight - bar + 1, `${s.box.dataset.key ?? s.box.dataset.scene} is ${s.box.offsetHeight} high, and there is room for ${innerHeight - bar}`); }
const done = (s) => performance.now() >= s.anim.u.t0 + s.anim.u.ms;
for (const key of Object.entries(PARTS).flatMap(([p, l]) => (does(p) ? l : []))) {
  const s = kind('tale').find((x) => x.key === key), { beats } = s.t; s.fresh(); s.go(); await see(s);
  for (let i = 0; i < beats.length; i++) { heard.length = 0; const el = b(s, 'pic'); must(el.getAttribute('aria-label').endsWith(beats[i].act), `${key}: the button does not say ${beats[i].act}`); el.click(); must(s.n === i + 1, `${key}: touch ${i + 1} did nothing`); await wait(beats[i].ms / 2); await shot(`${key}-${i + 1}-half`); await until(() => done(s), `${key}: step ${i + 1} ends`, 5000); await wait(520); await shot(`${key}-${i + 1}`); const r = beats[i].row; if (r) must(s.live.textContent.includes(r.en[0]) && (!r.yo || s.live.textContent.includes(r.yo)), `${key}: a screen reader hears ${s.live.textContent}`); must(!heard.length, `${key}: a sound for a sentence without a recording`); n++; }
  b(s, 'pic').click(); await wait(60); must(s.n === 0 && s.val('u') === 0, key + ' does not begin again'); b(s, 'pic').click(); await wait(80); b(s, 'pic').click(); await wait(60); must(s.n === 1 && done(s), key + ': a second touch finishes the movement'); slim(key); s.fresh(); s.go();
}
if (does('rest')) {
  for (const s of kind('choose')) { await see(s); for (const i of [0, 1, 0]) { b(s, 'p' + i).click(); await wait(s.pic.ms / 2); if (n < 99) await shot(`${s.key}-${i}-half`); await until(() => s.val('p' + i) === 1, 'the choice', 6000); await wait(300); await shot(`${s.key}-${i}`); must(s.i === i && (!s.says || s.says.textContent === s.t.picks[i].says), s.key + ': the wrong words'); n++; } }
  { const [s] = kind('signs'), K = D.names[1].ni; await see(s); s.w = ['', '']; for (const [id, want] of [['s0', ['ni', '']], ['s0', [K, '']], ['s1', [K, 'ni']], ['s1', [K, K]], ['s0', ['ni', K]], ['s1', ['ni', 'ni']]]) { b(s, id).click(); await wait(480); must(s.w.join() === want.join(), `the signs are ${s.w} and not ${want}`); await shot('signs-' + want.map((w) => (w === K ? 'ko' : w || 'none')).join('-')); n++; } }
  { const [s] = kind('hang'); await see(s); s.clear(); s.go(); for (const [i, w] of [[0, 1], [1, 1], [1, 2], [2, 2], [2, 1]]) { b(s, 'c' + i).click(); if (s.at[i] !== w) b(s, 'c' + i).click(); must(s.at[i] === w, `cloth ${i} is not where it should be`); await wait(3200); await shot(`hang-${i}-${w}`); n++; } must(s.faded > .9 && !b(s, 'again').hidden, 'the blue did not fade'); b(s, 'again').click(); await wait(80); must(!s.faded && !s.at.some(Boolean), 'the basket is not full again'); }
  { const [s] = kind('lamp'), ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y })); await see(s); s.set(0); await wait(600);
    for (const i of [1, 2, 3]) { const el = b(s, 'lamp'), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + 40, dx = (s.X[i] - s.X[i - 1]) * s.k; ptr(el, 'pointerdown', x, y); for (let q = 1; q <= 10; q++) { ptr(el, 'pointermove', x + dx * q / 10, y); await wait(14); } ptr(el, 'pointerup', x + dx, y); await wait(700); must(s.i === i && Math.abs(s.val('x') - i) < .01, `the lamp was pulled to ${i} and stands at ${s.val('x')}`); await shot('lamp-' + i); n++; }
    for (const i of [1, 3, 2]) { await wait(400); b(s, 't' + i).click(); await wait(620); must(s.i === i, 'a thing under the lamp was touched'); n++; } }
  { const [s] = kind('gate'), says = document.getElementById('gate-says'), next = document.getElementById('gate-next'); await see(s); for (let i = 0; i < 3; i++) { const no = s.picks.find((x) => !x.dataset.ok), ok = s.picks.find((x) => x.dataset.ok); no.click(); must(/true/.test(says.textContent) && next.hidden, 'a true answer to another question'); ok.click(); must(says.textContent === D.gate[i].en && !next.hidden, 'the right answer'); await wait(200); await shot('gate-' + i); next.click(); await wait(60); n++; } must(s.n === 0, 'the questions begin again'); }
  for (const s of kind('grow')) { await see(s); b(s, 'g').click(); await until(() => s.far === 1, 'the word has grown', 6000); await shot('grow-' + s.box.dataset.word); n++; }
  for (const a of $$('[data-say]')) { heard.length = 0; a.click(); await until(() => heard.length, 'a sound for ' + a.textContent, 8000); must(heard[0] === name(D.say[a.dataset.say].audio), 'the wrong sound for ' + a.textContent); n++; }
  for (const d of $$('.long details')) { d.querySelector('summary').click(); await wait(30); must(d.open && d.querySelector('p').offsetHeight > 0, 'a row that does not open'); n++; } slim('open rows');
  for (const a of $$('a[href^="#"]')) must(document.querySelector(a.getAttribute('href')), a.getAttribute('href') + ' is nowhere');
}
return `${n} things done, ${rows.length} sentences on the signs`;
