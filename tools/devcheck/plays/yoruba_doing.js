// The page "Bring, take and give" (yoruba/doing/): every choice of every picture, all nine errands, the greeting that he still carries, the pictures in which something is lent, given back or too heavy, and the two practices.
// Whatever is touched plays exactly the recordings the page says it plays, one at a time; a sentence with a word that is not recorded is silent.
//   node tools/devcheck/check.mjs yoruba/doing tools/devcheck/plays/yoruba_doing.js
// @realtime
// @run yoruba/doing --query=check=acts
// @run yoruba/doing --query=check=map
// @run yoruba/doing --query=check=play
// @run yoruba/doing --query=check=pull
// @run yoruba/doing --query=check=rest
// @run yoruba/doing --query=check=acts SIZE=360x640
// @run yoruba/doing --query=check=map SIZE=360x640
// @run yoruba/doing --query=check=play SIZE=360x640
// @run yoruba/doing --query=check=pull SIZE=360x640
// @run yoruba/doing --query=check=rest SIZE=360x640
// @run yoruba/doing --query=check=acts SIZE=1280x760
// @run yoruba/doing --query=check=map SIZE=1280x760
// @run yoruba/doing --query=check=play SIZE=1280x760
// @run yoruba/doing --query=check=pull SIZE=1280x760
// @run yoruba/doing --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n;
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.DOING?.ready, 'painted'); DOING.demo.off = true; // the pictures no longer move by themselves
 const { DATA: D, scenes } = DOING, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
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
  await until(() => heard.length >= keys.length, `${what}: ${keys.length} sounds`, 24000); must(heard.join() === keys.map(file).join(), `${what}: the wrong sound, ${heard.map((h) => Object.values(D.say).find((s) => name(s.audio) === h)?.yo ?? h).join(' + ')} and not ${keys.join(' + ')}`);
  const n = [...on].filter((a) => !a.paused && !a.ended).length; must(n <= 1, `${what}: ${n} sounds at once`);
};
const row = (r) => (r.say ? [r.say] : r.words.every((w) => w.say) ? r.words.map((w) => w.say) : []) /* a sentence with a word that is not recorded stays silent */, see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); }, b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k); let n = 0;
/** a sentence, then each of its boards */
const boards = async (s, act, what, next = s.row) => {
  await order(row(next), act, what); must(s.row === next, what + ': another sentence is shown'); await wait(250); // the new boards are drawn
  for (const [i, w] of s.row.words.entries()) { const t = b(s, 'b' + i); if (w.say || s.row.say) await order([w.say ?? s.row.say], () => t.click(), `${what}: ${w.yo}`); else must(!t || t.hidden, `${what}: ${w.yo} can be touched but says nothing`); n++; }
  slim(what);
};

const held = (s) => { const r = b(s, 'pic').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ptr = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }));
const hushed = () => { for (const a of on) a.pause(); };
const pull = async (s, far = 1) => { await see(s); const el = b(s, 'pic'), p = s.pic, k = s.k, r = s.box.getBoundingClientRect(); let [x, y] = held(s); const go = [];
  if (p.wipe) { const [cx, cy] = p.wipe(s.W, s.y); for (let i = 0; i <= 40 * far; i++) go.push([r.left + (cx + Math.cos(i * .8) * 60) * k, r.top + (cy - 56 + i * 2.9) * k]); [x, y] = go[0]; } else for (let i = 1; i <= 8; i++) go.push([x + p.pull[0] * k * far * i / 8, y + p.pull[1] * k * far * i / 8]);
  ptr(el, 'pointerdown', x, y); for (const q of go) { ptr(el, 'pointermove', ...q); await wait(12); } ptr(el, 'pointerup', ...go.at(-1)); };
