// The page for somebody who is ill or hurt (yoruba/unwell/): help now, what is the matter, the doctor, medicine, the toilet, a baby, glasses and a wheelchair; the boy who says
// where it hurts, and the practice in which the reader finds what somebody has said. Whatever is touched plays exactly the recordings the page says it plays, one at a time;
// a sentence with no recording is silent.
//   node tools/devcheck/check.mjs yoruba/unwell tools/devcheck/plays/yoruba_unwell.js
// @realtime
// @run yoruba/unwell --query=check=find
// @run yoruba/unwell --query=check=do1
// @run yoruba/unwell --query=check=do2
// @run yoruba/unwell --query=check=do3
// @run yoruba/unwell --query=check=do4
// @run yoruba/unwell --query=check=rest
// @run yoruba/unwell --query=check=find SIZE=360x640
// @run yoruba/unwell --query=check=do1 SIZE=360x640
// @run yoruba/unwell --query=check=do2 SIZE=360x640
// @run yoruba/unwell --query=check=do3 SIZE=360x640
// @run yoruba/unwell --query=check=do4 SIZE=360x640
// @run yoruba/unwell --query=check=rest SIZE=360x640
// @run yoruba/unwell --query=check=find SIZE=1280x640
// @run yoruba/unwell --query=check=do1 SIZE=1280x640
// @run yoruba/unwell --query=check=do2 SIZE=1280x640
// @run yoruba/unwell --query=check=do3 SIZE=1280x640
// @run yoruba/unwell --query=check=do4 SIZE=1280x640
// @run yoruba/unwell --query=check=rest SIZE=1280x640
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, HALF = { hand: 'do1', call: 'do1', ask: 'do1', ball: 'do1', month: 'do1', fall: 'do2', plaster: 'do2', doctor: 'do2', buy: 'do3', times: 'do3', toilet: 'do3', baby: 'do4', aids: 'do4' }; // six parts, so that they can run side by side
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.UNWELL?.ready, 'painted'); UNWELL.demo.off = true; // the pictures no longer move by themselves
 const { DATA: D, scenes } = UNWELL, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
must(!$$('.tabs').length, 'small words above a picture'); for (const p of $$('main .tells p:not(.nojs)')) must(p.closest('.shut') || p.getBoundingClientRect().height > 10 && getComputedStyle(p).visibility === 'visible', 'hidden until a press: ' + p.textContent.slice(0, 60));
const held = (s) => { const r = b(s, 'pic').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const drag = async (el, dx, dy) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ptr(el, 'pointerdown', x, y); for (let k = 1; k <= 8; k++) { ptr(el, 'pointermove', x + dx * k / 8, y + dy * k / 8); await wait(12); } ptr(el, 'pointerup', x + dx, y + dy); await wait(60); };
const hushed = () => { for (const a of on) a.pause(); };
const reach38 = (s, id) => { const r = b(s, id).getBoundingClientRect(), box = s.box.getBoundingClientRect(); must(r.width >= 34 && r.height >= 34 && r.left >= box.left - 1 && r.right <= box.right + 1, id + ' cannot be touched'); };
if (does('find')) {
  // the boy: each place says its sentence, and the words below are about it
  const s = kind('sore')[0]; await see(s); must(s.key === 'head' && !document.querySelector('.tabs'), 'it begins with the head');
  for (const [key, r] of Object.entries(D.sore)) { reach38(s, key); await order(row(r), () => b(s, key).click(), r.en); await wait(250); must(s.key === key && s.row === r && s.live.textContent.endsWith(r.en), `${r.en} is not said`); must($$('#sore-tells > .on').length === 1 && $$('#sore-tells > .on')[0].dataset.k === key, `the words under ${r.en}`); await shot('sore-' + key); hushed(); slim(r.en); n++; }
  for (const key of Object.keys(D.sore)) { const q = s.dots[key], box = s.box.getBoundingClientRect(); must(s.nearest({ clientX: box.left + q[0] * s.k, clientY: box.top + q[1] * s.k }) === key, 'a finger on ' + key + ' means another place'); }
  // the practice: the English comes only when the right place is found
  const f = kind('find')[0], yo = document.getElementById('find-yo'), out = document.getElementById('find-says'), next = document.getElementById('find-next'); await see(f);
  for (const [i, q] of D.find.entries()) { must(f.n === i && !f.right && next.hidden && yo.textContent === q.yo && !out.textContent, 'the wrong round'); must(!yo.parentElement.textContent.includes(q.en), 'the English gives the answer away'); hushed(); await order([q.say], () => document.getElementById('find-say').click(), q.en); hushed();
    for (const wrong of [...f.keys, 'pan', 'nail', 'box'].filter((k) => k !== q.key)) { reach38(f, wrong); await order([], () => b(f, wrong).click(), 'the wrong place'); must(!f.right && next.hidden && out.textContent.startsWith('That is'), `${wrong} is taken for ${q.key}`); }
    if (!i) await shot('find-wrong'); await order([q.say], () => b(f, q.key).click(), q.en); must(f.right && !next.hidden && out.textContent.includes(q.en) && out.textContent.startsWith('Yes'), `${q.key} is not taken`); await wait(200); await shot('find-' + q.key); hushed(); slim(q.en); n++; next.click(); await wait(120); }
  must(f.n === 0, 'it does not begin again'); hushed();
  // the addresses that other lessons use, and no letter of our own notation left in the text
  for (const id of ['part-1', 'part-2', 'part-4', 'part-5', 'part-7', 'where', 'since', 'names', 'now']) must(document.getElementById(id), 'no place called ' + id);
  for (const a of $$('a[href^="#"]')) must(a.hash === '#' || document.getElementById(decodeURIComponent(a.hash.slice(1))), 'a link to nowhere: ' + a.hash);
  for (const a of $$('main a[href^="../"]:not([data-say]), footer a')) { const u = new URL(a.href), r = await fetch(u.pathname), t = await r.text(); must(r.ok, 'a page that is not there: ' + u.pathname); if (u.hash) must(t.includes(`id="${u.hash.slice(1)}"`), 'a place that is not there: ' + u.pathname + u.hash); }
  must(!/[{}]|\[\[|\]\]/.test(document.querySelector('main').innerText), 'notation left in the text'); n++;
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
// ---- the words that grow together, and every recording in the text
for (const s of kind('grow')) { await see(s); must(s.old.length && s.w.keep.length === s.new.length, s.w.yo + ' has letters from nowhere'); must(s.wide * s.z <= s.W && s.out.w * s.z <= s.W, s.w.yo + ' is wider than its picture'); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); must(s.live.textContent.includes(s.w.yo), s.w.yo + ' is not said'); await shot('grow-' + s.box.dataset.word); n++; }
for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
