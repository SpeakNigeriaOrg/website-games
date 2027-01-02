// The page about verbs made of two words (yoruba/after-the-verb/): what the hungry girl gets, the twelve verbs, the pictures, the words that grow out of older ones, the four pictures to choose from
// and the list. Every picture fits on one screen with its words, and does its thing once by itself without a sound. Whatever is touched plays exactly the recordings the page says it plays;
// a sentence with a silent word in it is never read out in pieces.
//   node tools/devcheck/check.mjs yoruba/after-the-verb tools/devcheck/plays/yoruba_after_the_verb.js
// @realtime
// @run yoruba/after-the-verb --query=check=top
// @run yoruba/after-the-verb --query=check=do1
// @run yoruba/after-the-verb --query=check=do2
// @run yoruba/after-the-verb --query=check=do3
// @run yoruba/after-the-verb --query=check=rest
// @run yoruba/after-the-verb --query=check=list
// @run yoruba/after-the-verb --query=check=demo
// @run yoruba/after-the-verb --query=check=top SIZE=360x640
// @run yoruba/after-the-verb --query=check=do1 SIZE=360x640
// @run yoruba/after-the-verb --query=check=do2 SIZE=360x640
// @run yoruba/after-the-verb --query=check=do3 SIZE=360x640
// @run yoruba/after-the-verb --query=check=rest SIZE=360x640
// @run yoruba/after-the-verb --query=check=list SIZE=360x640
// @run yoruba/after-the-verb --query=check=demo SIZE=360x640
// @run yoruba/after-the-verb --query=check=top SIZE=1280x760
// @run yoruba/after-the-verb --query=check=do1 SIZE=1280x760
// @run yoruba/after-the-verb --query=check=do2 SIZE=1280x760
// @run yoruba/after-the-verb --query=check=do3 SIZE=1280x760
// @run yoruba/after-the-verb --query=check=rest SIZE=1280x760
// @run yoruba/after-the-verb --query=check=list SIZE=1280x760
// @run yoruba/after-the-verb --query=check=demo SIZE=1280x760
// @run yoruba/after-the-verb --query=check=demo SIZE=1280x640
// @run yoruba/after-the-verb --query=check=demo SIZE=1920x950
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { ask: 'do1', job: 'do1', middle: 'do2', people: 'do2', far: 'do3' }; // seven parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.READ?.ready, 'painted'); if (part !== 'demo') READ.demo.off = true; const { DATA: D, scenes } = READ, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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

