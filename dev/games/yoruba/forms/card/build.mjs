// Full word cards. Everything about a word is read from dev/games/content/ here; nothing is typed, and where the kit is silent the card is.
//   node build.mjs                    the answer page (page.json: a question, its words, the approved page its one fact is copied from) -> index.html
//   node build.mjs <wordId...>        a page for each kit word -> <wordId>/index.html
//   node build.mjs --count            how many kit words would have what
// Each card also gets cards/<wordId>.json (what the page needs to light words as they are said).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { choose } from '../../../engine/recording.js'; import { PACKS } from '../../../curriculum/packs.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), GAMES = path.resolve(HERE, '../../..'), read = (f) => JSON.parse(fs.readFileSync(path.join(GAMES, f), 'utf8'));
const kit = read('content/content.json').words, parts = read('content/parts.json'), ex = read('content/examples.json'), T = read('content/timings.json').sentences, L = read('content/sentence-links.json').sentences, mel = read('content/melodies.json'), nodes = read('curriculum/nodes.json').nodes;
const W = new Map(kit.map((w) => [w.id, w])), P = new Map(parts.words.map((w) => [w.id, w])), E = new Map(ex.examples.map((e) => [e.id, e])), N = new Map((Array.isArray(nodes) ? nodes : Object.values(nodes)).map((n) => [n.id, n]));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), nf = (s) => s.normalize('NFC').toLowerCase();

// ---- what the kit holds for one word
// The recording, by the site's own rule. 'tone' because a tone display stands beside it: a stand-in is never offered.
const recorded = (id) => (choose(id, 'tone', kit, null) ? W.get(id).audio : null);
// Recordings the course is waiting to have done again (packs.js, left: "take"): not played beside another word.
const doubtful = new Set(PACKS.flatMap((p) => Object.entries(p.left).filter(([, why]) => /\btake\b/.test(why)).map(([id]) => id)));
const brief = (id, from) => { const w = W.get(id) ?? from; return w && { id, form: w.display, gloss: w.gloss ?? null, audio: W.has(id) && !doubtful.has(id) ? recorded(id) : null }; };
// Where the word stands in a sentence, and which sentences are its own: the rule of engine/sentences.js (placesOf, sentencesFor), held ones left out.
const places = (sid, id) => { const l = L[sid], p = l.phrases?.find((x) => x.id === id); return p ? Array.from({ length: p.to - p.from + 1 }, (_, i) => p.from + i) : l.tokens.flatMap((t, i) => (t.id === id ? [i] : [])); };
const every = (id) => [...new Set([...(ex.byWord[id] ?? []), ...ex.examples.filter((e) => e.wordInKit && e.wordId === id).map((e) => e.id)])];
const sentences = (id) => every(id).filter((s) => { const e = E.get(s); return e.audio && e.releaseOk && !e.captureFault && L[s] && !L[s].hold && (places(s, id).length || (e.wordId === id && e.wordInText === 'no')); })
  .map((s) => { const e = E.get(s), words = e.display.split(/\s+/), t = T[s]?.length === words.length ? T[s].map(([a, b]) => [a, b]) : null; return { id: s, words, gloss: e.gloss, audio: e.audio, at: places(s, id), times: t }; });
