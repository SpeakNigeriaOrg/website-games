// The painted thank-you page (yoruba/thank-you-2/): every person is touched, every word opened, every piece touched and every word closed again. What sounds is a real
// recording, never a joined one; the pieces, heights and spellings are the sources'; nothing scrolls sideways; and the wall it grew from is still as it was.
//   node tools/devcheck/check.mjs yoruba/thank-you-2 tools/devcheck/plays/yoruba_thank_you_2.js
// @run yoruba/thank-you-2
// @run yoruba/thank-you-2 SIZE=360x640
// @run yoruba/thank-you-2 SIZE=1280x760
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 15000) => { for (let t = 0; t < ms; t += 20) { if (f()) return; await wait(20); } throw new Error('never: ' + what); };
const $$ = (s, r = document) => [...r.querySelectorAll(s)], shot = async (n) => { window.__shot(n); await wait(420); }, out = [];
await until(() => window.WALLS?.painted && window.__film, 'painted'); const D = await (await fetch('words.json')).json(), P = WALLS.plates, { parse } = await import(location.pathname + 'tune.js');
const kit = (await (await fetch('../../content/content.json')).json()).words, ex = (await (await fetch('../../content/examples.json')).json()).examples, stand = (await (await fetch('../../content/standins.json')).json()).active.map((s) => s.file.split('/').pop());
const slim = () => must(document.documentElement.scrollWidth <= innerWidth, 'the page scrolls sideways'); slim();
// ---- every sound in the page's list is a released recording, and says what the page says it says
const real = new Set(); for (const w of kit) if (w.audio && w.inclusion.path !== 'excluded') for (const a of [w.audio, ...w.syllables.map((s) => s.audio)]) if (a) real.add(a);
for (const e of ex) if (e.releaseOk && !e.captureFault && !e.checks.length) real.add(e.audio);
for (const [k, s] of Object.entries(D.say)) { must(real.has(s.audio), k + ' is not a recording that may be played'); must(!stand.includes(s.audio.split('/').pop()), k + ' is a joined stand-in'); }
// ---- listen to everything that plays, on any wall
const heard = []; const start = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { heard.push({ key: this.dataset.key ?? null, src: this.src }); return start.call(this); };
const says = async (key, act, what) => { heard.length = 0; act(); await until(() => heard.length, `${what}: silence`, 4000); must(heard.length === 1 && heard[0].key === key, `${what}: heard ${heard.map((h) => h.key ?? h.src)}, not ${key}`); };
const silent = async (act, what) => { heard.length = 0; act(); await wait(60); must(!heard.length, `${what} has no recording, and something played`); };
// ---- the first wall: its own script, its three people; ẹ ṣé is the cut from a sentence
for (const n of ['friend', 'gran', 'many']) { heard.length = 0; document.querySelector(`.wall [data-n=${n}]`).click(); await until(() => heard.length, n + ' is silent', 4000); if (n === 'friend') must(heard[0].src.endsWith(D.words.one.audio), 'the friend hears something else'); else must(heard[0].key === D.ese, `${n}: not the recorded ẹ ṣé but ${heard[0].src}`); await wait(160); }
heard.length = 0; $$('.answer button')[0].click(); await until(() => heard.length, 'the written ẹ ṣé', 4000); must(heard[0].key === D.ese, 'the written ẹ ṣé is not the cut');
// ---- each wall
let opened = 0, pieces = 0, people = 0; const speaks = new Set(), mute = new Set(), LIGHTS = ['do', 'thing', 'thanks', 'hand', 'spend', 'enough'];
for (const p of P) {
  p.box.scrollIntoView({ block: 'start', behavior: 'instant' }); const id = p.d.id, b = (t) => $$(`[data-t=${t}]`, p.box);
  const stands = () => { // every letter ends on the line its own mark asks for, spelled as the source spells it
    for (const r of p.rows) for (const q of r.runs) {
      const want = parse(q.d.yo).flatMap((w) => w.letters), got = q.ents.map((e) => ({ y: e.to.y, l: q.piece === null ? e.a : e.b })); must(want.length === got.length, `${q.d.yo}: ${got.length} letters painted`);
      got.forEach((x, i) => { must(x.l.c === want[i].c && !!x.l.dot === !!want[i].dot && x.l.up === want[i].up, `${q.d.yo}: a wrong letter`); must(x.y === r.y[want[i].tone], `${q.d.yo}: ${x.l.c} stands on the wrong line`); });
      must(q.x >= p.L.x0 - 1 && q.x2 <= p.L.x1 + 3, `${q.d.yo} runs off its lines on ${id}`);
    } };
  stands(); const settled = () => until(() => performance.now() - p.t0 > 1050, 'the letters settle'); await shot(id);
  const each = async () => { // open every word on the wall that opens, touch all its pieces, close it
    for (let i = 0; i < b('word').length; i++) {
      const w = p.rows.flatMap((r) => r.ws).filter((x) => x.of)[i], go = () => b('word')[i].click(); if (w.say) await says(w.say, go, w.yo); else await silent(go, w.yo);
      must(w.open, w.yo + ' did not open'); opened++; stands(); slim(); await settled(); await shot(`${id}-open${i}${p.at || ''}`);
      const n = b('piece').length; must(n === w.of.length, `${w.yo}: ${n} pieces to touch, ${w.of.length} in the source`);
      for (let k = 0; k < n; k++) {
        const q = w.of[k], touch = () => b('piece')[k].click(); pieces++; if (q.say) { await says(q.say, touch, q.yo + ' in ' + w.yo); speaks.add(q.yo); } else { await silent(touch, q.yo + ' in ' + w.yo); mute.add(q.yo); }
        const s = q.stem ?? q.hold?.stem; if (LIGHTS.includes(s)) { must(WALLS.lit === s, `${q.yo} did not light`); must(P.reduce((t, x) => t + x.count(s), 0) > 1, `${q.yo} is lit in one word only`); } else must(!WALLS.lit, `${q.yo} lit something`);
      }
      b('piece').at(-1).click(); must(!w.open, `${w.yo}: a second touch did not close it`); must(!WALLS.lit, 'the light stayed on'); await settled(); stands();
      const seam = () => b('seam').find((x) => x.getAttribute('aria-label').endsWith(w.yo)); seam().click(); must(w.open, 'the red mark does not open ' + w.yo); seam().click(); must(!w.open, 'the red mark does not close ' + w.yo); await settled();
    } };
  if (!p.d.pick) await each();
  for (let i = 0; i < b('folk').length; i++) {
    people++; heard.length = 0; b('folk')[i].click();
    if (p.d.pick) { must(p.lines.at(-1).words.at(-1).yo === p.d.rows[0].words.at(-1).alts[i].yo, 'the wrong word for this person'); stands(); await wait(400); await shot(`${id}-${i}`); await each(); }
    else if (p.pic[i].act === 'open') { const w = p.rows.flatMap((r) => r.ws).find((x) => x.of); must(w.open, 'touching this person does not open the word'); b('folk')[i].click(); must(!w.open, 'nor close it'); }
    else { await until(() => heard.length, `${id}: person ${i} brings no voice`, 4000); if (id === 'help') { must(p.put && heard[0].key === 'ex:c7257e12', 'me is not in the gap'); stands(); await settled(); await shot('help-in'); } }
    await wait(120);
  }
  for (let i = 0; i < b('hear').length; i++) { heard.length = 0; b('hear')[i].click(); await until(() => heard.length, id + ': the red triangle is silent', 4000); must(/^(ex|cut|kit):/.test(heard[0].key), heard[0].src); await wait(700); if (id === 'give-thanks') await shot('give-thanks-saying'); }
  for (let i = 0; i < b('plain').length; i++) { b('plain')[i].click(); await wait(30); }
  for (const h of $$('button', p.box)) { const r = h.getBoundingClientRect(); must(r.width >= 43 && (r.height >= 43 || h.dataset.t === 'seam') && r.left >= -1 && r.right <= innerWidth + 1, `${id}: ${h.getAttribute('aria-label')} is ${Math.round(r.width)}x${Math.round(r.height)}, hard to touch`); }
  slim();
}
const bare = (t) => t.toLowerCase().replace(/[.,?]/g, ''); for (const a of $$('[data-say]')) { await says(a.dataset.say, () => a.click(), a.textContent); must(bare(a.textContent) === bare(D.say[a.dataset.say].yo), a.textContent + ' says something else'); await wait(50); }
// ---- the light reaches the first wall, and goes when that wall is touched
const L0 = P.find((p) => p.d.id === 'long'); L0.box.querySelector('[data-t=word]').click(); L0.box.querySelector('[data-t=piece]').click(); must(WALLS.lit === 'do', 'do is not lit'); scrollTo(0, 0); await shot('first-lit'); document.querySelector('.wall').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); must(!WALLS.lit, 'still lit');
must(P.every((p) => ['names', 'reply', 'blessing'].includes(p.d.id) /* its part has just said it */ || p.box.previousElementSibling.textContent.length > 60), 'a wall with nothing said before it');
// ---- the list and the strip lead to the six parts, and the strip says where you are
const strip = $$('.where a'), list = $$('#more li a'), here = () => strip.findIndex((a) => a.hasAttribute('aria-current')) + 1; must(strip.length === 6 && list.length === 6 && $$('#more li canvas').length === 6 && $$('.num canvas').length === 6, 'six parts, six lines, six numbers'); scrollTo(0, 0); await wait(120); must(here() === 0, 'the strip is lit on the first wall');
for (const links of [list, strip]) for (let k = 1; k <= 6; k++) { links[k - 1].click(); await until(() => Math.abs(document.getElementById('part-' + k).getBoundingClientRect().top) < 40 && here() === k, 'link ' + k + ' does not lead to its part', 6000); must(strip[k - 1].getBoundingClientRect().bottom <= innerHeight + 1, 'the strip is out of reach'); }
for (const a of strip) must(a.scrollWidth <= a.clientWidth + 1 && a.getBoundingClientRect().height >= 44, a.textContent + ' does not fit the strip'); document.getElementById('more').scrollIntoView(); await wait(200); await shot('more');
await shot('strip');
// ---- the film: played to the end, its four voices in order
document.querySelector('#film .screen').scrollIntoView({ block: 'start', behavior: 'instant' }); await wait(200); heard.length = 0; __film.start(); let shots = 0; const look = [__film.T.q1 + 1, __film.T.look + 1.5, __film.T.glad + .8]; await until(() => { if (shots < 3 && __film.t > look[shots]) window.__shot('film' + shots++); return __film.done; }, 'the end of the film', 40000);
must(heard.map((h) => h.key).join() === 'ex:5c310a40,cut:ab91a955:1-2,ex:5c310a40,cut:5acd6221:0-1', 'the film says ' + heard.map((h) => h.key)); __film.start(); await wait(300); must(__film.playing, 'it does not play again'); L0.box.querySelector('[data-t=seam]').click(); must(!__film.playing, 'the film talks over a word');
// ---- the drive: one wrong gate, then everybody rightly
const { said } = await import('../../engine/pieces/sound.js'.replace('../../', new URL('../../', location.href).href)); document.querySelector('.start').click(); await until(() => window.RALLY?.ready, 'the road'); document.querySelector('.road').scrollIntoView({ block: 'start', behavior: 'instant' }); said.length = 0;
for (let i = 0; i < 7; i++) { await until(() => RALLY.ready && RALLY.n === i, 'question ' + i, 20000); if (!i) { await shot('drive'); RALLY.steer(1 - RALLY.right); await until(() => !RALLY.ready, 'the wrong gate', 20000); await until(() => RALLY.ready, 'the same question again', 20000); must(RALLY.n === 0, 'it went on after a wrong gate'); } RALLY.steer(RALLY.right); await until(() => !RALLY.ready, 'the gate ' + i, 20000); if (i < 6) { await until(() => document.querySelector('.road .pc-go'), 'who is next', 20000); document.querySelector('.road .pc-go').click(); } }
await until(() => RALLY.over, 'the end of the road', 20000); must(said.length === 6 /* the seventh has no recording */, 'the drive said ' + said.length + ' things'); slim(); await shot('drive-end');
 must(!/\bNew:|your turn|\bscore|try again/i.test(document.querySelector('main').textContent), 'the page asks for a performance');
out.push(`${P.length + 1} walls, ${(document.documentElement.scrollHeight / innerHeight).toFixed(1)} screens, painted in ${WALLS.painted} ms`, `${people} people, ${opened} openings, ${pieces} pieces touched, film ${__film.duration.toFixed(1)} s, drive done`, `pieces with a voice: ${[...speaks].join(' ')}`, `silent pieces: ${[...mute].join(' ')}`);
return out.join(' | ');
