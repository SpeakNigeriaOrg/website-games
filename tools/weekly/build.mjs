// What there is to hear for each week of the 91 classes: node tools/weekly/build.mjs   -> dev/games/weekly/words.json   (--check: is it up to date?)
// Two classes make a week. For every word of a week: the recording of the word alone, or the word as it stands in a recorded sentence (only where the timing is sure),
// and the whole sentences it is in. Nothing is joined together here and nothing is typed: words come from the classes, recordings from the kit. Run it again when recordings arrive.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { bankOf } from '../bank/lookup.mjs';
const G = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dev/games') + '/', read = (f) => JSON.parse(fs.readFileSync(G + 'content/' + f, 'utf8'));
const { W } = await import(G + 'slides/words.js'), { CLASSES } = await import(G + 'slides/course/index.js'), { usable } = await import(G + 'engine/recording.js');
const kit = read('content.json').words, ex = read('examples.json').examples, tm = read('timings.json');
const plain = (x) => x.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\s-]/gu, '').replace(/\s+/g, ' ').trim(), OUT = G + 'weekly/words.json';
const wordsOf = (v, o = new Set()) => { if (Array.isArray(v)) v.forEach((x) => wordsOf(x, o)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => wordsOf(x, o)); else if (typeof v === 'string' && W[v]?.yo) o.add(v); return o; };
// the same letters can be two words (mọ́ "clean", mọ́ "against"): the sound will do for either, the picture only where the meanings share a word
const STOP = new Set(['a', 'an', 'the', 'to', 'of', 'or', 'be', 'on', 'in', 'it', 'is', 'your', 'you']), said = (t) => new Set((t ?? '').toLowerCase().split(/[^a-z]+/).filter((x) => x && !STOP.has(x)));
const same = (a, b) => { const B = said(b); return [...said(a)].some((x) => B.has(x) || B.has(x + 's') || B.has(x.replace(/s$/, ''))); };
const byForm = new Map(); for (const w of kit) if (usable(w, 'hear') && w.durationS) { const k = plain(w.display); byForm.set(k, [...(byForm.get(k) ?? []), w]); }
const good = ex.filter((e) => e.releaseOk && !e.captureFault && !e.checks.length && tm.sentences[e.id]);
/** where a word stands in a sentence: [from s, to s, how sure], or null. Two words with a space between them count as one stretch */
function stands(e, form) { const want = form.split(' '), have = e.display.split(/\s+/).map(plain), t = tm.sentences[e.id]; if (have.length !== t.length) return null;
  for (let i = 0; i + want.length <= have.length; i++) if (want.every((x, k) => have[i + k] === x)) return [t[i][0], t[i + want.length - 1][1], Math.min(...t.slice(i, i + want.length).map((x) => x[2]))]; return null; }
