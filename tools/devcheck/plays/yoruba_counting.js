// The page about numbers (yoruba/counting/): the ring of twenty, the tens, the days, the pictures, the cloths and eight numbers to find. Whatever is touched plays exactly the
// recordings the page says it plays, one at a time; a number with no recording is silent; the cowries, the figures and the boards always say the same number.
//   node tools/devcheck/check.mjs yoruba/counting tools/devcheck/plays/yoruba_counting.js
// @realtime
// @run yoruba/counting --query=check=top
// @run yoruba/counting --query=check=tens
// @run yoruba/counting --query=check=do1
// @run yoruba/counting --query=check=do2
// @run yoruba/counting --query=check=rest
// @run yoruba/counting --query=check=top SIZE=360x640
// @run yoruba/counting --query=check=tens SIZE=360x640
// @run yoruba/counting --query=check=do1 SIZE=360x640
// @run yoruba/counting --query=check=do2 SIZE=360x640
// @run yoruba/counting --query=check=rest SIZE=360x640
// @run yoruba/counting --query=check=top SIZE=1280x760
// @run yoruba/counting --query=check=tens SIZE=1280x760
// @run yoruba/counting --query=check=do1 SIZE=1280x760
// @run yoruba/counting --query=check=do2 SIZE=1280x760
// @run yoruba/counting --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { many: 'do1', fork: 'do1', half: 'do1', dog: 'do1', gamble: 'do2', sums: 'do2', price: 'do2' }; // five parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.COUNT?.ready, 'painted'); const { DATA: D, scenes } = COUNT, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
const row = (r) => (r.say ? [r.say] : r.words.map((w) => w.say).filter(Boolean)), see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }, b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k); let n = 0;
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
if (does('top')) {
  const s = kind('ring').find((x) => !x.find); window.scrollTo(0, 0); await wait(100); must(s.n === 16, 'it begins at sixteen');
  // every number, one step at a time: the sum on the boards is the number in the ring
  while (s.n > 1) { b(s, 'less').click(); await wait(30); } hushed();
  for (const c of D.count) { if (c.n > 1) { await order(row(c.row), () => b(s, 'more').click(), `${c.n}`); } else await order(row(c.row), () => b(s, 'middle').click(), '1'); must(s.n === c.n && s.row === c.row, `the ring shows ${s.n} and not ${c.n}`); must(s.rows.length === 1, `${c.n} does not stay on one line`); const say = s.tells.find((d) => d.classList.contains('on')).dataset.k; must(say === (c.n <= 10 ? 'one' : c.n < 15 ? 'add' : c.n < 20 ? 'take' : 'all'), `the words under the ring at ${c.n}`); if (c.n > 10 && c.n < 20) await joined(s, `${c.n}`); if ([1, 10, 13, 15, 18, 20].includes(c.n)) await shot('ring-' + c.n); slim(`${c.n}`); n++; }
  b(s, 'more').click(); must(s.n === 20, 'it goes past twenty');
  // a finger on the ring: it passes every number, silently, and does not jump at the top
  const el = b(s, 'ring'), at = (i) => { const r = s.box.getBoundingClientRect(), [x, y] = s.spotAt(i - 1); return [r.left + x * s.k, r.top + y * s.k]; }, seen = new Set(); await order(row(D.count[2].row), () => { ptr(el, 'pointerdown', ...at(3)); ptr(el, 'pointerup', ...at(3)); }, 'the third place, touched'); must(s.n === 3, 'the third place is not three'); await wait(400); hushed(); heard.length = 0;
  ptr(el, 'pointerdown', ...at(3)); for (let i = 4; i <= 20; i++) { ptr(el, 'pointermove', ...at(i)); must(s.n === i, `the finger is on ${i} and the ring says ${s.n}`); seen.add(s.n); await wait(16); } ptr(el, 'pointermove', ...at(1)); must(s.n === 20, 'it jumps from twenty to one'); must(!heard.length, 'it speaks on the way'); ptr(el, 'pointerup', ...at(1)); must(s.n === 20 && seen.size === 17, 'the finger does not pass every number'); await until(() => heard.length, 'it speaks when it is let go', 5000); hushed(); n++;
  { const r = b(s, 'middle').getBoundingClientRect(); must(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b(s, 'middle') && getComputedStyle(b(s, 'middle')).touchAction !== 'none', 'a finger cannot scroll the page from the middle of the ring'); }
}
if (does('tens')) {
  { const s = kind('tens')[0]; await see(s); while (s.n > 2) { b(s, 'less').click(); await wait(30); } hushed(); for (const [i, t] of D.tens.entries()) { if (i) await order(row(t.row), () => b(s, 'more').click(), `${(i + 2) * 10}`); must(s.n === i + 2 && s.row === t.row && s.rows.length === 1, `${(i + 2) * 10} is not shown`); await joined(s, `${(i + 2) * 10}`); await shot('tens-' + (i + 2) * 10); n++; }
    for (let i = 0; i < 5; i++) { reach(s, 'r' + i); b(s, 'r' + i).click(); await wait(60); must(s.n === 2 * i + 2 || i === 4 && s.n === 9, `ring ${i + 1} is not ${(2 * i + 2) * 10}`); } b(s, 'r2').click(); await wait(40); b(s, 'r2').click(); await wait(40); must(s.n === 5, 'a second touch does not take ten away'); hushed(); }
  { const s = kind('days')[0]; await see(s); for (const i of [0, 1, 2, 3, 4, 5]) { reach(s, 'd' + i); hushed(); await order(row(D.days[i].row), () => b(s, 'd' + i).click(), D.days[i].en); must(s.n === i && s.tells.find((d) => d.classList.contains('on')).dataset.k === String(i), D.days[i].en); await until(() => Math.abs(s.val('x') - i) < .01, 'she arrives', 4000); await shot('day-' + i); slim('days'); n++; } hushed(); }
  { const s = kind('ring').find((x) => x.find); await see(s); for (let i = 0; i < D.find.length; i++) { const f = D.find[i], pill = (k) => s.pills.querySelector(`[data-n="${k}"]`); must(s.n === f.n && !s.right, 'the wrong round'); must(!s.box.querySelector('[data-id=b0]:not([hidden])') && !s.live.textContent.includes(D.count[f.n - 1].form), 'it gives the answer away'); hushed(); const wrong = f.of.find((k) => k !== f.n); await order([], () => pill(wrong).click(), 'a wrong number'); must(!s.right && s.says.textContent.includes(`is ${wrong}`) && s.more.hidden, 'a wrong number is taken'); if (!i) await shot('find-wrong'); await order(row(D.count[f.n - 1].row), () => pill(f.n).click(), `${f.n}`); must(s.right && s.says.textContent.startsWith('Yes') && !s.more.hidden, `${f.n} is not taken`); if (i % 3 === 0) { await wait(1500); await shot('find-' + f.n); } s.more.click(); await wait(100); n++; } must(s.i === 0, 'it does not begin again'); hushed(); }
}
// ---- the reader does a thing, and then the words are said
/** pulls the thing the way its arrow points, or rubs the night off */
const pull = async (s, far = 1) => { await see(s); const el = b(s, 'pic'), p = s.pic, k = s.k, r = s.box.getBoundingClientRect(); let [x, y] = held(s); const go = [];
  if (p.wipe) { const [cx, cy] = p.wipe(s.W, s.y); for (let i = 0; i <= 40 * far; i++) go.push([r.left + (cx + Math.cos(i * .8) * 60) * k, r.top + (cy - 56 + i * 2.9) * k]); [x, y] = go[0]; } else for (let i = 1; i <= 8; i++) go.push([x + p.pull[0] * k * far * i / 8, y + p.pull[1] * k * far * i / 8]);
  ptr(el, 'pointerdown', x, y); for (const q of go) { ptr(el, 'pointermove', ...q); await wait(12); } ptr(el, 'pointerup', ...go.at(-1)); };