// Syllables with the written tone and, where the recording was measured clearly, the pitch of the voice (semitones from the speaker's middle).
function tune(w) {
  if (!w.syllables?.length) return []; const tone = w.tone?.perSyllable, m = mel.words[w.id], ok = tone?.length === w.syllables.length;
  const pitch = ok && m?.clear && m.syl.length === tone.length && m.syl.every((s, i) => s[1] === tone[i].written);
  return w.syllables.map((s, i) => ({ text: s.text, audio: s.audio ?? null, tone: ok ? tone[i].written : null, pitch: pitch ? m.pitch.slice(Math.ceil(m.syl[i][2] / mel.stepS), Math.floor(m.syl[i][3] / mel.stepS) + 1) : null }));
}
function card(id) {
  const w = W.get(id), p = P.get(id); if (!w) throw new Error(`not in the kit: ${id}`);
  const made = (parts.parts[id]?.words ?? []).filter((x) => x !== id && W.has(x)), twins = [...p.toneTwins, ...p.homographs].filter((x) => W.has(x));
  const seen = new Set([id, ...made, ...twins]), packs = PACKS.filter((k) => k.items.includes(id)).map((k) => ({ name: k.en, words: k.items.flatMap((x) => N.get(x)?.members ?? [x]).filter((x) => W.has(x) && !seen.has(x) && seen.add(x)).map((x) => brief(x)) })).filter((k) => k.words.length);
  return { id, form: w.display, gloss: w.gloss ?? null, full: p.glossFull && p.glossFull !== w.gloss ? p.glossFull : null, role: w.role, pos: p.pos, labels: w.labels ?? p.labels ?? [], loan: p.loan, audio: recorded(id), syllables: tune(w),
    parts: p.breakdown === 'hold' ? [] : p.components.map((c) => brief(c.id, c)), sentences: sentences(id), made: made.map((x) => brief(x)), twins: twins.map((x) => brief(x)), packs };
}

