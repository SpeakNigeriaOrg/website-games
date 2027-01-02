// The page about colours (yoruba/in-colour/): every picture is visited and worked by hand, and whatever is touched plays exactly the recordings the page says it plays, one at a time;
// a word with no recording is silent.
//   node tools/devcheck/check.mjs yoruba/in-colour tools/devcheck/plays/yoruba_in_colour.js
// @realtime
// @run yoruba/in-colour --query=check=do
// @run yoruba/in-colour --query=check=own1
// @run yoruba/in-colour --query=check=own2
// @run yoruba/in-colour --query=check=own3
// @run yoruba/in-colour --query=check=rest
// @run yoruba/in-colour --query=check=do SIZE=360x640
// @run yoruba/in-colour --query=check=own1 SIZE=360x640
// @run yoruba/in-colour --query=check=own2 SIZE=360x640
// @run yoruba/in-colour --query=check=own3 SIZE=360x640
// @run yoruba/in-colour --query=check=rest SIZE=360x640
// @run yoruba/in-colour --query=check=do SIZE=1280x760
// @run yoruba/in-colour --query=check=own1 SIZE=1280x760
// @run yoruba/in-colour --query=check=own2 SIZE=1280x760
// @run yoruba/in-colour --query=check=own3 SIZE=1280x760
// @run yoruba/in-colour --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n; // five parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.COLOURS?.ready, 'painted'); COLOURS.demo.off = true; // the pictures no longer move by themselves
 const { DATA: D, scenes } = COLOURS, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
const row = (r) => (r.say ? [r.say] : r.words.every((w) => w.say) ? r.words.map((w) => w.say) : []) /* a sentence with a word that is not recorded stays silent */, see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }, b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k); let n = 0;
/** a sentence, then each of its boards */
const boards = async (s, act, what, next = s.row) => {
  await order(row(next), act, what); must(s.row === next, what + ': another sentence is shown'); await wait(250); // the new boards are drawn
  for (const [i, w] of s.row.words.entries()) { const t = b(s, 'b' + i); if (w.say || s.row.say) await order([w.say ?? s.row.say], () => t.click(), `${what}: ${w.yo}`); else must(!t || t.hidden, `${what}: ${w.yo} can be touched but says nothing`); n++; }
  slim(what);
};

