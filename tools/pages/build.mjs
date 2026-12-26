// Answer pages, generated from data.
//
//   node tools/pages/build.mjs            writes dev/games/learn/** and tools/pages/{report,missing}.json
//   NO_EXAMPLES=1 node tools/pages/build.mjs    the same without the recorded example sentences (or set useExamples in site.json)
//
// Input: tools/pages/site.json (origin, review state, words held back), tools/pages/specs/*.json (one small file per page:
// slug, question, items by kit id, explanation blocks) and the kit (dev/games/content/: content.json, melodies.json,
// parts.json, examples.json). Output: one finished HTML page per spec, a hub, a sitemap, and two reports.
//
// Rules the generator enforces, so a spec cannot break them:
// - Yorùbá comes from the kit by id. In prose write {{kit_id}}; a form the kit does not hold is written {{=ẹ ṣé}} and is
//   collected into report.json under speakerCheck. Nothing else in a spec may be Yorùbá.
// - A recording is played only if the kit's own gates pass it (inclusion.path) and the word is not held back in site.json.
//   A page whose headline has no playable recording is not written.
// - Every recording has a native <audio> control in the HTML; scripts only improve on it.
// - A spec with a "story" (a list of sections, each with at most one live figure: lib/figures.mjs) is written section by section
//   in that order. A stretch of a recorded sentence is named in the spec's "cuts" by sentence and word numbers: its spelling and
//   its times come from examples.json and timings.json. "unlisted" keeps a page out of the hub, the sitemap and search engines.
// - No analytics, no cookies, no third-party request. The game loads the shared engine on tap; an import map swaps the
//   engine's analytics module for learn/_quiet.js.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { nfc, tone, plain, syllabify, esc } from './lib/yo.mjs';
import { street, face } from './lib/art.mjs';
import { FIGURES, FILES } from './lib/figures.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..'), GAMES = path.join(ROOT, 'dev/games'), OUT = path.join(GAMES, 'learn'), KIT = path.join(GAMES, 'content');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const site = read(path.join(HERE, 'site.json'));
if (process.env.NO_EXAMPLES) site.useExamples = false; // NO_EXAMPLES=1: build without the example sentences (their release is a pending decision)
const kit = read(path.join(KIT, 'content.json')), melodies = read(path.join(KIT, 'melodies.json')), parts = read(path.join(KIT, 'parts.json')), timings = read(path.join(KIT, 'timings.json'));
const examples = fs.existsSync(path.join(KIT, 'examples.json')) && site.useExamples ? read(path.join(KIT, 'examples.json')).examples : [];
const byId = Object.fromEntries(kit.words.map((w) => [w.id, w])), partsOf = Object.fromEntries(parts.words.map((w) => [w.id, w])), partInfo = parts.parts;
const specs = fs.readdirSync(path.join(HERE, 'specs')).filter((f) => f.endsWith('.json')).map((f) => read(path.join(HERE, 'specs', f))).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
for (const [g, m] of Object.entries(site.games)) if (!byId[m.pic]?.image) throw new Error(`site.json: game ${g} names a picture the kit does not have (${m.pic})`);
const report = { builtAt: site.date, pages: [], notPlayed: {}, speakerCheck: {}, dictionaryForms: {}, examplesUsed: [], warnings: [] };
const warn = (m) => { report.warnings.push(m); console.log('  ! ' + m); };

// ---------------------------------------------------------------- the kit, as pages need it
const PEOPLE = { 'femi.o': 'Femi', speaker3: 'Femi', Tolani: 'Tolani', speaker2: 'Tolani', speaker1: 'Dapo' };
const shortGloss = (g) => { const s = (g || '').split(/[;(]/)[0].split(',').slice(0, 2).join(',').trim(); return s ? s[0].toLowerCase() + s.slice(1) : ''; };
/** Why a kit word's recording is not played, or null when it may be. */
function blocked(w, spec) {
  if (site.hold[w.id]) return 'held for spelling review: ' + site.hold[w.id];
  if (spec?.clips?.[w.id]) return null; // the spec names the clean stretch of a take that holds the word more than once
  if (w.inclusion && w.inclusion.path !== 'included') return 'the kit\'s automatic gates do not pass this take: ' + Object.entries(w.gates || {}).filter(([, v]) => v !== 'pass').map(([k, v]) => `${k} (${(v.reasons || []).join('; ')})`).join(', ');
  return w.audio ? null : 'no recording';
}
/** A kit word ready for a page. rel: the path from the page to dev/games/. */
function item(id, spec, rel) {
  const w = byId[id]; if (!w) throw new Error(`${spec.slug}: no kit word "${id}"`);
  const why = blocked(w, spec); if (why) (report.notPlayed[id] ??= { display: nfc(w.display), why, pages: [] }).pages.push(spec.slug);
  const clip = spec.clips?.[id] ?? null, mel = clip ? null : melodies.words[id];
  const own = (w.syllables || []).length ? w.syllables.map((s) => nfc(s.text)) : null, written = syllabify(w.display);
  // syllables as written on the page: the kit's own cut where it agrees with today's spelling, else from the spelling
  const texts = own && own.join('').toLowerCase() === written.map((s) => s.text).join('').toLowerCase() ? own : written.map((s) => s.text);
  const syl = texts.map((text, i) => ({ text, tone: tone(text), word: written[i]?.word ?? 0, start: mel?.syl[i]?.[2] ?? null, end: mel?.syl[i]?.[3] ?? null, audio: own && texts === own && w.syllables[i].audio ? rel + 'content/' + w.syllables[i].audio : null }));
  const avatar = spec.avatars?.[id];
  return { id, d: nfc(w.display), g: spec.labels?.[id] ?? shortGloss(w.gloss), full: w.gloss, a: why ? null : rel + 'content/' + w.audio, why, clip, dur: clip ? +(clip[1] - clip[0]).toFixed(2) : w.durationS,
    img: w.image ? rel + 'content/' + w.image : avatar ? `./${id}.svg` : null, avatar, person: PEOPLE[w.voice] || w.person, syl, timed: !!mel, pitch: mel?.pitch ?? null, clear: mel?.clear ?? null,
    slow: syl.every((s) => s.audio) ? syl.map((s) => s.audio) : null };
}
function example(key, rel, slug) {
  const e = examples.find((x) => x.id.startsWith(key)); if (!e) { if (site.useExamples) warn(`${slug}: no example ${key}`); return null; }
  if (e.checks.length || e.captureFault) { warn(`${slug}: example ${key} has an automatic check raised (${e.checks.join('; ')}); left out`); return null; }
  report.examplesUsed.push({ id: e.id, display: nfc(e.display), gloss: e.gloss, page: slug });
  const g = e.gloss.trim(); return { id: e.id, d: nfc(e.display), g: g[0].toUpperCase() + g.slice(1), a: rel + 'content/' + e.audio, person: PEOPLE[e.voice] || e.person, dur: e.durationS };
}

// ---------------------------------------------------------------- small pieces of HTML
const yo = (s, tag = 'b') => `<${tag} class="yo" lang="yo">${esc(s)}</${tag}>`;
/** Prose from a spec: {{kit_id}} is the kit's spelling; {{=form}} is a form the kit does not hold (recorded for review). */
function prose(text, spec) {
  return esc(text).replace(/\{\{(=?)([^}]+)\}\}/g, (_, lit, v) => {
    if (!lit) { if (!byId[v]) throw new Error(`${spec.slug}: prose names unknown kit word ${v}`); return yo(byId[v].display); }
    (report.speakerCheck[nfc(v)] ??= new Set()).add(spec.slug); return yo(nfc(v));
  }).replace(/\*([^*]+)\*/g, '<strong>$1</strong>');
}
/** Prose of a story. Besides the above: {{cut:name}} is one of the spec's cuts, {{syl:kit_id:1}} a syllable as the kit cuts it, and [[…]] around a kit id, or
 * ex: and the start of a recorded sentence's id, is a word that says itself when it is touched. */
