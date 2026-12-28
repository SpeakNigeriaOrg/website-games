// The story of one word, foríkorí (yoruba/heads-together/): the film is played to its end, both words are opened and closed, every piece is touched. What sounds is a real
// recording and says what the page says it says; the letters stand where the marks put them, and the heights agree with the sound the source gives; nothing scrolls sideways.
//   node tools/devcheck/check.mjs yoruba/heads-together tools/devcheck/plays/yoruba_heads_together.js
// @run yoruba/heads-together
// @run yoruba/heads-together SIZE=360x640
// @run yoruba/heads-together SIZE=1280x760
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); };
await until(() => window.WALLS?.painted && window.__film, 'painted');
const D = await (await fetch('words.json')).json(), P = WALLS.plates, { parse } = await import(new URL('../thank-you-2/tune.js', location.href).href), accents = (t) => (t.normalize('NFD').match(/[\u0300\u0301]/g) ?? []).length;
const slim = () => must(document.documentElement.scrollWidth <= document.documentElement.clientWidth, 'the page scrolls sideways'); slim(); await shot('top');
// ---- only recordings that may be played, never a joined stand-in
const kit = (await (await fetch('../../content/content.json')).json()).words, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop());
for (const [k, s] of Object.entries(D.say)) { const w = kit.find((x) => 'kit:' + x.id === k); must(w && w.audio === s.audio && w.inclusion.path !== 'excluded', k + ' is not a recording that may be played'); must(w.display.normalize('NFC') === s.yo, k + ' says ' + w.display); must(!stand.includes(s.audio.split('/').pop()), k + ' is a joined stand-in'); }
const heard = [], start = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { heard.push(this.dataset.key ?? this.src); return start.call(this); };
const says = async (key, act, what) => { heard.length = 0; act(); if (!key) { await wait(80); must(!heard.length, `${what} has no recording, and something played`); return; } await until(() => heard.length, what + ': silence', 4000); must(heard.length === 1 && heard[0] === key, `${what}: heard ${heard}, not ${key}`); };
// ---- the film, from the first moment to the last
document.querySelector('#film .screen').scrollIntoView({ block: 'start', behavior: 'instant' }); await wait(200);
const said = document.querySelector('#film .said'), captions = [], T = __film.T, look = [T.lost + 1, T.touch + 1.2, T.know + 1.4, T.all + 3]; let shots = 0; heard.length = 0;
__film.start(); must(__film.playing, 'the film does not start'); await wait(60);
await until(() => { if (captions.at(-1) !== said.textContent) captions.push(said.textContent); if (shots < look.length && __film.t > look[shots]) window.__shot('film' + shots++); return __film.done; }, 'the end of the film', 40000);
must(captions.join('|') === __film.TOLD.map((x) => x[1]).join('|'), 'the film told: ' + captions.join('|')); must(!heard.length, 'the film has no sound, and something played'); must(__film.duration >= 15 && __film.duration <= 25, 'the film is ' + __film.duration + ' s long'); slim();
document.querySelector('#film .turn button').click(); await wait(300); must(__film.playing, 'it does not play again'); document.querySelector('[data-say]').click(); must(!__film.playing, 'the film goes on under a word'); await wait(200);
// ---- the words on the staff
let pieces = 0; must(P.length === 2, 'two words, not ' + P.length);
for (const p of P) {
  p.box.scrollIntoView({ block: 'center', behavior: 'instant' }); const id = p.d.id, b = (t) => $$(`[data-t=${t}]`, p.box), w = p.rows[0].ws[0], settled = async () => { await until(() => performance.now() - p.t0 > 1050, 'the letters settle'); await wait(60); };
  const stands = () => { // every letter is on the line its own mark asks for
    for (const r of p.rows) for (const q of r.runs) { const want = parse(q.d.yo).flatMap((x) => x.letters), got = q.ents.map((e) => ({ y: e.to.y, l: q.piece === null ? e.a : e.b })); must(want.length === got.length, `${q.d.yo}: ${got.length} letters painted`);
      got.forEach((x, i) => { must(x.l.c === want[i].c && x.l.up === want[i].up, `${q.d.yo}: a wrong letter`); must(x.y === r.y[want[i].tone], `${q.d.yo}: ${x.l.c} stands on the wrong line`); }); must(q.x >= p.L.x0 - 1 && q.x2 <= p.L.x1 + 3, q.d.yo + ' runs off its lines'); } };
  const marks = (n, when) => { const got = w.marks.filter((m) => m.now.z > .02).length; must(got === n, `${w.yo}, ${when}: ${got} marks painted, not ${n}`); };
  stands(); marks(accents(w.yo), 'closed'); await shot(id);
  await says(w.say, () => b('word')[0].click(), w.yo); must(w.open, w.yo + ' did not open'); await settled(); stands(); slim(); marks(accents(w.of.map((x) => x.yo).join('')), 'open'); await shot(id + '-open');
  must(b('piece').length === w.of.length, `${w.yo}: ${b('piece').length} pieces to touch`);
  for (let k = 0; k < w.of.length; k++) { pieces++; await says(w.of[k].say, () => b('piece')[k].click(), w.of[k].yo); const isHead = w.of[k].yo === 'orí'; must((WALLS.lit === 'head') === isHead, w.of[k].yo + ': the light is wrong'); if (isHead) must(/one more word/.test(p.live.textContent), 'the light says: ' + p.live.textContent); if (isHead && k === 1) { await wait(300); await shot(id + '-lit'); } }
  await says(w.say, () => b('seam')[0].click(), 'closing ' + w.yo); must(!w.open, 'the red arrows do not close ' + w.yo); await settled(); stands(); marks(accents(w.yo), 'closed again');
  for (const h of $$('button', p.box)) { const r = h.getBoundingClientRect(); must(r.width >= 43 && (r.height >= 43 || h.dataset.t === 'seam') && r.left >= -1 && r.right <= innerWidth + 1, `${id}: ${h.getAttribute('aria-label')} is ${Math.round(r.width)}x${Math.round(r.height)}, hard to touch`); }
}
must(parse(D.word)[0].syls.map((s) => s.tone).join('') === '1212', 'the word is not mid, high, mid, high, as /fō.ɾí.kō.ɾí/ is');
const on = P[1], lori = on.rows[0].ws[0], car = () => on.box.querySelector('[data-t=folk]').click(); await says(lori.say, car, 'the car'); must(lori.open, 'touching the car does not open the word'); await says(lori.say, car, 'the car'); must(!lori.open, 'nor close it');
for (const a of $$('[data-say]')) { await says(a.dataset.say, () => a.click(), a.textContent); must(a.textContent === D.say[a.dataset.say].yo, a.textContent + ' says something else'); await wait(50); }
must($$('.quiet').filter((q) => /not yet of the whole word/.test(q.textContent)).length === (D.heard ? 0 : 1), 'what the page says about the recording is not so');
return `${(document.documentElement.scrollHeight / innerHeight).toFixed(1)} screens, painted in ${WALLS.painted} ms | film ${__film.duration} s, ${captions.length} captions | ${pieces} pieces touched, ${Object.keys(D.say).length} recordings`;
