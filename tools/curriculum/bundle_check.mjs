// Holds every word trail (dev/games/bundle/bundles.js) to its rules, from the kit's files. Exits 1 with every fault.
//   node tools/curriculum/bundle_check.mjs
// 1. Nothing is used before it is taught. Every word of every sentence a step plays is taught in an earlier step or in this one, unless the step shows the
//    sentence's English beside it (a scene, the food page, a film). Pages that are not lessons are read through their own data; a page this file does not know fails.
// 2. A word is taken apart only as the kit does it: its parts are the kit's (or, for the fisherman, the owner's), and a breakdown on hold is never shown.
// 3. Only recordings that may be played; no Yorùbá typed into the data; every word on the trail's list is taught in some step.
import fs from 'node:fs';
import { BUNDLES } from '../../dev/games/bundle/bundles.js';
import { usable } from '../../dev/games/engine/recording.js';
const G = new URL('../../dev/games/', import.meta.url), json = (f) => JSON.parse(fs.readFileSync(new URL(f, G), 'utf8')), mod = (f) => import(new URL(f, G));
const kit = Object.fromEntries(json('content/content.json').words.map((w) => [w.id, w])), ex = Object.fromEntries(json('content/examples.json').examples.map((e) => [e.id, e])), P = json('content/parts.json'), parts = Object.fromEntries([...P.pieces, ...P.words].map((p) => [p.id, p]));
const bare = (t) => t.normalize('NFC').toLowerCase().replace(/[.,;:!?]/g, ''), faults = [], notes = [];
const { STORIES, LESSONS } = await mod('patterns/lessons.js'), { SCENES } = await mod('space-change/scenes.js'), { TASKS } = await mod('space-kitchen/fit.js'), { PAIRS } = await mod('tonelesson/lesson.js'), food = json('yoruba/food/food.json');