const whole = async (s, what) => { await until(() => s.val('j') > .99, what + ': the boards become one word', 9000); await until(() => b(s, 'made') && !b(s, 'made').hidden, what + ': the made word is painted', 1500); must(b(s, 'made') && !b(s, 'made').hidden && b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': the word that was made'); };
for (const s of kind('moments')) {
  if (!does(HALF[s.box.dataset.key])) continue;
  await see(s); const key = s.box.dataset.key, pick = (i) => (s.tabs[i] ? s.tabs[i].click() : s.choose(i));
  for (const i of s.list.keys()) {
    const m = s.list[i], what = `${key}, ${m.pic}`; pick(i); await wait(120); must(s.m === i && !s.done, what + ' does not begin at the beginning'); if (s.tells.length > 1) must(s.tells[i].classList.contains('on'), 'the words under the picture do not change');
    const shown = (n) => b(s, 'b' + n) && !b(s, 'b' + n).hidden; if (m.shut) must(!shown(0) && getComputedStyle(s.tells[i]).visibility === 'hidden', what + ' gives the answer away'); if (m.blank !== undefined) must(!shown(m.blank), what + ' shows the word before it is true');
    { const r = b(s, 'pic').getBoundingClientRect(); must(r.width >= 40 && r.height >= 40, what + ' is too small to take hold of'); } await shot(`do-${key}-${i}-before`);
    if (m.next !== undefined) { await order([], () => b(s, 'pic').click(), what); await until(() => s.m === m.next, what + ' leads on', 4000); pick(i); await wait(100); await pull(s); await until(() => s.m === m.next, what + ' leads on when it is pulled', 4000); n += 2; continue; }
    // not far enough: it goes back, and nothing is said
    heard.length = 0; await pull(s, .2); await wait(700); must(!s.done && !heard.length && (s.pic.wipe || s.val('u') < .02), what + ' is done after a small pull');
    if (!s.pic.wipe) { pick(i); await wait(60); } const says = [...row(m.row), ...(m.then ? row(m.then) : [])]; await order(says, () => b(s, 'pic').click(), what + ', touched'); await until(() => s.done, what + ' is done', 4000); if (m.then) await until(() => s.row === m.then, what + ': what is true afterwards', 9000); if (s.row.made) await whole(s, what); await wait(300); await shot(`do-${key}-${i}-after`); slim(what); n++;
    if (s.row.made) { await order(row(s.row), () => b(s, 'made').click(), what + ', taken apart'); await whole(s, what); }
    pick(i); await wait(120); heard.length = 0; await pull(s); await until(() => s.done, what + ' is done when it is pulled', 5000); if (row(m.row).length) await until(() => heard[0] === file(row(m.row)[0]), what + ', pulled: its first sound', 5000); n++;
    pick(i); await wait(120); if (!m.shut) for (const [q, w] of m.row.words.entries()) if (shown(q)) { must(w.say || m.row.say, `${what}: ${w.yo} can be touched but says nothing`); if (w.say) { await order([w.say], () => b(s, 'b' + q).click(), `${what}: ${w.yo}`); n++; } }
  }
}
if (does('rest')) {
// ---- cloths, and the planks that open for a person
for (const s of kind('seam')) {
  await see(s); await order(s.w.say ? [s.w.say] : [], () => b(s, 'c').click(), s.w.yo); await until(() => b(s, 'o0') && !b(s, 'o0').hidden, 'what is under ' + s.w.yo); const out = s.box.closest('.cloths').nextElementSibling;
  for (const [i, p] of s.w.of.entries()) { await order(p.say ? [p.say] : [], () => b(s, 'o' + i).click(), `${s.w.yo}: ${p.yo}`); must(p.note ? out.textContent === p.note : out.textContent.startsWith(p.yo), p.yo + ' is not explained'); n++; } s.down();
}
for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
for (const s of kind('hinge')) { await see(s); await order(s.w.of.map((p) => p.say).filter(Boolean), () => s.end(0), s.w.yo + ', slowly'); s.range.focus(); await order(s.w.say ? [s.w.say] : [], () => s.range.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })), s.w.yo + ', fast'); if (!s.w.say) await until(() => s.s === 1, s.w.yo + ' is said fast', 4000); await wait(200); must(s.live.textContent.startsWith(s.w.yo), s.w.yo + ' is not said'); await shot('hinge-' + s.w.yo); n++; }
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
