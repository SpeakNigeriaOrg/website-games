// The page about house and home (yoruba/at-home/): the book that is carried about and the letter that turns round, eight things to find or put away, six houses, four broken things,
// Father's way home, the pictures and the words that grow. Whatever is touched plays exactly the recordings the page says it plays, one at a time; a word with no recording is silent.
//   node tools/devcheck/check.mjs yoruba/at-home tools/devcheck/plays/yoruba_at_home.js
// @realtime
// @run yoruba/at-home --query=check=top
// @run yoruba/at-home --query=check=seek
// @run yoruba/at-home --query=check=doors
// @run yoruba/at-home --query=check=broken
// @run yoruba/at-home --query=check=do1
// @run yoruba/at-home --query=check=do2
// @run yoruba/at-home --query=check=do3
// @run yoruba/at-home --query=check=rest
// @run yoruba/at-home --query=check=top SIZE=360x640
// @run yoruba/at-home --query=check=seek SIZE=360x640
// @run yoruba/at-home --query=check=doors SIZE=360x640
// @run yoruba/at-home --query=check=broken SIZE=360x640
// @run yoruba/at-home --query=check=do1 SIZE=360x640
// @run yoruba/at-home --query=check=do2 SIZE=360x640
// @run yoruba/at-home --query=check=do3 SIZE=360x640
// @run yoruba/at-home --query=check=rest SIZE=360x640
// @run yoruba/at-home --query=check=top SIZE=1280x760
// @run yoruba/at-home --query=check=seek SIZE=1280x760
// @run yoruba/at-home --query=check=doors SIZE=1280x760
// @run yoruba/at-home --query=check=broken SIZE=1280x760
// @run yoruba/at-home --query=check=do1 SIZE=1280x760
// @run yoruba/at-home --query=check=do2 SIZE=1280x760
// @run yoruba/at-home --query=check=do3 SIZE=1280x760
// @run yoruba/at-home --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { sit: 'do1', pillow: 'do1', door: 'do1', goat: 'do1', light: 'do2', phone: 'do2', sweep: 'do2', water: 'do2', cover: 'do3', shut: 'do3', mend: 'do3', key: 'do3', noise: 'do3' }; // eight parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.HOME?.ready, 'painted'); HOME.demo.off = true; // the pictures no longer move by themselves
 const { DATA: D, scenes } = HOME, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, spoken = (await (await fetch('../../content/spoken.json')).json()).sentences, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one