// ---- setting it
const POS = { noun: 'noun', verb: 'verb', adv: 'adverb', phrase: 'phrase', particle: 'particle', prefix: 'prefix', name: 'name', intj: 'interjection', character: 'letter', pron: 'pronoun', num: 'number', det: 'determiner', prep_phrase: 'phrase', prep: 'preposition', adj: 'adjective', conj: 'conjunction', contraction: 'contraction' };
const FROM = { en: 'English', ha: 'Hausa', ar: 'Arabic', bba: 'Baatonum', ff: 'Fulfulde', nup: 'Nupe', pt: 'Portuguese' }, Y = { low: 34, mid: 20, high: 6 };
const yo = (s) => `<span lang="yo">${esc(s)}</span>`;
// The word, syllable by syllable, each over its own piece of the contour. Spaces and hyphens come from the word as the kit writes it.
function big(c) {
  const form = c.form.normalize('NFC'), S = c.syllables; let at = 0; const cut = [];
  for (const s of S) { const t = s.text.normalize('NFC'), i = nf(form).indexOf(nf(t), at); if (i < 0 || /[^\s\-.,!?'’]/.test(form.slice(at, i))) { cut.length = 0; break; } cut.push({ gap: form.slice(at, i), text: form.slice(i, i + t.length), s }); at = i + t.length; }
  if (!cut.length || /[^\s\-.,!?'’]/.test(form.slice(at)) || S.some((s) => !(s.tone in Y))) return `<span class="w">${esc(form)}</span>`;
  let out = '<span class="run">', was = null;
  for (const { gap, text, s } of cut) {
    if (/\s/.test(gap)) { out += '</span> <span class="run">'; was = null; } else if (gap) out += `<span class="syl"><span class="w">${esc(gap)}</span></span>`;
    const y = Y[s.tone], q = s.pitch, path = q ? q.map((v, i) => (v === null ? null : [((i + .5) / q.length * 100).toFixed(1), Math.max(2, Math.min(38, 20 - v * 3.4)).toFixed(1)])) : [];
    let d = '', pen = false; for (const pt of path) { if (pt) d += (pen ? 'L' : 'M') + pt.join(' '); pen = !!pt; }
    out += `<span class="syl"><span class="w">${esc(text)}</span><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path class="g" d="M0 6H100M0 20H100M0 34H100"/><path class="t" d="M0 ${was ?? y}V${y}H100"/>${d ? `<path class="v" d="${d}"/>` : ''}</svg></span>`; was = y;
  }
  if (at < form.length) out += `<span class="syl"><span class="w">${esc(form.slice(at))}</span></span>`;
  return out + '</span>';
}
const hear = (up, b, cls) => (b.audio ? `<a class="${cls}" href="${up}content/${b.audio}"><i></i>${yo(b.form)}</a>` : `<span class="${cls}">${yo(b.form)}</span>`) + (b.gloss ? ` ${esc(b.gloss)}` : '');
const list = (up, title, a) => (a.length ? `<div class="rel"><h3>${title}</h3><ul>${a.map((b) => `<li>${hear(up, b, 'b')}</li>`).join('')}</ul></div>` : '');
function article(c, up, H, skip = new Set(), packs = c.packs) {
  const s = (e) => `<li><a class="s" data-s="${e.id}" href="${up}content/${e.audio}"><i></i><span class="y" lang="yo">${e.words.map((t, i) => `<span${e.at.includes(i) ? ' class="me"' : ''}>${esc(t)}</span>`).join(' ')}</span><span class="e">${esc(e.gloss)}</span></a></li>`, n = c.sentences.length > 10 ? 8 : 10, first = c.sentences.slice(0, n), rest = c.sentences.slice(n);
  const not = (a) => a.filter((b) => !skip.has(b.id)), about = [POS[c.pos] ?? c.pos, ...c.labels].filter(Boolean).join(', ');
  return `<article class="card" data-id="${c.id}">
<div class="head">
<div class="top"><${H} lang="yo">${big(c)}</${H}>${c.audio ? `<a class="play" href="${up}content/${c.audio}" aria-label="Hear ${esc(c.form)}"><i></i></a>` : ''}</div>
<p class="gloss">${c.gloss ? `<b>${esc(c.gloss)}</b>` : ''}${about ? ` <span>${esc(about)}</span>` : ''}</p>${c.full && nf(c.full) !== nf(c.gloss ?? '') ? `\n<p>${esc(c.full)}</p>` : ''}${c.loan ? `\n<p>From ${FROM[c.loan.from] ?? esc(c.loan.from)}${c.loan.term ? ` <span lang="${c.loan.from}">${esc(c.loan.term)}</span>` : ''}.</p>` : ''}
${c.syllables.length ? `<ul class="sy">${c.syllables.map((x) => `<li>${x.audio ? `<a class="b" href="${up}content/${x.audio}"><i></i>${yo(x.text)}</a>` : yo(x.text)}${x.tone ? ` ${x.tone}` : ''}</li>`).join('')}</ul>` : ''}
${c.parts.length ? `<div class="rel"><h3>Made of</h3><ul>${c.parts.map((b) => `<li>${hear(up, b, 'b')}</li>`).join('')}</ul></div>` : ''}
</div>
${c.sentences.length ? `<div class="use"><h3>In a sentence</h3><ul>${first.map(s).join('')}</ul>${rest.length ? `<details><summary>${rest.length} more</summary><ul>${rest.map(s).join('')}</ul></details>` : ''}</div>` : ''}
<div class="more">
${list(up, 'Same letters', not(c.twins))}${list(up, `Made with ${yo(c.form)}`, not(c.made))}${packs.map((k) => list(up, esc(k.name), not(k.words))).join('')}
</div>
</article>`.replace(/\n+/g, '\n');
}
const shell = ({ up, here, title, h1, body, foot, kids, n, voice }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<link rel="preload" href="${up}fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}fonts/fonts.css">
<link rel="stylesheet" href="${here}card.css">
</head>
<body>
<header${kids ? ' class="kids"' : ''}><h1>${h1}</h1>${kids ? `<img src="${here}kids.webp" width="306" height="262" alt="Four children in the order they were born">` : ''}</header>
<main class="n${n}">
${body}
</main>
<footer>${voice ? '<p>The steps under a word are its tones. The thin line is the voice on the recording. A word with no arrow has no recording to play yet.</p>' : '<p>The steps under a word are its tones. A word with no arrow has no recording to play yet.</p>'}${foot}</footer>
<script type="module" src="${here}card.js"></script>
</body>
</html>
`;
const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(HERE, f)), { recursive: true }); fs.writeFileSync(path.join(HERE, f), s); console.log(`${f}  ${Buffer.byteLength(s)} bytes`); };
const keep = (c) => put(`cards/${c.id}.json`, JSON.stringify({ id: c.id, times: Object.fromEntries(c.sentences.filter((e) => e.times).map((e) => [e.id, e.times])) }));
const voiced = (cs) => cs.some((c) => c.syllables.some((s) => s.pitch));

// The page's one fact, copied from the approved page and checked: every Yorùbá form in it must be the kit's.
function fact(f) {
  const html = fs.readFileSync(path.join(HERE, f.from), 'utf8'), p = html.match(/<section class="answer">\s*<p>([\s\S]*?)<\/p>/)?.[1]; if (!p) throw new Error(`no answer in ${f.from}`);
  const plain = p.replace(/<a [^>]*>([^<]*)<\/a>/g, '<span lang="yo">$1</span>'), forms = new Set(kit.map((w) => nf(w.display)));
  for (const [, y] of plain.matchAll(/lang="yo">([^<]*)</g)) if (!forms.has(nf(y))) throw new Error(`the fact uses ${y}, which the kit does not have`);
  const S = plain.split(/(?<=\.)\s+/); return f.lines.map((l) => { if (l.some((i) => !S[i])) throw new Error(`the answer in ${f.from} has changed: look at page.json`); return `<p>${l.map((i) => S[i]).join(' ')}</p>`; }).join('\n');
}

const args = process.argv.slice(2);
if (args[0] === '--count') {
  const all = kit.map((w) => card(w.id)), n = (f) => all.filter(f).length;
  console.log({ words: all.length, sentence: n((c) => c.sentences.length), sentencesAllLeftOut: n((c) => !c.sentences.length && every(c.id).length), recording: n((c) => c.audio), syllables: n((c) => c.syllables.length), tones: n((c) => c.syllables.some((s) => s.tone)), contourDrawn: n((c) => big(c).includes('class="t"')), voiceLine: n((c) => c.syllables.some((s) => s.pitch)), parts: n((c) => c.parts.length), full: n((c) => c.full), labels: n((c) => c.labels.length), loan: n((c) => c.loan), related: n((c) => c.made.length + c.twins.length + c.packs.length), noGloss: n((c) => !c.gloss) });
} else if (args.length) {
  for (const id of args) { const c = card(id); keep(c); put(`${id}/index.html`, shell({ up: '../../../../', here: '../', title: `${c.form}${c.gloss ? `: ${c.gloss}` : ''}, in Yorùbá`, h1: c.gloss ? `How do you say “${esc(c.gloss)}” in Yorùbá?` : `What is ${yo(c.form)}?`, body: article(c, '../../../../', 'h2'), foot: '<a href="../">Brother or sister</a> <a href="../../../../">All the games</a>', n: 1, voice: voiced([c]) })); }
} else {
  const page = JSON.parse(fs.readFileSync(path.join(HERE, 'page.json'), 'utf8')), cs = page.words.map(card), all = new Set(page.words); cs.forEach(keep);
  // a word shown once on the page is not listed again; the packs of all the cards stand together at the end
  const shown = new Set([...all, ...cs.flatMap((c) => c.made.map((b) => b.id))]), packs = Object.entries(Object.groupBy(cs.flatMap((c) => c.packs), (k) => k.name)).map(([name, ks]) => list('../../../', esc(name), ks.flatMap((k) => k.words).filter((b) => !shown.has(b.id) && shown.add(b.id)))).join('');
  const body = cs.map((c, i) => (i < cs.length - 1 ? article(c, '../../../', 'h2', all, []) : `<div class="last">\n${article(c, '../../../', 'h2', all, [])}\n<section class="fact">\n${fact(page.fact)}\n</section>\n${packs}\n</div>`)).join('\n');
  put('index.html', shell({ up: '../../../', here: '', title: `${page.title}: ${cs.slice(0, 2).map((c) => c.form).join(', ')}`, h1: esc(page.question), body, kids: true, n: cs.length, voice: voiced(cs), foot: `${page.more.map((id) => `<a href="${id}/">${yo(card(id).form)}, ${esc(card(id).gloss)}</a>`).join(' ')} <a href="../../../">All the games</a>` }));
}