must(!$$('.tabs').length, 'small words above a picture'); for (const p of $$('main .tells p:not(.nojs)')) must(p.getBoundingClientRect().height > 10 && getComputedStyle(p).visibility === 'visible', 'hidden until a press: ' + p.textContent.slice(0, 60));
const held = (s) => { const r = b(s, 'pic').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const hushed = () => { for (const a of on) a.pause(); };
const reach = (s, id) => { const r = b(s, id).getBoundingClientRect(), box = s.box.getBoundingClientRect(); must(r.width >= 40 && r.height >= 40 && r.left >= box.left - 1 && r.right <= box.right + 1, id + ' cannot be touched'); };
// ---- the reader does a thing, and then the words are said
/** pulls the thing the way its arrow points, or rubs the night off */
const pull = async (s, far = 1) => { await see(s); const el = b(s, 'pic'), p = s.pic, k = s.k, r = s.box.getBoundingClientRect(); let [x, y] = held(s); const go = [];
  if (p.wipe) { const [cx, cy] = p.wipe(s.W, s.y); for (let i = 0; i <= 40 * far; i++) go.push([r.left + (cx + Math.cos(i * .8) * 60) * k, r.top + (cy - 56 + i * 2.9) * k]); [x, y] = go[0]; } else for (let i = 1; i <= 8; i++) go.push([x + p.pull[0] * k * far * i / 8, y + p.pull[1] * k * far * i / 8]);
  ptr(el, 'pointerdown', x, y); for (const q of go) { ptr(el, 'pointermove', ...q); await wait(12); } ptr(el, 'pointerup', ...go.at(-1)); };
const whole = async (s, what) => { await until(() => s.val('j') > .99, what + ': the boards become one word', 9000); await until(() => b(s, 'made') && !b(s, 'made').hidden, what + ': the made word is painted', 1500); must(b(s, 'made') && !b(s, 'made').hidden && b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': the word that was made'); };
for (const s of kind('moments')) {
  if (!does('do')) continue;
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
// ---- the pictures of this page's own
const one = (k, i = 0) => kind(k)[i], tap = (s, id) => { const el = b(s, id); must(el && !el.hidden, id + ' is not there'); el.click(); }, reads = (s, ...ws) => must(s.row.words.map((w) => w.yo).join(' ') === ws.join(' ').normalize('NFC'), `${s.box.dataset.scene}: it says ${s.row.words.map((w) => w.yo).join(' ')} and not ${ws.join(' ')}`), on_ = (id, k) => must(document.querySelector(`#${id} > .on`)?.dataset.k === k, `${id}: the text for ${k} is not shown`);
/** a finger on a thing, all the way */
const drag = async (s, id, dx, dy) => { const el = b(s, id), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); for (let i = 1; i <= 8; i++) { ptr(el, 'pointermove', x + dx * s.k * i / 8, y + dy * s.k * i / 8); await wait(16); } ptr(el, 'pointerup', x + dx * s.k, y + dy * s.k); await wait(60); };
if (does('own1')) {
  { const s = one('pick'); await see(s); const { things, colours } = D.pick; s.my = false; for (const [k, w] of things) { tap(s, 't-' + k); for (const [i, [en, c, note]] of colours.entries()) { reach(s, 'h-' + i); tap(s, 'h-' + i); must(s.row.words[0].yo === w.yo && s.row.words[1].yo === c.yo && s.row.en.includes(en) && s.note === note, `${en} ${w.en}: the wrong words`); n++; } slim(k); } await shot('pick-blue'); must(!b(s, 'b2') || b(s, 'b2').hidden, 'mi is there before it is asked for'); await order([D.pick.my.say], () => tap(s, 'mine'), 'mi'); must(s.row.en.startsWith('my ') && !s.blank(2), 'it is not mine'); tap(s, 't-cloth'); tap(s, 'h-0'); reads(s, 'aṣọ pupa mi'); await shot('pick-my-red-cloth'); hushed(); }
  { const s = one('dye'); await see(s); for (const [i, [en, key]] of D.pots.entries()) { tap(s, 'p-' + i); await until(() => s.i === i, en, 4000); await wait(360); reads(s, D.rows[key].words.map((w) => w.yo).join(' ')); on_('dye-tells', key); if (i % 4 === 0) await shot('dye-' + i); n++; } hushed(); tap(s, 'p-0'); await wait(1900); await drag(s, 'cloth', (s.X(4) - s.X(0)), 0); must(s.i === 4, 'the cloth is not pulled to the red pot'); hushed(); }
  { const s = one('ripen'); await see(s); for (const [i, k] of ['green', 'ripe', 'soft', 'rotten'].entries()) { if (i) await drag(s, 'pull', (s.X(s.stops[i]) - s.X(s.stops[i - 1])), 0); await wait(420); must(s.i === i, 'the plantain is not ' + k); on_('ripe-tells', k); await shot('ripen-' + k); n++; } hushed(); }
  { const s = one('bowl'); await see(s); for (const k of ['baby', 'cloth']) { tap(s, k); await until(() => s.row === D.bowl[k], 'camwood on the ' + k, 6000); on_('bowl-tells', k); await wait(200); await shot('bowl-' + k); slim(k); n++; } must(s.val('baby') > .99 && s.val('cloth') > .99, 'the red does not stay'); }
  for (const s of kind('open')) { await see(s); const k = s.box.dataset.key; tap(s, 'o'); await wait(1500); must(s.live.textContent.startsWith(D.spoil[k].all), k + ' is not let in'); await shot('open-' + k); tap(s, 'o'); await wait(1500); n++; }
}
if (does('own2')) {
  { const s = one('birds'); await see(s); const H = ['camwood', 'chalk', 'indigo']; for (const [i, x] of D.birds.entries()) { s.pick(i); const good = H.indexOf(x.home), bad = (good + 1) % 3; tap(s, 'h-' + bad); await until(() => s.note, x.key + ' at the wrong house', 4000); await shot('birds-wrong-' + i); await wait(950); must(!s.home.has(i) && s.blank(3), 'the wrong house is taken'); if (i === 1) { const [X, Y] = s.at(i); await drag(s, 'k-1', s.X(good) - X, s.y - 60 - Y); } else tap(s, 'h-' + good); await until(() => s.home.has(i), x.key + ' is at home', 4000); reads(s, x.row.words.map((w) => w.yo).join(' ')); must(!s.blank(3), 'the seller has no name'); await shot('birds-' + i); await wait(2200); n++; } hushed(); }
  { const s = one('song'); await see(s); for (const i of [1, 2, 0]) { tap(s, 'sing'); await wait(300); if (i === 1) await shot('song-hop'); await until(() => s.i === i, 'the next line', 3000); reads(s, D.song[i].words.map((w) => w.yo).join(' ')); await shot('song-' + i); n++; } hushed(); }
  { const s = one('vat'), says = document.getElementById('vat-says'); await see(s); await shot('vat-0'); for (let i = 1; i <= 8; i++) { if (i === 1) await drag(s, 'dip', 0, 120); else tap(s, 'dip'); await wait(800); must(s.under, 'the cloth is not under'); if (i === 1) { await shot('vat-under'); await drag(s, 'dip', 0, -120); } else tap(s, 'dip'); await wait(1000); if (i === 1 || i === 5) await shot('vat-green-' + i); await wait(3100); must(s.n === i && s.val('air') === 1, `dip ${i} is not done`); must(s.blank(1) === i < 4, `dip ${i}: the word comes at the wrong time`); if (i === 4) reads(s, 'aṣọ dúdú'); if (i > 4) reads(s, 'Ó ti dúdú sí i'); if (i % 4 === 0 || i === 1) await shot('vat-' + i); n++; } must(says.textContent.startsWith('Eight'), 'eight dips are not counted'); tap(s, 'dip'); await wait(200); must(s.n === 0, 'there is no new cloth'); reads(s, 'aṣọ funfun'); hushed(); }
}
if (does('own3')) {
  for (const k of ['palace']) { const s = one(k); await see(s); tap(s, 'walk'); for (const q of [1, 2, 3]) { await wait(1750); await shot(`${k}-${q}`); } must(s.val('u') > .99 && s.live.textContent, k + ' does not end'); slim(k); n++; }
  { const s = one('wear'); await see(s); for (const i of [1, 2, 0]) { reach(s, 'c-' + i); await order(row(D.wear[i].row), () => tap(s, 'c-' + i), 'the cloth ' + D.wear[i].key); await wait(900); if (i === 1) await shot('wear-half'); await wait(1200); reads(s, D.wear[i].row.words.map((w) => w.yo).join(' ')); on_('wear-tells', D.wear[i].key); await shot('wear-' + D.wear[i].key); n++; } hushed(); }
  { const s = one('family'), seen = { dúdú: 0, pupa: 0 }; await see(s); for (let i = 0; i < 6; i++) { reach(s, 'p-' + i); tap(s, 'p-' + i); await wait(650); seen[s.row.words[0].yo.normalize('NFC')]++; if (i % 2) await shot('family-' + i); n++; } must(seen['dúdú'.normalize('NFC')] >= 3 && seen.pupa >= 3, 'the family is not half and half'); hushed(); }
}
if (does('rest')) {
// ---- words that grow
for (const s of kind('grow')) { await see(s); must(s.old.length && s.w.keep.length === s.new.length, s.w.yo + ' has letters from nowhere'); must(s.wide * s.z <= s.W && s.out.w * s.z <= s.W, s.w.yo + ' is wider than its picture'); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); must(s.live.textContent.includes(s.w.yo), s.w.yo + ' is not said'); await shot('grow-' + s.box.dataset.word); n++; }
// ---- six red things
{ const s = kind('cold')[0]; await see(s); for (let i = 0; i < D.coldOrder.length; i++) { const want = s.want, c = D.cold[want], wrong = s.keys.find((k) => k !== want); must(!s.right && s.next.hidden, 'the round does not begin at the beginning'); reach(s, 'p-' + want); heard.length = 0;
  b(s, 'p-' + wrong).click(); await wait(80); must(!s.right && s.says.textContent.startsWith('No') && s.says.textContent.includes(D.cold[wrong].yo), 'the wrong thing is taken'); if (!i) await shot('practice-wrong');
  b(s, 'p-' + want).click(); await wait(80); must(s.right && s.says.textContent.startsWith('Yes') && !s.next.hidden, c.en + ' is not taken'); if (!i) await shot('practice-right'); s.next.click(); await wait(80); slim(c.en); n++; } must(s.i === 0, 'it does not begin again'); hushed(); }
for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
