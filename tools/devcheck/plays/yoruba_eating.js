// The page about food (yoruba/eating/): what is put in front of the boy decides the verb, he eats it, seven orders, the pictures and the cloths. Whatever is touched plays exactly
// the recordings the page says it plays, one at a time; a word with no recording is silent.
//   node tools/devcheck/check.mjs yoruba/eating tools/devcheck/plays/yoruba_eating.js
// @realtime
// @run yoruba/eating --query=check=top
// @run yoruba/eating --query=check=serve
// @run yoruba/eating --query=check=do1
// @run yoruba/eating --query=check=do2
// @run yoruba/eating --query=check=do3
// @run yoruba/eating --query=check=buy
// @run yoruba/eating --query=check=rest
// @run yoruba/eating --query=check=top SIZE=360x640
// @run yoruba/eating --query=check=serve SIZE=360x640
// @run yoruba/eating --query=check=do1 SIZE=360x640
// @run yoruba/eating --query=check=do2 SIZE=360x640
// @run yoruba/eating --query=check=do3 SIZE=360x640
// @run yoruba/eating --query=check=buy SIZE=360x640
// @run yoruba/eating --query=check=rest SIZE=360x640
// @run yoruba/eating --query=check=top SIZE=1280x760
// @run yoruba/eating --query=check=serve SIZE=1280x760
// @run yoruba/eating --query=check=do1 SIZE=1280x760
// @run yoruba/eating --query=check=do2 SIZE=1280x760
// @run yoruba/eating --query=check=do3 SIZE=1280x760
// @run yoruba/eating --query=check=buy SIZE=1280x760
// @run yoruba/eating --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { eaten: 'do1', suck: 'do1', cook: 'do1', friend: 'do1', wash: 'do2', cut: 'do2', invite: 'do2', share: 'do2', whistle: 'do2', cake: 'do2', walk: 'do3', refuse: 'do3', child: 'do3', ill: 'do3' }; // seven parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.EAT?.ready, 'painted'); EAT.demo.off = true; // the pictures no longer move by themselves
 const { DATA: D, scenes } = EAT, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one
