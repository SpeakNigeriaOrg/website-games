// The page about describing (yoruba/describing/): the cap that is pulled from too small to too big, the tree beside the house, the six dogs that go away when a word does not fit them, the
// pictures, the words that grow out of older ones, and the missing words. Every picture fits on one screen with its words, and each does its thing once by itself without a sound. Whatever is touched plays exactly the recordings the page says it plays; a sentence with a silent word in it is never read out in pieces.
//   node tools/devcheck/check.mjs yoruba/describing tools/devcheck/plays/yoruba_describing.js
// @realtime
// @run yoruba/describing --query=check=top
// @run yoruba/describing --query=check=do1
// @run yoruba/describing --query=check=do2
// @run yoruba/describing --query=check=do3
// @run yoruba/describing --query=check=which
// @run yoruba/describing --query=check=gate
// @run yoruba/describing --query=check=find
// @run yoruba/describing --query=check=rest
// @run yoruba/describing --query=check=demo
// @run yoruba/describing --query=check=demo SIZE=360x640
// @run yoruba/describing --query=check=demo SIZE=1280x760
// @run yoruba/describing --query=check=demo SIZE=1280x640
// @run yoruba/describing --query=check=demo SIZE=1920x950
// @run yoruba/describing --query=check=top SIZE=360x640
// @run yoruba/describing --query=check=do1 SIZE=360x640
// @run yoruba/describing --query=check=do2 SIZE=360x640
// @run yoruba/describing --query=check=do3 SIZE=360x640
// @run yoruba/describing --query=check=which SIZE=360x640
// @run yoruba/describing --query=check=gate SIZE=360x640
// @run yoruba/describing --query=check=find SIZE=360x640
// @run yoruba/describing --query=check=rest SIZE=360x640
// @run yoruba/describing --query=check=top SIZE=1280x760
// @run yoruba/describing --query=check=do1 SIZE=1280x760
// @run yoruba/describing --query=check=do2 SIZE=1280x760
// @run yoruba/describing --query=check=do3 SIZE=1280x760
// @run yoruba/describing --query=check=which SIZE=1280x760
// @run yoruba/describing --query=check=gate SIZE=1280x760
// @run yoruba/describing --query=check=find SIZE=1280x760
// @run yoruba/describing --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { like: 'do1', lost: 'do2', child: 'do2', edge: 'do2', same: 'do3', sayings: 'do3' }; // seven parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.DESCRIBING?.ready, 'painted'); if (part !== 'demo') DESCRIBING.demo.off = true; const { DATA: D, scenes } = DESCRIBING, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
const tug = async (s, dx, dy) => { const el = b(s, 'pull'), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); for (let q = 1; q <= 10; q++) { ptr(el, 'pointermove', x + dx * s.k * q / 10, y + dy * s.k * q / 10); await wait(12); } ptr(el, 'pointerup', x + dx * s.k, y + dy * s.k); };
const words = (s) => s.row.words.map((w) => w.yo).join(' ');
if (does('top')) {
  for (const [name, dir, way] of [['size', [1, 0], 130], ['pass', [0, -1], 130]]) { const [s] = kind(name), n0 = s.stops.length; await see(s); s.settle(0, 1); await wait(300); must(s.i === 0 && s.row === s.D[0], name + ' begins somewhere else');
    for (let i = 1; i <= n0; i++) { const to = i % n0; reach(s, 'pull'); heard.length = 0; b(s, 'pull').click(); await until(() => s.i === to && s.val('v') === s.stops[to], `${name}: touch ${i}`, 4000); await wait(250); must(s.row === s.D[to], name + ': other words than the picture'); must(!heard.length, name + ': a sentence with a silent word is read out in pieces'); await shot(`${name}-${to}`); slim(name); n++; }
    for (let i = 1; i < n0; i++) { const d = (s.stops[i] - s.stops[i - 1]) * way; await tug(s, dir[0] * d, dir[1] * d); await until(() => s.val('v') === s.stops[i], `${name}: pulled to ${i}`, 3000); await wait(120); must(s.i === i && s.row === s.D[i], name + ': pulled, and other words'); n++; }
    await tug(s, -dir[0] * way * 1.4, -dir[1] * way * 1.4); await until(() => s.val('v') === 0, name + ': pulled all the way back', 3000); must(s.i === 0, name + ': back at the start'); await tug(s, dir[0] * 8, dir[1] * 8); await wait(500); must(s.i === 0, 'a small pull is enough');
    for (const [i, w] of s.row.words.entries()) if (w.say) { await order([w.say], () => b(s, 'b' + i).click(), w.yo); n++; } else must(!b(s, 'b' + i) || b(s, 'b' + i).hidden, w.yo + ' can be touched but says nothing'); hushed(); await wait(200); }
}
if (does('demo')) { // by themselves, silently; and on a phone the picture and its words are on the screen together
  const room = innerHeight - document.querySelector('.where').offsetHeight;
  { const [s] = kind('size'); must(s.box.getBoundingClientRect().bottom + scrollY <= innerHeight, 'the first picture is cut off when the page opens'); } for (const s of scenes) must(s.box.offsetHeight <= (s.box.dataset.scene === 'verbs' ? innerHeight : room), `${s.box.dataset.key ?? s.box.dataset.scene}: a picture taller than the window`);
  for (const s of scenes) { const k = s.box.dataset.scene, id = s.box.dataset.key ?? s.box.dataset.word ?? k, card = s.box.closest('.moments, .grown') ?? s.box, parts = k === 'which' ? [s.box, document.getElementById('which-picks')] : [card], r = parts.map((x) => x.getBoundingClientRect()), h = Math.round(r.at(-1).bottom - r[0].top); if (innerWidth < 760) must(h <= (k === 'verbs' ? innerHeight : room), `${id}: ${h} high, and the screen has ${room}`); }
  for (const s of scenes.filter((x) => !['gate', 'verbs', 'find'].includes(x.box.dataset.scene))) { const k = s.box.dataset.scene, id = s.box.dataset.key ?? s.box.dataset.word ?? k; heard.length = 0; await see(s);
    await until(() => (k === 'which' ? s.has.length === 1 : s.stops ? s.moved === undefined && s.i === s.stops.length - 1 : k === 'grow' ? s.far === 1 : s.done), id + ' does nothing by itself', 20000); must(!heard.length, id + ' makes a sound by itself'); n++; }
}
if (does('which')) {
  const [s] = kind('which'); await see(s); const btn = (k) => s.picks.find((p) => p.dataset.a === k), here = () => s.fits().filter(Boolean).length; must(words(s) === 'Ajá'.normalize('NFC') && here() === 6, 'it does not begin with six dogs');
  for (const [k, is, many] of [['kekere', ['kekere'], 3], ['dudu', ['kekere', 'dudu'], 2], ['nla', ['dudu', 'nla'], 1], ['funfun', ['nla', 'funfun'], 2], ['nla', ['funfun'], 3], ['kekere', ['funfun', 'kekere'], 1], ['funfun', ['kekere'], 3], ['kekere', [], 6]]) { const r = btn(k).getBoundingClientRect(); must(r.height >= 44 && r.width >= 44, 'too small a word'); heard.length = 0; btn(k).click(); await until(() => s.fits().every((y, i) => s.val('d' + i) === (y ? 0 : 1)), 'the dogs have gone', 4000); must(s.has.join() === is.join() && here() === many, `${k}: ${s.has} leaves ${here()}`); must(words(s) === ['dog', ...is].map((x) => D.which[x].yo).join(' '), 'the boards: ' + words(s)); must(s.picks.every((p) => (p.getAttribute('aria-pressed') === 'true') === is.includes(p.dataset.a)), 'the buttons say something else'); const say = s.row.words.every((w) => w.say) ? row(s.row) : []; await until(() => heard.length >= say.length, 'the words are said', 9000); must(heard.join() === say.map(file).join(), 'the wrong sounds'); must(s.rows.length <= s.most, 'the boards do not fit'); await shot('which-' + is.join('-')); slim('which'); hushed(); await wait(450); n++; }
}
if (does('gate')) {
  const [s] = kind('gate'), L = s.list.length; await see(s); const seen = {};
  for (let i = 0; i < L * 2; i++) { const { q, truth: t } = s; must(s.n === i && !s.right && s.more.hidden && s.row.words.every((w) => !w.en) && !s.row.en && s.blank(q.at), 'the wrong round, or English'); (seen[q.pic] ??= new Set()).add(t); const good = s.picks.find((p) => p.dataset.ok), bad = s.picks.find((p) => !p.dataset.ok); must(good.textContent === q.rows[t].words[q.at].yo && bad.textContent !== good.textContent, 'the wrong word is the right one'); must(good.getBoundingClientRect().height >= 44, 'too small an answer');
    await order([], () => bad.click(), 'the wrong word'); must(!s.right && s.says.textContent === q.hint, 'a wrong word is taken'); const say = q.rows[t].words.every((w) => w.say) ? row(q.rows[t]) : []; await order(say, () => good.click(), 'the word for ' + q.pic); must(s.right && s.says.textContent === q.en[t] && !s.more.hidden && s.row === q.rows[t], 'the right word is not hung up'); await wait(200); await shot(`gate-${i}`); slim('gate ' + i); hushed(); s.more.click(); await wait(200); n++; }
  must(s.n === 0 && Object.values(seen).every((x) => x.size === 2), 'a picture is always the same');
}
if (does('find')) { // six bags, then six children: only the one that is described is taken
  const [s] = kind('find'); await see(s); const H0 = s.H;
  for (let i = 0; i < D.seek.length; i++) { const q = D.seek[i], things = D.find[q.kind]; must(s.i === i && !s.right && s.more.hidden && s.H === H0 && !s.row.en && s.row.words.every((w) => !w.en), 'the wrong round, or English'); await shot(`find-${i}-before`);
    for (const k of things.keys()) { reach(s, 'f-' + k); if (k === q.want) continue; await order([], () => b(s, 'f-' + k).click(), 'another one'); must(!s.right && s.says.textContent.startsWith('Not this one'), 'the wrong one is taken'); }
    const say = q.row.words.every((w) => w.say) ? row(q.row) : []; await order(say, () => b(s, 'f-' + q.want).click(), q.row.en); must(s.right && !s.more.hidden && s.row === q.row && s.says.textContent === q.row.en, 'the right one is refused'); await wait(450); await shot(`find-${i}-after`); hushed(); slim('find ' + i); s.more.click(); await wait(150); n++; }
  must(s.i === 0, 'it does not begin again'); for (const id of ['forms', 'which', 'gate', 'same', 'lost', 'missing', 'child', 'part-1', 'part-2', 'part-3', 'part-4', 'part-5', 'part-6', 'part-7']) must(document.getElementById(id), 'no place called ' + id);
  for (const a of $$('a[href^="#"]')) must(document.getElementById(decodeURIComponent(a.hash.slice(1))), 'a link to nowhere: ' + a.hash); must(!/[{}]|\[\[|\]\]/.test(document.querySelector('main').innerText), 'notation left in the text');
}
// ---- the reader does a thing, and then the words are said
/** pulls the thing the way its arrow points, or rubs the night off */
const pull = async (s, far = 1) => { await see(s); const el = b(s, 'pic'), p = s.pic, k = s.k, r = s.box.getBoundingClientRect(); let [x, y] = held(s); const go = [];
  if (p.wipe) { const [cx, cy] = p.wipe(s.W, s.y); for (let i = 0; i <= 40 * far; i++) go.push([r.left + (cx + Math.cos(i * .8) * 60) * k, r.top + (cy - 56 + i * 2.9) * k]); [x, y] = go[0]; } else for (let i = 1; i <= 8; i++) go.push([x + p.pull[0] * k * far * i / 8, y + p.pull[1] * k * far * i / 8]);
  ptr(el, 'pointerdown', x, y); for (const q of go) { ptr(el, 'pointermove', ...q); await wait(12); } ptr(el, 'pointerup', ...go.at(-1)); };
const whole = async (s, what) => { await until(() => s.val('j') > .99, what + ': the boards become one word', 9000); await until(() => b(s, 'made') && !b(s, 'made').hidden, what + ': the made word is painted', 1500); must(b(s, 'made') && !b(s, 'made').hidden && b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': the word that was made'); };
for (const s of kind('moments')) {
  if (!does(HALF[s.box.dataset.key.split('-')[0]])) continue;
  await see(s); const key = s.box.dataset.key + (s.box.dataset.i ?? ''), pick = (i) => s.choose(i);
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
// ---- words that grow out of older ones: the beginning stays, and the new word is whole at the end
for (const s of kind('grow')) { await see(s); must(s.old.length && s.w.keep.length === s.new.length, s.w.yo + ' has letters from nowhere'); must(s.wide * s.z <= s.W && s.out.w * s.z <= s.W, s.w.yo + ' is wider than its picture'); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); must(s.live.textContent.includes(s.w.yo), s.w.yo + ' is not said'); await shot('grow-' + s.box.dataset.word); n++; }
for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