const real = new Set();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') for (const a of [w.audio, ...w.syllables.map((s) => s.audio)]) if (a) real.add(name(a));
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(name(e.audio));
for (const e of spoken) real.add(name(e.audio)); // sentences that volunteers recorded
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
const row = (r) => (r.say ? [r.say] : r.words.every((w) => w.say) ? r.words.map((w) => w.say) : []) /* a sentence with a word that is not recorded stays silent */, see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }, b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k); let n = 0;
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
const reach = (s, id) => { const r = b(s, id).getBoundingClientRect(), box = s.box.getBoundingClientRect(); must(r.width >= 40 && r.height >= 40 && r.left >= box.left - 1 && r.right <= box.right + 1, id + ' cannot be touched'); };
const joined = async (s, what) => { if (s.row.made) { await until(() => s.val('j') > .99 && b(s, 'made') && !b(s, 'made').hidden, what + ': the boards become the number', 9000); must(b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': another number is made'); } };
const carry = async (s, key) => { const el = b(s, 'book'), r = el.getBoundingClientRect(), box = s.box.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, [tx, ty] = s.spots[key], X = box.left + tx * s.k, Y = box.top + ty * s.k; ptr(el, 'pointerdown', x, y); for (let k = 1; k <= 10; k++) { ptr(el, 'pointermove', x + (X - x) * k / 10, y + (Y - y) * k / 10); await wait(12); } return () => ptr(el, 'pointerup', X, Y); };
const first = (r) => r.words[3].yo.normalize('NFC')[0], house = (seek) => kind('house').find((x) => !!x.seek === seek);
if (does('top')) {
  const s = house(false); await see(s); must(s.at === 'table' && s.row === D.places.table.at, 'it begins on the table');
  for (const [key, P] of Object.entries(D.places)) must(first(P.to) === 's' && 'ln'.includes(first(P.at)) && P.to.words[3].yo.normalize('NFC').slice(1) === P.at.words[3].yo.normalize('NFC').slice(1), `${P.en}: only the first letter may change`);
  for (const key of ['bed', 'under', 'box', 'chair', 'out', 'table']) { const P = D.places[key]; reach(s, 'p-' + key); hushed(); await order([...row(P.to), ...row(P.at)], () => b(s, 'p-' + key).click(), P.en); await until(() => s.row === P.at && s.val('t') > .98, `the book arrives ${P.en}`, 6000); must(s.at === key && s.row === P.at && s.val('t') > .98, `the book is not ${P.en}`); must(s.tells.find((d) => d.classList.contains('on')).textContent.includes(P.at.words[3].yo.normalize('NFC')) || key === 'bed', `the words under the house, ${P.en}`); await shot('home-' + key); slim(P.en); n++; }
  await order(row(D.places.table.at), () => b(s, 'p-table').click(), 'the place where the book is already'); hushed();
  heard.length = 0; const drop = await carry(s, 'box'); await wait(60); must(s.over === 'box' && s.row === D.places.box.to && s.val('t') < .02, 'while it is carried the letter is s'); await shot('home-carried'); hushed(); heard.length = 0; drop(); await until(() => s.row === D.places.box.at && s.at === 'box', 'it is in the box', 5000); await until(() => heard.length >= row(D.places.box.at).length, 'what is said when it is there', 9000); must(heard.join() === row(D.places.box.at).map(file).join(), 'the sentence about being in the box'); hushed(); n++;
  const el = b(s, 'book'), r = el.getBoundingClientRect(); ptr(el, 'pointerdown', r.left + 20, r.top + 20); for (const d of [10, 40, 80]) ptr(el, 'pointermove', r.left + 20, r.top + 20 - d * s.k); ptr(el, 'pointerup', r.left + 20, r.top + 20 - 80 * s.k); await until(() => s.at === 'box' && s.row === D.places.box.at && !s.drag, 'let go in the air, it goes back', 5000); hushed();
}
if (does('seek')) {
  const s = house(true); await see(s);
  for (let i = 0; i < D.seek.length; i++) { const [mode, want] = D.seek[i], P = D.places[want]; must(s.i === i && !s.right, 'the wrong round'); must(s.row.words.every((w) => !w.en) && !s.row.en, 'the English gives the answer away'); must(first(s.row) === first(P[mode]), 'the wrong boards'); await wait(750); hushed(); const wrong = Object.keys(D.places).find((k) => k !== want && k !== s.at);
    if (mode === 'at') { must(s.val('n') > .98 && (!b(s, 'book') || b(s, 'book').hidden), 'the book can be seen in the dark'); await order([], () => b(s, 'p-' + wrong).click(), 'the wrong place'); must(!s.right && s.says.textContent.startsWith('Nothing') && s.more.hidden, 'the wrong place is taken'); if (!i) await shot('seek-wrong'); await order(row(P.at), () => b(s, 'p-' + want).click(), P.en); }
    else { must(s.val('n') < .02, 'it is dark while the book has to be carried'); await order([], () => b(s, 'p-' + wrong).click(), 'the wrong place'); await until(() => s.says.textContent.startsWith('No'), 'the wrong place is refused', 4000); must(!s.right && s.more.hidden, 'the wrong place is taken'); await until(() => s.at !== wrong && s.val('p') > .98, 'the book goes back', 5000); await wait(1200); if (i < 4) await order(row(P.at), () => b(s, 'p-' + want).click(), P.en); else { heard.length = 0; const drop = await carry(s, want); must(s.row.words.every((w) => !w.en), 'the English comes too early'); drop(); await until(() => s.right && !s.more.hidden, 'carried to ' + P.en, 5000); } }
    await until(() => s.right && s.row === P.at && !s.more.hidden, `${P.en} is taken`, 5000); must(s.right && !s.more.hidden && s.row === P.at, `${P.en} is not taken`); await wait(300); await shot(`seek-${i}`); hushed(); s.more.click(); await wait(100); slim(P.en); n++; } must(s.i === 0, 'it does not begin again'); hushed();
}
if (does('doors')) {
  const s = kind('whose')[0]; await see(s); must(s.at === 'books', 'the library is open first');
  for (const [key, w] of Object.entries(D.whose)) { reach(s, 'h-' + key); await order(row(w.row), () => b(s, 'h-' + key).click(), w.en); await wait(500); must(s.at === key && s.val(key) > .98 && s.keys.filter((k) => s.val(k) > .1).length === 1, `${w.en}: one door open`); must(s.tells.find((d) => d.classList.contains('on')).dataset.k === key, `the words under ${w.en}`); await shot('whose-' + key); hushed(); slim(w.en); n++; }
  const r = kind('road')[0]; await see(r); for (const key of ['come', 'at', 'go']) { await order(row(D.road[key]), () => b(r, 's-' + key).click(), 'Father, ' + key); await until(() => r.at === key, 'Father gets there: ' + key, 5000); must(r.at === key && r.row === D.road[key], 'Father is not there: ' + key); must(r.tells.find((d) => d.classList.contains('on')).dataset.k === key, 'the words under the road: ' + key); await shot('road-' + key); hushed(); n++; }
  await wait(300); hushed(); heard.length = 0; await drag(b(r, 'dad'), (r.X(.97) - r.X(.22)) * r.k, 0); await until(() => r.at === 'at' && r.val('u') > .99, 'Father, pulled into the house', 4000); if (row(D.road.at).length) await until(() => heard.length, 'what is said when he is in', 4000); hushed(); n++;
}
if (does('broken')) { // each thing breaks when it is touched, and only that one
  const s = kind('broken')[0]; await see(s); must(s.at === 'door', 'the door is broken first'); await shot('broken-start');
  for (const key of ['cool', 'cupboard', 'chair', 'door']) { const w = D.broken[key]; reach(s, 't-' + key); hushed(); await order(row(w), () => b(s, 't-' + key).click(), w.en); await until(() => s.val(key) > .98, w.en, 4000); must(s.row === w && s.keys.filter((k) => s.val(k) > .1).length === 1, w.en + ': one thing broken'); must(s.tells.find((d) => d.classList.contains('on')).dataset.k === key, 'the words under ' + w.en); await wait(300); await shot('broken-' + key); await wait(900); /* a slow computer needs the time to take the picture */ hushed(); slim(w.en); n++; }
}
if (does('broken')) { // the addresses that other lessons use, and no letter of our own notation left in the text
  for (const id of ['part-1', 'part-2', 'part-3', 'part-4', 'part-5', 'light', 'broken', 'help', 'family', 'gecko', 'build', 'comein', 'sweep']) must(document.getElementById(id), 'no place called ' + id);
  for (const a of $$('a[href^="#"]')) must(a.hash === '#' || document.getElementById(decodeURIComponent(a.hash.slice(1))), 'a link to nowhere: ' + a.hash);
  must(!/[{}]|\[\[|\]\]/.test(document.querySelector('main').innerText), 'notation left in the text'); n++;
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
