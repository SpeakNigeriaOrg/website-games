// What the build of every explained page needs: words looked up in the kit, in the recorded sentences or in a page's own file of sources, and the prose made into HTML. No
// Yorùbá goes on a page without being looked up. A page's build.mjs calls kit('its-file-of-sources.md') and holds the words and the prose. (../body/build.mjs is older and has its own.)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { usable } from '../../engine/recording.js';
import { align, parse } from '../thank-you-2/tune.js';
import { fit, merge, moved } from './merge.mjs';
export const nfc = (t) => t.normalize('NFC'), low = (t) => nfc(t).toLowerCase().replace(/[.,!?;“”]/g, '');
const at = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8'));
export function kit(sources) {
  const words = new Map(read('content.json').words.map((w) => [w.id, w])), ex = read('examples.json').examples, times = read('timings.json').sentences, held = read('sentence-links.json').sentences, SOURCE = low(fs.readFileSync(at('../../../../plan/prototypes/' + sources), 'utf8')), has = (yo) => new RegExp(`(?<![\\p{L}\\p{M}])${low(yo)}(?![\\p{L}\\p{M}])`, 'u').test(SOURCE);
  const spoken = new Map(read('spoken.json').sentences.map((x) => [x.id, x])), SAY = {}, put = (k, v) => { SAY[k] = v; return k; }, known = new Set(), learn = (yo) => { for (const x of low(yo).split(/\s+/)) known.add(x); return nfc(yo); };
  const sentence = (id) => { const e = ex.find((x) => x.id.startsWith(id)); assert(e?.releaseOk && !e.captureFault && !e.checks.length && !held[e.id]?.hold, id + ' is held back or not released'); return e; };
  /** the sound of a word in the kit, and of a recorded sentence */
  const K = (id) => { const w = words.get(id); assert(usable(w), id + ' has no usable recording'); return put('kit:' + id, { yo: nfc(w.display), audio: w.audio }); };
  const X = (id) => { const e = sentence(id); learn(e.display); return put('ex:' + id, { yo: nfc(e.display), en: e.gloss, audio: e.audio, at: times[e.id].map((x) => x[0]), end: times[e.id].at(-1)[1] }); };
  /** some words out of a recorded sentence, only where we are sure when each of them is said */
  const cut = (id, a, b = a) => { const e = sentence(id), t = times[e.id].slice(a, b + 1); assert(t.every((x) => x[2] >= .9), `${id} ${a}-${b} is not surely timed`); return put(`cut:${id}:${a}-${b}`, { yo: nfc(e.display.replace(/[.,!?]/g, ' ').trim().split(/\s+/).slice(a, b + 1).join(' ')), audio: e.audio, clip: [t[0][0], t.at(-1)[1]] }); };
  /** a word of the kit, with its sound; a form out of the sources; a recorded sentence word by word; a row of boards; the word that a row becomes; a word over its older words */
  const k = (id, en, yo) => { const w = words.get(id); assert(w, id); if (yo) assert.equal(low(yo), low(w.display)); return { yo: learn(yo ?? w.display), en, ...(usable(w) ? { say: K(id) } : {}) }; };
  const s = (yo, en, o = {}) => { assert(has(yo), `${yo} is not in ${sources}`); return { yo: learn(yo), en, ...o }; };
  const sent = (id, en, gloss) => { const e = sentence(id), t = nfc(e.display).replace(/[.,!?]/g, ' ').trim().split(/\s+/); assert.equal(t.length, gloss.length, e.display); return { en, words: t.map((yo, i) => ({ yo: learn(yo), en: gloss[i] })), say: X(id) }; };
  /** a sentence out of content/spoken.json (tools/spoken), read by a volunteer: whole, without the time of each word */
  const V = (id) => { const e = spoken.get(id); assert(e, id + ' is not in tools/spoken/src.mjs'); learn(e.yo); return put('slr:' + id, { yo: e.yo, en: e.en, audio: e.audio }); };
  const slr = (id, gloss) => { const say = V(id), e = spoken.get(id), t = e.yo.replace(/[.,!?]/g, ' ').trim().split(/\s+/); assert.equal(t.length, gloss.length, e.yo); return { en: e.en, words: t.map((yo, i) => ({ yo, en: gloss[i] })), say }; };
  /** boards of a sentence that stands in the sources: "words | English | English ..." */
  const line = (yo, en, ...gloss) => { assert(has(yo), `${yo} is not in ${sources}`); const t = nfc(yo).split(' '); assert.equal(t.length, gloss.length, yo); return { en, words: t.map((w, i) => (typeof gloss[i] === 'string' ? { yo: learn(w), en: gloss[i] } : (assert.equal(low(w), low(gloss[i].yo)), { ...gloss[i], yo: w }))) }; };
  const row = (en, ...w) => ({ en, words: w }), made = (r, form, is) => ({ ...r, made: s(form, '').yo, is });
  const J = (whole, of, seam, o = {}) => { if (!o.loses) align(parse(whole.yo).flatMap((x) => x.letters), of.flatMap((p) => parse(p.yo).flatMap((x) => x.letters)), o.lost); return { ...whole, ...(o.lost ? { lost: true } : {}), kind: 'seam', of, seam }; };
  // ---- prose: {a form} that was looked up, [[words|sound]] that say themselves
  const yo = (t) => `<span lang="yo">${t}</span>`, link = (t, key) => { if (key.startsWith('kit:') && !SAY[key]) K(key.slice(4)); if (key.startsWith('ex:') && !SAY[key]) X(key.slice(3)); if (key.startsWith('slr:') && !SAY[key]) V(key.slice(4)); assert.equal(low(t), low(SAY[key].yo)); return `<a lang="yo" data-say="${key}" href="../../content/${SAY[key].audio}">${nfc(t)}</a>`; };
  const prose = (t) => nfc(t).replace(/\[\[(.+?)\|(.+?)\]\]/g, (_, a, key) => link(a, key)).replace(/\{(.+?)\}/g, (_, a) => { for (const x of low(a).split(' ')) assert(known.has(x) || has(x), `${a}: ${x} was never looked up`); return yo(a); });
  const ps = (l) => (l ?? []).map((t) => `<p>${prose(t)}</p>`).join('\n'), quiet = (t) => (t ? `<p class="quiet">${prose(t)}</p>` : '');
  // a whole sentence and its English are two sentences; a phrase and its English are joined by a colon; a phrase alone stands alone
  const said = (r) => { const y = yo(r.words.map((w) => w.yo).join(' ')), en = `${r.made ? 'Together they are ' + yo(r.made) + ', ' + r.is + '. ' : ''}${r.en}`; return !en.trim() ? y : y + (/[?!.]<\/span>$/.test(y) ? ' ' : /^\p{Ll}/u.test(en) ? ': ' : '. ') + en; };
  /** tabs over a picture, and under it one text for each of them. list: [{ key, t, rows, p }] */
  const tells = (id, list) => `<div class="answer"><div class="tells" id="${id}">${list.map((m, i) => `<div data-k="${m.key ?? i}"${i ? '' : ' class="on"'}><p class="nojs">${m.t ? m.t + ': ' : ''}${m.rows.map(said).join(' ')}</p>${ps(m.p)}</div>`).join('')}</div></div>`;
  const tabs = (list, id) => `<div class="answer"><div class="tabs"${id ? ` id="${id}"` : ''}>${list.map((m, i) => `<button type="button" aria-pressed="${!i}"${m.key ? ` data-k="${m.key}"` : ''}>${m.t}</button>`).join('')}</div></div>`;
  /** one example: its picture and the words under it. Several examples stand one after another, each with its own name, picture and words: nothing waits behind a tab, because many readers never press one */
  const moment = (key, m, i) => `<div class="moments"${i === undefined ? ` id="m-${key}"` : ''}>${i === undefined ? '' : `<div class="answer"><h4>${m.t}</h4></div>`}<div class="look" data-scene="moments" data-key="${key}"${i === undefined ? '' : ` data-i="${i}"`}></div>\n${tells(`t-${key}${i === undefined ? '' : '-' + i}`, [{ ...m, t: '', rows: [m.row, ...(m.then ? [m.then] : [])] }])}</div>`;
  const moments = (key, M) => (M.length > 1 ? `<div class="several" id="m-${key}">${M.map((m, i) => moment(key, m, i)).join('\n')}</div>` : moment(key, M[0]));
  const cloths = (...c) => `<div class="cloths n${c.length}">${c.map((n) => `<div class="look" id="w-${n}" data-scene="seam" data-word="${n}"></div>`).join('')}</div>\n<p class="also answer" aria-live="polite"></p>`;
  /** a word that is shown growing out of its original words (./grow.js). keep: for each letter of the new word, which letter of the old ones it was; marks: { new letter: old letter } where a tone has moved to another letter */
  const grown = (whole, of, keep, note, marks = {}) => { const o = of.flatMap((p) => parse(p.yo).flatMap((x) => x.letters)), n = parse(whole.yo).flatMap((x) => x.letters); assert.equal(keep.length, n.length, whole.yo); assert(keep.every((i, k) => o[i] && (!k || i > keep[k - 1] || (i === keep[k - 1] && n[k].c === n[k - 1].c) || n[k].c === n[k - 2]?.c && n[k - 1].c === 'N' /* a long hummed vowel is written twice, each time with its n */)), whole.yo); for (const [a, b] of Object.entries(marks)) assert.equal(n[a].up, o[b].up, whole.yo); const m = merge(whole, of, keep); if (process.env.MERGES) console.log('MERGE ' + JSON.stringify({ page: sources, keep, yo: whole.yo, of: of.map((p) => p.yo), ...m })); assert(!m.odd.length || m.known, `${whole.yo} follows no rule in looks/merge.mjs: ${m.odd.join('; ')}. Check the older words; a real exception goes into ODD there, with its source`); return { ...whole, of, keep, marks, how: note }; };
  /** the same, but the letters are lined up by the rules and not by hand: joined(whole, older words, what to say about it) */
  const joined = (whole, of, note) => { const f = fit(whole, of); assert(f, `${whole.yo}: its letters cannot be lined up with ${of.map((p) => p.yo).join(' + ')}`); return grown(whole, of, f.keep, note, moved(whole, of, f.keep)); };
  const grows = (H, ...c) => `<div class="grows">${c.map((n) => `<div class="grown"><div class="look" id="w-${n}" data-scene="grow" data-word="${n}"></div><div class="answer"><p class="nojs">${H[n].of.map((p) => yo(p.yo)).join(' + ')}: ${yo(H[n].yo)}, ${H[n].en}</p><p>${prose(H[n].how)}</p></div></div>`).join('')}</div>`;
  const plain = (o) => Object.fromEntries(Object.entries(o).map(([key, w]) => [key, { ...w, of: w.of.map((p) => (p.note ? { ...p, note: p.note.replace(/[{}]/g, '') } : p)) }]));
  const block = (d) => 'part' in d ? `</section>
<section class="part" id="part-${d.part}">
<div class="answer opening"><h2><span class="num">${d.part}</span> <span>${prose(d.h)}</span></h2>
${ps(d.p)}</div>` : `<div class="block" id="${d.id}">
<div class="answer">${d.h ? `<h3>${prose(d.h)}</h3>\n` : ''}${ps(d.before)}${d.how ? `<p class="how"><canvas data-icon="seam" aria-hidden="true"></canvas><span>${d.how}</span></p>` : ''}</div>
${d.verse ? `<p class="verse"><span lang="yo">${nfc(d.verse[0])}</span> ${prose(d.verse[1])}</p>\n` : ''}${(d.at ?? []).join('\n')}
<div class="answer">${ps(d.after)}</div>${(d.more ?? []).join('\n')}${d.q ? `<div class="answer">${quiet(d.q)}</div>` : ''}
</div>`;
  return { SAY, K, X, cut, k, s, sent, slr, line, row, made, J, has, learn, known, yo, prose, ps, quiet, said, tells, tabs, moments, cloths, grown, joined, grows, plain, block };
}
/** writes the files, or with --check only compares them */
export function write(base, files, how) { for (const [f, t] of Object.entries(files)) { const u = new URL(f, base); if (process.argv.includes('--check')) assert.equal(fs.existsSync(u) ? fs.readFileSync(u, 'utf8') : '', t, `${f} is out of date: node ${how}`); else fs.writeFileSync(u, t); } }
export const puppets = (dir) => fs.readFileSync(new URL('../' + dir + '.js', import.meta.url), 'utf8');
