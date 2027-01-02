// The page about family words (yoruba/family-words/): the two families, five children and a light, a bride who moves in, eight people out of three choices, the pictures, the cloths, and ten
// people to find. Whatever is touched plays exactly the recordings the page says it plays, one at a time; a word with no recording is silent; nothing scrolls sideways.
//   node tools/devcheck/check.mjs yoruba/family-words tools/devcheck/plays/yoruba_family_words.js
// @realtime
// @run yoruba/family-words --query=check=top
// @run yoruba/family-words --query=check=trees
// @run yoruba/family-words --query=check=do1
// @run yoruba/family-words --query=check=do2
// @run yoruba/family-words --query=check=rest
// @run yoruba/family-words --query=check=top SIZE=360x640
// @run yoruba/family-words --query=check=trees SIZE=360x640
// @run yoruba/family-words --query=check=do1 SIZE=360x640
// @run yoruba/family-words --query=check=do2 SIZE=360x640
// @run yoruba/family-words --query=check=rest SIZE=360x640
// @run yoruba/family-words --query=check=top SIZE=1280x760
// @run yoruba/family-words --query=check=trees SIZE=1280x760
// @run yoruba/family-words --query=check=do1 SIZE=1280x760
// @run yoruba/family-words --query=check=do2 SIZE=1280x760
// @run yoruba/family-words --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { grand: 'do1', home: 'do1', tade: 'do1', brave: 'do1', twins: 'do2', other: 'do2' }; // five parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.KIN?.ready, 'painted'); KIN.demo.off = true; const { DATA: D, scenes } = KIN, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
const row = (r) => (r.say ? [r.say] : r.words.every((w) => w.say) ? r.words.map((w) => w.say) : []), see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }, b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k); let n = 0;
/** a sentence, then each of its boards */
const boards = async (s, act, what, next = s.row) => {
  await order(row(next), act, what); must(s.row === next, what + ': another sentence is shown'); await wait(250); // the new boards are drawn
  for (const [i, w] of s.row.words.entries()) { const t = b(s, 'b' + i); if (w.say || s.row.say) await order([w.say ?? s.row.say], () => t.click(), `${what}: ${w.yo}`); else must(!t || t.hidden, `${what}: ${w.yo} can be touched but says nothing`); n++; }
  slim(what);
};

