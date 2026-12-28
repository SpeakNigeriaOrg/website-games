// yoruba/brother-sister, every beat, by touch: node tools/devcheck/check.mjs yoruba/brother-sister tools/devcheck/plays/brother_sister.js
// (SIZE=360x640, the default 430x932, and --landscape; make tools/devcheck/out/yoruba first). Throws on the first thing that is not so.
// @run yoruba/brother-sister
// @run yoruba/brother-sister SIZE=360x640
// @run yoruba/brother-sister --landscape
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), P = window.PAGE, st = P.st, b = (n) => document.querySelector(`.wall [data-n="${n}"]`);
const must = (ok, what) => { if (!ok) throw new Error(what); }, until = async (f, what, ms = 12000) => { for (let t = 0; t < ms; t += 50) { if (f()) return; await wait(50); } throw new Error('never: ' + what); };
const lines = () => document.querySelector('.live').textContent.trim(), said = () => (P.said || []).at(-1);
const drag = async (n, dx, dy = 0) => { const e = b(n), r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, ev = (t, k) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: x + dx * k, clientY: y + dy * k })); ev('pointerdown', 0); for (let i = 1; i <= 10; i++) { ev('pointermove', i / 10); await wait(20); } ev('pointerup', 1); };
await until(() => P.kit, 'the kit');
// one screen, nothing cut off, everybody big enough to touch
const wall = document.querySelector('.wall').getBoundingClientRect(); must(Math.abs(wall.height - innerHeight) <= 2 && document.documentElement.scrollWidth <= document.documentElement.clientWidth, `the wall is ${Math.round(wall.width)}x${Math.round(wall.height)} on ${innerWidth}x${innerHeight}`);
for (const n of ['a', 'b', 'you', 'd']) { const r = b(n).getBoundingClientRect(); must(r.width >= 72 && r.height >= 72 && r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight, n + ' does not fit'); }
// every form in the page's text and data is the kit's, letter for letter, and leads to the kit's recording of it
const ex = (await (await fetch('../../content/examples.json')).json()).examples, love = ex.find((e) => e.display.replace(/\.$/, '') === document.querySelector('[data-k=love]').textContent), nfc = (s) => s.normalize('NFC');
must(love?.audio && ex.some((e) => e.id === '8efa3cc3-b4b9-458c-8ca2-1195b5048613' && e.audio), 'a sentence has no recording');
const marks = (s) => { const d = s.normalize('NFD'); return d.includes('\u0301') ? 'high' : d.includes('\u0300') ? 'low' : 'mid'; };
const kit = { egbon: 'egbon_older_sibling', aburo: 'aburo_younger_sibling', bro: 'aburo_lokunrin_younger_brother' }, forms = [];
for (const a of document.querySelectorAll('.answer a[data-k]')) { const k = a.dataset.k, w = kit[k] ? P.kit.byId[kit[k]] : null; must(!w || (a.textContent === w.display && a.dataset.s === w.syllables.map((s) => s.text).join(' ') && a.href === w.audio), 'not the kit: ' + a.textContent); must((await fetch(a.href, { method: 'HEAD' })).ok, 'no file ' + a.href); must(a.lang === 'yo', 'lang'); if (w) w.tone.perSyllable.forEach((s) => must(marks(s.text) === s.written, 'tune ' + s.text)); forms.push(a.textContent); }
must(P.kit.byId[kit.bro].display.endsWith(' ' + [...document.querySelectorAll('.answer span[lang=yo]')].at(-1).textContent) && [...document.querySelectorAll('.answer span[lang=yo]')].slice(0, 2).every((s, i) => s.textContent === P.kit.byId[[kit.egbon, kit.aburo][i]].display), 'the added word');
const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => JSON.parse(s.textContent)); for (const o of ld[0].hasPart) must(forms.map(nfc).includes(nfc(o.name.replace(/\.$/, ''))) && [...document.querySelectorAll('.answer a')].some((a) => a.href.endsWith(o.contentUrl.split('/').pop())), 'structured data: ' + o.name);
// counts: one heading, 150 words of answer, 25 English words on the wall, no long sentence twice
const words = (s) => (s.match(/[A-Za-z][\w'-]*/g) || []).length, answer = document.querySelector('.answer').innerText.trim().split(/\s+/).length; must(document.querySelectorAll('h1,h2,h3').length === 1 && answer <= 150, 'answer is ' + answer);
const all = []; (function walk(o) { typeof o === 'string' ? all.push(o) : Object.values(o).forEach(walk); })(P.LINES); const pairs = []; (function walk(o) { Array.isArray(o) && o.length === 2 ? pairs.push(o) : typeof o === 'object' && Object.values(o).forEach(walk); })(P.LINES);
const most = Math.max(...pairs.map((p) => 9 + 2 + words(p.join(' ').replace(/\{\w+\}/g, '')))); must(most <= 25, most + ' English words on the wall'); must(new Set(all).size === all.length, 'a line used twice');
// the pack the way on belongs to is there and open
const { PACKS } = await import('../../curriculum/packs.js'), pack = PACKS.find((p) => p.id === new URL(b('mum').href).searchParams.get('pack')); must(pack?.state === 'ready' && pack.pulls.includes(kit.egbon), 'the pack');
must((await fetch(b('mum').href, { method: 'HEAD' })).ok, 'the game');
// 1: touch the three
must(!b('word').hidden === false || st.beat === 0, 'start'); __shot('1-start'); await wait(400);
b('a').click(); await wait(350); must(said() === 'egbon' && st.word === 'egbon', 'the first touch says it'); await wait(1200); __shot('2-first-born'); await wait(300);
b('a').click(); await until(() => st.tall?.i === 2, 'the sentence to its last word'); __shot('3-tall'); await wait(700);
b('b').click(); await wait(1100); must(said() === 'egbon' && /boy/.test(lines()), 'a boy, the same word'); b('d').click(); await wait(1300); must(said() === 'aburo', 'the younger'); __shot('4-younger');
// 2: walk
await until(() => st.arrow === 'you', 'asked to move'); const gap = b('you').getBoundingClientRect().x - b('b').getBoundingClientRect().x + (b('you').offsetWidth - b('b').offsetWidth) / 2; await wait(300); __shot('5-move'); await wait(300);
await drag('you', -gap); await wait(900); must(st.order.join() === 'a,you,b,d' && said() === 'aburo' && st.word === 'aburo', 'past the boy'); __shot('6-passed'); await wait(700);
await drag('you', -gap); await wait(1300); must(/Nobody/.test(lines()), 'front'); __shot('7-front'); await drag('you', gap * 3); await wait(1500); must(st.order.at(-1) === 'you' && /everybody/.test(lines()), 'back'); __shot('8-back');
// 3: four calls, one of them wrong first
await until(() => st.beat === 3, 'Grandma'); let bad = 1; const seen = [];
for (let i = 0; i < 4; i++) {
  await until(() => st.open && st.sent === i, 'call ' + i); must(st.order[1] === 'you' && ['a', 'b', 'd'].every((n) => b(n).hidden || !b(n).querySelector('[lang=yo]')) && !lines().includes(P.FORM[st.want].text), 'the answer is given away'); must(b('word').hidden, 'the word is on the wall'); seen.push(st.want);
  if (!i) { __shot('9-call'); await wait(300); }
  const right = st.order[st.want === 'egbon' ? 0 : 2], other = st.order[st.want === 'egbon' ? 2 : 0];
  if (bad) { bad = 0; b(other).click(); await wait(800); __shot('10-wrong'); await until(() => st.open, 'open again'); }
  b(right).click(); await wait(500); if (i === 1) __shot('11-sent');
}
must(st.calls.length === 4 && !st.calls[0].ok && st.calls.slice(1).every((c) => c.ok), 'first tries are what count');
// 4 and 5: the piece, the photograph, the paper, the way on
await until(() => st.beat === 4, 'the piece'); await wait(900); __shot('12-which'); await wait(300); await drag('piece', -90 * wall.width / (wall.width > wall.height ? 867 : 360)); await wait(900); must(st.joined && said() === 'bro', 'joined'); __shot('13-brother');
await until(() => st.beat === 5, 'the photograph'); await wait(900); __shot('14-photograph'); must(!b('mum').hidden && !b('paper').hidden, 'the ways on'); b('paper').click(); await wait(300); must(/dinner/.test(lines()), 'tonight'); __shot('15-tonight');
const m = JSON.parse(localStorage.getItem('yo-games-memory-v1')), n = (k) => m[kit[k]]?.n ?? 0; must(n('egbon') + n('aburo') === 4 && n('bro') === 0 && m[kit.bro].met, 'the record: ' + JSON.stringify(m));
return { forms, answerWords: answer, wallWords: most, calls: seen, record: m };
