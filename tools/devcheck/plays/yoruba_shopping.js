// The page about shopping (yoruba/shopping/): the shop, the caps that are asked for, the boy who tries things on, the bargaining with its three ends, four broken things, the visit to the
// shop as a customer, the pictures and the words that grow. Whatever is touched plays exactly the recordings the page says it plays, one at a time; a sentence without a recording is silent.
//   node tools/devcheck/check.mjs yoruba/shopping tools/devcheck/plays/yoruba_shopping.js
// @realtime
// @run yoruba/shopping --query=check=top
// @run yoruba/shopping --query=check=deal
// @run yoruba/shopping --query=check=broken
// @run yoruba/shopping --query=check=quiz
// @run yoruba/shopping --query=check=do1
// @run yoruba/shopping --query=check=do2
// @run yoruba/shopping --query=check=rest
// @run yoruba/shopping --query=check=top SIZE=360x640
// @run yoruba/shopping --query=check=deal SIZE=360x640
// @run yoruba/shopping --query=check=broken SIZE=360x640
// @run yoruba/shopping --query=check=quiz SIZE=360x640
// @run yoruba/shopping --query=check=do1 SIZE=360x640
// @run yoruba/shopping --query=check=do2 SIZE=360x640
// @run yoruba/shopping --query=check=rest SIZE=360x640
// @run yoruba/shopping --query=check=top SIZE=1280x760
// @run yoruba/shopping --query=check=deal SIZE=1280x760
// @run yoruba/shopping --query=check=broken SIZE=1280x760
// @run yoruba/shopping --query=check=quiz SIZE=1280x760
// @run yoruba/shopping --query=check=do1 SIZE=1280x760
// @run yoruba/shopping --query=check=do2 SIZE=1280x760
// @run yoruba/shopping --query=check=rest SIZE=1280x760
// @run yoruba/shopping --query=check=top SIZE=1280x640
// @run yoruba/shopping --query=check=deal SIZE=1280x640
// @run yoruba/shopping --query=check=broken SIZE=1280x640
// @run yoruba/shopping --query=check=quiz SIZE=1280x640
// @run yoruba/shopping --query=check=do1 SIZE=1280x640
// @run yoruba/shopping --query=check=do2 SIZE=1280x640
// @run yoruba/shopping --query=check=rest SIZE=1280x640
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { this: 'do1', father: 'do1', fits: 'do1', each: 'do2', enough: 'do2', change: 'do2', phone: 'do2', back: 'do2' }; // parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.SHOPPING?.ready, 'painted'); SHOPPING.demo.off = true; // the pictures no longer move by themselves
 const { DATA: D, scenes } = SHOPPING, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