const scene = (k) => scenes.find((s) => s.box.dataset.key === k), still = async (s, what) => until(() => !s.anim.t || s.far >= 1, what + ': the picture ends', 9000);
const button = (s, f) => { const x = s.picks.find(f); must(x && !x.hidden, 'a button is missing'); const r = x.getBoundingClientRect(); must(r.height >= 32 && r.left >= 0 && r.right <= innerWidth, x.textContent + ' cannot be touched'); return x; };
const same = (a, c, what) => must(JSON.stringify(a) === JSON.stringify(c), `${what}: ${JSON.stringify(a)}`);
// ---- the places that other pages link to
if (does('rest')) for (const id of ['use', 'with', 'orders', 'name', 'names', 'more', 'arodan', 'phone', 'lend', 'back', 'cannot', 'late', ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => 'part-' + i)]) must(document.getElementById(id), '#' + id + ' is gone, and another page links to it');
must(!$$('[data-scene="seam"]').length, 'there is an old cloth on the page'); must(!$$('.tabs, .pick').length, 'a picture changes only by small words');
for (const x of $$('.choice button')) { const q = x.getBoundingClientRect(); must(q.height >= 50 && q.width >= 60 && x.scrollWidth <= x.clientWidth + 1, x.textContent + ' is too small, or its words do not fit'); }
for (const l of $$('.results li')) must(l.getBoundingClientRect().height > 20 && l.textContent.length > 25, 'a result cannot be read without a press');
if (does('rest')) for (const s of scenes.filter((x) => x.box.dataset.key === 'cup' || x.box.dataset.key === 'msg')) { const seen = [], show = s.show; s.show = function (r, k) { seen.push(k); return show.call(this, r, k); }; await see(s); s.quiet = true; s.play(); await until(() => seen.length >= 4, s.box.dataset.key + ': the picture goes through its choices by itself', 40000); s.mine = {}; s.show = show; await wait(100); must(new Set(seen).size === Object.keys(s.list).length, s.box.dataset.key + ' leaves a choice out'); s.quiet = false; n++; }
// ---- one choice after another
if (does('acts')) for (const s of kind('act')) {
  await see(s); const key = s.box.dataset.key, adds = s.adds.length;
  for (const k of Object.keys(s.list)) {
    const what = `${key}, ${k}`;
    if (s.only) await boards(s, () => b(s, 'pic').click(), what, s.list[k]);
    else if (adds) { const want = [k === 'ba' || k === 'both', k === 'fun' || k === 'both']; await boards(s, () => { let hit = 0; s.adds.forEach((x, i) => { if ((x.getAttribute('aria-pressed') === 'true') !== want[i]) { x.click(); hit++; } }); if (!hit) s.choose(k); }, what, s.list[k]); }
    else await boards(s, () => button(s, (x) => x.dataset.k === k).click(), what, s.list[k]);
    await still(s, what); must(s.c === k, what + ' is not chosen'); must(s.only || s.tells.filter((d) => d.classList.contains('on')).map((d) => d.dataset.k).join() === k, what + ': another result is marked'); await until(() => s.live.textContent, what + ' is told to a screen reader', 2000); await shot(key + '-' + k);
  }
}
// ---- a picture that moves by itself leaves the sound of another picture alone
if (does('map')) { const c = scene('cup'), s = scene('send'); await see(s); c.quiet = true; c.play(); await order(row(D.errands['ja-ewe']), () => s.picks.find((x) => x.dataset.k === 'ja').click(), 'an errand while the cup moves by itself'); c.trip = null; c.mine = {}; c.quiet = false; n++; }
// ---- the nine errands
const choose = (s, of, k) => button(s, (x) => x.dataset.of === of && x.dataset.k === k);
if (does('map')) { const s = scene('send'), good = { ja: ['ewe'], ra: ['ewe', 'eyin'], gba: ['ewe', 'eyin', 'koko'] }; await see(s); let ends = new Set();
  for (const v of ['ja', 'ra', 'gba']) { choose(s, 'verb', v).click(); for (const t of ['ewe', 'eyin', 'koko']) {
    const id = `${v}-${t}`; await boards(s, () => choose(s, 'thing', t).click(), id, D.errands[id]); await still(s, id); must(s.good === good[v].includes(t), id + ' ends wrongly');
    const on = s.tells.filter((d) => d.classList.contains('on')); must(on.length === 1 && on[0].dataset.k === id, id + ' has no ending under the picture'); ends.add(on[0].textContent); await shot('send-' + id); } }
  must(ends.size === 9, `there are ${ends.size} endings and not nine`); }