function storyProse(text, spec, rel) {
  const spoken = [], kept = [], keep = (s) => { kept.push(s); return `\u0002${kept.length - 1}\u0002`; };
  const t = text.replace(/\{\{form:(\w+)\}\}/g, (_, n) => { const f = formOf(n, spec); if (f.from !== 'our dictionary') spec._used.add(f.id); return keep(yo(f.d)); }).replace(/\{\{part:([\w-]+)\}\}/g, (_, n) => keep(yo(refOf('part:' + n, spec, rel).d))).replace(/\[\[([^\]]+)\]\]/g, (_, v) => { spoken.push(v.startsWith('ex:') ? example(v.slice(3), rel, spec.slug) : v.startsWith('cut:') ? cutOf(v.slice(4), spec, rel) : item(v, spec, rel)); return `\u0001${spoken.length - 1}\u0001`; })
    .replace(/\{\{cut:(\w+)\}\}/g, (_, n) => keep(yo(cutOf(n, spec, rel).d))).replace(/\{\{syl:(\w+):(\d)\}\}/g, (_, id, i) => keep(yo(item(id, spec, rel).syl[i].text)));
  return prose(t, spec).replace(/\u0002(\d+)\u0002/g, (_, i) => kept[i]).replace(/\u0001(\d+)\u0001([,.;:?!]?)/g, (_, i, end) => {
    const x = spoken[i]; if (!x?.a) throw new Error(`${spec.slug}: ${x?.d} cannot say itself: ${x?.why}`);
    return `<span class="nw"><button class="yo-say yo" lang="yo" data-a="${x.a}"${x.clip ? ` data-c="${x.clip.join(',')}"` : ''}>${esc(x.d.replace(/\.$/, ''))}</button>${end}</span>`;
  });
}
/** A form our dictionary does not have: the spec's "forms" gives { yo, en, from }, and wherever it is listed the page says where it is from. */
function formOf(name, spec) {
  const f = spec.forms?.[name]; if (!f?.yo || !f.en || !f.from) throw new Error(`${spec.slug}: form "${name}" needs yo, en and from`);
  (report.speakerCheck[nfc(f.yo)] ??= new Set()).add(`${spec.slug} (${f.from})`); return { id: 'form:' + name, d: nfc(f.yo), g: f.en, from: f.from, a: null };
}
/** What the page says of something it cannot play. "our dictionary" as the source means the dictionary has it and only the recording is missing. */
const fromLine = (x) => (x.from && x.from !== 'our dictionary' ? `Not recorded yet. From ${x.from}; not yet in our dictionary.` : 'Not recorded yet.');
/** A form by name: form:… (the spec's forms), part:… (a part in parts.json that the kit does not hold), cut:…, ex:… or a kit id. */
function refOf(v, spec, rel) {
  const [kind, name] = v.includes(':') ? v.split(':') : ['id', v];
  if (kind === 'form') return formOf(name, spec); if (kind === 'cut') return cutOf(name, spec, rel); if (kind === 'ex') return example(name, rel, spec.slug); if (kind === 'id') return item(name, spec, rel);
  const p = partInfo[name]; if (kind !== 'part' || !p) throw new Error(`${spec.slug}: no form "${v}"`); return { id: v, d: nfc(p.display), g: shortGloss(p.gloss), a: null };
}
/** Sayings under one another: the form, what it means, what a word of it means, its voice or an honest word that there is none, and its source where that is not our dictionary. */
function sayings(list, spec, rel, P) {
  return `<ul class="sayings">${list.map((l) => {
    const x = refOf(l.yo, spec, rel); if (!x) throw new Error(`${spec.slug}: nothing to list for ${JSON.stringify(l)}`); if (x.from) spec._told.add(x.id); const note = l.note ? `<p>${P(l.note)}</p>` : ''; for (const id of spec._used) if (x.from && formOf(id.slice(5), spec).from === x.from) spec._told.add(id); // the words of a saying share its source
    return `<li>${x.a ? `<button class="play" data-a="${x.a}"${x.clip ? ` data-c="${x.clip.join(',')}"` : ''} aria-label="Hear ${esc(x.d)}"></button>` : ''}<div>${yo(x.d)}<span>${esc(l.en ?? x.g)}</span>${note}${x.a ? nativeAudio(x) : `<small>${esc(fromLine(x))}</small>`}</div></li>`;
  }).join('')}</ul>`;
}
/** A few words cut out of a recorded sentence: { from: the start of its id, words: [first, last] }. */
function cutOf(name, spec, rel) {
  const c = spec.cuts?.[name]; if (!c) throw new Error(`${spec.slug}: no cut "${name}"`);
  const e = examples.find((x) => x.id.startsWith(c.from)), times = e && timings.sentences[e.id]; if (!times) throw new Error(`${spec.slug}: no timed sentence ${c.from}`);
  const [a, b] = c.words; if (times.slice(a, b + 1).some((t) => t[2] < 0.9)) throw new Error(`${spec.slug}: the words of cut "${name}" are not surely timed`);
  if (e.checks.length || e.captureFault) throw new Error(`${spec.slug}: sentence ${c.from} has a check raised`);
  report.examplesUsed.push({ id: e.id, display: nfc(e.display), gloss: e.gloss, page: spec.slug });
  return { id: name, d: nfc(e.tokens.slice(a, b + 1).map((t) => t.text).join(' ')), a: rel + 'content/' + e.audio, clip: [times[a][0], times[b][1]], person: PEOPLE[e.voice] || e.person };
}
const playBtn = (it, label = 'Hear it', cls = '', extra = '') => it.a
  ? `<button class="play ${cls}" data-p${extra}>${label}</button>`
  : `<span class="need">Recording needed</span>`;
