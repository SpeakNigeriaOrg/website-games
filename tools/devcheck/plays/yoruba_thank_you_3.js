// The page about thanks (yoruba/thank-you-3/): every picture does what its words say, the choices take the right answer and explain the others, the pictures with several things to
// touch wait for all of them, and whatever is touched plays exactly the recordings the page says it plays, one at a time. A sentence that was never recorded whole is silent.
//   node tools/devcheck/check.mjs yoruba/thank-you-3 tools/devcheck/plays/yoruba_thank_you_3.js
// @realtime
// @run yoruba/thank-you-3 --query=check=do
// @run yoruba/thank-you-3 --query=check=choose
// @run yoruba/thank-you-3 --query=check=rest
// @run yoruba/thank-you-3 --query=check=do SIZE=360x640
// @run yoruba/thank-you-3 --query=check=choose SIZE=360x640
// @run yoruba/thank-you-3 --query=check=rest SIZE=360x640
// @run yoruba/thank-you-3 --query=check=do SIZE=1280x760
// @run yoruba/thank-you-3 --query=check=choose SIZE=1280x760
// @run yoruba/thank-you-3 --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n;
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.THANKS?.ready, 'painted'); THANKS.demo.off = true; // the pictures no longer move by themselves
 const { DATA: D, scenes } = THANKS, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one
const real = new Set();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') for (const a of [w.audio, ...w.syllables.map((s) => s.audio)]) if (a) real.add(name(a));
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(name(e.audio));
for (const [k, s] of Object.entries(D.say)) { must(real.has(name(s.audio)), k + ' is not a recording that may be played'); must(!stand.includes(name(s.audio)), k + ' is a joined stand-in'); }
// ---- listen
const heard = [], on = new Set(), start = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () { heard.push(name(this.dataset.key ? D.say[this.dataset.key].audio : this.src)); on.add(this); return start.call(this); };
const file = (k) => name(D.say[k].audio);
const order = async (keys, act, what) => {
  heard.length = 0; act(); if (!keys.length) { await wait(90); must(!heard.length, `${what} has no recording, and something played`); return; }
  await until(() => heard.length >= keys.length, `${what}: ${keys.length} sounds`, 12000); must(heard.join() === keys.map(file).join(), `${what}: the wrong sound, ${heard.map((h) => Object.values(D.say).find((s) => name(s.audio) === h)?.yo ?? h).join(' + ')} and not ${keys.join(' + ')}`);
  const n = [...on].filter((a) => !a.paused && !a.ended).length; must(n <= 1, `${what}: ${n} sounds at once`);
};
const row = (r) => (r.say ? [r.say] : []) /* only a sentence recorded whole is said whole */, see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }, b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k); let n = 0;
/** a sentence, then each of its boards */
const boards = async (s, act, what, next = s.row) => {
  await order(row(next), act, what); must(s.row === next, what + ': another sentence is shown'); await wait(250); // the new boards are drawn
  for (const [i, w] of s.row.words.entries()) { const t = b(s, 'b' + i); if (w.say || s.row.say) await order([w.say ?? s.row.say], () => t.click(), `${what}: ${w.yo}`); else must(!t || t.hidden, `${what}: ${w.yo} can be touched but says nothing`); n++; }
  slim(what);
};

const held = (s) => { const r = b(s, 'pic').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const drag = async (el, dx, dy) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); for (let k = 1; k <= 8; k++) { ptr(el, 'pointermove', x + dx * k / 8, y + dy * k / 8); await wait(12); } ptr(el, 'pointerup', x + dx, y + dy); await wait(60); };
const hushed = () => { for (const a of on) a.pause(); };
const reach = (s, id) => { const r = b(s, id).getBoundingClientRect(), box = s.box.getBoundingClientRect(); must(r.width >= 40 && r.height >= 40 && r.left >= box.left - 1 && r.right <= box.right + 1, id + ' cannot be touched'); };
must(!document.querySelector('[data-scene=seam]'), 'an old cloth is left'); must(!document.querySelector('.tabs'), 'words to choose from stand above a picture'); for (const p of $$('.tells p:not(.nojs), .several h4')) must(getComputedStyle(p).visibility === 'visible' && p.getBoundingClientRect().height > 10, 'hidden until something is pressed: ' + p.textContent); for (const a of document.querySelectorAll('a[href^="#"]')) must(document.querySelector(a.getAttribute('href')), a.getAttribute('href') + ' goes nowhere');
const say = (r) => r.words.map((w) => w.yo).join(' ');
if (does('do')) for (const s of kind('moments')) { await see(s); for (let m = 0; m < s.list.length; m++) {
  const c = s.list[m], nth = +(s.box.dataset.i ?? 0), what = `${s.box.dataset.key} ${nth + 1}`; await wait(60); must(s.m === m && !s.done, what + ' is not fresh'); reach(s, 'pic'); if (c.blank !== undefined) must(s.blank(c.blank), what + ': the gap is filled already'); hushed();
  if (nth % 2) { await order(row(c.row), () => b(s, 'pic').click(), what); } else { const [x, y] = s.pic.pull; heard.length = 0; await drag(b(s, 'pic'), x * s.k * .8, y * s.k * .8); }
  await until(() => s.done, what + ' is done', 9000); must(s.val('u') > .99, what + ' stops half-way'); if (c.then) await until(() => s.row === c.then, what + ': the second sentence'); await wait(300); const r = c.then ?? c.row; if (r.say) await until(() => heard.length, what + ' is said'); await wait(200);
  for (const [i, w] of r.words.entries()) { const t = b(s, 'b' + i), k = w.say ?? r.say; if (k) await order([k], () => t.click(), `${what}: ${w.yo}`); else must(!t || t.hidden, `${what}: ${w.yo} can be touched but says nothing`); n++; } hushed(); slim(what); } }