const lit = (s) => s.tells.find((d) => d.classList.contains('on')).dataset.k, thing = async (s, D0, name) => { await see(s); for (const key of [...s.keys.slice(1), s.keys[0]]) { const w = D0[key]; reach(s, 't-' + key); hushed(); await order(row(w), () => b(s, 't-' + key).click(), w.en); await until(() => s.val(key) > .98, w.en, 4000); must(s.at === key && s.row === w && s.keys.filter((k) => s.val(k) > .1).length === 1, w.en + ': one thing at a time'); must(lit(s) === key, 'the words under ' + w.en); await shot(`${name}-${key}`); hushed(); slim(w.en); n++; } };
if (does('top')) { // the shop, the order, the body, the broken things
  await thing(kind('shop')[0], D.shop, 'shop'); await thing(kind('suit')[0], D.suit, 'suit');
  const s = kind('order')[0], tap = (v) => s.picks.find((x) => x.dataset.v === v); await see(s);
  for (const [c, m] of [['dudu', '1'], ['dudu', '3'], ['funfun', '3'], ['funfun', '2'], ['pupa', '2'], ['pupa', '1']]) { for (const v of [c, m]) { hushed(); const next = D.order.rows[`${v === c ? c : s.c}-${v === m ? m : s.n}`]; await order(row(next), () => tap(v).click(), next.en); must(s.row === next, next.en + ': other boards'); } must(s.picks.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.dataset.v).join() === `${c},${m}`, 'which buttons are down'); const r = tap(c).getBoundingClientRect(); must(r.height >= 44 && r.width >= 44, 'a button is too small'); await wait(500); await shot(`order-${c}-${m}`); slim(next(s)); n++; }
}
function next(s) { return s.row.en; }
if (does('deal')) { // every way through the bargaining, and what it costs in the end
  const s = kind('deal')[0], go = (v) => s.picks.find((x) => !x.hidden && x.dataset.v === v); await see(s); const H0 = s.H;
  for (const [way, pays] of [[['ten'], 10], [['dear', 'offer', 'no', 'last', 'seven'], 7], [['dear', 'offer', 'no', 'last', 'walk', 'six'], 6]]) { must(s.at === 'price' && s.val('got') < .02, 'it does not begin with her price');
    for (const k of way) { const d = D.deal[k]; must(go(k) && go(k).textContent.trim(), 'no button for ' + k); must(go(k).getBoundingClientRect().height >= 44, 'the button is too small: ' + k); hushed(); await order(row(d.row), () => go(k).click(), d.row.en); must(s.at === k && s.row === d.row && s.H === H0, k + ': the boards, or the picture jumps'); must(lit(s) === (d.pay ? 'pay' : k), 'the words under ' + k); await until(() => s.val('her') === (d.pay ?? { dear: 10, offer: 10, no: 10, last: 7, walk: 6 }[k]), 'her price at ' + k, 3000); await wait(700); await shot('deal-' + k); slim(k); n++; }
    must(s.d.pay === pays && s.val('me') === pays && s.val('got') > .98, 'you pay ' + pays); go('price').click(); await wait(900); }
}
if (does('broken')) { await thing(kind('broken')[0], D.broken, 'broken');
  for (const id of ['names', 'want', 'fit', 'price', 'pay', 'good', 'no', 'customer', 'phone', 'back', 'colour', 'each']) must(document.getElementById(id), 'no place called ' + id);
  for (const a of $$('a[href^="#"]')) must(a.hash === '#' || document.getElementById(decodeURIComponent(a.hash.slice(1))), 'a link to nowhere: ' + a.hash);
  must(!/[{}]|\[\[|\]\]/.test(document.querySelector('main').innerText), 'notation left in the text'); n++; }
if (does('quiz')) { // wrong answers are refused and explained, the right one is taken, and every round leads on
  const s = kind('quiz')[0]; await see(s); const places = new Set();
  for (let i = 0; i < D.quiz.length; i++) { const q = D.quiz[i]; must(s.i === i && !s.right && s.more.hidden && s.says.textContent === q.you, 'the round begins wrongly: ' + i); must(s.picks.every((x) => !x.disabled && x.getBoundingClientRect().height >= 44), 'the buttons in round ' + i); await shot(`quiz-${i}-before`); places.add(s.picks.findIndex((x) => x.dataset.k === '0'));
    for (const k of ['1', '2']) { const x = s.picks.find((y) => y.dataset.k === k); await order([], () => x.click(), 'a wrong answer'); must(!s.right && x.disabled && s.more.hidden && s.says.textContent !== q.you, 'a wrong answer is taken: ' + i); }
    s.picks.find((x) => x.dataset.k === '0').click(); await wait(950); must(s.right && !s.more.hidden && s.says.textContent && s.val('got') > .98, 'the right answer is refused: ' + i); for (const a of s.says.querySelectorAll('[data-say]')) await order([a.dataset.say], () => a.click(), a.textContent); hushed(); await shot(`quiz-${i}-after`); slim('round ' + i); s.more.click(); await wait(150); n++; }
  must(s.i === 0 && places.size === 3, 'it does not begin again, or the right answer always stands in one place');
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