const nativeAudio = (it) => (it.a ? `<audio controls preload="none" src="${it.a}${it.clip ? `#t=${it.clip.join(',')}` : ''}"></audio>` : '');
const TONE_Y = { high: 30, mid: 66, low: 102 }, TONE_C = { high: 'var(--hi)', mid: 'var(--mid)', low: 'var(--lo)' };
/** The tune: bars at the written tones, and the measured pitch of this recording where the kit has it. */
function tune(it, domId, touch = false) { // touch: each syllable is a link to its own clip
  const n = it.syl.length, x0 = 52, x1 = 330, t0 = it.timed ? it.syl[0].start : 0, t1 = it.timed ? it.syl.at(-1).end : n, X = (t) => x0 + (x1 - x0) * (t - t0) / (t1 - t0);
  let bars = '', segs = [];
  it.syl.forEach((s, i) => {
    const a = X(it.timed ? s.start : i) + 3, b = X(it.timed ? s.end : i + 1) - 3, y = TONE_Y[s.tone];
    const drawn = `<g class="sb"><rect x="${a.toFixed(1)}" y="${y - 8}" width="${Math.max(8, b - a).toFixed(1)}" height="16" rx="8" fill="${TONE_C[s.tone]}"/><text x="${((a + b) / 2).toFixed(1)}" y="137" text-anchor="middle" font-size="19" font-weight="700" fill="#1b1a2e">${esc(s.text)}</text></g>`;
    bars += touch ? `<a class="syl" href="${s.audio}" data-a="${s.audio}" aria-label="${esc(s.text)}, ${s.tone}"><rect class="hit" x="${a.toFixed(1)}" y="8" width="${(b - a).toFixed(1)}" height="140" rx="12"/>${drawn}</a>` : drawn;
    segs.push([it.timed ? s.start : i, it.timed ? s.end : i + 1, a.toFixed(0), b.toFixed(0), y].join(','));
  });
  let line = '';
  if (it.pitch) {
    const step = melodies.stepS, runs = [[]];
    it.pitch.forEach((v, i) => { const t = i * step; if (v == null || t < t0 || t > t1) { if (runs.at(-1).length) runs.push([]); return; } runs.at(-1).push(`${X(t).toFixed(1)},${Math.min(122, Math.max(10, 66 - v * 5.2)).toFixed(1)}`); });
    line = runs.filter((r) => r.length > 1).map((r) => `<polyline points="${r.join(' ')}" fill="none" stroke="#1b1a2e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`).join('');
  }
  const guides = Object.entries(TONE_Y).map(([k, y]) => `<path d="M48 ${y}H334" stroke="#e9dfcc" stroke-width="2" stroke-dasharray="2 5"/><text x="8" y="${y + 4}" font-size="11.5" fill="#5c5a70">${k}</text>`).join('');
  return `<svg class="mel" id="${domId}" viewBox="0 0 340 156" role="${touch ? 'group' : 'img'}" aria-label="The tune of ${esc(it.d)}: ${it.syl.map((s) => `${s.text} ${s.tone}`).join(', ')}" data-seg="${segs.join(';')}" data-timed="${it.timed ? 1 : 0}">${guides}${bars}${line}<circle class="dot" r="7" cx="${x0}" cy="66" fill="#f7c61e" stroke="#1b1a2e" stroke-width="3"/></svg>`;
}
/** The same idea at thumbnail size, for word cards. */
const glyph = (it) => `<i class="tg" aria-hidden="true">${it.syl.map((s) => `<i class="${s.tone[0]}"></i>`).join('')}</i>`;
const legend = (it) => `<p class="legend"><span><i class="h"></i>high</span><span><i class="m"></i>mid</span><span><i class="l"></i>low</span><span>${it.timed ? 'Thin line: the pitch measured in this recording.' : 'Drawn from the spelling. This voice has no measured tune yet.'}</span></p>`;
const card = (it) => `<li class="it">${it.a ? `<button class="it-b" data-p><img src="${it.img}" alt="" width="256" height="256" loading="lazy"><i class="sp"></i>${glyph(it)}${yo(it.d)}<span>${esc(it.g)}</span></button>${nativeAudio(it)}` : `<div class="it-b"><img src="${it.img}" alt="" width="256" height="256" loading="lazy">${yo(it.d)}<span>${esc(it.g)}</span><span class="need" style="margin:6px 8px 0">Recording needed</span></div>`}</li>`;
const sentence = (e) => `<li class="sent"><button class="play" data-p aria-label="Hear the sentence"></button><div>${yo(e.d)}<span>${esc(e.g)}</span>${nativeAudio(e)}</div></li>`;
/** What a word is made of, from the database's decomposition (content/parts.json). Held-back parts hide the whole row. */
function madeOf(it, spec, rel) {
  const p = partsOf[it.id]; if (!p?.components?.length || p.components.some((c) => site.hold[c.id])) return '';
  return `<div class="parts">${p.components.map((c, i) => {
    const w = byId[c.id], ok = w && !blocked(w, spec), label = spec.labels?.[c.id] ?? shortGloss(c.gloss);
    if (!w) (report.dictionaryForms[nfc(c.display)] ??= new Set()).add(spec.slug);
    else if (!ok && !c.bound) { const e = (report.notPlayed[c.id] ??= { display: nfc(w.display), why: blocked(w, spec), pages: [] }); if (!e.pages.includes(spec.slug)) e.pages.push(spec.slug); }
    return `${i ? '<span class="plus" aria-hidden="true">+</span>' : ''}<div class="part">${yo(c.display)}<span>${esc(label)}${c.bound ? ' (a piece that never stands alone)' : ''}</span>${ok ? `<button class="play sm" data-p>Hear it</button><audio controls preload="none" src="${rel}content/${w.audio}"></audio>` : c.bound ? '' : `<span class="need">${c.recordedInDatabase && !c.inKit ? 'Recorded, not in the kit yet' : 'Recording needed'}</span>`}</div>`;
  }).join('')}</div>`;
}
const section = (k, h, body, id = '') => `<section${id ? ` id="${id}"` : ''}><span class="k">${k}</span><h2>${h}</h2>${body}</section>`;

// ---------------------------------------------------------------- the spelling guard
// Every word on a page that carries a tone mark or an underdot must be spelled exactly as the kit, the dictionary export
// (parts.json), a recorded example sentence or a form listed for speaker review spells it. A hand-typed slip stops the build.
const wordsIn = (s) => nfc(s).toLowerCase().match(/[\p{L}\p{M}]+/gu) || [], marked = (w) => /[^\x00-\x7f]/.test(w);
const KNOWN = new Set(['yorùbá', ...Object.keys(site.allowWords || {}).map(nfc), ...kit.words.flatMap((w) => [...wordsIn(w.display), ...syllabify(w.display).map((x) => x.text.toLowerCase())]), ...parts.words.flatMap((w) => [w.display, ...(w.components || []).map((c) => c.display)]).flatMap(wordsIn), ...Object.values(parts.parts).flatMap((p) => wordsIn(p.display)), ...examples.flatMap((e) => wordsIn(e.display))]);
function guard(spec, html) {
  const text = html.replace(/<!--letters-->[\s\S]*?<!--\/letters-->/g, ' ') /* single letters, taken apart from kit words by lib/figures.mjs */.replace(/<i class="mk">(.*?)<\/i>/g, '$1') /* letters coloured inside a word */.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' '), listed = new Set(Object.keys(report.speakerCheck).flatMap(wordsIn));
  const bad = [...new Set(wordsIn(text).filter((w) => marked(w) && !KNOWN.has(w) && !listed.has(w)))];
  if (bad.length) throw new Error(`${spec.slug}: Yorùbá not found in the kit, the dictionary export, the examples or the review list: ${bad.join(', ')}`);
  report.guarded = (report.guarded || 0) + wordsIn(text).filter(marked).length;
}