const real = new Set();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') for (const a of [w.audio, ...w.syllables.map((s) => s.audio)]) if (a) real.add(name(a));
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(name(e.audio));
for (const e of (await (await fetch('../../content/spoken.json')).json()).sentences) real.add(name(e.audio));
// ---- and every one of them is really there, at the address that the page uses
for (const [k, s] of Object.entries(D.say)) { const r = await fetch('../../content/' + s.audio); must(r.ok && (await r.arrayBuffer()).byteLength > 1000, `${k} does not load: ${s.audio}`); } for (const a of document.querySelectorAll('a[data-say]')) must((await fetch(a.href)).ok, 'a link to a recording that does not load: ' + a.href);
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
const carry = async (s, key) => { const el = b(s, 'h-' + key), r = el.getBoundingClientRect(), box = s.box.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, [tx, ty] = s.spotAt, X = box.left + tx * s.k, Y = box.top + ty * s.k; ptr(el, 'pointerdown', x, y); for (let k = 1; k <= 8; k++) { ptr(el, 'pointermove', x + (X - x) * k / 8, y + (Y - y) * k / 8); await wait(12); } ptr(el, 'pointerup', X, Y); };
if (does('top')) {
  const s = kind('table').find((x) => !x.find); await see(s); must(s.at === 'yam', 'it begins with the yam');
  for (const [key, h] of Object.entries(D.have)) {
    reach(s, 'h-' + key); hushed(); await order(row(h.row), () => b(s, 'h-' + key).click(), h.en); must(s.at === key && s.row === h.row, `${h.en} is not in front of him`); must(s.tells.find((d) => d.classList.contains('on')).dataset.k === h.kind, `the words under the table at ${h.en}`);
    const verb = h.row.words[2].yo; must(verb === (h.kind === 'eat' ? 'jẹ' : h.kind === 'empty' ? 'jẹun' : 'mu'), `${h.en} goes with ${verb}`);
    if (key === 'empty') { await wait(1500); must(!s.val('e', 0), 'he eats from an empty plate'); } else { await until(() => s.val('e', 0) > .3, `he begins to have ${h.en}`, 6000); await shot('eat-' + key); await until(() => s.val('e', 0) >= 1, `he finishes ${h.en}`, 6000); } slim(h.en); n++;
  }
  heard.length = 0; await carry(s, 'water'); await until(() => s.at === 'water' && heard[0] === file(D.have.water.row.say), 'water, carried by a finger', 5000); hushed(); n++;
  const el = b(s, 'h-rice'), r = el.getBoundingClientRect(); heard.length = 0; ptr(el, 'pointerdown', r.left + 30, r.top + 30); ptr(el, 'pointermove', r.left + 42, r.top + 30); ptr(el, 'pointerup', r.left + 42, r.top + 30); await wait(700); must(s.at !== 'rice' && !heard.length, 'rice that was dropped again is served');
}
// ---- the food stall: every choice of every turn, and the plate has on it what was asked for
if (does('buy')) {
  const s = kind('stall')[0], ids = () => $$('button', s.box).filter((x) => !x.hidden && x.dataset.t === 'pick').map((x) => x.dataset.id); await see(s);
  for (let round = 0; round < 3; round++) { must(s.i === 0 && !Object.keys(s.got).length, 'the plate is not empty at the beginning');
    for (let i = 0; i < s.turns.length; i++) { const t = s.turns[i], what = `stall, ${t.key}`; must(s.now === t && !s.done && s.next.disabled, what + ' does not begin at the beginning'); must(s.tells[i].classList.contains('on') && s.tells.filter((d) => d.classList.contains('on')).length === 1, what + ': the words under the picture'); if (!round) await shot('buy-' + t.key);
      const keys = t.pick ? Object.keys(t.pick) : [t.key === 'food' ? 'her' : 'money']; await until(() => ids().join() === (t.pick ? keys.map((k) => 'o-' + k).join() : keys[0]), what + ': what can be touched', 3000); for (const id of ids()) reach(s, id);
      if (t.pick) { for (const k of round ? [keys[round % keys.length]] : keys) { await order([], () => b(s, 'o-' + k).click(), `${what}: ${k}`); must(s.got[t.key] === k && s.said[1] === t.pick[k][2], `${what}: ${k} is not on the plate`); must(s.live.textContent.includes(t.pick[k][2].en), k + ' is not said'); n++; } } else { await order([], () => b(s, keys[0]).click(), what); must(s.said === t.then, what + ' has no answer'); n++; }
      await until(() => s.val('p') === 1, what + ' arrives', 4000); await wait(120); for (const [r, row_] of [t.first[1], s.said[1]].entries()) for (const [q, w] of row_.words.entries()) { const el = b(s, `s${r}-${q}`); if (w.say) await order([w.say], () => el.click(), `${what}: ${w.yo}`); else must(!el || el.hidden, `${what}: ${w.yo} can be touched but says nothing`); } hushed(); if (!round) await shot(`buy-${t.key}-done`); slim(what); s.next.click(); await wait(80); } }
}
if (does('serve')) {
  const s = kind('table').find((x) => x.find); await see(s);
  for (let i = 0; i < D.find.length; i++) { const want = D.find[i], h = D.have[want]; must(s.want === want && !s.right, 'the wrong round'); must(s.row.words.every((w) => !w.en) && !s.row.en, 'the English gives the answer away'); hushed();
    const wrong = D.find.find((k) => k !== want); await order([], () => b(s, 'h-' + wrong).click(), 'the wrong food'); must(!s.right && s.says.textContent.startsWith('No') && s.more.hidden, 'the wrong food is taken'); await until(() => !s.at, 'the wrong food goes back', 4000); if (!i) await shot('serve-wrong');
    await order(row(h.row), () => b(s, 'h-' + want).click(), h.en); must(s.right && s.says.textContent.startsWith('Yes') && !s.more.hidden, `${h.en} is not taken`); if (i % 3 === 0) await shot('serve-' + want); s.more.click(); await wait(100); slim(h.en); n++; } must(s.i === 0, 'it does not begin again'); hushed();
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
