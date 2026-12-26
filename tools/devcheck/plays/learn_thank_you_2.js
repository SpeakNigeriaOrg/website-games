// The thank-you answer page grown from the inside (learn/yoruba/thank-you-2/): every live figure is touched; each touch must bring a real recording at once; the page
// stays a page: one column, no sideways scroll, nothing to touch under 44 px, nothing that marks or scores; and every Yorùbá word on it is spelled as a source spells it.
//   mkdir -p tools/devcheck/out/learn/yoruba && node tools/devcheck/check.mjs learn/yoruba/thank-you-2 tools/devcheck/plays/learn_thank_you_2.js
// @run learn/yoruba/thank-you-2
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], out = [];
const until = async (f, ms, what) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout: ' + what); await wait(20); } };
const shot = async (n) => { window.__shot(n); await wait(450); }, must = (ok, what) => { if (!ok) throw new Error(what); };
const kit = await (await fetch('../../../content/content.json')).json(), ex = await (await fetch('../../../content/examples.json')).json();
const file = (u) => decodeURI(new URL($$('[data-from]').find((b) => b.dataset.a === u)?.dataset.from ?? u, location.href).pathname).split('/').pop(), allowed = new Set();
for (const w of kit.words) { if (w.audio && w.inclusion?.path === 'included') for (const a of [w.audio, ...(w.syllables || []).map((s) => s.audio)]) if (a) allowed.add(file(a)); }
for (const e of ex.examples) if (!e.checks.length && !e.captureFault) allowed.add(file(e.audio));
let last = null; const real = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { last = { file: file(this.src), at: this.currentTime }; return real.call(this); };
/** Does it, and waits for a recording to sound. want: the kit word, or the start of the sentence's id. */
const heard = async (act, want, what) => {
  last = null; const n = window.__page.plays, t = performance.now(); act(); await until(() => last && window.__page.plays > n, 4000, what + ' brought no sound');
  must(allowed.has(last.file), `${what}: ${last.file} is not a recording that may be played`); const w = kit.words.find((x) => x.id === want), f = w ? file(w.audio) : null;
  must(w ? last.file === f : !want || last.file.startsWith('ex-' + want), `${what}: played ${last.file}, not ${want}`); return Math.round(performance.now() - t);
};
await until(() => $$('[data-c]').every((b) => b.dataset.from), 6000, 'the cut recordings were not fetched'); must($('.answer .play'), 'no Hear it'); must($('.answer .play').getBoundingClientRect().bottom < innerHeight, 'Hear it is not on the first screen');
const screens = document.documentElement.scrollHeight / innerHeight; out.push(`${screens.toFixed(2)} screens at ${innerWidth}x${innerHeight}`);
const LONGEST = globalThis.__LONGEST ?? 5.5; if (innerWidth === 430) must(screens <= LONGEST, `the page is ${screens.toFixed(2)} screens long`);
const slim = () => must(document.documentElement.scrollWidth - innerWidth <= 1, 'the page scrolls sideways'); slim();
const times = [await heard(() => $('.answer .play').click(), 'o_se_thank_you', 'Hear it')]; await wait(900);
// who: everybody
for (const f of $$('.fig-who .face')) {
  const elder = !!f.dataset.c; times.push(await heard(() => f.click(), elder ? 'ab91a955' : 'o_se_thank_you', f.textContent)); if (elder) must(Math.abs(last.at - 1.48) < 0.1, `the cut started at ${last.at}`);
  must(f.getAttribute('aria-pressed') === 'true' && $$('.fig-who .face[aria-pressed=true]').length === 1, 'the face touched is not the one chosen'); const s = $$('.fig-who .stack>.show'); must(s.length === 1, 'more than one phrase is shown'); if (elder && f.nextElementSibling === null) await shot('who'); await wait(250);
}
for (const b of $$('.yo-say')) { times.push(await heard(() => b.click(), '', b.textContent)); await wait(200); }
// the tune, slowly
for (const a of $$('.mel a.syl')) { times.push(await heard(() => a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })), '', 'a syllable')); await wait(150); }
const slow = $('#slowly [data-seq]'); $('.answer a[href="#slowly"]').click(); await until(() => slow.classList.contains('on'), 1500, 'Slowly'); await until(() => !slow.classList.contains('on'), 9000, 'the slow take'); await shot('slowly');
const d = (id) => kit.words.find((w) => w.id === id).display.normalize('NFC');
// a sentence, word by word: the words light in order as it is said
for (const l of $$('.fig-line')) {
  const b = $('.play', l), w = $$('.sb', l), lit = new Set(); l.scrollIntoView({ block: 'center', behavior: 'instant' }); times.push(await heard(() => b.click(), '', w[0].textContent)); const t = Date.now();
  while (b.classList.contains('on') && Date.now() - t < 12000) { w.forEach((x, i) => x.classList.contains('lit') && lit.add(i)); if (lit.size === 2 && !l.dataset.shot) { l.dataset.shot = 1; window.__shot('line' + $$('.fig-line').indexOf(l)); } await wait(20); }
  must(lit.size === w.length, `only ${lit.size} of ${w.length} words lit`);
}
// the phrase opened and closed
const open = $('.fig-open'), step = () => $('.stack>.show', open); let k = 0; for (const want of ['seun_do_well', 'se_to_do', 'o_se_thank_you']) { times.push(await heard(() => $('.play', step()).click(), want, 'opening, step ' + ++k)); await wait(320); if (k < 3) { slim(); open.scrollIntoView({ block: 'center', behavior: 'instant' }); await shot('open' + k); } }
must($$('.stack>*', open).indexOf(step()) === 0, 'it did not close');
// the marks
for (const [i, want] of ['o_se_thank_you', 'ose_soap'].entries()) { times.push(await heard(() => $$('.fig-marks .pick')[i].click(), want, 'the marks')); await wait(320); const got = $$('.fig-marks .cell').map((c) => ($('.mark.show', c) ?? $('.bare', c)).textContent).join(''); must(got === d(want).replace(/\s/g, ''), `the letters say ${got}`); $('.fig-marks').scrollIntoView({ block: 'center', behavior: 'instant' }); await shot('marks' + i); }
for (const b of $$('main .play[data-p],main .play[data-a]')) if (b.offsetParent && getComputedStyle(b).visibility !== 'hidden') await heard(() => b.click(), '', b.textContent || b.getAttribute('aria-label')); // anything else that plays
// size of what can be touched (words inside a sentence, and links in running text, count by their height)
const small = $$('main button,main a.play,main a.syl,main .grip,main .nx,main summary').filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map((b) => `${b.className.baseVal ?? b.className} "${b.textContent.trim().slice(0, 20)}" ${Math.round(b.getBoundingClientRect().width)}x${Math.round(b.getBoundingClientRect().height)}`);
must(!small.length, 'too small to touch: ' + small.join('; '));
// spelling: every word with a mark, against the sources, and nothing here that scores
const words = (s) => s.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+/gu) || [], known = new Set(['yorùbá']);
for (const w of kit.words) { for (const x of words(w.display ?? '')) known.add(x); for (const s of w.syllables || []) known.add(s.text.normalize('NFC').toLowerCase()); } for (const e of ex.examples) for (const x of words(e.display)) known.add(x);
const parts = await (await fetch('../../../content/parts.json')).json(); for (const w of parts.words) for (const x of words(w.display)) known.add(x);
const page = document.body.cloneNode(true); for (const e of page.querySelectorAll('script,style,.typed-in')) e.remove(); const texts = []; const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT); while (walk.nextNode()) texts.push(walk.currentNode.data);
const seen = new Set(texts.flatMap(words).filter((w) => /[^\x00-\x7f]/.test(w))), odd = [...seen].filter((w) => !known.has(w)); must(!odd.length, 'spelled as no source spells it: ' + odd.join(', '));
must(!/your turn|\bscore|try again|\bcorrect\b/i.test(page.textContent), 'the page asks for a performance');
slim(); times.sort((a, b) => a - b); out.push(`${times.length} touches answered by real recordings, median ${times[times.length >> 1]} ms, slowest ${times.at(-1)} ms`, `${seen.size} different Yorùbá words, every one found in a source`);
return out.join(' | ');