// the picture the children know from class comes first (the person who does it in class does it here), then the kit's. No picture is better than a vague one
const ART = new Set(fs.readdirSync(G + 'slides/art')), VAGUE = new Set(['eekanna', 'mo', 'ki', 'dupe', 'feran', 'pele', 'fun', 'soro', 'funfun']), pictured = (w) => { for (const n of [w.draw, w.act && `one-${w.act}-${w.cast?.[0] ?? 'child'}`]) if (typeof n === 'string' && ART.has(n + '.webp')) return `slides/art/${n}.webp`; return null; };
const MORE = new Map(fs.existsSync(G + 'content/more.json') ? read('more.json').words.map((w) => [plain(w.display), w.id]) : []); // words from the bank that a game can ask for by name (engine/engine.js loadContent)
const FAINT = new Set(['obinrin']); // swallowed at the end of its only sentence: not for the ear
const weeks = [], seen = new Set(), none = [];
for (let n = 1; n <= Math.ceil(CLASSES.length / 2); n++) {
  const two = CLASSES.filter((k) => Math.ceil(k.n / 2) === n), ids = new Set(); for (const k of two) wordsOf((await k.load()).default, ids);
  const forms = new Set(), words = [];
  for (const id of ids) { const w = W[id], form = plain(w.yo); if (!form || forms.has(form) || (w.letter && !/^[nk]\d/.test(id))) continue; forms.add(form);
    const rows = byForm.get(form) ?? [], row = rows.find((r) => same(w.en, r.gloss)) ?? rows[0], o = { id, yo: w.yo, en: w.en, fresh: !seen.has(form) }; seen.add(form);
    if (row) { o.kit = row.id; o.who = row.person; o.audio = row.audio; o.s = row.durationS; if (!w.cast && !VAGUE.has(id) && same(w.en, row.gloss) && row.image && !row.imageCheck) o.image = 'content/' + row.image; }
    if (!VAGUE.has(id)) o.image = pictured(w) ?? o.image;
    const at = good.map((e) => [e, stands(e, form)]).filter(([, t]) => t), sure = at.filter(([, t]) => t[2] >= .7 && t[1] - t[0] >= .3).sort((a, b) => a[0].durationS - b[0].durationS);
    const b = !row && bankOf(w.yo); if (b) { o.who = b.src === 'ours' ? 'Femi' : b.src === 'bible' ? 'bible' : 'many-' + b.voice; /* the games of the ear set words of like voices side by side */ o.audio = b.audio.replace(/^content\//, ''); o.s = b.s; o.bank = true; if (MORE.has(form)) o.more = MORE.get(form); }
    if (!row && !b && sure[0] && !FAINT.has(id)) { const [e, t] = sure[0]; o.cut = true; o.who = e.person; o.audio = e.audio; o.from = t[0]; o.to = t[1]; o.s = +(t[1] - t[0]).toFixed(2); }
    if (sure.length) o.lines = sure.filter(([e]) => e.durationS < 3.2 && e.display.split(/\s+/).length > 2).slice(0, 4).map(([e, t]) => ({ yo: e.display, en: e.gloss[0].toUpperCase() + e.gloss.slice(1), audio: e.audio, s: e.durationS, from: t[0], to: t[1] }));
    if (o.audio) words.push(o); else if (o.fresh) none.push(`${n} ${w.yo}`); }
  words.sort((a, b) => b.fresh - a.fresh || !!a.cut - !!b.cut); weeks.push({ n, titles: two.map((k) => k.title), words });
}
// the Yorùbá in the things to do away from the screen: spelled as in class, with its recording where there is one; and a picture for every game
const { WEEKS, GAMES } = await import(G + 'weekly/weeks.js'), say = {}, all = new Map(weeks.flatMap((w) => w.words).reverse().map((o) => [plain(o.yo), o]));
for (const id of new Set(WEEKS.flatMap((w) => [...w.home.matchAll(/\{(?:q:)?(\w+)(?:\|[^}]*)?\}/g)].map((m) => m[1])))) { if (!W[id]?.yo) throw new Error(`weekly/weeks.js: no word "${id}" in slides/words.js`); const o = all.get(plain(W[id].yo)); say[id] = { yo: W[id].yo, en: W[id].en, ...(o && !o.cut ? { audio: o.audio } : bankOf(W[id].yo) ? { audio: bankOf(W[id].yo).audio.replace(/^content\//, '') } : {}) }; }
// Words in the Wind says the sentences of the week's own classes (tools/lines/breeze.mjs, run before this): how many can be heard. It is the week's game only where there are four or more; elsewhere the page offers it as something extra
const CALLS = JSON.parse(fs.readFileSync(G + 'breeze/data.json', 'utf8')), calls = WEEKS.map((_, n) => CALLS.weeks[n]?.length ?? 0); WEEKS.forEach((w, n) => { if (w.play === 'breeze' && calls[n] < 4) throw new Error(`week ${n}: only ${calls[n]} sentences for breeze`); });
const thumbs = Object.fromEntries(Object.keys(GAMES).map((g) => { const f = [`${g}/thumb.jpg`, `${g}/thumb.png`, `art/game_${g}.png`, `art/proto_${g}.png`].find((q) => fs.existsSync(G + q)); if (!f) throw new Error('no picture for ' + g); return [g, f]; }));
for (const [n, w] of WEEKS.entries()) for (const x of [w.ear, w.play]) if (x && !GAMES[x.split('&')[0]]) throw new Error(`week ${n}: no game ${x}`);
const SETS = JSON.parse(fs.readFileSync(G + 'units/sets.json', 'utf8')); for (const [n, w] of WEEKS.entries()) for (const x of [w.ear, w.play]) { const id = x?.match(/&set=([\w-]+)/)?.[1]; if (!id) continue; const s = (SETS.sets ?? SETS)[id]; if (!s) throw new Error(`week ${n}: no set ${id}`); if (s.from > 2 * n) throw new Error(`week ${n}: the set ${id} is for class ${s.from} and later`); }
// the listening game of each week: which recorded words it can really play. new: words of next week nobody has met; old: met before. Too few, and it is filled up with the newest words it can use
const byId = Object.fromEntries(kit.map((w) => [w.id, w])), FITS = {}, LEAST = 6; for (const g of ['drum', 'train', 'fish', 'baby', 'stretchy']) FITS[g] = (await import(G + g + '/fit.js')).fit;
// the engine's own rule for what such a game is given (engine/engine.js loadContent, opened with ?path=)
const { may } = await import(G + 'engine/roles.js'), clear = (w) => { const l = w.tone?.learner; return !!l && l.matchesWritten === true && l.highLowSwaps === 0 && (w.tone.perSyllable ?? []).every((s) => s.pWritten >= .9); };
const given = (f, w) => { const one = (f.voices ?? 'single') === 'single'; return (!w.inclusion || w.inclusion[one ? 'pathTone' : 'path'] === 'included') && (!one || (w.person ?? 'Femi') === 'Femi') && (f.job !== 'sound' || clear(w)) && may(w, 'prompt').ok; };
const ears = WEEKS.map((w, n) => { if (!w.ear) return null; const g = w.ear.split('&')[0], before = WEEKS[n - 1]?.ear?.split('&')[0]; if (g === before) throw new Error(`week ${n}: ${g} two weeks running`);
  const can = (x) => (FITS[g] ? x.kit && !x.cut && given(FITS[g], byId[x.kit]) && FITS[g].canUse(byId[x.kit]) : g === 'fireflies' || g === 'hens' || (x.kit && !x.cut)), next = weeks[n].words.filter(can), ids = (l) => [...new Set(l.map((x) => x.kit))], fresh = ids(next.filter((x) => x.fresh)), all = ids(next).slice(0, 14);
  // a round of these games holds four to six words: the new ones are the ones to bring, the rest fill it up
  const focus = FITS[g] && fresh.length ? fresh : all, review = all.filter((x) => !focus.includes(x));
  for (let k = n; k > 0 && focus.length + review.length < LEAST + 2; k--) for (const x of weeks[k - 1].words) if (can(x) && x.kit && !focus.includes(x.kit) && !review.includes(x.kit) && focus.length + review.length < LEAST + 2) review.push(x.kit);
  if (n > 3 && focus.length + review.length < LEAST && FITS[g]) throw new Error(`week ${n}: ${g} has only ${focus.length + review.length} words`); return { new: next.filter((x) => x.fresh).length, old: next.filter((x) => !x.fresh).length + review.length, focus, review }; });
const text = JSON.stringify({ note: 'Made by tools/weekly/build.mjs. Never by hand.', say, thumbs, calls, ears, weeks }) + '\n';
if (process.argv.includes('--check')) { if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) { console.log('weekly/words.json is old: run node tools/weekly/build.mjs'); process.exit(1); } } else fs.writeFileSync(OUT, text);
if (process.argv.includes('--list')) for (const w of weeks) console.log(w.n, w.titles.join(' / '), '\n  new:', w.words.filter((x) => x.fresh).map((x) => x.yo + (x.cut ? '~' : '') + (x.image ? '' : '°') + (x.lines?.length ? '+' + x.lines.length : '')).join(', '), '\n  old:', w.words.filter((x) => !x.fresh).length);
console.log(`${weeks.length} weeks, ${weeks.reduce((s, w) => s + w.words.filter((x) => x.fresh).length, 0)} words that can be heard when they are new, ${none.length} that cannot yet`);
