// The page about done, going on and not yet (yoruba/when/): every picture is opened and worked, both verdicts are given and changed, and the practice is played with a wrong and a right
// answer each time. Whatever is touched plays exactly the recordings the page says it plays, one at a time; a line with no recording is silent and cannot be touched for its sound.
//   node tools/devcheck/check.mjs yoruba/when tools/devcheck/plays/yoruba_when.js
// @realtime
// @run yoruba/when --query=check=tales
// @run yoruba/when --query=check=do1
// @run yoruba/when --query=check=do2
// @run yoruba/when --query=check=rest
// @run yoruba/when --query=check=tales SIZE=360x640
// @run yoruba/when --query=check=do1 SIZE=360x640
// @run yoruba/when --query=check=do2 SIZE=360x640
// @run yoruba/when --query=check=rest SIZE=360x640
// @run yoruba/when --query=check=tales SIZE=1280x760
// @run yoruba/when --query=check=do1 SIZE=1280x760
// @run yoruba/when --query=check=do2 SIZE=1280x760
// @run yoruba/when --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { news: 'do1', busy: 'do1', dog: 'do1', count: 'do2', waiting: 'do2', ready: 'do2', moon: 'do2' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.WHEN?.ready, 'painted'); WHEN.demo.off = true;
const { DATA: D, scenes, chosen } = WHEN, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one
const real = new Set();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') real.add(name(w.audio));
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(name(e.audio));
for (const [k, s] of Object.entries(D.say)) { must(real.has(name(s.audio)), k + ' is not a recording that may be played'); must(!stand.includes(name(s.audio)), k + ' is a joined stand-in'); }
// ---- listen
const heard = [], on = new Set(), start = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () { heard.push(name(this.dataset.key ? D.say[this.dataset.key].audio : this.src)); on.add(this); return start.call(this); };
const file = (k) => name(D.say[k].audio), hushed = () => { for (const a of on) a.pause(); }; let n = 0;
/** act is done, and exactly these sounds are heard within ms */
const order = async (keys, act, what, ms = 90) => { heard.length = 0; act(); if (!keys.length) { await wait(ms); must(!heard.length, `${what} has no recording, and something played`); return; } await until(() => heard.length >= keys.length, `${what}: ${keys.length} sounds`, 12000); must(heard.join() === keys.map(file).join(), `${what}: the wrong sound`); const k = [...on].filter((a) => !a.paused && !a.ended).length; must(k <= 1, `${what}: ${k} sounds at once`); };
const row = (r) => (r.say ? [r.say] : r.words.every((w) => w.say) ? r.words.map((w) => w.say) : []), b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k), see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); };
/** a board can be touched only when its row or its word is recorded */
const boards = async (s, what) => { await wait(120); for (const [i, w] of s.row.words.entries()) { const t = b(s, 'b' + i); if (w.say || s.row.say) { await order([w.say ?? s.row.say], () => t.click(), `${what}: ${w.yo}`); n++; } else must(!t || t.hidden, `${what}: ${w.yo} can be touched but says nothing`); } };
const ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const pull = async (s, far = 1) => { const el = b(s, 'pic'), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, [a, c] = s.pic.pull; ptr(el, 'pointerdown', x, y); for (let i = 1; i <= 8; i++) { ptr(el, 'pointermove', x + a * s.k * far * i / 8, y + c * s.k * far * i / 8); await wait(12); } ptr(el, 'pointerup', x + a * s.k * far, y + c * s.k * far); };
// ---- nothing waits for a press: no small words above a picture, and every explanation can be read
must(!$$('.tabs').length, 'there are tabs'); for (const e of $$('.moments .tells > div > p:not(.nojs), #eaten .answer p')) must(e.getBoundingClientRect().height > 10, 'this cannot be read without a press: ' + e.textContent);
// ---- Grandma and three children, all seen together
if (does('tales')) for (const s of kind('plates')) { await see(s); must(s.box.getBoundingClientRect().height <= innerHeight, 'the three answers do not fit on one screen'); await shot('plates'); must(s.list.length === 3, 'three answers');
  for (const [i, m] of s.list.entries()) { must(s.val('b' + i) === 1, 'an answer is not seen before a press'); await order(row(m.row), () => b(s, 'p' + i).click(), m.row.en, 3400); await until(() => s.val('b' + i) === 1, m.row.en + ' is done', 6000); must(s.live.textContent.includes(m.row.en), m.row.en + ' is not said'); if (m.row.say) await order([m.row.say], () => b(s, 'b' + i).click(), 'its boards'); else must(!b(s, 'b' + i), m.row.en + ' can be touched but says nothing'); hushed(); b(s, 'p' + i).click(); await wait(950); await shot(`plates-${i}-asked`); await wait(1500); await shot(`plates-${i}-answered`); hushed(); await until(() => s.val('b' + i) === 1, 'done again', 6000); n++; } slim('plates'); }
// ---- the pictures in which one thing happens after another
if (does('tales')) for (const s of kind('tale')) { await see(s); const key = s.box.dataset.key;
  for (const [i, m] of s.list.entries()) { s.choose(0); await wait(120); must(!s.begun && s.val('u') === 0, key + ' does not begin at the beginning'); const tall = s.H; await shot(`tale-${key}-${i}-0`);
    for (const [q, beat] of m.beats.entries()) { const what = `${key} ${i}, ${beat.act}`; must(b(s, 'pic').getAttribute('aria-label').includes(beat.act), what + ' is not offered'); await order(row(beat.row), () => b(s, 'pic').click(), what, (beat.ms ?? 1500) + 500); await until(() => s.val('u') === q + 1, what + ' is done', 6000); must(s.row === beat.row && s.live.textContent.includes(beat.row.en), what + ': another sentence is shown'); must(s.H === tall, what + ': the page jumps'); await boards(s, what); hushed(); await shot(`tale-${key}-${i}-${q + 1}`); slim(what); n++; }
    b(s, 'pic').click(); await wait(120); must(!s.begun, key + ' does not begin again'); } }