// ---------------------------------------------------------------- one page
const depthRel = (file) => '../'.repeat(file.split('/').length); // from a page file (relative to learn/) to dev/games/
const urlOf = (spec) => site.origin + site.base + (spec.path ?? `yoruba/${spec.slug}/`);
const hrefTo = (from, spec) => '../'.repeat((from.path ?? `yoruba/${from.slug}/`).split('/').filter(Boolean).length) + (spec.path ?? `yoruba/${spec.slug}/`);

/** The files of a story's figures, and a line that says scripts are on before the page is drawn, so nothing jumps when they start. */
function figureFiles(spec, learn) {
  if (!spec.story) return '';
  const kinds = [...new Set(spec.story.flatMap((s) => (s.fig?.kind === 'pick' ? ['line', 'pick'] : s.fig?.kind ?? [])))], /* a picker may hold sentences */ of = (end) => kinds.filter((k) => FILES[k].includes(end)).map((k) => `${learn}_figures/${k}.${end}`);
  return `<script>document.documentElement.classList.add('js')</script>\n${[`${learn}_figures/fig.css`, ...of('css')].map((f) => `<link rel="stylesheet" href="${f}">\n`).join('')}${[`${learn}_figures/cut.js`, ...of('js')].map((f) => `<script type="module" src="${f}"></script>\n`).join('')}`;
}
function head(spec, rel, learn, picture, graph, hasGame) {
  const url = urlOf(spec), img = picture && !picture.startsWith('./') ? site.origin + '/' + picture.replace(/^(\.\.\/)+/, '') : null;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(spec.title)}</title>
