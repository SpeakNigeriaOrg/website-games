// The page of the feelings (yoruba/feelings/): the wall where she has each feeling, the four guests, the basins on her head, the sentence that turns round, the pictures in which the
// reader does what the words say, by one touch and by pulling, and the words that grow out of older ones. Every picture fits on one screen with its words, and does its thing once by
// itself without a sound. Whatever is touched plays exactly the recordings the page says it plays, one at a time; a sentence with a silent word in it is never read out in pieces.
//   node tools/devcheck/check.mjs yoruba/feelings tools/devcheck/plays/yoruba_feelings.js
// @realtime
// @run yoruba/feelings --query=check=top
// @run yoruba/feelings --query=check=do1
// @run yoruba/feelings --query=check=do2
// @run yoruba/feelings --query=check=do3
// @run yoruba/feelings --query=check=do4
// @run yoruba/feelings --query=check=do5
// @run yoruba/feelings --query=check=rest
// @run yoruba/feelings --query=check=top SIZE=360x640
// @run yoruba/feelings --query=check=do1 SIZE=360x640
// @run yoruba/feelings --query=check=do2 SIZE=360x640
// @run yoruba/feelings --query=check=do3 SIZE=360x640
// @run yoruba/feelings --query=check=do4 SIZE=360x640
// @run yoruba/feelings --query=check=do5 SIZE=360x640
// @run yoruba/feelings --query=check=rest SIZE=360x640
// @run yoruba/feelings --query=check=top SIZE=1280x760
// @run yoruba/feelings --query=check=do1 SIZE=1280x760
// @run yoruba/feelings --query=check=do2 SIZE=1280x760
// @run yoruba/feelings --query=check=do3 SIZE=1280x760
// @run yoruba/feelings --query=check=do4 SIZE=1280x760
// @run yoruba/feelings --query=check=do5 SIZE=1280x760
// @run yoruba/feelings --query=check=rest SIZE=1280x760
// @run yoruba/feelings --query=check=demo
// @run yoruba/feelings --query=check=demo SIZE=360x640
// @run yoruba/feelings --query=check=demo SIZE=390x664
// @run yoruba/feelings --query=check=demo SIZE=1280x760
// @run yoruba/feelings --query=check=demo SIZE=1280x640
// @run yoruba/feelings --query=check=demo SIZE=1920x950
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { ask: 'do4', bored: 'do4', inside: 'do1', done: 'do1', laugh: 'do2', chest: 'do1', hide: 'do4', calm: 'do4', say: 'do2', sorry: 'do3', quarrel: 'do5', love: 'do3' }; // eight parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.FEELINGS?.ready, 'painted'); if (part !== 'demo') FEELINGS.demo.off = true; const { DATA: D, scenes } = FEELINGS, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one
const real = new Set();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') for (const a of [w.audio, ...w.syllables.map((s) => s.audio)]) if (a) real.add(name(a));
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(name(e.audio));
for (const e of (await (await fetch('../../content/spoken.json')).json()).sentences) real.add(name(e.audio)); // read by volunteers
for (const k of Object.keys(D.say)) must(/^(kit|ex|slr|cut):/.test(k), k + ' may not be played in a lesson');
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
if (does('top')) {
  for (const s of kind('mirror')) { await see(s); window.scrollTo(0, 0); await wait(100); const box = s.box.getBoundingClientRect(), all = s.names.map((k) => b(s, 'f-' + k).getBoundingClientRect());
    all.forEach((r, i) => { must(r.width >= 40 && r.height >= 40, s.names[i] + ' is too small to touch'); must(r.left >= box.left - 1 && r.right <= box.right + 1, s.names[i] + ' is cut off'); all.forEach((q, j) => must(j <= i || r.right <= q.left || q.right <= r.left || r.bottom <= q.top + 8 || q.bottom <= r.top + 8, `${s.names[i]} lies on ${s.names[j]}`)); });
    for (const k of s.names) { const f = D.feel[k]; await order(f.say ? [f.say] : [], () => b(s, 'f-' + k).click(), 'the wall: ' + k); must(s.f === k && s.live.textContent.startsWith(f.yo), k + ' is not said'); await wait(300); if (f.say) await order([f.say], () => b(s, 'word').click(), 'the word: ' + k); else must(!b(s, 'word') || b(s, 'word').hidden, k + ' offers a sound that it has not got'); await shot('wall-' + k); n++; } }
  for (const s of kind('visit')) { await see(s); await wait(700); s.quiet = true; await s.give(null); s.quiet = false; for (const k of Object.keys(D.visit)) { for (const who of ['me', 'him']) { await wait(400); const r = D.visit[k][who]; await order(row(r), () => b(s, 'g-' + k).click(), `${k} on ${who}`); must(s.at?.who === who && s.at.k === k && s.row === r, k + ' is on the wrong person'); await wait(400); await shot(`visit-${k}-${who}`); n++; } await wait(300); b(s, 'g-' + k).click(); await wait(300); must(!s.at, k + ' does not go home'); }
    // pulled onto a person, and let go in the air
    for (const [k, who] of [['cold', 'him'], ['hunger', 'me']]) { await wait(700); const el = b(s, 'g-' + k), [x, y] = s.home(k); heard.length = 0; await drag(el, (s.px[who] - x) * s.k, 130 * s.k); must(s.at?.k === k && s.at.who === who, `${k} pulled onto ${who}: ${JSON.stringify(s.at)}`); if (row(D.visit[k][who]).length) await until(() => heard[0] === file(row(D.visit[k][who])[0]), k + ', pulled: its first sound', 5000); } await wait(700); await drag(b(s, 'g-hunger'), 0, -190 * s.k); must(!s.at, 'hunger stays when it is pulled away'); }
}
if (does('demo')) { // by themselves, silently; and on a phone the picture and its words are on the screen together
  const room = innerHeight - document.querySelector('.where').offsetHeight, name_ = (s) => s.box.dataset.key ?? s.box.dataset.word ?? s.box.dataset.scene;
  { const [s] = kind('mirror'); must(s.box.getBoundingClientRect().bottom + scrollY <= innerHeight, 'the first picture is cut off when the page opens'); } const bad = []; // the picture, its sentence and the words about it; the name above them may already be out of sight
  for (const s of scenes) { const k = s.box.dataset.scene, h = Math.round((innerWidth < 760 && (s.box.closest('.one')?.querySelector('.moments') ?? s.box.closest('.grown')) || s.box).getBoundingClientRect().height), most = k === 'mirror' ? innerHeight : room; if (h > most) bad.push(`${name_(s)}: ${h} high, and the screen has ${most}`); } must(!bad.length, bad.join('; '));
  for (const s of scenes) { const k = s.box.dataset.scene; heard.length = 0; await see(s); await until(() => (k === 'mirror' ? s.f : k === 'visit' ? s.at : k === 'load' ? s.n === 3 : k === 'far' ? s.at === D.far.length - 1 : k === 'turn' ? s.s === 2 : k === 'grow' ? s.far === 1 : s.done), name_(s) + ' does nothing by itself', 20000); must(!heard.length, name_(s) + ' makes a sound by itself'); n++; }
}
// ---- his day: the reader does a thing, and then the words are said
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
    heard.length = 0; await pull(s, .2); await wait(700); must(!s.done && !heard.length && (s.pic.wipe || s.val('u') < .02), what + ' is done after a small pull');
    if (!s.pic.wipe) { pick(i); await wait(60); } const says = [...row(m.row), ...(m.then ? row(m.then) : [])]; await order(says, () => b(s, 'pic').click(), what + ', touched'); await until(() => s.done, what + ' is done', 4000); if (m.then) await until(() => s.row === m.then, what + ': what is true afterwards', 9000); if (m.row.made) await whole(s, what); await wait(300); await shot(`do-${key}-${i}-after`); slim(what); n++;
    if (m.row.made) { await order(row(m.row), () => b(s, 'made').click(), what + ', taken apart'); await whole(s, what); }
    pick(i); await wait(120); heard.length = 0; await pull(s); await until(() => s.done, what + ' is done when it is pulled', 5000); if (row(m.row).length) await until(() => heard[0] === file(row(m.row)[0]), what + ', pulled: its first sound', 5000); n++;
    pick(i); await wait(120); if (!m.shut) for (const [q, w] of m.row.words.entries()) if (shown(q)) { must(w.say || m.row.say, `${what}: ${w.yo} can be touched but says nothing`); if (w.say) { await order([w.say], () => b(s, 'b' + q).click(), `${what}: ${w.yo}`); n++; } }
  }
}
if (does('rest')) {
must(!document.querySelector('#loss .look, #old .look'), 'a picture to play with where somebody has died');
for (const s of kind('far')) { await see(s); await wait(700); s.at = null; for (const [i, d] of D.far.entries()) { await order(row(d.row), () => b(s, 'f' + i).click(), 'she misses ' + d.who); must(s.at === i && s.row === d.row && s.live.textContent.endsWith(d.row.en), d.who + ' is not said'); await wait(400); for (const q of d.row.words.keys()) if (b(s, 'b' + q) && !b(s, 'b' + q).hidden) await order([d.row.words[q].say ?? d.row.say], () => b(s, 'b' + q).click(), `${d.who}: ${d.row.words[q].yo}`); await shot('far-' + i); slim('far'); n++; } }
for (const s of kind('load')) { await see(s); await wait(700); s.put(0); for (const i of [1, 2, 3]) { await order(row(D.load[i]), () => b(s, 'pot').click(), i + ' basins'); must(s.n === i && s.row === D.load[i], 'the wrong number of basins'); await wait(700); await shot('load-' + i); n++; } must(b(s, 'pot').hidden, 'a fourth basin'); await order([], () => b(s, 'down').click(), 'taking them down'); must(s.n === 0, 'they stay up'); }
for (const s of kind('turn')) { await see(s); { const k = s.kind; await wait(120); must(s.box.closest('.moments').querySelector('h4') && s.s === 0, k + ' does not begin at the beginning'); await order([], () => b(s, 'turn').click(), k + ' turned'); await until(() => s.val('j') > .99, k + ' becomes one word', 6000); must(s.s === 1, k + ' is not turned'); await wait(200); await shot(`turn-${k}-1`); b(s, 'who').click(); await until(() => s.val('t') > .99, k + ' is let go', 6000); await wait(200); must(s.s === 2 && s.live.textContent.startsWith(D.turn[k][2].words[0].yo), k + ' is not let go'); await shot(`turn-${k}-2`); b(s, 'turn').click(); await until(() => s.val('v') < .01, k + ' begins again', 4000); must(s.s === 0, k + ' does not begin again'); n += 3; }
  await drag(b(s, 'turn'), -30 * s.k, 0); await wait(400); must(s.s === 0, 'a small pull turns the sentence'); await drag(b(s, 'turn'), -120 * s.k, 0); await until(() => s.s === 1 && s.val('j') > .99, 'the sentence turns when it is pulled', 6000); }
// ---- words that grow out of older ones: the beginning stays, and the new word is whole at the end
for (const s of kind('grow')) { await see(s); must(s.old.length && s.w.keep.length === s.new.length, s.w.yo + ' has letters from nowhere'); must(s.wide * s.z <= s.W && s.out.w * s.z <= s.W, s.w.yo + ' is wider than its picture'); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); must(s.live.textContent.includes(s.w.yo), s.w.yo + ' is not said'); await shot('grow-' + s.box.dataset.word); n++; }
for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
