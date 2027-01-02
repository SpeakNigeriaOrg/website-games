// The page about greeting people (yoruba/greetings/): the sun over the street and the three who are greeted, what happens to a friend, the pictures, the planks, the words that grow, and eight people to
// greet. Whatever is touched plays exactly the recordings the page says it plays, one at a time; a word with no recording is silent; nothing scrolls sideways.
//   node tools/devcheck/check.mjs yoruba/greetings tools/devcheck/plays/yoruba_greetings.js
// @realtime
// @run yoruba/greetings --query=check=top
// @run yoruba/greetings --query=check=do1
// @run yoruba/greetings --query=check=do2
// @run yoruba/greetings --query=check=do3
// @run yoruba/greetings --query=check=rest
// @run yoruba/greetings --query=check=top SIZE=360x640
// @run yoruba/greetings --query=check=do1 SIZE=360x640
// @run yoruba/greetings --query=check=do2 SIZE=360x640
// @run yoruba/greetings --query=check=do3 SIZE=360x640
// @run yoruba/greetings --query=check=rest SIZE=360x640
// @run yoruba/greetings --query=check=top SIZE=1280x760
// @run yoruba/greetings --query=check=do1 SIZE=1280x760
// @run yoruba/greetings --query=check=do2 SIZE=1280x760
// @run yoruba/greetings --query=check=do3 SIZE=1280x760
// @run yoruba/greetings --query=check=rest SIZE=1280x760
// @run yoruba/greetings --query=check=demo SIZE=360x640
// @run yoruba/greetings --query=check=demo SIZE=390x664
// @run yoruba/greetings --query=check=demo SIZE=1280x760
// @run yoruba/greetings --query=check=demo SIZE=1280x640
// @run yoruba/greetings --query=check=demo SIZE=1920x950
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { meet: 'do1', elders: 'do1', answer: 'do1', comes: 'do2', live: 'do2', baby: 'do3', depends: 'do3', how: 'do2', body: 'do2', name: 'do2', until: 'do2' }; // four parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.GREET?.ready, 'painted'); if (part !== 'demo') GREET.demo.off = true; const { DATA: D, scenes } = GREET, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
  await until(() => heard.length >= keys.length, `${what}: ${keys.length} sounds`, 25000); must(heard.join() === keys.map(file).join(), `${what}: the wrong sound, ${heard.map((h) => Object.values(D.say).find((s) => name(s.audio) === h)?.yo ?? h).join(' + ')} and not ${keys.join(' + ')}`);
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
const hushed = () => { for (const a of on) a.pause(); };
if (does('top')) {
  for (const s of kind('street')) { await see(s); window.scrollTo(0, 0); await wait(100);
    for (const who of ['friend', 'elder', 'many']) { b(s, 'w-' + who).click(); await wait(60); hushed();
      for (let i = 0; i < 4; i++) { const next = (s.band + 1) % 4, r = D.day[who][next]; await wait(500); hushed(); heard.length = 0; b(s, 'sun').click(); await until(() => s.band === next && s.row === r, `${who}: the sun does not go on to ${r.made}`, 4000); await until(() => heard.length >= row(r).length, `${who}, ${r.made}: its sounds`, 9000); must(heard.join() === row(r).map(file).join(), `${who}, ${r.made}: the wrong sound`); await until(() => b(s, 'made') && !b(s, 'made').hidden, r.made + ' is one word', 6000); must(b(s, 'made').getAttribute('aria-label').startsWith(r.made), r.made + ' is not the word on the board'); must($$('#street-tells > div.on')[0]?.dataset.k === String(next), 'the wrong words under the street'); await shot(`street-${who}-${next}`); slim(r.made); n++; }
      const e = b(s, 'w-' + who).getBoundingClientRect(); must(e.width >= 34 && e.height >= 40 && e.left >= -1 && e.right <= innerWidth + 1, who + ' cannot be touched'); }
    // pulled by hand: from one end of the day to the other, through all four greetings, and it speaks once, when it is let go
    s.set(.1); hushed(); heard.length = 0; await wait(100); const seen = new Set(), el = b(s, 'sun'), q = el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, far = (s.W - (s.big ? 180 : 68)) * s.k * .85; ptr(el, 'pointerdown', x, y); for (let i = 1; i <= 30; i++) { ptr(el, 'pointermove', x + far * i / 30, y); seen.add(s.band); await wait(16); } must(!heard.length, 'it speaks before the sun is let go'); ptr(el, 'pointerup', x + far, y); must(seen.size === 4 && s.band === 3, 'the sun does not pass all four'); await until(() => heard.length === row(s.row).length && s.val('j') > .99, 'the greeting is put together when the sun is let go', 9000); n++; }
  for (const s of kind('happens')) { await see(s); const none = D.happens.none.row, things = D.happens.things;
    for (const x of things) { await wait(700); hushed(); const r = b(s, 't-' + x.id).getBoundingClientRect(), box = s.box.getBoundingClientRect(); must(r.width >= 40 && r.left >= box.left - 1 && r.right <= box.right + 1, x.name + ' cannot be touched'); await order(row(x.row), () => b(s, 't-' + x.id).click(), x.name); must(s.at.id === x.id && $$('#happens-tells > div.on')[0]?.dataset.k === x.id, x.name + ' does not happen'); await wait(700); await shot('happens-' + x.id); slim(x.name); n++; }
    await order(row(none), () => b(s, 't-' + things.at(-1).id).click(), 'it is taken away'); must(!s.at && s.row === none, 'something is still happening');
    await wait(900); const go = async (id, x, y) => { const p = s.pos[id]; await drag(b(s, 't-' + id), (x - p[0]) * s.k, (y - p[1]) * s.k); }; await go('load', s.cx, s.y - 200); must(s.at?.id === 'load', 'he does not take the box'); await wait(900); await go('rain', s.cx + (s.big ? 200 : 122), 190); must(s.at?.id === 'load', 'rain that was let go beside him changes something'); await wait(900); await go('load', 50, 80); must(!s.at, 'the box stays when it is pulled away'); n += 3; }
}
if (does('demo')) { // by themselves, silently; and on a phone the picture and its words are on the screen together
  const room = innerHeight - document.querySelector('.where').offsetHeight, name_ = (s) => s.box.dataset.key ?? s.box.dataset.word ?? s.box.dataset.scene, bad = [];
  { const [s] = kind('street'), e = s.box.getBoundingClientRect().bottom + scrollY; if (e > innerHeight) bad.push(`the first picture ends at ${Math.round(e)}, and the screen at ${innerHeight}`); }
  for (const s of scenes) { const k = s.box.dataset.scene; if (k === 'cold') continue; const h = Math.round(s.box.getBoundingClientRect().height + (s.box.closest('.moments')?.querySelector('.tabs')?.offsetHeight ?? 0)); if (h > room) bad.push(`${name_(s)}: ${h} high, and the screen has ${room}`); } must(!bad.length, bad.join('; '));
  for (const s of scenes) { const k = s.box.dataset.scene; if (k === 'cold') continue; heard.length = 0; if (k !== 'street') await see(s); await until(() => (k === 'street' ? s.band === 1 && s.val('j') > .9 : k === 'happens' ? s.at && s.val('j') > .9 : k === 'grow' ? s.far === 1 : k === 'hinge' ? s.s === 1 : s.done && (!s.row.made || s.val('j') > .9)), name_(s) + ' does nothing by itself', 20000); must(!heard.length, name_(s) + ' makes a sound by itself'); await shot('demo-' + name_(s)); n++; }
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
// ---- words that grow out of older ones, and the planks that open for a person
for (const s of kind('grow')) { await see(s); must(s.old.length && s.w.keep.length === s.new.length, s.w.yo + ' has letters from nowhere'); must(s.wide * s.z <= s.W && s.out.w * s.z <= s.W, s.w.yo + ' is wider than its picture'); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); must(s.live.textContent.includes(s.w.yo), s.w.yo + ' is not said'); await shot('grow-' + s.box.dataset.word); n++; }
for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
for (const s of kind('hinge')) { await see(s); await order(s.w.of.map((p) => p.say).filter(Boolean), () => s.end(0), s.w.yo + ', slowly'); s.range.focus(); await order(s.w.say ? [s.w.say] : [], () => s.range.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })), s.w.yo + ', fast'); if (!s.w.say) await until(() => s.s === 1, s.w.yo + ' is said fast', 4000); await wait(200); must(s.live.textContent.startsWith(s.w.yo), s.w.yo + ' is not said'); await shot('hinge-' + s.w.yo); n++; }
// ---- read cold: a wrong picture says what it is, the right one is taken
for (const s of kind('cold')) { await see(s); for (let i = 0; i < 8; i++) { const w = D.cold[s.want], wrong = s.keys.find((k) => k !== s.want); await order([], () => b(s, 'p-' + wrong).click(), 'a wrong picture'); must(!s.right && s.says.textContent.includes(D.cold[wrong].en), 'a wrong picture is taken'); const key = s.want; await order(w.say ? [w.say] : w.of.map((p) => p.say).filter(Boolean), () => b(s, 'p-' + key).click(), w.yo); must(s.right && s.says.textContent.startsWith('Yes') && !s.next.hidden, w.yo + ' is not taken'); if (i % 3 === 0) await shot('cold-' + key); s.next.click(); await wait(200); n++; } must(!s.done.size, 'it does not begin again'); }
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