for (const B of BUNDLES) {
  const bad = (step, what) => faults.push(`${B.id} / ${step?.id ?? '-'}: ${what}`);
  const idOf = (key) => B.vocab?.[key]?.kit ?? B.vocab?.[key]?.part ?? (B.vocab?.[key] ? null : key);
  const text = (key) => { const v = B.vocab?.[key] ?? { kit: key }, t = v.kit ? kit[v.kit]?.display : v.part ? parts[v.part]?.display : ex[v.ex]?.tokens[v.i]?.text; if (!t) { bad(null, `nothing in the kit for "${key}"`); return '?'; } return bare(t); };
  const sentence = (id) => { const w = kit[id], e = ex[id]; if (w) { if (!usable(w)) bad(null, `may not be played: ${w.display}`); return { text: w.display, words: w.display.split(' ').map(bare) }; } if (!e || !e.audio || !e.releaseOk || e.captureFault || e.checks.length) { bad(null, `may not be played: ${e?.display ?? id}`); return { text: id, words: [] }; } return { text: e.display, words: e.tokens.map((t) => bare(t.text)) }; };
  const taught = new Set(), all = new Set();
  for (const s of B.steps) {
    const before = new Set(taught); for (const k of s.teaches) for (const t of text(k).split(' ')) { taught.add(t); all.add(k); }
    const strict = (id, know = taught) => { const x = sentence(id); for (const w of x.words) if (!know.has(w)) bad(s, `“${x.text}” is played, and “${w}” has not been taught`); }, glossed = (id) => { sentence(id); }, word = (key) => { for (const t of text(key).split(' ')) if (!taught.has(t)) bad(s, `the word “${t}” is used and has not been taught`); };
    const held = (id) => { const p = parts[id]; if (p?.breakdown === 'hold') bad(s, `the breakdown of “${text(id)}” is on hold`); if (p?.breakdown === 'mention') { if (!s.says?.[id] && s.page !== 'space-yard/') bad(s, `“${text(id)}” must have its literal meaning said`); notes.push(`${B.id} / ${s.id}: “${text(id)}” is a breakdown to mention: the step says the literal meaning outright`); } };
    const about = (line) => { for (const [, k] of (line ?? '').matchAll(/\{([^}]+)\}/g)) if (!k.startsWith('ex:')) word(k); else sentence(k.slice(3)); };
    about(s.learned); for (const [k, line] of Object.entries(s.says ?? {})) { about(line); if (!ex[k] && !kit[k] && s.page !== 'space-change/') bad(s, `a line about something the kit does not have: ${k}`); }
    if (s.page === 'patterns/') {
      if (s.query.watch) for (const b of STORIES[s.query.watch] ?? []) { s.query.bare ? strict(b.ex) : glossed(b.ex); const k = s.words?.[b.ex]; if (s.query.bare && !k) bad(s, `nothing explains the words of “${sentence(b.ex).text}”`); if (k && k.map(text).join(' ') !== sentence(b.ex).words.join(' ')) bad(s, `the words under “${sentence(b.ex).text}” are ${k.map(text)}`); }
      else { const L = LESSONS[s.query.lesson]; if (s.query.open) { const id = L.sides[0].real[L.toy][0], k = s.words?.[id]; if (!k || k.map(text).join(' ') !== sentence(id).words.join(' ')) bad(s, 'the opened sentence needs its words'); if (!s.says?.[id]) bad(s, 'nothing says what the opened sentence means word for word'); } if (s.query.stop !== 'make' || !L?.given) bad(s, 'the photographs and the open making use words from elsewhere: ?stop=make, and a lesson with `given`'); for (const S of L?.sides ?? []) { for (const e of Object.values(S.real).flat()) strict(e.replace(/^kit:/, '')); for (const e of S.models) glossed(e.replace(/^kit:/, '')); } }
    } else if (s.page === 'blocks/') {
      const data = Object.fromEntries(json('blocks/blocks.json').words.map((w) => [w.id, w]));
      if (s.builds) for (const b of s.builds) { const x = sentence(b.ex); strict(b.ex, before); if (x.words.join(' ') !== b.keys.map(text).join(' ')) bad(s, `the bricks of “${x.text}” are ${b.keys.map(text)}`); for (const k of b.extra ?? []) word(k); }
      else for (const id of s.focus) { const w = data[id]; if (!w) { bad(s, `no bricks for ${id}`); continue; } for (const q of w.parts) for (const t of bare(q.display).split(' ')) if (!taught.has(t)) bad(s, `the brick “${t}” is used and has not been taught`); word(id); if (parts[id]?.parts.map((q) => q.id).join() !== w.parts.map((q) => q.id).join()) bad(s, `the bricks of “${text(id)}” are not the kit's parts`); held(id); if (!s.says?.[id]) bad(s, `nothing is said about “${text(id)}” when it is whole again`); }
    } else if (s.page === 'together/') {
      if (!s.query.only) bad(s, 'without ?only the pot takes other words too');
      for (const id of s.focus) { for (const q of parts[id]?.parts ?? [bad(s, `nobody says what ${id} is made of`)].filter(Boolean)) { const t = bare(kit[q.id]?.display ?? parts[q.id]?.display ?? P.parts[q.id]?.display ?? '?'); if (!taught.has(t)) bad(s, `the piece “${t}” is used and has not been taught`); } word(id); held(id); if (!s.says?.[id]) bad(s, `nothing is said about “${text(id)}”`); }
      for (const id of (s.query.review ?? '').split(',')) for (const t of text(id).split(' ')) if (!taught.has(t)) bad(s, `the wrong picture ${id} is a word not taught yet`);
    } else if (s.page === 'space-yard/') {
      const Y = await mod('space-yard/fit.js'), rows = Object.fromEntries(Y.ROWS(P, Object.values(ex), Object.values(kit)).map((w) => [w.id, w])), form = (id) => bare(rows[id]?.display ?? kit[id]?.display ?? parts[id]?.display ?? P.parts[id]?.display ?? '?');
      for (const id of [...Y.THINGS, Y.TEACHER]) { for (const t of form(id).split(' ')) if (!taught.has(t)) bad(s, `“${t}” stands in the yard and has not been taught`); if (!Y.EN[id]) bad(s, `no English for ${id}`); if (id === Y.TEACHER) continue; /* a name on hold is not opened (families.js) */ if (parts[id]?.parts?.length) held(id); for (const q of rows[id]?.components ?? parts[id]?.components ?? []) if (!Y.EN[q.id]) bad(s, `no English for the piece ${q.id}`); }
      for (const l of Y.SENTENCES) { glossed(l.ex); if (!l.en) bad(s, `no English for ${l.ex}`); } if (s.query.mode !== 'look') bad(s, 'the yard must open for looking round'); notes.push(`${B.id} / ${s.id}: every name, piece and sentence in the yard stands with its English; “${form('apeja_fisherman')}” is not in the kit, and its pieces are the owner's`);
    } else if (s.page === 'rally/') { s.focus.forEach(word); if (!s.query.only) bad(s, 'without ?only the road has words from elsewhere'); const m = (await mod('rally/fit.js')).modes.find((x) => x.mode === s.query.mode); for (const id of s.focus) if (!m?.canUse(kit[id])) bad(s, `the rally cannot use ${id} in this mode`);
    } else if (s.page === 'gangan/') { s.focus.forEach(word); const { fit } = await mod('gangan/fit.js'), M = json('content/melodies.json').words; if (!s.query?.only) bad(s, 'without ?only the drum finds words of its own'); if (s.focus.length > 4 || s.level !== 1) bad(s, 'a first round on the drum is four words at most'); for (const id of s.focus) if (!fit.canUse(kit[id]) || !M[id]?.clear) bad(s, `the drum cannot use ${id}`);
    } else if (s.page === 'yoruba/food/') { s.find.forEach(word); notes.push(`${B.id} / ${s.id}: the boy's sentences (${Object.values(food).filter((f) => f.sentence).length} of them) stand on the wall with their English`); }
    else if (s.page === 'films/tones/') { const l = Object.keys(json(`films/tones/${{ drink: 'film', come: 'film-come', room: 'film-room', smile: 'film-smile' }[s.query.f]}.json`).words), known = l.filter((id) => kit[id] && taught.has(bare(kit[id].display))); s.focus.forEach(word); if (!known.length) bad(s, 'the film has no word of the trail in it'); notes.push(`${B.id} / ${s.id}: the film captions ${l.filter((id) => !known.includes(id)).map((id) => bare(kit[id].display)).join(', ')} itself, with English on the screen`); }
    else if (s.page === 'tonelesson/') PAIRS[0].ids.forEach(word);
    else if (s.page === 'space-change/') for (const n of s.query.scenes.split(',')) for (const p of SCENES.find((x) => x.id === n).at) strict(p.kit ?? Object.keys(ex).find((e) => e.startsWith(p.ex)));
    else if (s.page === 'space-kitchen/') { if (!s.query.tasks) bad(s, 'Father may say anything: name his sentences in query.tasks'); for (const id of (s.query.tasks ?? '').split(',')) { if (!TASKS.some((t) => t.ex === id)) bad(s, `Father has no task for ${id}`); strict(id); } }
    else if (s.page === 'bundle/review/') { B.words.forEach(word); B.sentences.forEach((x) => strict(x.ex)); }
    else bad(s, `this check does not know what ${s.page} plays`);
    s.focus.forEach((id) => { if (!kit[id]) bad(s, `no such word ${id}`); }); if (/[ẹọṣńḿ\u0300\u0301]|[àáèéìíòóùú]/i.test(`${s.title}${s.about}${s.todo}${s.learned ?? ''}${Object.values(s.says ?? {})}`.replaceAll('Yorùbá', '').normalize('NFC'))) bad(s, 'Yorùbá typed into the data');
    for (const [, k] of s.about.matchAll(/\{([^}]+)\}/g)) if (!k.startsWith('ex:')) text(k);
  }
  for (const [id, file] of Object.entries(B.art ?? {})) if (!fs.existsSync(new URL(`bundle/art/${file}.webp`, G))) bad(null, `no picture bundle/art/${file}.webp for ${id}`); for (const s of B.steps) for (const b of s.builds ?? []) if (b.pic && !fs.existsSync(new URL(`bundle/art/${b.pic}.webp`, G))) bad(s, `no picture ${b.pic}`);
  for (const k of [...B.words, ...B.small]) if (!all.has(k)) bad(null, `“${text(k)}” is on the list and no step teaches it`); for (const id of B.words) if (!usable(kit[id])) bad(null, `may not be played: ${id}`);
  console.log(`${B.id}: ${B.steps.length} steps, ${all.size} words taught: ${[...all].map(text).join(', ')}`);
}
for (const n of [...new Set(notes)]) console.log('note  ' + n);
if (faults.length) { console.log('FAIL'); for (const f of new Set(faults)) console.log('  ' + f); process.exit(1); } console.log('PASS');