if (does('choose')) for (const s of kind('choose')) { await see(s); for (let m = 0; m < s.list.length; m++) { const c = s.list[m], what = `${s.box.dataset.key} ${m + 1}`, B = () => [...s.opts.children]; must(s.m === m && !s.right, what + ' is not the next one'); must(B().length === c.opts.length, what + ': the buttons'); must(s.blank(s.row.words.length - 1), what + ': the answer stands there already');
  for (const k of B()) { const r = k.getBoundingClientRect(); must(r.height >= 44 && r.left >= 0 && r.right <= innerWidth, what + ': a button is too small or off the page'); }
  const wrong = c.opts.findIndex((o) => (c.seq ? o.i : !o.ok)); B()[wrong].click(); await wait(80); must(!s.right && s.wrong && s.says.textContent, what + ': the wrong answer is not explained'); if (c.seq) for (const i of [0, 1, 2]) { B()[c.opts.findIndex((o) => o.i === i)].click(); await wait(60); } else { await order(row(c.row), () => B()[c.opts.findIndex((o) => o.ok)].click(), what); must(c.opts.find((o) => o.ok).yo === say(c.row) || c.from, what + ': the button and the boards say different things'); }
  must(s.right && s.says.textContent, what + ' is right'); await until(() => s.val('u') > .99, what + ' moves'); must(!s.blank(0), what + ': the boards are empty'); n++; slim(what); hushed(); if (s.list.length > 1) { must(!s.next.hidden, what + ': no way on'); if (s.cur.hear || s.list[(m + 1) % s.list.length].hear) await order(s.list[(m + 1) % s.list.length].hear ? [s.list[(m + 1) % s.list.length].hear] : [], () => s.next.click(), 'the next one speaks'); else s.next.click(); await wait(950); } } }
if (does('rest')) {
  for (const s of kind('each')) { const what = s.box.dataset.key, N = s.D.parts.length; await see(s); for (let i = 0; i < N; i++) { reach(s, 'e' + i); must(!s.done, what + ' is finished too early'); b(s, 'e' + i).click(); await wait(150); } await until(() => s.done, what + ' is finished'); b(s, 'e0').click(); await wait(60); must(!s.done && s.got.size === 1, what + ' begins again'); n++; slim(what); }
  for (const s of kind('grow')) { await see(s); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); n++; }
  { const o = document.querySelector('.open-ear'), s = kind('drill')[0]; o.click(); await see(s); must(s.box.getBoundingClientRect().height > 100, 'the ear test does not open'); for (let i = 0; i < 2; i++) { heard.length = 0; s.but.click(); await until(() => heard.length, 'one is played'); await wait(700); s.box.querySelector(`[data-id=w${s.q}]`).click(); must(/^Yes/.test(s.ask.textContent), 'the ear test knows what it played'); await wait(80); } o.click(); }
  for (const a of document.querySelectorAll('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; } hushed();
  __film.start(); await until(() => __film.playing && __film.t > 2, 'the film plays'); await order([D.say && document.querySelector('[data-say]').dataset.say], () => document.querySelector('[data-say]').click(), 'a word stops the film'); must(!__film.playing, 'the film goes on under a word'); hushed();
  scrollTo(0, 0); for (const who of ['gran', 'many', 'friend']) { PAGE.pick(who); await wait(900); const on2 = [...on].filter((a) => !a.paused && !a.ended); must(on2.length <= 1, 'two sounds on the first wall: ' + on2.map((a) => a.dataset.key ?? a.src).join(' + ')); if (who !== 'friend') must(heard.at(-1) === file(D.ese), 'ẹ ṣé is not the recorded one'); } n++;
}
return `${n} things, ${(document.documentElement.scrollHeight / innerHeight).toFixed(1)} screens`;