must(!$$('.tabs').length, 'small words above a picture'); for (const p of $$('main .tells p:not(.nojs)')) must(p.closest('.shut') || p.getBoundingClientRect().height > 10 && getComputedStyle(p).visibility === 'visible', 'hidden until a press: ' + p.textContent.slice(0, 60));
const held = (s) => { const r = b(s, 'pic').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const drag = async (el, dx, dy) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); for (let k = 1; k <= 8; k++) { ptr(el, 'pointermove', x + dx * k / 8, y + dy * k / 8); await wait(12); } ptr(el, 'pointerup', x + dx, y + dy); await wait(60); };
const hushed = () => { for (const a of on) a.pause(); };
const reach = (s, id) => { const r = b(s, id).getBoundingClientRect(), box = s.box.getBoundingClientRect(); must(r.width >= 40 && r.height >= 40 && r.left >= box.left - 1 && r.right <= box.right + 1, id + ' cannot be touched'); };
const joined = async (s, what) => { if (s.row.made) { await until(() => s.val('j') > .99 && b(s, 'made') && !b(s, 'made').hidden, what + ': the boards become the number', 9000); must(b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': another number is made'); } };
const tug = async (s, dx, dy) => { const el = b(s, 'pull'), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); for (let q = 1; q <= 10; q++) { ptr(el, 'pointermove', x + dx * s.k * q / 10, y + dy * s.k * q / 10); await wait(12); } ptr(el, 'pointerup', x + dx * s.k, y + dy * s.k); };
const words = (s) => s.row.words.map((w) => w.yo).join(' ');
const whole_ = (r) => (r.say || r.words.every((w) => w.say) ? row(r) : []);
if (does('top')) {
  const [s] = kind('want'), F = D.food; await see(s); s.quiet = true; s.give(null); s.quiet = false; await wait(700); must(!s.at && s.row === F.none, 'she is not hungry without food'); await shot('want-none');
  for (const x of F.things) { reach(s, 't-' + x.id); await order(whole_(x.row), () => b(s, 't-' + x.id).click(), x.id); must(s.at.id === x.id && s.row === x.row, x.id + ' is not hers'); await wait(700); await shot('want-' + x.id); slim(x.id); hushed(); n++; }
  await order(whole_(F.none), () => b(s, 't-' + F.things.at(-1).id).click(), 'put back'); must(!s.at && s.row === F.none, 'she is not hungry again'); await wait(600); n++;
  const go = async (id, x, y) => { const p = s.pos[id]; await drag(b(s, 't-' + id), (x - p[0]) * s.k, (y - p[1]) * s.k); }; await go('rice', s.cx, 90); must(s.at?.id === 'rice', 'pulled to her, and it does not stay'); await wait(700); await go('yam', s.cx + 130, 60); must(s.at?.id === 'rice', 'let go beside her, and it counts'); await wait(700); await go('rice', s.cx, 200); must(!s.at, 'pulled away, and it stays'); hushed(); n += 3;
  const [d] = kind('doing'); await see(d); for (const [i, w] of D.doing.entries()) { reach(d, 'w' + i); await order(w.say ? [w.say] : [], () => b(d, 'w' + i).click(), w.yo); must(d.live.textContent.startsWith(w.yo), w.yo + ' is not said'); n++; } await wait(900); await shot('doing');
}
if (does('demo')) { // by themselves, silently; and on a phone the picture and its words are on the screen together
  const room = innerHeight - document.querySelector('.where').offsetHeight, name_ = (s) => s.box.dataset.key ?? s.box.dataset.word ?? s.box.dataset.scene;
  { const [s] = kind('want'); must(s.box.getBoundingClientRect().bottom + scrollY <= innerHeight, 'the first picture is cut off when the page opens'); } for (const s of scenes) must(s.box.offsetHeight <= (s.box.dataset.scene === 'doing' ? innerHeight : room), `${name_(s)}: a picture taller than the window`);
  if (innerWidth < 760) for (const s of scenes) { const h = Math.round((s.box.closest('.one, .grown') ?? s.box).getBoundingClientRect().height); must(h <= (s.box.dataset.scene === 'doing' ? innerHeight : room), `${name_(s)}: ${h} high, and the screen has ${room}`); }
  for (const s of scenes.filter((x) => !['doing', 'cold'].includes(x.box.dataset.scene))) { const k = s.box.dataset.scene; heard.length = 0; await see(s); await until(() => (k === 'want' ? s.at : k === 'grow' ? s.far === 1 : s.done), name_(s) + ' does nothing by itself', 20000); must(!heard.length, name_(s) + ' makes a sound by itself'); n++; }
}
if (does('list')) {
  const F = READ.FIELD, ids = F.words.map((w) => w.id).sort().join(); document.getElementById('words').scrollIntoView(); for (const how of ['verb', 'thing']) { must($$('.card', F.root[how]).map((c) => c.dataset.w).sort().join() === ids, how + ': words are missing'); F.root[how].scrollIntoView(); slim(how); await shot('field-' + how); }
  for (const how of ['verb', 'thing']) for (const w of F.words) { const c = F.card[how][w.id]; must(c.textContent.includes(w.of[0].yo) && c.textContent.includes(w.of[1].yo) && c.textContent.includes(w.en), w.yo + ': its parts are not in sight'); await order(w.say ? [w.say] : w.of.map((q) => q.say).filter(Boolean), () => c.click(), 'the card ' + w.yo); must(document.querySelector('.field .opened').textContent.includes(w.of[1].yo), w.yo + ' does not open'); n++; }
  F.show(F.words.find((w) => w.yo === 'pòwe'.normalize('NFC')), 'thing'); $$('.opened button.piece')[0].click(); await wait(900); must(document.querySelector('.field[data-by=verb] section.lit .wordlist').children.length === 7, 'the other words with pa are not found');
  const [s] = kind('cold'); await see(s); for (let i = 0; i < 8; i++) { const w = D.cold[s.want], key = s.want, wrong = s.keys.find((k) => k !== key), seen = s.all.filter((k) => b(s, 'p-' + k) && !b(s, 'p-' + k).hidden); must(s.keys.length === 4 && s.keys.includes(key) && seen.length === 4, 'not four pictures: ' + seen); await order([], () => b(s, 'p-' + wrong).click(), 'a wrong picture'); must(!s.right && s.says.textContent.includes(D.cold[wrong].en), 'a wrong picture is taken'); await order(w.say ? [w.say] : w.of.map((p) => p.say).filter(Boolean), () => b(s, 'p-' + key).click(), w.yo); must(s.right && s.says.textContent.startsWith('Yes') && !s.next.hidden, w.yo + ' is not taken'); await shot('cold-' + key); s.next.click(); await wait(200); n++; } must(!s.done.size, 'it does not begin again');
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