// ---- the pictures with one sentence
for (const s of kind('moments')) { const key = s.box.dataset.key + (s.box.dataset.i ?? ''); if (!does(HALF[s.box.dataset.key])) continue; await see(s); must(s.list.length === 1, key + ': an example waits behind another one');
  for (const [i, m] of s.list.entries()) { const what = `${key}, ${m.pic}`, pick = () => s.choose(i); pick(); await wait(120); must(s.m === i && !s.done, what + ' does not begin at the beginning'); { const r = b(s, 'pic').getBoundingClientRect(); must(r.width >= 40 && r.height >= 40, what + ' is too small to take hold of'); } await shot(`do-${key}-before`);
    heard.length = 0; await pull(s, .2); await wait(600); must(!s.done && !heard.length && s.val('u') < .02, what + ' is done after a small pull'); pick(); await wait(60);
    await order(row(m.row), () => b(s, 'pic').click(), what + ', touched', (s.pic.ms ?? 1000) + 500); await until(() => s.done, what + ' is done', 4000); await wait(300); await shot(`do-${key}-after`); slim(what); await boards(s, what); hushed(); pick(); await wait(120); await pull(s); await until(() => s.done, what + ' is done when it is pulled', 5000); hushed(); n += 2; } }
if (does('rest')) {
  for (const s of kind('grow')) { await see(s); await order([], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); await shot('grow'); n++; }
  // ---- who is right? Both answers, in the morning and in the evening
  const J = (when, end) => $$('.judge').find((j) => j.dataset.when === when && j.classList.contains('end') === !!end), press = async (when, v, end) => { const j = J(when, end), t = j.querySelector(`button[value=${v}]`); t.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = t.getBoundingClientRect(); must(r.height >= 44 && r.width >= 90, 'a verdict is too small to touch'); t.click(); await wait(80); must(chosen[when] === v, 'the verdict is not kept'); for (const e of [0, 1]) must(J(when, e).querySelector(`button[value=${v}]`).getAttribute('aria-pressed') === 'true', `${when}: ${v} is not marked ${e ? 'at the end' : 'on the path'}`); n++; }, seen = (when) => { const a = J(when).querySelector('.after'); return a.hidden ? '' : a.innerText; };
  const path = scenes.find((s) => s.box.dataset.key === 'morning'); must(!seen('morning') && !seen('evening'), 'the story answers before the reader does');
  await press('evening', 'tied'); must(seen('evening').includes('wrong') && !seen('evening').includes('So did they'), 'evening alone'); await press('morning', 'tied'); must(seen('morning').includes('the same as you') && !seen('morning').includes('looks back'), 'morning, tied'); await until(() => path.val('leave') === 1, 'the people go on', 5000); await shot('verdict-tied');
  await press('morning', 'go'); must(seen('morning').includes('looks back') && !seen('morning').includes('the same as you'), 'morning, go'); must(path.judged === 'go', 'nobody looks back'); await wait(1100); await shot('verdict-go'); must(seen('evening').includes('So did they'), 'a changed mind is not noticed'); await press('evening', 'go'); must(!seen('evening').includes('So did they'), 'the same verdict twice is called a change'); await shot('verdict-evening'); await press('morning', 'tied', 1); await press('evening', 'go', 1); await shot('verdict-end'); slim('verdicts');
  // ---- the two small pictures with their words, on one screen of a phone
  for (const s of kind('both')) { await see(s); must(s.box.getBoundingClientRect().height <= innerHeight - 50, 'the two pictures do not fit on one screen'); for (const i of [0, 1]) { await order([], () => b(s, 'p' + i).click(), 'walk ' + i); must(s.val('p' + i) < .5, 'nobody walks'); await wait(900); await shot('both-' + i); await until(() => s.val('p' + i) === 1, 'they arrive', 4000); n++; } await shot('both'); }
  // ---- practice
  { const s = kind('act')[0]; await see(s); for (const [i, q] of D.act.entries()) { must(s.i === i && !s.right && s.next.hidden, 'the round does not begin at the beginning'); await order([q.say], () => b(s, 'say').click(), 'hear it again'); for (const t of [1, 2]) { await order([q.say], () => b(s, 'p' + t).click(), 'the wrong answer'); must(!s.right && s.lit && s.says.textContent === q.tiles[t][2], q.tiles[t][1] + ' is taken'); if (t === 1) await shot(`act-${i}-wrong`); } await order([q.say], () => b(s, 'p0').click(), 'the right answer'); must(s.right && s.says.textContent === q.yes && !s.next.hidden, q.tiles[0][1] + ' is not taken'); await shot(`act-${i}-right`); slim('practice'); s.next.click(); await wait(150); n += 3; } must(s.i === 0, 'it does not begin again'); hushed(); }
  for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; } hushed();
  // ---- the six labels at the foot do not touch each other
  { scrollTo(0, 3000); await wait(200); const R = $$('.where a').map((a) => { const r = document.createRange(); r.selectNodeContents(a); return r.getBoundingClientRect(); }); must(R.length === 6, 'six labels'); R.forEach((r, i) => i && must(r.left - R[i - 1].right >= 2, `labels ${i} and ${i + 1} touch`)); for (const a of $$('.where a, .top ~ * ol a')) must(document.querySelector(a.getAttribute('href')), 'a link to nowhere'); }
}
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} things done`;
