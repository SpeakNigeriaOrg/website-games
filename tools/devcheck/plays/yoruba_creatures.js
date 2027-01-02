// The page about animals (yoruba/creatures/): the word board, the pictures with lines of their own (acts), the ones in which something is pulled, the four animals and three places, and six names
// that are new. Whatever is touched plays exactly the recordings the page says it plays, one at a time; a word with no recording is silent.
//   node tools/devcheck/check.mjs yoruba/creatures tools/devcheck/plays/yoruba_creatures.js
// @realtime
// @run yoruba/creatures --query=check=top
// @run yoruba/creatures --query=check=acts1
// @run yoruba/creatures --query=check=acts2
// @run yoruba/creatures --query=check=acts3
// @run yoruba/creatures --query=check=acts4
// @run yoruba/creatures --query=check=acts5
// @run yoruba/creatures --query=check=do1
// @run yoruba/creatures --query=check=do2
// @run yoruba/creatures --query=check=do3
// @run yoruba/creatures --query=check=cold
// @run yoruba/creatures --query=check=rest
// @run yoruba/creatures --query=check=top SIZE=360x640
// @run yoruba/creatures --query=check=acts1 SIZE=360x640
// @run yoruba/creatures --query=check=acts2 SIZE=360x640
// @run yoruba/creatures --query=check=acts3 SIZE=360x640
// @run yoruba/creatures --query=check=acts4 SIZE=360x640
// @run yoruba/creatures --query=check=acts5 SIZE=360x640
// @run yoruba/creatures --query=check=do1 SIZE=360x640
// @run yoruba/creatures --query=check=do2 SIZE=360x640
// @run yoruba/creatures --query=check=do3 SIZE=360x640
// @run yoruba/creatures --query=check=cold SIZE=360x640
// @run yoruba/creatures --query=check=rest SIZE=360x640
// @run yoruba/creatures --query=check=top SIZE=1280x760
// @run yoruba/creatures --query=check=acts1 SIZE=1280x760
// @run yoruba/creatures --query=check=acts2 SIZE=1280x760
// @run yoruba/creatures --query=check=acts3 SIZE=1280x760
// @run yoruba/creatures --query=check=acts4 SIZE=1280x760
// @run yoruba/creatures --query=check=acts5 SIZE=1280x760
// @run yoruba/creatures --query=check=do1 SIZE=1280x760
// @run yoruba/creatures --query=check=do2 SIZE=1280x760
// @run yoruba/creatures --query=check=do3 SIZE=1280x760
// @run yoruba/creatures --query=check=cold SIZE=1280x760
// @run yoruba/creatures --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { riddle: 'do1', ways: 'do1', morning: 'do2', job: 'do2', stung: 'do3', saki: 'do3', tie: 'do3' }; // parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $ = (s) => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.CREATURES?.ready, 'painted'); const { DATA: D, scenes } = CREATURES, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one
const real = new Set();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') for (const a of [w.audio, ...w.syllables.map((s) => s.audio)]) if (a) real.add(name(a));
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(name(e.audio));
for (const e of (await (await fetch('../../content/spoken.json')).json()).sentences) if (D.say['slr:' + e.id]) { real.add(name(e.audio)); must((await fetch('../../content/' + D.say['slr:' + e.id].audio, { method: 'HEAD' })).ok, e.audio + ' is not there'); }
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
const row = (r) => (r.say ? [r.say] : r.words.every((w) => w.say) ? r.words.map((w) => w.say) : [] /* with a word missing, nothing is said */), see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }, b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k); let n = 0;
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
if (does('top')) {
  const s = kind('places')[0], P = D.places, at = () => s.spots; await see(s); await wait(700); must(s.at === 'aja' && !s.in && s.row === P.who.aja.row, 'it begins with the dog at home');
  const home = (k) => { const [x, y] = s.home(k); return Math.abs(s.val('x' + k) - x) < 1 && Math.abs(s.val('y' + k) - y) < 1; };
  /** where it has come to, what the boards say, and that everybody else is at home */
  const landed = async (k, p) => { const m = P.made[k]?.[p]; await until(() => s.at === k && s.in === p, `${k} comes to ${p}`, 5000); if (m) { must(s.row === m && s.rows.flat().length === 2, `the boards of ${m.made}`); await joined(s, m.made); must(b(s, 'k-' + k).getAttribute('aria-label').startsWith(m.made), m.made + ' has the old name'); } else { must(s.row === P.who[k].row && !s.row.made, `${k} changes at ${p}`); must(s.note.includes('still'), 'nothing says that it is the same animal'); } await wait(550); for (const o of s.keys) if (o !== k) must(home(o), `${o} did not go home`); n++; };
  let first = true; for (const k of s.keys) for (const p of Object.keys(P.where)) { const m = P.made[k]?.[p], says = row(m ?? P.who[k].row); reach(s, 'k-' + k); reach(s, 'p-' + p); await order(row(P.who[k].row), () => b(s, 'k-' + k).click(), P.who[k].en); must(s.at === k && !s.in && s.row === P.who[k].row, k + ' is not chosen'); await wait(520); hushed();
    if (first && p === 'ile') await shot('places-chosen'); await order(says, () => b(s, 'p-' + p).click(), `${k} to ${p}`); await landed(k, p); hushed(); if (m) await shot(`places-${k}-${p}`); slim(`${k} ${p}`); first = false;
    if (m) { await order(says, () => b(s, 'made').click(), m.made + ', taken apart'); await joined(s, m.made); hushed(); } }
  // carried with a finger, one after another without a rest
  for (const [k, p] of [['aja', 'oko'], ['erin', 'omi'], ['eye', 'ile'], ['eran', 'omi'], ['aja', 'omi']]) { await until(() => home(k), k + ' is at home', 3000); const [x, y] = s.home(k), [X, Y] = at()[p]; await drag(b(s, 'k-' + k), (X - x) * s.k, (Y - y) * s.k); await landed(k, p); hushed(); }
  { await until(() => home('eran'), 'the goat is at home', 3000); await drag(b(s, 'k-eran'), 4 * s.k, -14 * s.k); await until(() => home('eran'), 'let go on the way, it goes back', 3000); must(!s.in, 'it is nowhere'); hushed(); }
  { b(s, 'k-aja').click(); b(s, 'p-oko').click(); await wait(200); b(s, 'k-erin').click(); b(s, 'p-omi').click(); await landed('erin', 'omi'); hushed(); } // another one is chosen while the first is still on its way
}
if (does('cold')) {
  const s = kind('cold')[0], next = document.getElementById('cold-next'); await see(s);
  for (let i = 0; i < D.coldOrder.length; i++) { const k = D.coldOrder[i], c = D.cold[k], wrong = D.coldOrder[(i + 2) % D.coldOrder.length]; must(s.want === k && !s.right && next.hidden, 'the wrong round'); reach(s, 'p-' + k); await order([], () => b(s, 'p-' + wrong).click(), 'the wrong picture'); must(s.says.textContent.startsWith('No') && !s.right, 'the wrong picture is taken'); must(c.of.every((p) => s.says.textContent.includes(p.en)), 'no help after a wrong picture');
    if (!i) await shot('cold-wrong'); await order(c.of.map((p) => p.say).filter(Boolean), () => b(s, 'p-' + k).click(), c.en); must(s.right && s.says.textContent.startsWith('Yes') && !next.hidden, c.en + ' is not taken'); await wait(500); await shot('cold-' + k); hushed(); next.click(); await wait(150); slim(c.en); n++; } must(s.i === 0, 'it does not begin again');
}
// ---- the reader does a thing, and then the words are said
/** pulls the thing the way its arrow points, or rubs the night off */
const pull = async (s, far = 1) => { await see(s); const el = b(s, 'pic'), p = s.pic, k = s.k, r = s.box.getBoundingClientRect(); let [x, y] = held(s); const go = [];
  if (p.wipe) { const [cx, cy] = p.wipe(s.W, s.y); for (let i = 0; i <= 40 * far; i++) go.push([r.left + (cx + Math.cos(i * .8) * 60) * k, r.top + (cy - 56 + i * 2.9) * k]); [x, y] = go[0]; } else for (let i = 1; i <= 8; i++) go.push([x + p.pull[0] * k * far * i / 8, y + p.pull[1] * k * far * i / 8]);
  ptr(el, 'pointerdown', x, y); for (const q of go) { ptr(el, 'pointermove', ...q); await wait(12); } ptr(el, 'pointerup', ...go.at(-1)); };