must(!$$('.tabs').length, 'small words above a picture'); for (const p of $$('main .tells p:not(.nojs)')) must(p.closest('.shut') || p.getBoundingClientRect().height > 10 && getComputedStyle(p).visibility === 'visible', 'hidden until a press: ' + p.textContent.slice(0, 60));
const held = (s) => { const r = b(s, 'pic').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const drag = async (el, dx, dy) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); for (let k = 1; k <= 8; k++) { ptr(el, 'pointermove', x + dx * k / 8, y + dy * k / 8); await wait(12); } ptr(el, 'pointerup', x + dx, y + dy); await wait(60); };
const hushed = () => { for (const a of on) a.pause(); };
const trees = Object.fromEntries(kind('tree').map((s) => [s.mode, s])), reach = (s, id) => { const r = b(s, id).getBoundingClientRect(), box = s.box.getBoundingClientRect(); must(r.width >= 40 && r.height >= 40 && r.left >= box.left - 1 && r.right <= box.right + 1, id + ' cannot be touched'); };
if (does('top')) {
  const s = trees.touch; window.scrollTo(0, 0); await wait(100);
  for (const [id, k] of Object.entries(D.kin)) { reach(s, 'k-' + id); await order(row(k.row), () => b(s, 'k-' + id).click(), k.is); must(s.at === id && s.row === k.row && (!$$('#touch-tells > div').some((d) => d.dataset.k === id) || $$('#touch-tells > div.on')[0]?.dataset.k === id), k.is + ' is not shown'); await wait(500); await shot('touch-' + id); slim(k.is); n++; }
  for (const s of kind('line')) { await see(s); const d = D[s.box.dataset.of], bride = s.bride, most = bride ? 6 : 5, name_ = s.box.dataset.of; s.move(0); await wait(100); hushed();
    for (let m = 0; m < most; m++) { if (m) { hushed(); b(s, 'mover').click(); await wait(60); } must(s.n === m, 'the light does not go on'); for (let i = 0; i < 5; i++) { const key = bride ? (i < m ? 'before' : 'after') : i < m ? 'before' : i > m ? 'after' : 'me'; await wait(40); hushed(); if (key === 'me') { await order([], () => b(s, 'c' + i).click(), 'me'); continue; } await order(row(d.rows[key]), () => b(s, 'c' + i).click(), `${name_} ${m}, child ${i}`); must(s.row === d.rows[key] && $$(`#${name_}-tells > div.on`)[0]?.dataset.k === key, 'the wrong word'); must(b(s, 'c' + i).getAttribute('aria-label').includes(d.tags[key]), 'the wrong name above the child'); n++; } await shot(`line-${name_}-${m}`); }
    // pulled by hand from one end to the other: silent on the way, and it speaks when it is let go
    s.move(0); await wait(700); hushed(); heard.length = 0; const el = b(s, 'mover'), q = el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, far = (most - 1) * s.step5 * s.k, seen = new Set(); ptr(el, 'pointerdown', x, y); for (let i = 1; i <= 30; i++) { ptr(el, 'pointermove', x + far * i / 30, y); seen.add(s.n); await wait(16); } must(!heard.length, 'it speaks on the way'); ptr(el, 'pointerup', x + far, y); must(seen.size === most && s.n === most - 1, 'it does not pass every place'); if (row(s.row).length) await until(() => heard.length, 'it speaks when it is let go', 5000); hushed(); n++; }
}
if (does('trees')) {
  { const s = trees.build, pick = (m, c) => b(s, 'n' + m + c).click(); await see(s);
    for (const id of D.build) { for (const m of [0, 1, 2]) reach(s, 'n' + m + id[m]); pick(0, id[0]); pick(1, id[1]); await order(row(D.kin[id].row), () => pick(2, id[2]), D.kin[id].is); must(s.at === id && $$('#build-tells > div.on')[0]?.dataset.k === id, D.kin[id].is + ' does not step forward'); must([0, 1, 2].every((m) => b(s, 'n' + m + id[m]).getAttribute('aria-label').endsWith('chosen')), 'the boards do not show who it is'); await wait(500); await shot('build-' + id); n++; }
    b(s, 'k-fyw').click(); must(s.at === 'fyw', 'somebody in the picture cannot be touched'); hushed(); }
  { const s = trees.find; await see(s); for (let i = 0; i < D.find.length; i++) { const want = D.find[i]; must(s.want === want && !s.right, 'the wrong round'); hushed(); const wrong = D.find[(i + 3) % D.find.length]; b(s, 'k-' + wrong).click(); must(!s.right && s.says.textContent.includes(D.kin[wrong].is) && s.more.hidden, 'a wrong person is taken'); await wait(60); await order(row(D.kin[want].row), () => b(s, 'k-' + want).click(), D.kin[want].is); must(s.right && s.says.textContent.startsWith('Yes') && !s.more.hidden, D.kin[want].is + ' is not taken'); if (i % 3 === 0) { await wait(900); await shot('find-' + want); } s.more.click(); await wait(120); n++; } must(s.i === 0, 'it does not begin again'); hushed(); }
}
// ---- the reader does a thing, and then the words are said
/** pulls the thing the way its arrow points, or rubs the night off */
const pull = async (s, far = 1) => { await see(s); const el = b(s, 'pic'), p = s.pic, k = s.k, r = s.box.getBoundingClientRect(); let [x, y] = held(s); const go = [];
  if (p.wipe) { const [cx, cy] = p.wipe(s.W, s.y); for (let i = 0; i <= 40 * far; i++) go.push([r.left + (cx + Math.cos(i * .8) * 60) * k, r.top + (cy - 56 + i * 2.9) * k]); [x, y] = go[0]; } else for (let i = 1; i <= 8; i++) go.push([x + p.pull[0] * k * far * i / 8, y + p.pull[1] * k * far * i / 8]);
  ptr(el, 'pointerdown', x, y); for (const q of go) { ptr(el, 'pointermove', ...q); await wait(12); } ptr(el, 'pointerup', ...go.at(-1)); };
const whole = async (s, what) => { await until(() => s.val('j') > .99, what + ': the boards become one word', 9000); await until(() => b(s, 'made') && !b(s, 'made').hidden, what + ': the made word is painted', 1500); must(b(s, 'made') && !b(s, 'made').hidden && b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': the word that was made'); };
for (const s of kind('moments')) {
  if (!does(HALF[s.box.dataset.key])) continue;
  await see(s); const key = s.box.dataset.key + (s.box.dataset.i ?? ''), pick = (i) => s.choose(i);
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
for (const s of kind('grow')) { await see(s); must(s.old.length && s.w.keep.length === s.new.length, s.w.yo + ' has letters from nowhere'); must(s.wide * s.z <= s.W && s.out.w * s.z <= s.W, s.w.yo + ' is wider than its picture'); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); must(s.live.textContent.includes(s.w.yo), s.w.yo + ' is not said'); await shot('grow-' + s.box.dataset.word); n++; }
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