<meta name="description" content="${esc(spec.description)}">
<link rel="canonical" href="${url}">${spec.index === false || spec.unlisted ? '\n<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="article">
<meta property="og:site_name" content="${esc(site.org)}">
<meta property="og:title" content="${esc(spec.title)}">
<meta property="og:description" content="${esc(spec.description)}">
<meta property="og:url" content="${url}">
${img ? `<meta property="og:image" content="${img}">\n<meta name="twitter:card" content="summary">` : '<meta name="twitter:card" content="summary">'}
<meta name="theme-color" content="#f7c61e">
<link rel="preload" href="${learn}_fonts/andika-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${learn}_page.css">
${figureFiles(spec, learn)}${hasGame ? `<script type="importmap">{"imports":{"${rel}engine/analytics.js":"${learn}_quiet.js"}}</script>\n` : ''}<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
</head>
<body>
<a class="skip" href="#main">Skip to the answer</a>
<header class="bar"><div class="w"><a class="brand" href="${learn}">${esc(site.org)}<i>Yorùbá</i></a><nav aria-label="Site"><a href="${learn}">Learn</a><a href="${learn}yoruba/kids/">Kids</a><a href="${rel}">Games</a></nav></div></header>`;
}
const foot = (learn, extra = '') => `<footer><img src="${learn}_street.svg" alt="" width="720" height="150" loading="lazy"><div class="w"><p>${esc(site.org)} is a nonprofit making Nigerian languages playable for children and families. This is an experimental preview. No sign-in, no adverts, no cookies. ${extra}</p></div></footer>
<script type="module" src="${learn}_page.js"></script>
</body>
</html>
`;
const org = () => ({ '@type': 'Organization', name: site.org, url: site.orgUrl });
const audioLd = (it) => ({ '@type': 'AudioObject', name: it.d, description: it.g, contentUrl: site.origin + '/' + it.a.replace(/^(\.\.\/)+/, ''), inLanguage: 'yo', duration: `PT${it.dur}S` });
const crumbsLd = (spec) => ({ '@type': 'BreadcrumbList', itemListElement: [['Learn', site.origin + site.base], ['Yorùbá', site.origin + site.base + '#yoruba'], [spec.crumb ?? spec.question, urlOf(spec)]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
const reviewNote = () => (site.review === 'pending' ? `<p><span class="flag">Preview</span> A fluent Yorùbá reader has not yet checked the spelling and notes on this page. The recordings are real people, never a synthetic voice.</p>` : '');

function about(spec, voices, usedExamples) {
  return (spec.story ? (dl) => `<section><details class="about-more"><summary>Who spoke, who checked</summary>${dl}</details></section>` : (dl) => section('About this page', 'Who spoke, who checked', dl))(`<dl class="about">
<dt>Voices</dt><dd>${site.creditVoices && voices.length ? `${voices.join(' and ')}, volunteer${voices.length > 1 ? 's' : ''} recording for ${esc(site.org)}.` : `Volunteers recording for ${esc(site.org)}.`} No recording on this site is synthetic.</dd>
<dt>Checked</dt><dd>${site.review === 'pending' ? 'By machine so far: each recording passed checks of level, clipping, cut-off edges and length, and each spelling matches our dictionary' + (spec.forms ? ', except where the page names another source beside it' : '') + '. A second fluent reader has not yet reviewed this page.' : esc(site.review)}${spec.clips ? ' One take on this page holds its word more than once; we play the clean stretch of it.' : ''}${usedExamples ? ' The example sentences were recorded whole and have had the automatic checks only.' : ''}</dd>
<dt>Tone lines</dt><dd>Bars show the tones as written. Where a thin line is drawn, it is the pitch measured from this very recording.</dd>
<dt>Updated</dt><dd><time datetime="${site.date}">${new Date(site.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time></dd>
<dt>Something wrong?</dt><dd><a href="${site.contact}">Tell us</a>. A correction from a speaker is the most useful thing you can send.</dd>
</dl>`);
}
const parentsSign = (spec, rel) => `<section><div class="sign"><span class="k">For parents</span><h2>${esc(spec.parents.title)}</h2><ol>${spec.parents.steps.map((s) => `<li>${spec.story ? storyProse(s, spec, rel) : prose(s, spec)}</li>`).join('')}</ol></div></section>`;
function nextLinks(spec, rel, all) {
  const pages = (spec.next?.pages || []).map((s) => all.find((p) => p.slug === s)).filter(Boolean).map((p) => `<a class="nx" href="${hrefTo(spec, p)}">${p._pic ? `<img src="${p._pic.startsWith('./') ? hrefTo(spec, p) + p._pic.slice(2) : p._pic}" alt="" width="56" height="56" loading="lazy">` : ''}<div><b>${esc(p.crumb ?? p.question)}</b><span>${esc(p.teaser ?? '')}</span></div></a>`);
  const games = (spec.next?.games || []).map((g) => { const m = site.games[g]; if (!m) throw new Error('no game ' + g); return `<a class="nx g" href="${rel}${g}/"><img src="${rel}content/${byId[m.pic].image}" alt="" width="56" height="56" loading="lazy"><div><b>${esc(m.name)}</b><span>Full game. ${esc(m.text)}</span></div></a>`; });
  return section('Next', 'Keep going', `<div class="next">${[...pages, ...games].join('')}</div>`);
}
function gameBlock(spec, rel, pool, all) {
  const G = spec.game; if (!G) return { html: '', data: null };
  const ok = (id) => pool[id]?.a && pool[id].img, find = G.find.filter(ok), say = (G.say || G.find).filter(ok).slice(0, 3);
  if (find.length < 4) { warn(`${spec.slug}: the game needs four pictured, playable words; it has ${find.length}`); return { html: '', data: null }; }
  const items = {}; for (const id of new Set([...find, ...say])) { const it = pool[id]; items[id] = { d: it.d, a: it.a, i: it.img, t: it.dur, ...(it.clip ? { c: it.clip } : {}), s: it.syl.map((s) => (it.timed ? [s.text, s.tone, s.start, s.end] : [s.text, s.tone])) }; }
  const more = spec.next?.games?.[0];
  const np = all.find((p) => p.slug === spec.next?.pages?.[0]);
  const alike = (site.alike || []).map((g) => g.filter((id) => find.includes(id))).filter((g) => g.length > 1);
  return { data: { engine: rel + 'engine/engine.js', find, say, ...(alike.length ? { alike } : {}), more: more ? { href: `${rel}${more}/`, name: site.games[more].name } : null, next: np ? { href: hrefTo(spec, np), name: np.crumb ?? np.question } : null }, items,
    html: `<section id="play"><div class="game"><span class="k">Play, one minute</span><h2>${esc(G.title ?? 'Hear it, find it. Then drum it and say it.')}</h2><p>${esc(G.text ?? 'For a child, or for you. Listen and touch the right picture; then beat each word out on the drum and say it along.')}</p><button class="play go">Play</button><p class="words">${find.length} words from this page: ${find.map((id) => yo(pool[id].d, 'span')).join(', ')}</p><noscript><p>The game needs JavaScript. Everything above works without it.</p></noscript></div></section>` };
}

function buildPage(spec, all) {
  const file = spec.path ? spec.path + 'index.html' : `yoruba/${spec.slug}/index.html`, rel = depthRel(file), learn = rel + 'learn/', dir = path.join(OUT, path.dirname(file));
  spec._told = new Set(); spec._used = new Set(); const pool = {}, get = (id) => (pool[id] ??= item(id, spec, rel));
  const H = get(spec.headline); if (!H.a) { warn(`${spec.slug}: headline ${spec.headline} has no playable recording (${H.why}); page not written`); return null; }
  fs.mkdirSync(dir, { recursive: true });
  const groups = (spec.groups || []).map((g) => ({ ...g, items: g.ids.map(get).filter((it) => { if (site.hold[it.id]) return false; if (!it.img) { warn(`${spec.slug}: ${it.id} has no picture; left out of the cards`); return false; } return true; }) }));
  for (const [id, a] of Object.entries(spec.avatars || {})) fs.writeFileSync(path.join(dir, id + '.svg'), face(a));
  const ex = (spec.examples || []).map((k) => example(typeof k === 'string' ? k : k.id, rel, spec.slug)).filter(Boolean);
  const voices = [...new Set([H, ...groups.flatMap((g) => g.items), ...ex].filter((x) => x.a).map((x) => x.person))];
  const url = urlOf(spec), played = [H, ...groups.flatMap((g) => g.items)].filter((it, i, a) => it.a && a.findIndex((o) => o.id === it.id) === i);
  let body = '';

  // 1. the answer
  const typed = [...new Set([plain(H.d), ...(spec.typed || [])])];
  body += `<main id="main"><div class="hero"><div class="w"><p class="crumbs"><a href="${learn}">Learn</a> / <a href="${learn}#yoruba">Yorùbá</a></p><h1>${esc(spec.question)}</h1>${spec.lede ? `<p class="lede">${prose(spec.lede, spec)}</p>` : ''}
<div class="answer">${H.img ? `<img class="hero-pic" src="${H.img}" alt="" width="92" height="92">` : ''}${spec.headlineTo ? `<span class="to">${esc(spec.headlineTo)}</span>` : ''}<p class="big yo${H.d.length > 9 ? ' long' : ''}" lang="yo">${esc(H.d)}</p><p class="means">${esc(spec.headlineGloss ?? H.g)}</p><p class="typed">Typed without marks: ${typed.map((t) => `<b>${esc(t)}</b>`).join(' ')}</p>${spec.headlineAlso ? `<p class="also">${storyProse(spec.headlineAlso, spec, rel)}</p>` : ''}
<div class="row">${playBtn(H, 'Hear it', '', ' data-m="tune"')}${H.slow && spec.kind === 'phrase' ? `<a class="play alt" href="#slowly">Slowly</a>` : ''}</div>${nativeAudio(H)}<p class="voice">${site.creditVoices ? `Voice: ${H.person}. ` : ''}A real person, recorded for ${esc(site.org)}.</p></div></div></div><div class="after-hero"></div><div class="w">${reviewNote()}<!--early-->`;

  // 2. who are you talking to
  if (spec.who) body += section('Who are you talking to?', esc(spec.who.title), `<div class="who">${spec.who.cards.map((c) => {
    const it = c.id ? get(c.id) : null, form = it ? it.d : nfc(c.form); if (!it) (report.speakerCheck[form] ??= new Set()).add(spec.slug);
    const heard = c.heardIn ? example(c.heardIn, rel, spec.slug) : null; if (heard) ex.used = true;
    return `<div class="card"><h3>${esc(c.to)}</h3><p class="say yo" lang="yo">${esc(form)}</p>${it ? playBtn(it, 'Hear it', 'sm') + nativeAudio(it) : `<span class="need">Recording needed</span>`}<small>${prose(c.note, spec)}</small>${heard ? `<small>Until then, hear ${yo(c.heardWord ?? form.split(' ')[0])} in a recorded sentence:</small><ul class="words-row">${sentence(heard)}</ul>` : ''}</div>`;
  }).join('')}</div>${spec.who.why ? `<p style="margin-top:12px">${prose(spec.who.why, spec)}</p>` : ''}${spec.who.review ? `<p class="src"><span class="flag">Awaiting speaker review</span> ${esc(spec.who.review)}</p>` : ''}`);

  if (spec.story && spec.further) body += `<p>${spec.further.map((f, i) => (i % 2 ? `<a href="#${f[0]}">${esc(f[1])}</a>` : esc(f))).join('')}</p>`;
  // a story: its own sections in its own order, each with at most one live figure
  if (spec.story) {
    const P = (t) => storyProse(t, spec, rel), c = { learn, get, ref: (v) => (v.includes(':') ? refOf(v, spec, rel) : get(v)), from: (x) => { if (x.from) spec._told.add(x.id); return fromLine(x); }, say: (id) => (spec.cuts?.[id] ? cutOf(id, spec, rel) : get(id)), prose: P, headline: H, tune, sentence: (k) => { const e = example(k, rel, spec.slug), x = e && examples.find((y) => y.id === e.id), t = e && timings.sentences[e.id]; if (!t || t.length !== x.tokens.length) throw new Error(`${spec.slug}: sentence ${k} cannot be shown word by word`); return { ...e, tokens: x.tokens.map((y) => nfc(y.text)), times: t }; }, parts: (id) => partsOf[id] };
    // Forms from outside our dictionary that are met in running text are named, with their source, under the section where they first come.
    const unnamed = () => { const by = {}; for (const id of spec._used) if (!spec._told.has(id)) { spec._told.add(id); const f = formOf(id.slice(5), spec); (by[f.from] ??= []).push(yo(f.d)); } return Object.entries(by).map(([from, l]) => `<p class="src">Not yet in our dictionary: ${l.join(', ')}, from ${esc(from)}.</p>`).join(''); };
    for (const s of spec.story) body += section(esc(s.k), P(s.h), `${(s.p || []).map((p) => `<p>${P(p)}</p>`).join('')}${s.list ? sayings(s.list, spec, rel, P) : ''}${s.fig ? FIGURES[s.fig.kind](s.fig, c) : ''}${s.hint || s.touch ? `<p class="fig-hint">${s.touch ? `<span class="js-only">${P(s.touch)} </span>` : ''}${s.hint ? P(s.hint) : ''}</p>` : ''}${(s.after || []).map((p) => `<p>${P(p)}</p>`).join('')}${unnamed()}`, s.id) + (s.then === 'parents' ? parentsSign(spec, rel) : '');
    ex.used = true;
  }

  // 3. slowly  4. the tune  5. what it is made of (phrase pages)
  if (spec.kind === 'phrase' && !spec.story) {
    body += section('Slowly', 'One syllable at a time', H.slow
      ? `<div class="syls">${H.syl.map((s, i) => `<a class="syl yo t-${s.tone}${i && s.word !== H.syl[i - 1].word ? ' gap' : ''}" lang="yo" href="${s.audio}" data-a="${s.audio}">${esc(s.text)}</a>`).join('')}</div><button class="play alt" data-seq="${H.slow.join('|')}">Play slowly</button><p class="src">Each syllable is cut from the same speaker's slow take. Tap one to hear it alone.</p>`
      : `<div class="syls">${H.syl.map((s, i) => `<span class="syl yo t-${s.tone}${i && s.word !== H.syl[i - 1].word ? ' gap' : ''}" lang="yo">${esc(s.text)}</span>`).join('')}</div><span class="need">Slow take: recording needed</span><p class="src">The syllables are shown from the spelling. We hold this speaker's natural take only.</p>`, 'slowly');
    body += section('The tune', 'Yorùbá is sung as much as said', `<p>${prose(spec.tuneNote ?? 'Every syllable sits on one of three heights. Change the height and you may have said a different word, so learn the tune with the letters.', spec)}</p>${tune(H, 'tune')}${legend(H)}`);
    const made = madeOf(H, spec, rel);
    if (made || spec.madeNote) body += section('What it is made of', esc(spec.madeTitle ?? 'The pieces'), `${made}${spec.madeNote ? `<p style="margin-top:12px">${prose(spec.madeNote, spec)}</p>` : ''}${spec.madeReview ? `<p class="src"><span class="flag">Awaiting speaker review</span> ${esc(spec.madeReview)}</p>` : `<p class="src">Pieces as recorded in our dictionary.</p>`}`);
  }
  // explanation blocks placed before the word lists
  const block = (b) => section(esc(b.k), esc(b.h), b.p.map((p) => `<p>${prose(p, spec)}</p>`).join('') + (b.review ? `<p class="src"><span class="flag">Awaiting speaker review</span> ${esc(b.review)}</p>` : b.src ? `<p class="src">${esc(b.src)}</p>` : ''));
  body += (spec.blocks || []).filter((b) => b.at !== 'end').map(block).join('');

  // the family builder
  let kinData = null;
  if (spec.kin) { const k = kinBuilder(spec, rel, get, dir); body += k.html; kinData = k.data; if (k.usedExamples) ex.used = true; }

  // word lists
  for (const g of groups) body += section(esc(g.k ?? 'Words'), esc(g.title), `${g.note ? `<p>${prose(g.note, spec)}</p>` : ''}<ul class="items">${g.items.map(card).join('')}</ul>`);
  // built from smaller words
  if (spec.built) body += section('Building blocks', esc(spec.built.title), `${spec.built.note ? `<p>${prose(spec.built.note, spec)}</p>` : ''}${spec.built.ids.map(get).map((it) => { const m = madeOf(it, spec, rel); return m ? `<div class="built"><h3>${yo(it.d, 'span')} <small>${esc(it.g)}</small></h3>${it.a ? playBtn(it, 'Hear the whole word', 'sm alt') + nativeAudio(it) : ''}${m}</div>` : ''; }).join('')}<p class="src">Pieces as recorded in our dictionary. A piece marked as needing a recording is one we cannot play yet.</p>`);
  // recorded sentences
  if (ex.length) body += section('In a sentence', esc(spec.examplesTitle ?? 'Hear it used'), `<ul class="words-row">${ex.map(sentence).join('')}</ul><p class="src">Whole sentences, recorded at natural speed. Checked by machine only so far.</p>`);

  // game, parents, the rest
  for (const id of [...(spec.game?.find || []), ...(spec.game?.say || [])]) get(id);
  const game = gameBlock(spec, rel, pool, all);
  const grid = spec.gamesGrid ? section('Free games', esc(spec.gamesGrid.title), `<div class="tiles">${spec.gamesGrid.games.map((g) => { const m = site.games[g]; return `<a class="tile" href="${rel}${g}/"><img src="${rel}content/${byId[m.pic].image}" alt="" width="256" height="205" loading="lazy"><b>${esc(m.name)}</b><span>${esc(m.text)}</span></a>`; }).join('')}</div>`) : '';
  if (spec.gameFirst) body = body.replace('<!--early-->', game.html + grid); else body += game.html + grid;
  if (spec.parents && !spec.story) body += parentsSign(spec, rel);
  body += (spec.blocks || []).filter((b) => b.at === 'end').map(block).join('');
  body = body.replace('<!--early-->', '');
  body += nextLinks(spec, rel, all) + about(spec, voices, ex.length || ex.used) + '</div></main>';

  const graph = [
    { '@type': ['LearningResource', 'Article'], '@id': url, url, name: spec.title, headline: spec.question, description: spec.description, inLanguage: 'en', about: { '@type': 'Language', name: 'Yoruba', alternateName: 'Yorùbá' }, learningResourceType: ['Pronunciation guide', 'Audio', ...(spec.story && !spec.game ? [] : ['Game'])], educationalLevel: 'Beginner', isAccessibleForFree: true, dateModified: site.date, publisher: org(), author: org(), audio: played.slice(0, 8).map((it) => audioLd(it)) },
    crumbsLd(spec),
    { '@type': 'Quiz', name: spec.question, about: { '@type': 'Thing', name: 'Yoruba language' }, educationalAlignment: [{ '@type': 'AlignmentObject', alignmentType: 'educationalSubject', targetName: 'Yoruba' }], hasPart: played.slice(0, 8).map((it) => ({ '@type': 'Question', eduQuestionType: 'Flashcard', text: `How do you say "${it.g}" in Yorùbá?`, acceptedAnswer: { '@type': 'Answer', text: it.d } })) },
  ];
  guard(spec, head(spec, rel, learn, H.img, [], false) + body);
  const data = { items: game.items || {}, game: game.data, kin: kinData, ...(spec.forms ? { outside: Object.values(spec.forms).map((f) => ({ yo: nfc(f.yo), from: f.from })) } : {}) }; // outside: what the page says is not in our dictionary, for the check
  const html = head(spec, rel, learn, H.img, graph, !!game.data) + body + `\n<script type="application/json" id="pg">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n` + foot(learn);
  fs.writeFileSync(path.join(OUT, file), html);
  spec._pic = H.img; spec._count = played.length + ex.length;
  return { file, html, played, ex, game: game.data };
}

