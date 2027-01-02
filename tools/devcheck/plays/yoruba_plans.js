// "Making plans" (yoruba/plans/): the pictures, the number that is dictated, the practice and the growing word.
// Whatever is touched plays exactly the recordings the page says it plays; a sentence with a silent word in it is never read out in pieces.
//   node tools/devcheck/check.mjs yoruba/plans tools/devcheck/plays/yoruba_plans.js
// @realtime
// @run yoruba/plans --query=check=a
// @run yoruba/plans --query=check=b
// @run yoruba/plans --query=check=c
// @run yoruba/plans --query=check=d
// @run yoruba/plans --query=check=rest
// @run yoruba/plans --query=check=a SIZE=390x664
// @run yoruba/plans --query=check=b SIZE=390x664
// @run yoruba/plans --query=check=c SIZE=390x664
// @run yoruba/plans --query=check=d SIZE=390x664
// @run yoruba/plans --query=check=rest SIZE=390x664
// @run yoruba/plans --query=check=a SIZE=1280x640
// @run yoruba/plans --query=check=b SIZE=1280x640
// @run yoruba/plans --query=check=c SIZE=1280x640
// @run yoruba/plans --query=check=d SIZE=1280x640
// @run yoruba/plans --query=check=rest SIZE=1280x640
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, KEYS = { a: ['plan', 'ask', 'gone', 'dying'], b: ['eight', 'when', 'hour', 'cancel'], c: ['road', 'left', 'where', 'fill'], d: ['shop', 'late', 'sorry', 'tailor', 'fortnight'] }; // five parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.PLANS?.ready, 'painted'); PLANS.demo.off = true; // the pictures no longer move by themselves
 const { DATA: D, scenes } = PLANS, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one
const real = new Set();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') for (const a of [w.audio, ...w.syllables.map((s) => s.audio)]) if (a) real.add(name(a));
for (const e of (await (await fetch('../../content/spoken.json')).json()).sentences) real.add(name(e.audio));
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
const row = (r) => (r.say ? [r.say] : r.words.every((w) => w.say) ? r.words.map((w) => w.say) : []), see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }, b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k); let n = 0;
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
const joined = async (s, what) => { if (s.row.made) { await until(() => s.val('j') > .99 && b(s, 'made') && !b(s, 'made').hidden, what + ': the boards become the number', 9000); must(b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': another number is made'); } };
const tug = async (s, dx, dy) => { const el = b(s, 'pull'), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); for (let q = 1; q <= 10; q++) { ptr(el, 'pointermove', x + dx * s.k * q / 10, y + dy * s.k * q / 10); await wait(12); } ptr(el, 'pointerup', x + dx * s.k, y + dy * s.k); };
const words = (s) => s.row.words.map((w) => w.yo).join(' '), on1 = (s) => s.tells.findIndex((d) => d.classList.contains('on'));
const spoken = (r) => (r.say || r.words.every((w) => w.say) ? row(r) : []);
const near = (p, q) => Math.abs(p - q) < 1e-6;
if (does('rest')) {
  // ---- the dictated number: a wrong key is explained and not taken, and the right keys make the number
  const [s] = kind('dial'), says = document.getElementById('dial-says'), more = document.getElementById('dial-next'), key = (d) => b(s, 'k' + d); await see(s);
  for (const [i, num] of D.numbers.entries()) { must(s.n === i && !s.typed && more.hidden, 'the wrong number, or one begun'); await shot(`dial-${i}-ask`); const bad = num[0] === '9' ? 1 : 9; for (let d = 1; d < 10; d++) reach(s, 'k' + d); key(bad).click(); await wait(80); must(!s.typed && says.textContent.includes(D.digits[bad - 1]) && says.textContent.includes(D.digits[num[0] - 1]), 'a wrong key is taken, or not explained');
    for (const [k, d] of [...num].entries()) { must(s.now === D.digits[d - 1], 'another word is dictated'); key(d).click(); await wait(40); must(s.typed === num.slice(0, k + 1), 'the key is not taken'); n++; } must(s.right && !more.hidden && says.textContent.replace(/\D/g, '') === num, 'the whole number is not told'); await shot(`dial-${i}`); slim('dial'); more.click(); await wait(120); }
  must(s.n === 0 && !s.typed, 'the numbers do not begin again');
  // ---- the practice: every wrong answer is explained, and the right one moves the picture
  const [t] = kind('talk'), $ = (id) => document.getElementById(id); await see(t);
  for (const [i, q] of D.talk.entries()) { must(t.m === i && !t.right && $('talk-next').hidden && t.val('u') < .01 && $('talk-ask').textContent === q.ask, 'the wrong step'); must(q.of.filter((o) => o.ok).length === 1, 'one right answer'); const B = $$('#talk-picks button'); for (const x of B) { const r = x.getBoundingClientRect(); must(r.height >= 44 && r.left >= 8 && r.right <= innerWidth - 8, 'a choice is too small or runs off the page'); } await shot(`talk-${i}-ask`);
    for (const [k, o] of q.of.entries()) if (!o.ok) { B[k].click(); await wait(60); must(!t.right && $('talk-says').textContent.includes(o.say), 'a wrong answer is taken, or not explained'); n++; }
    B[q.of.findIndex((o) => o.ok)].click(); await until(() => t.right && t.val('u') > .99, 'the picture moves', 7000); must(!$('talk-next').hidden && $('talk-says').textContent.includes(q.of.find((o) => o.ok).say), 'the right answer is not told'); await shot(`talk-${i}`); slim('talk'); $('talk-next').click(); await wait(120); n++; }
  must(t.m === 0 && !t.right, 'the practice does not begin again');
}
// ---- the reader does a thing, and then the words are said
/** pulls the thing the way its arrow points, or rubs the night off */
const pull = async (s, far = 1) => { await see(s); const el = b(s, 'pic'), p = s.pic, k = s.k, r = s.box.getBoundingClientRect(); let [x, y] = held(s); const go = [];
  if (p.wipe) { const [cx, cy] = p.wipe(s.W, s.y); for (let i = 0; i <= 40 * far; i++) go.push([r.left + (cx + Math.cos(i * .8) * 60) * k, r.top + (cy - 56 + i * 2.9) * k]); [x, y] = go[0]; } else for (let i = 1; i <= 8; i++) go.push([x + p.pull[0] * k * far * i / 8, y + p.pull[1] * k * far * i / 8]);
  ptr(el, 'pointerdown', x, y); for (const q of go) { ptr(el, 'pointermove', ...q); await wait(12); } ptr(el, 'pointerup', ...go.at(-1)); };