const whole = async (s, what) => { await until(() => s.val('j') > .99, what + ': the boards become one word', 9000); await until(() => b(s, 'made') && !b(s, 'made').hidden, what + ': the made word is painted', 1500); must(b(s, 'made') && !b(s, 'made').hidden && b(s, 'made').getAttribute('aria-label').startsWith(s.row.made), what + ': the word that was made'); };
for (const s of kind('moments')) {
  if (!does(HALF[s.box.dataset.key])) continue;
  await see(s); s.box.dispatchEvent(new Event('pointerdown')); /* a hand is there, so it does not show itself */ const key = s.box.dataset.key, at = +(s.box.dataset.i ?? 0), pick = (i) => s.choose(i); must(s.list.length === 1, key + ' has more than one example behind a picture');
  for (const i of s.list.keys()) {
    const m = s.list[i], what = `${key}, ${m.pic}`; pick(i); await wait(120); must(s.m === i && !s.done, what + ' does not begin at the beginning'); if (s.tells.length > 1) must(s.tells[i].classList.contains('on'), 'the words under the picture do not change');
    const shown = (n) => b(s, 'b' + n) && !b(s, 'b' + n).hidden; if (m.shut) must(!shown(0) && getComputedStyle(s.tells[i]).visibility === 'hidden', what + ' gives the answer away'); if (m.blank !== undefined) must(!shown(m.blank), what + ' shows the word before it is true');
    { const r = b(s, 'pic').getBoundingClientRect(); must(r.width >= 40 && r.height >= 40, what + ' is too small to take hold of'); } await shot(`do-${key}-${at}-before`);
    if (m.next !== undefined) { await order([], () => b(s, 'pic').click(), what); await until(() => s.m === m.next, what + ' leads on', 4000); pick(i); await wait(100); await pull(s); await until(() => s.m === m.next, what + ' leads on when it is pulled', 4000); n += 2; continue; }
    // not far enough: it goes back, and nothing is said
    heard.length = 0; await pull(s, .2); await wait(700); if (!s.pic.wipe) await until(() => s.val('u') < .02, what + ' goes back', 4000); must(!s.done && !heard.length && (s.pic.wipe || s.val('u') < .02), what + ' is done after a small pull');
    if (!s.pic.wipe) { pick(i); await wait(60); } const says = [...row(m.row), ...(m.then ? row(m.then) : [])]; await order(says, () => b(s, 'pic').click(), what + ', touched'); await until(() => s.done, what + ' is done', 4000); if (m.then) await until(() => s.row === m.then, what + ': what is true afterwards', 9000); if (s.row.made) await whole(s, what); await wait(300); await shot(`do-${key}-${at}-after`); slim(what); n++;
    if (s.row.made) { await order(row(s.row), () => b(s, 'made').click(), what + ', taken apart'); await whole(s, what); }
    pick(i); await wait(120); heard.length = 0; await pull(s); await until(() => s.done, what + ' is done when it is pulled', 5000); if (row(m.row).length) await until(() => heard[0] === file(row(m.row)[0]), what + ', pulled: its first sound', 5000); n++;
    pick(i); await wait(120); if (!m.shut) for (const [q, w] of m.row.words.entries()) if (shown(q)) { must(w.say || m.row.say, `${what}: ${w.yo} can be touched but says nothing`); if (w.say) { await order([w.say], () => b(s, 'b' + q).click(), `${what}: ${w.yo}`); n++; } }
  }
}
// ---- the word board
if (does('top')) { const s = kind('yard')[0]; window.scrollTo(0, 0); await wait(200); must(s.box.getBoundingClientRect().bottom <= innerHeight + 2 || innerWidth > 1000, 'the seven animals are not all on the first screen'); for (const [k, w] of Object.entries(D.acts.yard.who)) { reach(s, 'k-' + k); await order(w.say ? [w.say] : w.then?.say ? [w.then.say] : [], () => b(s, 'k-' + k).click(), w.en); await wait(300); must(s.at === k, w.en + ' is not chosen'); if (w.then) must(s.cap.textContent.includes(w.then.en), w.en + ' has no sentence'); await shot('yard-' + k); hushed(); n++; } }
// ---- the pictures with lines of their own
const btn = (s, k) => s.bar.querySelector(`[data-k="${k}"]`), press = async (s, k, what) => { await until(() => btn(s, k), `${what}: the button ${k}`, 12000); btn(s, k).click(); await wait(60); n++; slim(what); }, says = (s, c, what, ms = 9000) => until(() => s.cap.textContent.includes(c.yo ?? c.en) && s.cap.textContent.includes(c.en), what + ' is said', ms);
const PLAY = {
  async bite(s) { for (const w of Object.keys(s.A.who)) for (const p of Object.keys(s.A.where)) { const c = s.A.say[w][p]; await press(s, 'w-' + w, w); if (w === 'oyin') { b(s, 'n-' + p).click(); await wait(60); } else await press(s, 'p-' + p, p); must(s.who === w && s.where === p, 'another choice'); await says(s, c, c.yo); must(s.cap.textContent.includes(c.word), 'not word by word'); if (p === 'ese' || w === 'aja') { await wait(700); await shot(`bite-half-${w}-${p}`); } await wait(900); await shot(`bite-${w}-${p}`); } reach(s, 'n-imu'); reach(s, 'n-owo'); reach(s, 'n-ese'); },
  async rules(s) { for (const k of ['tail', 'toy', 'sleep']) { await press(s, k, k); await says(s, s.A.caps[k], k); await wait(700); await shot('rules-half-' + k); await wait(900); await shot('rules-' + k); } },
  async nose(s) { s.fresh(); await says(s, s.A.caps.a, 'the question'); await shot('nose-a'); for (const k of ['b', 'c']) { await press(s, 'next', k); await says(s, s.A.caps[k], k); await wait(500); await shot('nose-' + k); } must(s.cap.textContent.includes('15 minutes'), 'not how long to wash'); await press(s, 'next', 'again'); },
  async verbs(s) { s.fresh(); for (const [i, k] of s.order.entries()) { const c = s.A.items[k]; must(s.i === i && s.cap.textContent.includes(c.gap) && !s.cap.textContent.includes(c.yo), 'the answer is given away'); if (!i) { await press(s, 'v-kan', 'the wrong verb'); must(!s.ok && s.cap.textContent.includes('No, '), 'the wrong verb is taken'); await shot('verbs-wrong'); } await press(s, 'v-' + c.verb, k); await says(s, c, k); must(s.ok, k + ' is not taken'); await wait(300); await shot('verbs-' + k); if (i === s.order.length - 1) must(s.cap.textContent.includes(`${s.order.length - 1} of ${s.order.length}`), 'miscounted'); await press(s, 'next', 'next'); } must(s.i === 0, 'it does not begin again'); },
  async ill(s) { for (const k of ['leg', 'eyes', 'hit']) { await order([s.A.caps[k].say], () => b(s, 'i-' + k).click(), 'ill, ' + k); await says(s, s.A.caps[k], k); await wait(1400); await shot('ill-' + k); hushed(); } await press(s, 'eyes', 'eyes'); },
  async meat(s) { for (const a of s.A.list) { reach(s, 'm-' + a.k); await order(a.say ? [a.say] : [], () => b(s, 'm-' + a.k).click(), a.yo); n++; } await shot('meat'); },
  async parts(s) { for (const [k, w] of Object.entries(s.A.parts)) { reach(s, 'q-' + k); b(s, 'q-' + k).click(); await wait(50); must(s.live.textContent === `${w.yo}, ${w.en}`, k); n++; } await wait(700); await shot('parts'); },
  async saare(s) { s.fresh(); await press(s, 'next', 'huge'); await shot('saare-1'); await press(s, 'next', 'okra'); await shot('saare-2'); for (const k of ['leopard', 'goat', 'antelope']) { await press(s, k, k); await says(s, s.A.caps[k], k); await wait(1500); await shot('saare-' + k); } await press(s, 'again', 'again'); must(s.n === 0, 'the story does not begin again'); },
  async excuse(s) { s.fresh(); await says(s, s.A.caps.a, 'the proverb'); await shot('excuse-0'); for (const k of ['b', 'c']) { await press(s, 'next', k); await says(s, s.A.caps[k], k); await wait(500); await shot('excuse-' + k); } },
  async praise(s) { s.fresh(); for (const k of ['thin', 'tiro', 'gonbo']) { await press(s, k, k); await says(s, s.A.caps[k], k); await wait(700); await shot('praise-half-' + k); } await wait(900); await shot('praise-all'); await press(s, 'again', 'wiped'); must(s.val('thin') === 0, 'not wiped'); },
  async pit(s) { s.fresh(); await wait(900); await shot('pit-day'); await press(s, 'next', 'second morning'); await press(s, 'next', 'third morning'); await until(() => s.ready, 'the pit can be put', 9000); await shot('pit-ready'); await press(s, 'go', 'away from the path'); await until(() => s.cap.textContent === s.A.caps.miss.en, 'it misses', 9000); const r = b(s, 'pit').getBoundingClientRect(); await drag(b(s, 'pit'), (120 - s.spotAt[0]) * s.k, (134 - s.spotAt[1]) * s.k); await press(s, 'go', 'on the path'); await until(() => s.fell, 'it falls in', 9000); await says(s, s.A.caps.in, 'the proverb'); await wait(700); await shot('pit-fell'); await press(s, 'out', 'out'); await until(() => s.ready, 'it goes on', 9000); },
  async tree(s) { s.fresh(); await shot('tree-wall'); await press(s, 'up', 'up'); await wait(1700); await shot('tree-half'); await wait(2000); await shot('tree-top'); await press(s, 'drop', 'drop'); await wait(700); await shot('tree-fall'); await says(s, s.A.caps.down, 'it praises itself'); await shot('tree-down'); await press(s, 'clap', 'clap'); await shot('tree-clap'); const t = b(s, 'liz'); await drag(t, 0, -120); await until(() => s.mode === 'down', 'pulled up, it falls too', 9000); },
  async ring(s) { s.fresh(); await press(s, 'go', 'begin'); for (let i = 0; i < 4; i++) { await until(() => s.i === i, 'line ' + i, 9000); await says(s, s.A.lines[i], 'line ' + i); await press(s, 'cry', 'answer'); await wait(250); if (!i) await shot('ring-answer'); await until(() => s.push !== null, 'it pushes', 9000); await wait(250); await shot('ring-push-' + i); if (i % 2) b(s, 'gap').click(); else await press(s, 'hold', 'hold'); await shot('ring-held-' + i); } must(s.cap.textContent === s.A.safe, 'the goat is not safe'); await press(s, 'go', 'again'); await press(s, 'cry', 'answer'); await until(() => s.inside, 'nobody holds, and it is in', 9000); await wait(1600); await shot('ring-in'); },
  async paw(s) { s.fresh(); await press(s, 'claw', 'claws'); await says(s, s.A.caps.paw, 'the blade'); await wait(400); await shot('paw-out'); await press(s, 'eyes', 'out'); await says(s, s.A.caps.shut, 'not at home'); await wait(700); await shot('paw-gone'); await press(s, 'eyes', 'home'); await says(s, s.A.caps.open, 'the eyes'); },
  async glimpse(s) { s.fresh(); await press(s, 'erin', 'wrong'); await press(s, 'some', 'a glimpse'); await says(s, s.A.caps.bird, 'a glimpse'); await press(s, 'next', 'next'); for (const q of [2500, 3000, 2600]) { await wait(q); await shot('glimpse-' + q); } await press(s, 'some', 'wrong again'); await wait(1000); await shot('glimpse-waits'); await press(s, 'erin', 'an elephant'); await says(s, s.A.caps.erin, 'an elephant'); },
  async signs(s) { s.fresh(); await press(s, 'go', 'come'); await wait(2600); await shot('signs-feels'); await says(s, s.A.caps.a, 'the signs'); await wait(1300); await shot('signs-round'); await press(s, 'go', 'again'); },
  async giri(s) { s.fresh(); await shot('giri-0'); for (const k of ['left', 'right', 'left']) { await press(s, k, k); await wait(300); } await until(() => s.up, 'it goes up', 4000); await wait(250); await shot('giri-up'); await wait(600); await shot('giri-up2'); await says(s, s.A.caps.b, 'the bird'); await press(s, 'again', 'again'); await shot('giri-seen'); },
  async shout(s) { s.fresh(); for (const k of ['a', 'b', 'c']) { b(s, 'bird').click(); await says(s, s.A.caps[k], k); await wait(700); await shot('shout-' + k); await wait(900); } await press(s, 'again', 'again'); },
  async hens(s) { for (const k of ['corn', 'stones', 'look', 'goat']) { await press(s, k, k); await says(s, s.A.caps[k], k); await wait(1500); await shot('hens-' + k); } },
  async hawk(s) { s.fresh(); await shot('hawk-0'); await drag(b(s, 'shade'), -110 * s.k, 10 * s.k); await says(s, s.A.caps.a, 'the chick'); await shot('hawk-near'); await says(s, s.A.caps.b, 'the mother'); await shot('hawk-hid'); await press(s, 'go', 'away'); await wait(1700); await shot('hawk-out'); await says(s, s.A.caps.c, 'gone'); },
  async shell(s) { s.fresh(); await wait(1500); await shot('shell-open'); await press(s, 'shut', 'shut'); await wait(600); await shot('shell-shut'); await says(s, s.A.caps.c, 'it strolls'); await wait(1500); await shot('shell-strolls'); },
  async market(s) { s.fresh(); await shot('market-0'); for (const i of [1, 2, 3]) { await press(s, 'next', 'scene ' + i); await wait(900); await shot('market-' + i); } await press(s, 'sing', 'sing'); for (const [i, l] of s.A.song.entries()) { await says(s, l, 'line ' + i); await shot('market-song-' + i); await press(s, 'jo', 'answer'); if (i < 2) { await wait(300); await shot('market-answer-' + i); } } await until(() => s.n === 5, 'the end', 4000); await shot('market-end'); await press(s, 'again', 'again'); },
  async maan(s) { for (const w of Object.keys(s.A.who)) for (const d of Object.keys(s.A.does)) { await press(s, 'w-' + w, w); await press(s, 'd-' + d, d); must(s.cap.textContent.startsWith(`${s.A.who[w].yo} ${s.A.maa} ${s.A.does[d].yo}`), 'another sentence'); await wait(1700); await shot(`maan-${w}-${d}`); } },
  async call(s) { for (const i of [0, 1, 2]) { await press(s, 'w' + i, 'woman ' + i); await says(s, Object.values(s.A.caps)[i], 'woman ' + i); await wait(1200); await shot('call-' + i); } }
}, THIRD = { bite: 4, rules: 5, nose: 5, verbs: 5, ill: 5, meat: 5, parts: 5, saare: 1, excuse: 1, praise: 1, pit: 1, tree: 1, ring: 1, paw: 2, glimpse: 2, signs: 2, giri: 2, shout: 2, hens: 2, hawk: 3, shell: 3, market: 3, maan: 3, call: 3 };
for (const s of scenes) { const k = s.box.dataset.scene; if (!PLAY[k] || !does('acts' + THIRD[k])) continue; await see(s); s.touched = true; s.quiet = false; heard.length = 0; await PLAY[k](s); const own = new Set(JSON.stringify(D.acts[k]).match(/(kit|ex|slr):[\w-]+/g)?.map(file)); must(heard.every((h) => own.has(h)), k + ' plays a sound that is not its own'); hushed(); }
if (does('rest')) {
  must(!document.querySelector('.tabs'), 'examples behind small words'); for (const d of $$('#place-tells > div, .tells > div')) must(getComputedStyle(d).visibility === 'visible' && d.offsetHeight > 20, 'words that cannot be read: ' + d.textContent.slice(0, 40));
  must(!document.querySelector('[data-scene=seam], [data-scene=hinge]'), 'an old cloth is left'); for (const k of Object.keys(D.acts)) must(kind(k).length === 1, k + ' has no picture');
  for (const s of kind('grow')) { await see(s); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await wait(2600); await shot('grow-' + s.w.yo); n++; }
  for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
  for (const a of $$('.where a')) must(document.querySelector(a.getAttribute('href')) && a.getAttribute('aria-label'), 'the strip at the foot'); const d = $('details'); if (d) { d.open = true; slim('hunters'); await shot('hunters'); } for (const i of $$('img')) { i.loading = 'eager'; await until(() => i.complete && i.naturalWidth, 'the photograph'); i.scrollIntoView({ block: 'center' }); await wait(150); await shot('photograph'); }
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
