// The page about animals (yoruba/creatures/): four animals and three places, where some of them turn into another animal and the boards come together to its name, the pictures, the cloths and six
// names that are new. Whatever is touched plays exactly the recordings the page says it plays, one at a time; a word with no recording is silent.
//   node tools/devcheck/check.mjs yoruba/creatures tools/devcheck/plays/yoruba_creatures.js
// @realtime
// @run yoruba/creatures --query=check=top
// @run yoruba/creatures --query=check=do1
// @run yoruba/creatures --query=check=do2
// @run yoruba/creatures --query=check=cold
// @run yoruba/creatures --query=check=rest
// @run yoruba/creatures --query=check=top SIZE=360x640
// @run yoruba/creatures --query=check=do1 SIZE=360x640
// @run yoruba/creatures --query=check=do2 SIZE=360x640
// @run yoruba/creatures --query=check=cold SIZE=360x640
// @run yoruba/creatures --query=check=rest SIZE=360x640
// @run yoruba/creatures --query=check=top SIZE=1280x760
// @run yoruba/creatures --query=check=do1 SIZE=1280x760
// @run yoruba/creatures --query=check=do2 SIZE=1280x760
// @run yoruba/creatures --query=check=cold SIZE=1280x760
// @run yoruba/creatures --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { job: 'do1', say: 'do1', young: 'do2', sayings: 'do2', alo: 'do2' }; // five parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.CREATURES?.ready, 'painted'); const { DATA: D, scenes } = CREATURES, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
  const s = kind('places')[0], P = D.places, at = () => s.spots; window.scrollTo(0, 0); await wait(100); must(s.at === 'aja' && !s.in && s.row === P.who.aja.row, 'it begins with the dog at home');
  const told = (k) => must(s.tells.find((d) => d.classList.contains('on')).dataset.k === k, `the words under the picture: ${k}`), home = (k) => { const [x, y] = s.home(k); return Math.abs(s.val('x' + k) - x) < 1 && Math.abs(s.val('y' + k) - y) < 1; };
  /** where it has come to, what the boards say, and that everybody else is at home */
  const landed = async (k, p) => { const m = P.made[k]?.[p]; await until(() => s.at === k && s.in === p, `${k} comes to ${p}`, 5000); if (m) { must(s.row === m && s.rows.flat().length === 2, `the boards of ${m.made}`); await joined(s, m.made); told(`${k}-${p}`); must(b(s, 'k-' + k).getAttribute('aria-label').startsWith(m.made), m.made + ' has the old name'); } else { must(s.row === P.who[k].row && !s.row.made, `${k} changes at ${p}`); told('none'); must(s.note.includes('still'), 'nothing says that it is the same animal'); } await wait(550); for (const o of s.keys) if (o !== k) must(home(o), `${o} did not go home`); n++; };
  let first = true; for (const k of s.keys) for (const p of Object.keys(P.where)) { const m = P.made[k]?.[p], says = row(m ?? P.who[k].row); reach(s, 'k-' + k); reach(s, 'p-' + p); await order(row(P.who[k].row), () => b(s, 'k-' + k).click(), P.who[k].en); must(s.at === k && !s.in && s.row === P.who[k].row, k + ' is not chosen'); await wait(520); hushed();
    if (first && p === 'ile') await shot('places-chosen'); await order(says, () => b(s, 'p-' + p).click(), `${k} to ${p}`); await landed(k, p); hushed(); if (m) await shot(`places-${k}-${p}`); slim(`${k} ${p}`); first = false;
    if (m) { await order(says, () => b(s, 'made').click(), m.made + ', taken apart'); await joined(s, m.made); hushed(); } }
  // carried with a finger, one after another without a rest
  for (const [k, p] of [['aja', 'oko'], ['erin', 'omi'], ['eye', 'ile'], ['eran', 'omi'], ['aja', 'omi']]) { await until(() => home(k), k + ' is at home', 3000); const [x, y] = s.home(k), [X, Y] = at()[p]; await drag(b(s, 'k-' + k), (X - x) * s.k, (Y - y) * s.k); await landed(k, p); hushed(); }
  { await until(() => home('eran'), 'the goat is at home', 3000); await drag(b(s, 'k-eran'), 4 * s.k, -14 * s.k); await until(() => home('eran'), 'let go on the way, it goes back', 3000); must(!s.in, 'it is nowhere'); hushed(); }
  { b(s, 'k-aja').click(); b(s, 'p-oko').click(); await wait(200); b(s, 'k-erin').click(); b(s, 'p-omi').click(); await landed('erin', 'omi'); hushed(); } // another one is chosen while the first is still on its way
}
if (does('cold')) {
  const s = kind('cold')[0], next = document.getElementById('cold-next'); await see(s);
  for (let i = 0; i < D.coldOrder.length; i++) { const k = D.coldOrder[i], c = D.cold[k], wrong = D.coldOrder[(i + 2) % D.coldOrder.length]; must(s.want === k && !s.right && next.hidden, 'the wrong round'); reach(s, 'p-' + k); await order([], () => b(s, 'p-' + wrong).click(), 'the wrong picture'); must(s.says.textContent.startsWith('No') && !s.right, 'the wrong picture is taken'); must(c.of.every((p) => s.says.textContent.includes(p.en)), 'no help after a wrong picture');
    if (!i) await shot('cold-wrong'); await order(c.of.map((p) => p.say).filter(Boolean), () => b(s, 'p-' + k).click(), c.en); must(s.right && s.says.textContent.startsWith('Yes') && !next.hidden, c.en + ' is not taken'); await wait(500); await shot('cold-' + k); hushed(); next.click(); await wait(150); slim(c.en); n++; } must(s.i === 0, 'it does not begin again');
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
    heard.length = 0; await pull(s, .2); await wait(700); if (!s.pic.wipe) await until(() => s.val('u') < .02, what + ' goes back', 4000); must(!s.done && !heard.length && (s.pic.wipe || s.val('u') < .02), what + ' is done after a small pull');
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