const whole = async (s, what) => { await until(() => s.val('j') > .99, what + ': the boards become one word', 9000); await until(() => b(s, 'made') && !b(s, 'made').hidden, what + ': the made word is painted', 1500); must(b(s, 'made') && !b(s, 'made').hidden && b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': the word that was made'); };
must(kind('moments').every((s) => Object.values(KEYS).flat().includes(s.box.dataset.key)), 'a picture that no part checks');
for (const s of kind('moments')) {
  if (!Object.keys(KEYS).some((p) => does(p) && KEYS[p].includes(s.box.dataset.key))) continue;
  await see(s); const key = s.box.dataset.key + (s.box.dataset.i ?? ''), pick = (i) => s.choose(i); must(!s.tabs?.length, 'small words above a picture');
  for (const i of s.list.keys()) {
    const m = s.list[i], what = `${key}, ${m.pic}`; pick(i); await wait(120); must(s.m === i && !s.done, what + ' does not begin at the beginning'); if (s.tells.length > 1) must(s.tells[i].classList.contains('on'), 'the words under the picture do not change');
    const shown = (n) => b(s, 'b' + n) && !b(s, 'b' + n).hidden; if (m.shut) must(!shown(0) && getComputedStyle(s.tells[i]).visibility === 'hidden', what + ' gives the answer away'); if (m.blank !== undefined) must(!shown(m.blank), what + ' shows the word before it is true');
    { const r = b(s, 'pic').getBoundingClientRect(); must(r.width >= 40 && r.height >= 40, what + ' is too small to take hold of'); } await shot(`do-${key}-${i}-before`);
    if (m.next !== undefined) { await order([], () => b(s, 'pic').click(), what); await until(() => s.m === m.next, what + ' leads on', 4000); pick(i); await wait(100); await pull(s); await until(() => s.m === m.next, what + ' leads on when it is pulled', 4000); n += 2; continue; }
    // not far enough: it goes back, and nothing is said
    heard.length = 0; await pull(s, .2); await wait(700); if (!s.pic.wipe) await until(() => s.val('u') < .02, what + ' goes back', 4000); must(!s.done && !heard.length && (s.pic.wipe || s.val('u') < .02), what + ' is done after a small pull');
    if (!s.pic.wipe) { pick(i); await wait(60); } const says = [...row(m.row), ...(m.then ? row(m.then) : [])]; await order(says, () => b(s, 'pic').click(), what + ', touched'); await until(() => s.done, what + ' is done', 9000); if (m.then) await until(() => s.row === m.then, what + ': what is true afterwards', 9000); if (s.row.made) await whole(s, what); await wait(300); await shot(`do-${key}-${i}-after`); slim(what); n++;
    if (s.row.made) { await order(row(s.row), () => b(s, 'made').click(), what + ', taken apart'); await whole(s, what); }
    pick(i); await wait(120); heard.length = 0; await pull(s); await until(() => s.done, what + ' is done when it is pulled', 9000); if (row(m.row).length) await until(() => heard[0] === file(row(m.row)[0]), what + ', pulled: its first sound', 5000); n++;
    pick(i); await wait(120); if (!m.shut) for (const [q, w] of m.row.words.entries()) if (shown(q)) { must(w.say || m.row.say, `${what}: ${w.yo} can be touched but says nothing`); if (w.say) { await order([w.say], () => b(s, 'b' + q).click(), `${what}: ${w.yo}`); n++; } }
  }
}
if (does('rest')) {
for (const s of kind('grow')) { await see(s); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); must(s.live.textContent.includes(s.w.yo), s.w.yo + ' is not told'); await shot('grow-' + s.box.dataset.word); n++; }
for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