/** Aunts and uncles: three choices, eight names. The data comes from the kit and parts.json; forms the kit does not hold
 * are composed from the three kit words in the same order as the held ones, and marked. */
function kinBuilder(spec, rel, get, dir) {
  const K = spec.kin, data = {}; let usedExamples = false;
  const slot = (name, legend, opts) => `<fieldset><legend>${legend}</legend>${opts.map(([v, id, label], i) => `<label><input type="radio" name="${name}" value="${v}"${i ? '' : ' checked'}><span>${byId[id] ? yo(byId[id].display, 'i') : yo(partInfo[id].display, 'i')}<small>${label}</small></span></label>`).join('')}</fieldset>`;
  const disp = (id) => nfc((byId[id] ?? partInfo[id]).display);
  const rows = [];
  for (const [age, ageId, ageEn] of K.age) for (const [side, sideId, sideEn] of K.side) for (const [sex, sexId, sexEn] of K.sex) {
    const id = Object.keys(byId).find((x) => x.startsWith(`${age}_${side}_${sex}_`)), key = `${age}|${side}|${sex}`, form = `${disp(ageId)} ${disp(sideId)} ${disp(sexId)}`, g = `${sideEn} ${ageEn} ${sexEn === 'man' ? 'brother' : 'sister'}`;
    const it = id ? get(id) : null; if (it && it.d !== form) warn(`family: ${id} is "${it.d}", the builder composed "${form}"`);
    if (!it) (report.speakerCheck[form] ??= new Set()).add(spec.slug + ' (composed from three kit words; not in the kit)');
    const e = K.heardIn?.[key] ? example(K.heardIn[key], rel, spec.slug) : null; if (e) usedExamples = true;
    const pic = `kin-${age}-${side}-${sex}.svg`; fs.writeFileSync(path.join(dir, pic), face({ sex: sex === 'okunrin' ? 'm' : 'f', age: age === 'egbon' ? 'older' : 'adult', side, n: rows.length }));
    data[key] = { d: form, g, a: it?.a ?? null, i: './' + pic, x: e ? { d: e.d, g: e.g, a: e.a } : null };
    rows.push(`<li>${yo(form)}: ${esc(g)}${it?.a ? ` ${playBtn(it, 'Hear it', 'sm')}${nativeAudio(it)}` : ' <span class="need">Recording needed</span>'}</li>`);
  }
  const first = Object.values(data)[0];
  return { data, usedExamples, html: section('Building blocks', esc(K.title), `<p>${prose(K.note, spec)}</p><div class="kin">${slot('age', 'Older or younger than your parent?', K.age.map(([v, id, en]) => [v, id, en]))}${slot('side', 'Whose brother or sister?', K.side.map(([v, id, en]) => [v, id, en.replace("'s", '')]))}${slot('sex', 'Man or woman?', K.sex.map(([v, id, en]) => [v, id, en]))}<div class="kin-out" aria-live="polite"><img src="${first.i}" alt="" width="84" height="84"><div>${yo(first.d)}<span>${esc(first.g)}</span></div></div></div><details style="margin-top:14px"><summary>All eight, as a list</summary><ul class="kin-list">${rows.join('')}</ul></details>${K.review ? `<p class="src"><span class="flag">Awaiting speaker review</span> ${esc(K.review)}</p>` : ''}`) };
}

