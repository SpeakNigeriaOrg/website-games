// The page about meeting people (yoruba/meeting-people/): fifteen pictures in which the reader does something, the tree of a man's relatives (touched, and then used to find somebody), two joined words,
// the sentences that say themselves, and the practice "What do you say?". Whatever is touched plays exactly the recordings the page says it plays, one at a time; a sentence with no recording is silent.
//   node tools/devcheck/check.mjs yoruba/meeting-people tools/devcheck/plays/yoruba_meeting_people.js
// @realtime
// @run yoruba/meeting-people --query=check=do1
// @run yoruba/meeting-people --query=check=do2
// @run yoruba/meeting-people --query=check=tree
// @run yoruba/meeting-people --query=check=rest
// @run yoruba/meeting-people --query=check=do1 SIZE=360x640
// @run yoruba/meeting-people --query=check=do2 SIZE=360x640
// @run yoruba/meeting-people --query=check=tree SIZE=360x640
// @run yoruba/meeting-people --query=check=rest SIZE=360x640
// @run yoruba/meeting-people --query=check=do1 SIZE=1280x760
// @run yoruba/meeting-people --query=check=do2 SIZE=1280x760
// @run yoruba/meeting-people --query=check=tree SIZE=1280x760
// @run yoruba/meeting-people --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { fast: 'do1', slow: 'do1', clear: 'do1', meet: 'do1', who: 'do1', wed: 'do2', near: 'do2', work: 'do2', door: 'do2', office: 'do2', leave: 'do2' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.MEET?.ready, 'painted'); MEET.demo.off = true; const { DATA: D, scenes } = MEET, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const json = async (f) => (await fetch('../../content/' + f)).json(), kit = (await json('content.json')).words, ex = (await json('examples.json')).examples, spoken = (await json('spoken.json')).sentences, stand = (await json('standins.json')).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one
const real = new Set(spoken.map((x) => name(x.audio)));
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') real.add(name(w.audio));
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(name(e.audio));
for (const [k, s] of Object.entries(D.say)) { must(real.has(name(s.audio)), k + ' is not a recording that may be played'); must(!stand.includes(name(s.audio)), k + ' is a joined stand-in'); must((await fetch('../../content/' + s.audio, { method: 'HEAD' })).ok, k + ' does not load'); }
// ---- listen
const heard = [], on = new Set(), start = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () { heard.push(name(this.dataset.key ? D.say[this.dataset.key].audio : this.src)); on.add(this); return start.call(this); };
const file = (k) => name(D.say[k].audio), hushed = () => { for (const a of on) a.pause(); };
const order = async (keys, act, what) => {
  heard.length = 0; act(); if (!keys.length) { await wait(90); must(!heard.length, `${what} has no recording, and something played`); return; }
  await until(() => heard.length >= keys.length, `${what}: ${keys.length} sounds`, 12000); must(heard.join() === keys.map(file).join(), `${what}: the wrong sound, ${heard.join(' + ')} and not ${keys.join(' + ')}`);
  const n = [...on].filter((a) => !a.paused && !a.ended).length; must(n <= 1, `${what}: ${n} sounds at once`);
};
const row = (r) => (r.say ? [r.say] : r.words.every((w) => w.say) ? r.words.map((w) => w.say) : []), see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }, b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k); let n = 0;
must(!$$('.tabs').length, 'small words above a picture'); for (const p of $$('main .tells p:not(.nojs)')) { const d = p.closest('[data-k]'); must(d.closest('#touch-tells') && !d.classList.contains('on') || p.getBoundingClientRect().height > 10, 'hidden until a press: ' + p.textContent.slice(0, 60)); }
const ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const pull = async (s, far = 1) => { await see(s); const el = b(s, 'pic'), r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, [a, c] = s.pic.pull, k = s.k * far; ptr(el, 'pointerdown', x, y); for (let i = 1; i <= 8; i++) { ptr(el, 'pointermove', x + a * k * i / 8, y + c * k * i / 8); await wait(12); } ptr(el, 'pointerup', x + a * k, y + c * k); };
for (const s of kind('moments')) {
  if (!does(HALF[s.box.dataset.key])) continue; await see(s); const what = s.box.dataset.key + (s.box.dataset.i ?? ''), m = s.cur, fresh = async () => { hushed(); s.fresh(0); s.size(); await wait(80); };
  await fresh(); { const r = b(s, 'pic').getBoundingClientRect(), q = s.box.getBoundingClientRect(); must(r.width >= 43 && r.height >= 43 && r.left >= q.left - 1 && r.right <= q.right + 1, what + ' cannot be taken hold of'); }
  if (innerWidth < 500) { const q = s.root.getBoundingClientRect(); must(s.box.getBoundingClientRect().height <= innerHeight, what + ' is taller than the screen'); } await shot(what + '-before');
  heard.length = 0; await pull(s, .2); await wait(700); must(!s.done && !heard.length && s.val('u') < .02, what + ' is done after a small pull');
  await fresh(); await order([...row(m.row), ...(m.then ? row(m.then) : [])], () => b(s, 'pic').click(), what + ', touched'); await until(() => s.done, what + ' is done', 5000); if (m.then) await until(() => s.row === m.then, what + ': the answer', 9000); await wait(300); await shot(what + '-after'); slim(what); n++;
  await fresh(); heard.length = 0; await pull(s); await until(() => s.done, what + ' is done when it is pulled', 5000); if (row(m.row).length) await until(() => heard[0] === file(row(m.row)[0]), what + ', pulled: its sound', 5000); else must(!heard.length, what + ' has no recording, and something played'); hushed(); n++;
}
const trees = Object.fromEntries(kind('tree').map((s) => [s.mode, s]));
if (does('tree')) {
  { const s = trees.touch; await see(s); must(Object.keys(D.kin).length === 11, 'eleven people'); for (const [id, k] of Object.entries(D.kin)) { const r = b(s, 'k-' + id).getBoundingClientRect(), q = s.box.getBoundingClientRect(); must(r.width >= 43 && r.height >= 43 && r.left >= q.left - 1 && r.right <= q.right + 1, id + ' cannot be touched'); must(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b(s, 'k-' + id), id + ' is behind somebody else');
      hushed(); await order([], () => b(s, 'k-' + id).click(), k.is); must(s.at === id && s.row === k.row && $$('#touch-tells > div.on').length === 1 && $$('#touch-tells > div.on')[0].dataset.k === id, k.is + ' is not shown'); must(k.row.words.at(-1).yo === 'mi', 'a name does not end with me'); await wait(2300); await shot('way-' + id); slim(k.is); n++; } }
  { const s = trees.find; await see(s); for (let i = 0; i < D.find.length; i++) { const want = D.find[i], wrong = D.find[(i + 3) % D.find.length]; must(s.want === want && !s.right && s.row.words.every((w) => !w.en), 'the wrong round, or the English is there already'); b(s, 'k-' + wrong).click(); must(!s.right && s.says.textContent.startsWith('That is') && s.more.hidden, 'a wrong person is taken'); await wait(60); if (!i) await shot('find-wrong'); b(s, 'k-' + want).click(); must(s.right && s.says.textContent.startsWith('Yes') && !s.more.hidden, D.kin[want].is + ' is not taken'); if (i % 3 === 0) { await wait(1200); await shot('find-' + want); } s.more.click(); await wait(120); n++; } must(s.i === 0, 'it does not begin again'); hushed(); }
}
if (does('rest')) {
  for (const s of kind('grow')) { await see(s); must(s.old.length && s.w.keep.length === s.new.length, s.w.yo + ' has letters from nowhere'); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); await shot('grow-' + s.box.dataset.word); n++; }
  for (const a of $$('[data-say]')) { hushed(); await order([a.dataset.say], () => a.click(), a.textContent); n++; } hushed();
  { const s = kind('reply')[0]; await see(s); for (const [i, q] of D.says.entries()) { must(s.q === q && s.picks.length === 3, 'the wrong round'); const bad = s.picks.find((p) => p.textContent !== q.to), good = s.picks.find((p) => p.textContent === q.to); for (const p of s.picks) must(D.en[p.textContent] && p.getBoundingClientRect().height >= 44, p.textContent + ' has no English or is too small'); bad.click(); must(!s.right && s.says.textContent.includes(D.en[bad.textContent]) && s.more.hidden, 'a wrong sentence is taken'); await wait(200); await shot('say-' + i); good.click(); must(s.right && s.says.textContent.startsWith('Yes') && !s.more.hidden, q.to + ' is not taken'); await wait(100); slim('say ' + i); s.more.click(); await wait(150); n++; } must(s.i === 0, 'it does not begin again'); }
  for (const a of $$('main a[href^="#"]')) must(document.querySelector(a.getAttribute('href')), a.getAttribute('href') + ' leads nowhere');
  for (const a of $$('main a[href^="../"]:not([data-say])')) { const [u, id] = a.getAttribute('href').split('#'), t = await (await fetch(u)).text(); must(!id || t.includes(`id="${id}"`), a.getAttribute('href') + ' leads nowhere'); n++; }
}
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds, pictures and names touched`;
