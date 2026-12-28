// The page about questions (yoruba/asking/): the windows with blinds, where the hidden part must come to the front as its question word and something else must be there afterwards,
// the window of Olú, the pictures, the cloths, and the pictures to answer without English. Whatever is touched plays exactly the recordings the page says it plays; a word with none is silent.
//   node tools/devcheck/check.mjs yoruba/asking tools/devcheck/plays/yoruba_asking.js
// @realtime
// @run yoruba/asking --query=check=top
// @run yoruba/asking --query=check=do1
// @run yoruba/asking --query=check=do2
// @run yoruba/asking --query=check=do3
// @run yoruba/asking --query=check=do4
// @run yoruba/asking --query=check=gate
// @run yoruba/asking --query=check=rest
// @run yoruba/asking --query=check=top SIZE=360x640
// @run yoruba/asking --query=check=do1 SIZE=360x640
// @run yoruba/asking --query=check=do2 SIZE=360x640
// @run yoruba/asking --query=check=do3 SIZE=360x640
// @run yoruba/asking --query=check=do4 SIZE=360x640
// @run yoruba/asking --query=check=gate SIZE=360x640
// @run yoruba/asking --query=check=rest SIZE=360x640
// @run yoruba/asking --query=check=top SIZE=1280x760
// @run yoruba/asking --query=check=do1 SIZE=1280x760
// @run yoruba/asking --query=check=do2 SIZE=1280x760
// @run yoruba/asking --query=check=do3 SIZE=1280x760
// @run yoruba/asking --query=check=do4 SIZE=1280x760
// @run yoruba/asking --query=check=gate SIZE=1280x760
// @run yoruba/asking --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { who: 'do1', count: 'do2', how: 'do3', yes: 'do1', radio: 'do3', sayings: 'do4', riddles: 'do4' }; // seven parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.ASKING?.ready, 'painted'); const { DATA: D, scenes } = ASKING, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
const blind = async (s, k, dy) => { const el = b(s, 'v-' + k), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); for (let q = 1; q <= 10; q++) { ptr(el, 'pointermove', x, y + dy * s.k * q / 10); await wait(12); } ptr(el, 'pointerup', x, y + dy * s.k); };
const words = (s) => s.row.words.map((w) => w.yo).join(' '), full = (r) => (r.words.every((w) => w.say) ? row(r) : []), on1 = (s) => s.tells.find((d) => d.classList.contains('on')).dataset.k;
if (does('top')) {
  const [s, c] = kind('hide'), W = D.wall, SLOT = { who: 0, what: 2, where: 4 }, FIRST = { who: 'Ta ló', what: 'Kí ni', where: 'Níbo ni' }; await see(s); must(words(s) === 'Màmá ra aṣọ ní ọjà', 'it begins with another sentence');
  for (const [turn, k] of ['who', 'what', 'where', 'where', 'who', 'what', 'what', 'where', 'who'].entries()) { const was = W[k][s.at[k]], drag = turn % 2; for (const id of ['w-' + k, 'v-' + k]) reach(s, id);
    heard.length = 0; if (drag) await blind(s, k, 176); else b(s, 'w-' + k).click(); await until(() => s.hole === SLOT[k], k + ': its board is empty', 3000); await until(() => s.down === k && s.hole === null && s.row.words.length === 6, k + ': the question', 4000); await wait(200); must(words(s).startsWith(FIRST[k].normalize('NFC')), `${k} asks ${words(s)}`); must(!words(s).split(' ').includes(was.yo), k + ': what is hidden is still said'); must(!heard.length, 'a question with a silent word is read out in pieces'); must(on1(s) === k && s.val('v-' + k) === 1, k + ': the words under it'); must((k === 'what' ? 'rà' : 'ra').normalize('NFC') === s.row.words.find((w) => /^r/.test(w.yo)).yo, 'the verb has the wrong tune'); must(s.rows.length <= s.most, 'the boards do not fit'); await shot(`ask-${turn}-${k}`); slim(k);
    for (const [i, w] of s.row.words.entries()) if (w.say) { await order([w.say], () => b(s, 'b' + i).click(), w.yo); n++; } else must(!b(s, 'b' + i) || b(s, 'b' + i).hidden, w.yo + ' can be touched but says nothing'); hushed(); await wait(100);
    heard.length = 0; if (drag) await blind(s, k, -176); else b(s, 'w-' + k).click(); await until(() => s.down === null, k + ': the blind is up', 4000); await wait(120); const is = W[k][s.at[k]]; must(is !== was && s.row.words[SLOT[k]] === is, k + ': the same thing is there again'); must(s.row.words.length === 5 && s.row.en.includes(is.name) && on1(s) === 'all', 'the sentence does not say what is there'); const say = full(s.row); await until(() => heard.length >= say.length, 'the answer is said', 12000); must(heard.join() === say.map(file).join(), 'the answer: the wrong sounds'); await shot(`is-${turn}-${k}`); hushed(); await wait(450); n++; }
  // one blind after another without letting the first one up; and a small pull that goes back
  b(s, 'w-who').click(); await until(() => s.down === 'who' && s.hole === null, 'who', 4000); await wait(100); b(s, 'w-what').click(); await until(() => s.down === 'what' && s.hole === null && s.val('v-who') === 0, 'the other blind goes up', 5000); must(words(s).startsWith('Kí'), 'two questions at once'); b(s, 'w-what').click(); await until(() => s.down === null, 'up', 4000); hushed(); await wait(450); const row0 = s.row; await blind(s, 'who', 40); await wait(700); must(s.val('v-who') === 0 && s.row === row0 && s.down === null, 'a small pull is enough');
  await see(c); for (const i of [0, 1, 2, 3]) { heard.length = 0; b(c, 'w-olu').click(); await until(() => c.down === 'olu', 'the blind is down', 4000); await wait(150); must(c.row === D.came.ask[i % 3] && on1(c) === 'ask-' + i % 3, 'the wrong question'); must(!heard.length, 'a silent question makes a sound'); await shot('olu-ask-' + i); b(c, 'w-olu').click(); await until(() => c.down === null, 'the blind is up', 4000); const want = i % 2 ? D.came.no : D.came.sure; must(c.row === want && c.here === !(i % 2), 'the answer is not what the window shows'); const say = full(want); await until(() => heard.length >= say.length, 'the answer', 6000); must(heard.join() === say.map(file).join(), 'yes or no: the wrong sound'); await wait(200); await shot('olu-is-' + i); hushed(); await wait(300); n++; }
}
if (does('gate')) {
  const [s] = kind('gate'); await see(s); const seen = {};
  for (let i = 0; i < 10; i++) { must(s.n === i && !s.right && s.more.hidden && s.row.words.every((w) => !w.en) && !s.row.en && s.row.words[0].yo === 'Ṣé'.normalize('NFC'), 'the wrong round, or English'); (seen[s.q.pic] ??= new Set()).add(s.truth); const t = s.truth, pickOf = (y) => s.picks.find((p) => (p.dataset.a === 'yes') === y), r = pickOf(t).getBoundingClientRect(); must(r.height >= 44 && r.width >= 44, 'too small an answer');
    await order([], () => pickOf(!t).click(), 'the wrong answer'); must(!s.right && s.says.textContent.startsWith('Look'), 'a wrong answer is taken'); await order(t ? row(s.q.plain) : [], () => pickOf(t).click(), 'the answer to ' + s.q.pic); must(s.right && s.says.textContent.startsWith(t ? 'Yes' : 'No') && !s.more.hidden, 'the right answer is not taken'); must(!t || s.row === s.q.plain, 'the sentence is not shown'); await wait(200); await shot(`gate-${i}`); slim('gate ' + i); hushed(); s.more.click(); await wait(200); n++; }
  must(s.n === 0 && Object.values(seen).every((x) => x.size === 2), 'a picture is always true or never');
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