// ---------------------------------------------------------------- hubs
function buildHub(pages, missing) {
  const spec = { path: '', slug: 'learn', title: 'Learn Yorùbá: hear it, say it, play it | Speak Nigeria', question: 'Yorùbá, answered out loud', crumb: 'Learn', description: 'Free Yorùbá answers with a real voice, a slow version, the tone melody drawn, and a one-minute game on every page. For families, heritage learners and teachers. No sign-in, no adverts.' };
  const rel = '../', learn = './', url = urlOf(spec);
  const tile = (p) => `<a class="tile" href="${p.path ?? `yoruba/${p.slug}/`}">${p._pic ? `<img src="${p._pic.startsWith('./') ? `yoruba/${p.slug}/` + p._pic.slice(2) : p._pic.replace(/^(\.\.\/)+/, '../')}" alt="" width="256" height="205" loading="lazy">` : ''}<b>${esc(p.crumb ?? p.question)}</b><span>${yo(p._head, 'i')} · ${p._count} recording${p._count === 1 ? '' : 's'}</span></a>`;
  const sec = (k, h, kind, lede) => { const list = pages.filter((p) => p.shelf === kind && !p.unlisted); return list.length ? section(k, h, `${lede ? `<p>${lede}</p>` : ''}<div class="tiles">${list.map(tile).join('')}</div>`) : ''; };
  const body = `<main id="main" class="hub"><div class="hero"><div class="w"><h1>${esc(spec.question)}</h1><p class="lede">Every page here starts with a real person saying it. Then the same thing slowly, the tune drawn so you can see the tones, what the word is built from, and a one-minute game. Nothing is synthetic and nothing is hidden behind a sign-in.</p><div class="after-hero" style="height:26px"></div></div></div><div class="w" id="yoruba">${reviewNote()}
${sec('How do you say', 'The words that open doors', 'phrase')}${sec('Words by topic', 'Point, hear, say', 'topic')}${sec('With children', 'For the youngest', 'family', 'Start here with a small child, or send them to the <a href="yoruba/kids/">kids page</a> to play on their own.')}
${section('Not yet', 'Waiting for a recording', `<p>We publish a page only when a person has recorded its answer. These are the questions people ask most that we cannot answer out loud yet. Each one waits for a recording.</p><ul class="wait">${missing.intents.map((m) => `<li>${esc(m.intent)}</li>`).join('')}</ul>`)}
${section('Games', 'The full games', `<div class="next">${['village', 'okada', 'home', 'family', 'gangan', 'hungry'].map((g) => `<a class="nx g" href="${rel}${g}/"><img src="${rel}content/${byId[site.games[g].pic].image}" alt="" width="56" height="56" loading="lazy"><div><b>${esc(site.games[g].name)}</b><span>${esc(site.games[g].text)}</span></div></a>`).join('')}</div>`)}</div></main>`;
  const graph = [{ '@type': 'CollectionPage', '@id': url, url, name: spec.title, description: spec.description, inLanguage: 'en', about: { '@type': 'Language', name: 'Yoruba' }, publisher: org(), dateModified: site.date, hasPart: pages.filter((p) => !p.unlisted).map((p) => ({ '@type': 'LearningResource', name: p.title, url: urlOf(p) })) }];
  const html = head(spec, rel, learn, null, graph, false) + body + foot(learn);
  fs.writeFileSync(path.join(OUT, 'index.html'), html); return { file: 'index.html', html, played: [], ex: [], game: null };
}

