// The page about questions (yoruba/asking/): somebody asks, what they already think is drawn above them, and the answer fits into the hole, rubs the drawing out or does not fit.
// Whatever is touched plays the recording the page says it plays, one at a time; a line with no recording is silent.
//   node tools/devcheck/check.mjs yoruba/asking tools/devcheck/plays/yoruba_asking.js
// @realtime
// @run yoruba/asking --query=check=one
// @run yoruba/asking --query=check=two
// @run yoruba/asking --query=check=rest
// @run yoruba/asking --query=check=one SIZE=360x640
// @run yoruba/asking --query=check=two SIZE=360x640
// @run yoruba/asking --query=check=rest SIZE=360x640
// @run yoruba/asking --query=check=one SIZE=1280x760
// @run yoruba/asking --query=check=two SIZE=1280x760
// @run yoruba/asking --query=check=rest SIZE=1280x760
const part = new URLSearchParams(location.search).get('check'), does = (n) => !part || part === n, ONE = ['gate', 'door', 'bowls', 'mat'];
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], $ = (id) => document.getElementById(id);
await until(() => window.ASKING?.ready, 'painted'); ASKING.demo.off = true; // the pictures no longer move by themselves
const { DATA: D, scenes } = ASKING, slim = (w) => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the page scrolls sideways (${w})`); slim('start');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop()), name = (s) => s.split('/').pop();
// ---- every sound is a released recording and not a joined one; part of a recording is played only inside its own ends
const real = new Map();
for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') real.set(name(w.audio), 0);
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.set(name(e.audio), 0);
for (const [k, s] of Object.entries(D.say)) { must(real.has(name(s.audio)), k + ' is not a recording that may be played'); must(!stand.includes(name(s.audio)), k + ' is a joined stand-in'); if (s.clip) must(s.clip[0] >= 0 && s.clip[1] > s.clip[0], k + ' has no length'); }
// ---- listen
const heard = [], on = new Set(), start = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () { heard.push(name(this.dataset.key ? D.say[this.dataset.key].audio : this.src)); on.add(this); return start.call(this); };
const file = (k) => name(D.say[k].audio), hushed = () => { for (const a of on) a.pause(); }; let n = 0;
const order = async (keys, act, what) => {
  heard.length = 0; act(); n++; if (!keys.length) { await wait(140); must(!heard.length, `${what} has no recording, and something played`); return; }
  await until(() => heard.length >= keys.length, `${what}: ${keys.length} sounds`, 12000); must(heard.join() === keys.map(file).join(), `${what}: the wrong sound, ${heard.join(' + ')} and not ${keys.join(' + ')}`);
  const m = [...on].filter((a) => !a.paused && !a.ended).length; must(m <= 1, `${what}: ${m} sounds at once`);
};
const row = (r) => (!r ? [] : r.say ? [r.say] : r.words.every((w) => w.say) ? r.words.map((w) => w.say) : []), b = (s, id) => s.box.querySelector(`[data-id="${id}"]`), kind = (k) => scenes.filter((s) => s.box.dataset.scene === k), see = async (s) => { s.box.scrollIntoView({ block: 'center', behavior: 'instant' }); await wait(120); };
const reach = (el, what) => { const r = el.getBoundingClientRect(); must(r.width >= 40 && r.height >= 40 && r.left >= -1 && r.right <= document.documentElement.clientWidth + 1, what + ' cannot be touched'); }, shot = async (k) => { window.__shot(k); await wait(420); };

for (const s of kind('talk')) {
  if (!does(ONE.includes(s.key) ? 'one' : 'two')) continue; await see(s);
  for (const k of s.keys) {
    const t = s.T[k], what = `${s.key}, ${k}`, who = b(s, 'who-' + k), tab = s.tabs.find((x) => x.dataset.k === k); must(who || tab, what + ' cannot be asked'); if (tab) reach(tab, what);
    hushed(); await order(row(t.q), () => (who && !who.hidden ? who : tab).click(), what); must(s.row === t.q && !s.says.textContent, what + ' does not begin with the question'); await until(() => s.val('in:' + k) >= 1, what + ': the thought appears', 4000); await shot(`${s.key}-${k}-asked`);
    for (const [i, w] of t.q.words.entries()) { const p = b(s, 'b' + i); if (w.say || t.q.say) await order([w.say ?? t.q.say], () => p.click(), `${what}: ${w.yo}`); else must(!p || p.hidden, `${what}: ${w.yo} can be touched but says nothing`); }
    const set = s.sets.find((p) => p.dataset.for === k); must(s.sets.every((p) => p.hidden === (p !== set)), what + ': other answers are shown');
    for (const [i, a] of t.a.entries()) { const button = set.querySelectorAll('button')[i], it = `${what}, answer ${i + 1}`; reach(button, it); must(['yes', 'no', 'fit', 'miss', 'open'].includes(a.kind), it + ' does nothing'); hushed(); await order(row(a.row), () => button.click(), it); must(s.says.textContent === a.says && button.getAttribute('aria-pressed') === 'true', it + ' is not explained'); if (a.row) must(s.row === a.row, it + ' is not on the boards'); await until(() => s.val('re:' + k) >= 1, it + ' is finished', 7000); await shot(`${s.key}-${k}-${i}`); slim(it); }
  }
}
if (does('rest')) {
  { const [s] = kind('lift'); await see(s); reach(b(s, 'se'), 'ṣé'); await order([], () => b(s, 'se').click(), 'ṣé lifted away'); must(s.live.textContent.startsWith('o ti jẹun') || s.live.textContent.startsWith('O ti jẹun'), 'the sentence without ṣé'); await until(() => s.val('l') >= 1, 'ṣé is away', 4000); await shot('lift'); await order([D.lift.ask.say], () => b(s, 'se').click(), 'ṣé put back'); }
  { const [s] = kind('night'), go = $('riddle-go'); await see(s); for (const r of D.riddles) { must(s.phase === 'call' && !go.hidden, 'the riddle is not called'); go.click(); await wait(200); must(s.phase === 'ask' && $('riddle-text').textContent.includes(r.q), r.is + ' is not asked'); const wrong = Object.keys(D.wrong).find((k) => k !== r.at); for (const k of Object.keys(D.wrong)) reach(b(s, 't-' + k), k); b(s, 't-' + wrong).click(); await wait(60); must(s.phase === 'ask' && $('riddle-says').textContent.startsWith('No'), 'a wrong answer is taken'); b(s, 't-' + r.at).click(); await wait(60); must(s.phase === 'done' && $('riddle-says').textContent === r.says, r.is + ' is not taken'); await until(() => s.val('ok') >= 1, r.is + ' is shown', 5000); await shot('riddle-' + r.at); go.click(); await wait(80); n += 2; } must(s.i === 0, 'the riddles do not begin again'); }
  { const [s] = kind('giveup'); await see(s); for (let i = 0; i < 6; i++) { $('giveup-go').click(); await wait(120); n++; } must(s.i === -1, 'giving up does not begin again'); }
  { const [s] = kind('hands'); await see(s); for (const [i, h] of D.hands.entries()) { reach(s.tabs[i], h.ask.en); s.tabs[i].click(); await wait(80); must(s.row === h.ask, h.ask.en); b(s, 'move').click(); await wait(80); must(s.row === h.tell, h.tell.en); await until(() => s.val('m') >= 1, 'handed over', 4000); await shot('hands-' + i); n += 2; } }
  { const [s] = kind('fit'); await see(s); for (const f of D.fit) { must(!s.row.en && s.row.words.every((w) => !w.en), 'the English gives the answer away'); for (let i = 0; i < 3; i++) { reach(b(s, 'p-' + i), 'a picture'); must(b(s, 'p-' + i).getAttribute('aria-label'), 'a picture has no name'); } const at = (k) => b(s, 'p-' + s.list[s.n].order.indexOf(k)); await order([], () => at(f.pics[1]).click(), 'the wrong picture'); must(!s.right && $('fit-says').textContent.startsWith('No') && $('fit-next').hidden, 'the wrong picture is taken'); await order(row(f.q), () => at(f.pics[0]).click(), f.q.en); must(s.right && $('fit-says').textContent.startsWith('Yes') && !$('fit-next').hidden, 'the right picture is not taken'); hushed(); await shot('fit-' + s.n); $('fit-next').click(); await wait(120); } must(s.n === 0, 'the practice does not begin again'); }
  for (const s of kind('grow')) { await see(s); must(s.wide * s.z <= s.W && s.out.w * s.z <= s.W, s.w.yo + ' is wider than its picture'); await order(s.w.say ? [s.w.say] : [], () => b(s, 'g').click(), s.w.yo); await until(() => s.far === 1, s.w.yo + ' is made', 7000); await shot('grow'); }
  for (const a of $$('[data-say]')) await order([a.dataset.say], () => a.click(), a.textContent);
  for (const id of ['came', 'gate', 'table', 'names', ...[1, 2, 3, 4, 5, 6, 7].map((i) => 'part-' + i)]) must($(id), 'no place called ' + id);
  for (const a of $$('a[href^="#"]')) must($(a.getAttribute('href').slice(1)), 'a link to nowhere: ' + a.getAttribute('href'));
}
// ---- everything that can be touched is a real button or link with a name
for (const t of $$('button, a').filter((x) => !x.hidden && x.getAttribute('aria-hidden') !== 'true')) must((t.getAttribute('aria-label') || t.textContent).trim(), 'a button without a name: ' + t.outerHTML.slice(0, 90)); slim('end');
return `${n} sounds and names touched`;
