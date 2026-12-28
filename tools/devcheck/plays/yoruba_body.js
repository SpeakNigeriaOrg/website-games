// The page of the parts of the body (yoruba/body/): the wall, the chart and list of names, and everything the reader does in his day: each thing is done with one touch and by pulling, and the words must come after it. Whatever is touched plays exactly the recordings
// the page says it plays, one at a time; a word with no recording is silent; every touchable place can be reached; nothing scrolls sideways.
//   node tools/devcheck/check.mjs yoruba/body tools/devcheck/plays/yoruba_body.js
// @realtime
// @run yoruba/body --query=check=wall
// @run yoruba/body --query=check=wall SIZE=360x640
// @run yoruba/body --query=check=wall SIZE=1280x760
// @run yoruba/body --query=check=do1
// @run yoruba/body --query=check=do2
// @run yoruba/body --query=check=do3
// @run yoruba/body --query=check=do1 SIZE=360x640
// @run yoruba/body --query=check=do2 SIZE=360x640
// @run yoruba/body --query=check=do3 SIZE=360x640
// @run yoruba/body --query=check=do1 SIZE=1280x760
// @run yoruba/body --query=check=do2 SIZE=1280x760
// @run yoruba/body --query=check=do3 SIZE=1280x760
// @run yoruba/body --query=check=rest
// @run yoruba/body --query=check=rest SIZE=360x640
// @run yoruba/body --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { day: 'do1', help: 'do1', there: 'do1', feel: 'do3', meet: 'do3' }; // five parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.BODY?.ready, 'painted'); const { DATA: D, scenes } = BODY, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one
const real = new Set();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') for (const a of [w.audio, ...w.syllables.map((s) => s.audio)]) if (a) real.add(name(a));
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(name(e.audio));
for (const [k, s] of [...Object.entries(D.say), ...Object.entries(D.words)]) { must(real.has(name(s.audio)), k + ' is not a recording that may be played'); must(!stand.includes(name(s.audio)), k + ' is a joined stand-in'); }
// ---- listen
const heard = [], on = new Set(), start = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () { heard.push(name(this.dataset.key ? D.say[this.dataset.key].audio : this.src)); on.add(this); return start.call(this); };
const file = (k) => name((D.say[k] ?? D.words[k]).audio);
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
// ---- the wall and the list of names
const met = new Set(), wall = document.querySelector('.wall'), lab = (c) => wall.querySelector('.label.' + c), rest = async () => { await until(() => !PAGE.moving, 'the boy stands still', 5000); };
/** every place that is open in a view: a finger must reach it, its word must sound (or stay silent when it is not recorded), and he must move */
const view = async (name, leave = []) => {
  must(PAGE.near === name, `the view is ${PAGE.near}, not ${name}`); window.scrollTo(0, 0); await rest();
  for (const t of $$('.wall [data-n]').filter((x) => !x.hidden && !leave.includes(x.dataset.w))) {
    const w = t.dataset.w, r = t.getBoundingClientRect(), y = r.top + r.height / 2, hit = document.elementFromPoint(r.left + r.width / 2, y); must(r.width >= 40 && r.height >= 24, `${name || 'far'}: ${w} is too small to touch, ${Math.round(r.width)} by ${Math.round(r.height)}`);
    if (y < innerHeight) must(hit?.dataset?.w === w || hit?.closest('.first'), `${name || 'far'}: ${w} is covered by ${hit?.dataset?.w ?? hit?.className}`);
    await order(D.words[w] ? [w] : [], () => t.click(), 'the wall: ' + w); await until(() => PAGE.moving, w + ' moves him', 400); met.add(w); n++; await wait(620); await shot(`wall-${name || 'far'}-${t.dataset.n}`);
  }
};
const near = async (w, name) => { wall.querySelector(`[data-n=${w}]`).click(); await until(() => PAGE.near === name, `${w} brings you closer`, 4000); await rest(); }, back = async (name) => { lab('back').click(); must(PAGE.near === name, 'back leads to ' + PAGE.near); await rest(); };
if (does('wall')) {
await view(false); await order(['body'], () => lab('all').click(), 'all of him'); met.add('body'); await rest();
await near('head', 'face'); await view('face', ['shoulder', 'mouth']); await near('mouth', 'mouth'); met.add('mouth'); await view('mouth', ['nose']); await back('face'); await back(false);
await near('hand', 'hand'); await view('hand', ['arm']); await back(false); lab('turn').click(); await rest(); await view('behind'); await back(false);
for (const w of Object.keys(D.words)) must(met.has(w), w + ' is recorded but cannot be touched on the boy');
for (const a of $$('a[data-k]')) { await order([a.dataset.k], () => a.click(), 'the list: ' + a.dataset.k); must(a.textContent.includes(D.words[a.dataset.k].display), a.dataset.k + ' is written differently'); n++; }
must(new Set($$('a[data-k]').map((a) => a.dataset.k)).size === Object.keys(D.words).length, 'a recorded part is not in the list');
// ---- the chart: every label is inside the picture
for (const s of kind('chart')) {
  await see(s); const box = s.box.getBoundingClientRect(), all = $$('button', s.box).filter((x) => !x.hidden); must(all.length === 20, 'the chart has ' + all.length + ' names');
  for (const t of all) { const r = t.getBoundingClientRect(), k = t.dataset.id.replace('n-', ''); must(r.left >= box.left - 1 && r.right <= box.right + 1 && r.bottom <= box.bottom + 1, 'a label is cut off: ' + k); await order(D.words[k] ? [k] : [], () => t.click(), 'the chart: ' + k); n++; }
  await shot('chart');
}
}
// ---- his day: the reader does a thing, and then the words are said
const held = (s) => { const r = b(s, 'pic').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
/** pulls the thing the way its arrow points, or rubs the night off */
const pull = async (s, far = 1) => { await see(s); const el = b(s, 'pic'), p = s.pic, k = s.k, r = s.box.getBoundingClientRect(); let [x, y] = held(s); const go = [];
  if (p.wipe) { const [cx, cy] = p.wipe(s.W, s.y); for (let i = 0; i <= 40 * far; i++) go.push([r.left + (cx + Math.cos(i * .8) * 60) * k, r.top + (cy - 56 + i * 2.9) * k]); [x, y] = go[0]; } else for (let i = 1; i <= 8; i++) go.push([x + p.pull[0] * k * far * i / 8, y + p.pull[1] * k * far * i / 8]);
  ptr(el, 'pointerdown', x, y); for (const q of go) { ptr(el, 'pointermove', ...q); await wait(12); } ptr(el, 'pointerup', ...go.at(-1)); };
const whole = async (s, what) => { await until(() => s.val('j') > .99, what + ': the boards become one word', 9000); await until(() => b(s, 'made') && !b(s, 'made').hidden, what + ': the made word is painted', 1500); must(b(s, 'made') && !b(s, 'made').hidden && b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': the word that was made'); };
for (const s of kind('moments')) {
  if (!does(HALF[s.box.dataset.key] ?? 'do2')) continue;
  await see(s); const key = s.box.dataset.key, pick = (i) => (s.tabs[i] ? s.tabs[i].click() : s.choose(i));
  for (const i of s.list.keys()) {
    const m = s.list[i], what = `${key}, ${m.pic}`; pick(i); await wait(120); must(s.m === i && !s.done, what + ' does not begin at the beginning'); if (s.tells.length > 1) must(s.tells[i].classList.contains('on'), 'the words under the picture do not change');
    const shown = (n) => b(s, 'b' + n) && !b(s, 'b' + n).hidden; if (m.shut) must(!shown(0) && getComputedStyle(s.tells[i]).visibility === 'hidden', what + ' gives the answer away'); if (m.blank !== undefined) must(!shown(m.blank), what + ' shows the word before it is true');
    { const r = b(s, 'pic').getBoundingClientRect(); must(r.width >= 40 && r.height >= 40, what + ' is too small to take hold of'); } await shot(`do-${key}-${i}-before`);
    if (m.next !== undefined) { await order([], () => b(s, 'pic').click(), what); await until(() => s.m === m.next, what + ' leads on', 4000); pick(i); await wait(100); await pull(s); await until(() => s.m === m.next, what + ' leads on when it is pulled', 4000); n += 2; continue; }
    // not far enough: it goes back, and nothing is said
    heard.length = 0; await pull(s, .2); await wait(700); must(!s.done && !heard.length && (s.pic.wipe || s.val('u') < .02), what + ' is done after a small pull');
    if (!s.pic.wipe) { pick(i); await wait(60); } const says = [...row(m.row), ...(m.then ? row(m.then) : [])]; await order(says, () => b(s, 'pic').click(), what + ', touched'); await until(() => s.done, what + ' is done', 4000); must(!m.then || s.row === m.then, what + ': what is true afterwards is not shown'); if (m.row.made) await whole(s, what); await wait(300); await shot(`do-${key}-${i}-after`); slim(what); n++;
    if (m.row.made) { await order(row(m.row), () => b(s, 'made').click(), what + ', taken apart'); await whole(s, what); }
    pick(i); await wait(120); heard.length = 0; await pull(s); await until(() => s.done, what + ' is done when it is pulled', 5000); if (row(m.row).length) await until(() => heard[0] === file(row(m.row)[0]), what + ', pulled: its first sound', 5000); n++;
    pick(i); await wait(120); if (!m.shut) for (const [q, w] of m.row.words.entries()) if (shown(q)) { must(w.say || m.row.say, `${what}: ${w.yo} can be touched but says nothing`); if (w.say) { await order([w.say], () => b(s, 'b' + q).click(), `${what}: ${w.yo}`); n++; } }
  }
  if (key === 'day') { pick(1); await wait(100); await order(row(s.list[1].row), () => b(s, 'pic').click(), 'the rain'); await order(row(s.list[1].row), () => b(s, 'pic').click(), 'the sun again'); must(!s.done, 'the cloud does not go away'); }
}
if (does('rest')) {
for (const s of kind('birds')) { await see(s); for (const i of [0, 1, 2]) { b(s, 'b' + i).click(); await wait(1200); must(s.fly[i] === 1 && s.line === i, 'a bird stays where it is'); await order([], () => b(s, 'b' + i).click(), 'a bird'); await wait(1150); }
  const to = async (i, house) => { const el = b(s, 'b' + i), r = el.getBoundingClientRect(), q = s.box.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, X = q.left + s.at(house)[0] * s.k, Y = q.top + 150 * s.k; ptr(el, 'pointerdown', x, y); for (let k = 1; k <= 8; k++) { ptr(el, 'pointermove', x + (X - x) * k / 8, y + (Y - y) * k / 8); await wait(12); } ptr(el, 'pointerup', X, Y); await wait(1200); };
  await to(0, 2); must(!s.fly[0], 'the white bird stays at the camwood'); for (const i of [0, 1, 2]) { await to(i, i); must(s.fly[i] === 1, 'a bird is not let in at its own house'); } await shot('birds'); }
for (const s of kind('find')) { await see(s); const says = document.getElementById('find-says'), next = document.getElementById('find-next');
  for (const [i, want] of s.order.entries()) { must(s.want === want && !s.row.words.some((w) => w.en) && !s.row.en, 'the English is there too early'); const wrong = s.order[(i + 1) % 4]; await order([], () => b(s, wrong).click(), 'the wrong place'); must(!s.right && says.textContent.includes(D.find[wrong].place) && next.hidden, 'the wrong place is taken for the right one'); await wait(300);
    await order(row(D.find[want]), () => b(s, want).click(), 'the shoes, ' + want); must(s.right && says.textContent.includes(D.find[want].en) && s.row.words.every((w) => w.en), 'the right place is not seen'); await wait(500); await shot('find-' + want); n++; next.click(); await wait(150); } }
for (const s of kind('land')) { await see(s); for (const k of Object.keys(D.land)) { if (D.land[k].made) { await order(row(D.land[k]), () => b(s, k).click(), 'the land: ' + k); await whole(s, k); n++; } else await boards(s, () => b(s, k).click(), 'the land: ' + k, D.land[k]); must($$('#land-tells > div.on').length === 1, 'the land does not say one thing'); } await shot('land'); }
for (const s of kind('shoes')) { await see(s); for (const k of ['door', 'plate', 'bed', 'table']) { await boards(s, () => b(s, k).click(), 'his shoes: ' + k, D.shoes[k]); must($$('#shoes-tells > div.on').length === 1 && $$('#shoes-tells > div.on')[0].dataset.k === k, 'the wrong words under the shoes'); await shot('shoes-' + k); } }
for (const s of kind('elder')) { await see(s); for (const i of [0, 1, 2]) { const was = s.i; await order([], () => b(s, i % 2 ? 'hers' : 'his').click(), 'the inside'); must(s.i !== was, 'the inside does not change'); await wait(550); await shot('elder-' + s.moods[s.i]); } }
for (const s of kind('hurt')) for (const k of Object.keys(D.hurt)) {
  await see(s); b(s, k).scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(60); const r = b(s, k).getBoundingClientRect(), at = [r.left + r.width / 2, r.top + r.height / 2];
  if (k !== s.key) { await __touch([at]); await until(() => s.key === k, `a finger on the ${k} (it chose ${s.key})`, 1500); await wait(700); } await boards(s, () => b(s, k).click(), 'it hurts: ' + k, D.hurt[k]); await shot('hurt-' + k);
}
// ---- cloths, and the planks that open for a person
for (const s of kind('seam')) {
  await see(s); await order(s.w.say ? [s.w.say] : [], () => b(s, 'c').click(), s.w.yo); await until(() => b(s, 'o0') && !b(s, 'o0').hidden, 'what is under ' + s.w.yo); const out = s.box.closest('.cloths').nextElementSibling;
  for (const [i, p] of s.w.of.entries()) { await order(p.say ? [p.say] : [], () => b(s, 'o' + i).click(), `${s.w.yo}: ${p.yo}`); must(p.note ? out.textContent === p.note : out.textContent.startsWith(p.yo), p.yo + ' is not explained'); n++; } s.down();
}
for (const s of kind('verb')) { await see(s); for (const i of [0, 1]) { await order([D.verb.who[i].say], () => b(s, 'w' + i).click(), 'help ' + D.verb.who[i].en); await wait(900); await shot('verb-' + i); } }
for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