// ---------------------------------------------------------------- missing intents: data, never pages
function buildMissing() {
  const src = read(path.join(HERE, 'missing-intents.json')), kitByDisplay = new Map(kit.words.map((w) => [nfc(w.display).toLowerCase(), w])), dbByDisplay = new Map(Object.values(parts.parts).map((p) => [nfc(p.display).toLowerCase(), p]));
  const allEx = fs.existsSync(path.join(KIT, 'examples.json')) ? read(path.join(KIT, 'examples.json')).examples : [];
  let clips = 0;
  const intents = src.intents.map((m) => {
    const forms = m.forms.map((f) => {
      const key = nfc(f.display).toLowerCase().replace(/[?….]/g, '').trim(), k = kitByDisplay.get(key), db = dbByDisplay.get(key);
      const inExamples = allEx.filter((e) => !e.checks.length && nfc(e.display).toLowerCase().includes(key)).slice(0, 3).map((e) => ({ id: e.id, display: nfc(e.display), gloss: e.gloss }));
      const held = !!(k && !blocked(k)), need = held ? [] : [`${nfc(f.display)} (natural take)`, `${nfc(f.display)} (slow take, syllable by syllable)`]; clips += need.length;
      return { display: nfc(f.display), role: f.role, source: f.source, status: held ? 'held in the kit' : 'recording needed', inKit: !!k, kitTakeBlocked: k && blocked(k) ? blocked(k) : undefined, dictionaryEntry: db ? (db.recordedInDatabase ? 'in the database, recorded, not in the kit' : 'in the database, unrecorded') : k ? 'in the kit' : 'no entry found in parts.json', heardInsideRecordedSentences: inExamples.length ? inExamples : undefined, clipsNeeded: need };
    });
    return { intent: m.intent, slug: m.slug, demandRank: m.rank, status: forms.every((f) => f.status === 'held in the kit') ? 'all forms held: a page can be specified' : 'RECORDING NEEDED: no page is generated', note: m.note, forms, clipsNeeded: forms.flatMap((f) => f.clipsNeeded) };
  });
  const out = { note: 'Recording-needed stubs for the most-asked questions we cannot answer out loud. Data only: tools/pages/build.mjs writes no page for these. Forms are copied from plan/groundwork (search-demand.md section 10, serp-quality.md section 9); every one needs a speaker to confirm the written form before it is recorded. Generated: do not edit; edit missing-intents.json.', builtAt: site.date, totals: { intents: intents.length, forms: intents.reduce((n, i) => n + i.forms.length, 0), clipsNeeded: clips }, intents };
  fs.writeFileSync(path.join(HERE, 'missing.json'), JSON.stringify(out, null, 1) + '\n'); return out;
}

// ---------------------------------------------------------------- run
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, '_street.svg'), street(site.signs.map((id) => nfc(byId[id].display).toUpperCase())));
const missing = buildMissing(), built = [];
for (const spec of specs) { spec._head = nfc(byId[spec.headline].display); const r = buildPage(spec, specs); if (r) built.push({ spec, ...r }); }
// second pass, so "next" links can show every page's picture
built.length = 0; report.guarded = 0; report.examplesUsed = []; report.notPlayed = {}; report.warnings = []; for (const k in report.speakerCheck) delete report.speakerCheck[k];
for (const spec of specs) { const r = buildPage(spec, specs); if (r) built.push({ spec, ...r }); }
built.push({ spec: { slug: 'learn', path: '' }, ...buildHub(built.map((b) => b.spec), missing) });
const urls = built.filter((b) => b.spec.index !== false && !b.spec.unlisted).map((b) => urlOf(b.spec));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${site.date}</lastmod></url>`).join('\n')}\n</urlset>\n`);

// weights: what a first visit transfers, counted from the files
const size = (f) => fs.statSync(f).size, gz = (b) => zlib.gzipSync(b, { level: 9 }).length, br = (b) => zlib.brotliCompressSync(b).length;
const shared = ['_page.css', '_page.js'].map((f) => path.join(OUT, f)), engine = ['engine/engine.js', 'engine/learner.js', 'engine/roles.js', 'content/roles.js', 'learn/_quiet.js'].map((f) => path.join(GAMES, f));
const fonts = fs.existsSync(path.join(OUT, '_fonts')) ? fs.readdirSync(path.join(OUT, '_fonts')).map((f) => path.join(OUT, '_fonts', f)) : [];
const sum = (files, f) => files.reduce((n, x) => n + f(x), 0), raw = (x) => size(x), zip = (x) => gz(fs.readFileSync(x));
for (const b of built) {
  const dir = path.dirname(path.join(OUT, b.file)), media = [...b.html.matchAll(/(?:src|data-a|href)="([^"]+\.(?:mp3|webp|svg))(?:#[^"]*)?"/g)].map((m) => path.resolve(dir, m[1]));
  const uniq = [...new Set(media)], audio = uniq.filter((f) => f.endsWith('.mp3')), pics = uniq.filter((f) => !f.endsWith('.mp3'));
  const first = b.played[0]?.a ? size(path.resolve(dir, b.played[0].a)) : 0, htmlB = Buffer.from(b.html);
  report.pages.push({ page: b.file, url: urlOf(b.spec), recordings: b.played.length, sentences: b.ex.length, game: !!b.game,
    bytes: { html: htmlB.length, css: size(shared[0]), js: size(shared[1]), htmlCssJs: htmlB.length + sum(shared, raw), htmlCssJsGzip: gz(htmlB) + sum(shared, zip), htmlCssJsBrotli: br(htmlB) + sum(shared, (x) => br(fs.readFileSync(x))),
      engineOnGameTap: b.game ? sum(engine, raw) : 0, engineOnGameTapGzip: b.game ? sum(engine, zip) : 0, fonts: sum(fonts, raw), headlineAudio: first, allAudioIfEveryButtonIsPlayed: sum(audio, raw), allPicturesIfScrolledToTheEnd: sum(pics, raw) },
    files: { audio: audio.length, pictures: pics.length } });
}
report.dictionaryForms = Object.fromEntries(Object.entries(report.dictionaryForms).map(([k, v]) => [k, [...v]]));
report.speakerCheck = Object.fromEntries(Object.entries(report.speakerCheck).map(([k, v]) => [k, [...v]]));
report.examplesUsed = report.examplesUsed.filter((e, i, a) => a.findIndex((o) => o.id === e.id && o.page === e.page) === i);
report.syllabifier = (() => { let n = 0, ok = 0; for (const w of kit.words) { if (!w.syllables?.length) continue; n++; const strip = (s) => s.normalize('NFD').replace(/[\u0300\u0301]/g, '').toLowerCase(); if (syllabify(w.display).map((s) => strip(s.text)).join('.') === w.syllables.map((s) => strip(s.text)).join('.')) ok++; } return { kitWordsWithSlowTakes: n, sameSyllablesAsTheKit: ok }; })();
fs.writeFileSync(path.join(HERE, 'report.json'), JSON.stringify(report, null, 1) + '\n');
console.log(`${built.length} pages; ${missing.totals.intents} missing intents (${missing.totals.clipsNeeded} clips needed)`);
for (const p of report.pages) console.log(`  ${p.page.padEnd(44)} html+css+js ${(p.bytes.htmlCssJs / 1024).toFixed(1)} KB (gzip ${(p.bytes.htmlCssJsGzip / 1024).toFixed(1)})  recordings ${p.recordings}+${p.sentences}`);