// ---- practice
if (does('play')) {
  const s = scene('orders'), near = { ja: 'ra', ra: 'gba', gba: 'gbe', gbe: 'ja' }; await see(s);
  for (const i of D.orders.keys()) {
    const [v, t] = D.orders[i], what = `order ${i + 1}, ${v}-${t}`, r = D.errands[`${v}-${t}`]; must(s.verb === v && s.thing === t, what + ' is not asked'); await until(() => b(s, 'p-ja') && !b(s, 'p-ja').hidden, what + ': the places can be touched'); must(!s.row.en && s.row.words.every((w) => !w.en), what + ' shows the English too early');
    for (const p of ['ja', 'ra', 'gba', 'gbe']) { const q = b(s, 'p-' + p).getBoundingClientRect(), x = s.box.getBoundingClientRect(); must(q.width >= 40 && q.height >= 40 && q.right > x.left + 30 && q.left < x.right - 30, `${what}: the place ${p} cannot be touched`); }
    b(s, 'p-' + near[v]).click(); await wait(150); must(!s.right && s.says.textContent.startsWith('No.') && s.next.hidden, what + ': a wrong place is accepted');
    await order(row(r), () => b(s, 'p-' + v).click(), what); await until(() => !s.next.hidden, what + ': next'); must(s.row === r && s.says.textContent.includes(r.en), what + ' is not explained afterwards'); await shot('orders-' + v + '-' + t); s.next.click(); await wait(200); n++;
  }
  must(s.i === 0, 'the orders do not begin again');
  const w = scene('write'); await see(w);
  for (const who of ['mi', 'mama']) for (const [v, t] of [['ja', 'ewe'], ['ra', 'eyin'], ['gba', 'koko'], ['gbe', 'eni'], ['ra', 'koko']]) {
    const what = `own errand ${v}-${t}-${who}`; DOING.demo.off = true; choose(w, 'who', who).click(); choose(w, 'verb', v).click(); if (t !== w.thing) choose(w, 'thing', t).click(); must(w.verb === v && w.thing === t && w.who === who, what + ' is not what was chosen');
    await until(() => w.says.textContent && w.far >= 1, what + ': it ends', 12000); must(w.good !== w.says.textContent.startsWith('He comes back with empty hands'), what + ': ' + w.says.textContent); w.mine = {}; hushed(); await shot('write-' + v + '-' + t + '-' + who); n++;
  }
  choose(w, 'verb', 'gbe').click(); choose(w, 'thing', 'ewe').click(); must(w.verb !== 'gbe', 'he lifts leaves'); w.mine = {}; await wait(300);
}
if (does('pull')) {
  // ---- what the reader pulls
  for (const s of kind('moments')) { const key = s.box.dataset.key + (s.box.dataset.i ?? ''); await see(s); { const r = b(s, 'pic').getBoundingClientRect(); must(r.width >= 40 && r.height >= 40, key + ' is too small to take hold of'); } heard.length = 0; await pull(s, .2); await wait(700); must(!s.done && !heard.length, key + ' is done after a small pull'); await shot(key + '-before'); await order(row(s.row), () => pull(s), key); await until(() => s.done, key + ' is not done'); await wait(200);
    for (const [i, w] of s.row.words.entries()) { const t = b(s, 'b' + i); if (s.row.say && i) continue; /* every board of a recorded sentence plays the whole sentence */ if (w.say || s.row.say) await order([w.say ?? s.row.say], () => t.click(), `${key}: ${w.yo}`); else must(!t || t.hidden, `${key}: ${w.yo} can be touched but says nothing`); } await shot(key); slim(key); n++; }
}
if (does('rest')) {
  // ---- he comes home
  { const s = scene('home'), go = s.btn; await see(s); must(!b(s, 'bubble') || b(s, 'bubble').hidden, 'he speaks before he has given her the leaves'); await order([], () => go.click(), 'giving'); await until(() => b(s, 'bubble') && !b(s, 'bubble').hidden, 'the greeting can be touched'); must(s.at === 1 && go.hidden, 'the errand looks finished too early'); await shot('home-given');
    await order(row(D.home.done), () => b(s, 'bubble').click(), 'the greeting'); await until(() => !go.hidden, 'the errand is finished'); must(/finished/.test(s.says.textContent), 'nobody says that the errand is finished'); await shot('home-said'); go.click(); await wait(200); must(s.at === 0, 'he does not come home again'); n += 2; }
  for (const s of kind('grow')) { await see(s); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 9000); must(s.live.textContent.includes(s.w.yo), s.w.yo + ' is not said'); await shot('grow-' + s.box.dataset.word); n++; }
  // ---- the words in the text, and the folded list
  const fold = document.querySelector('#names details'); must(fold && !fold.open, 'the long list is not folded'); location.hash = '#names'; await until(() => fold.open, '#names opens the list'); await wait(300);
  const list = $$('[data-say]', fold); must(list.length >= 30, `only ${list.length} verbs in the long list`);
  for (const a of $$('[data-say]')) { await order([a.dataset.say], () => a.click(), a.textContent); n++; }
  for (const a of $$('button:not([data-say]), a').filter((x) => /\bsay\b/.test(x.className))) must(a.dataset.say, a.textContent + ' looks as if it can be heard');
}
must(!/[{}]|\[\[|\]\]/.test(document.querySelector('main').innerText), 'notation left in the text'); for (const a of $$('a[href^="#"]')) must(document.getElementById(decodeURIComponent(a.hash.slice(1))), 'a link to nowhere: ' + a.hash); slim('end');
return `${n} things tried`;
