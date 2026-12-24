// Takes this page's words and clips out of the kit into words.json, and writes the page's text answer and its search data from them, so the page does not load the kit.
//   node dev/games/yoruba/thank-you/build.mjs            writes words.json and index.html's generated parts; run it after every kit rebuild
//   node dev/games/yoruba/thank-you/build.mjs --check    changes nothing; fails if either is out of date
// Every Yorùbá form is copied from the data; none is typed here. The respectful thank-you has no recording yet (23 December 2026): the page asks
// engine/recording.js for it, which answers with a stand-in. When the recording comes, this build gives it a link like the others.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { usable } from '../../engine/recording.js';
const at = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8'));
const kit = new Map(read('content.json').words.map((w) => [w.id, w])), ex = read('examples.json').examples, L = read('sentence-links.json').sentences, stand = read('standins.json').active;
const there = (f) => { assert(f && fs.existsSync(at('../../content/' + f)), 'no sound: ' + f); return f; };
const word = (id) => { const w = kit.get(id); assert(w, id + ' is not in the kit'); return { id, display: w.display, gloss: w.gloss, audio: usable(w) ? there(w.audio) : null }; }; // null: the kit has ruled its recording out, so the word is written and never played
const form = (id) => { if (kit.has(id)) return word(id); const s = stand.find((x) => x.id === id); assert(s, `${id}: no recording and no stand-in`); return { id, display: s.form, audio: null }; };
const line = (id) => { const e = ex.find((x) => x.id === id); assert(e?.releaseOk && !e.captureFault && !L[id]?.hold, id + ' is held back or not released'); return { id, display: e.display, gloss: e.gloss, audio: there(e.audio) }; };
const W = { one: word('o_se_thank_you'), elder: form('e_se_thank_you'), o: word('o_you'), e: word('e_you'), please: word('e_joo_please'), help: line('8b04425c-450a-470b-9bf1-702cd36eec7e'), sorry: word('pele_sorry') };
// the pieces a hand can move, each at the heights there is a recorded syllable for: 2 high, 1 middle, 0 low
const syl = (id, i) => { const s = kit.get(id)?.syllables[i]; assert(s && usable(kit.get(id)), id); return { text: s.text, audio: there(s.audio) }; };
const pieces = { o0: syl('ogi_pap_raw', 0), o1: syl('oni-_owner', 0), o2: syl('o_doti_dirty', 0), e0: syl('egbon_older_sibling', 0), e1: syl('ekun_leopard', 0), e2: syl('e_you_underdot_high', 0), se1: syl('isere_toy', 1), se2: syl('o_se_thank_you', 1) };
const letters = (t) => t.normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC'), [o, se] = W.one.display.split(' '), [e, se2] = W.elder.display.split(' ');
assert.equal(se, se2, 'only the first word changes'); assert.equal(o, W.o.display); assert.equal(e, W.e.display); assert.equal(W.please.display.split(' ')[0], e); assert.equal(pieces.se2.text, se); assert.equal(letters(pieces.se1.text), letters(se));
for (const h of '012') { assert.equal(letters(pieces['o' + h].text), o); assert.equal(letters(pieces['e' + h].text), e); }
const out = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', words: W, pieces }, null, 1) + '\n';

const yo = (t) => `<span lang="yo">${t}</span>`, link = (k) => (W[k].audio ? `<a lang="yo" data-k="${k}" href="../../content/${W[k].audio}">${W[k].display}</a>` : `<span lang="yo" data-k="${k}">${W[k].display}</span>`);
const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const answer = `<p>To one person your age or younger, say ${link('one')}. To an elder, or to more than one person, say ${link('elder')}.</p>
<p>${yo(o)} and ${yo(e)} both mean you. ${yo(o)} is for one person. ${yo(e)} is for several people, and for one person you respect. The rest stays the same. Your voice starts in the middle and goes up.</p>
<h2>Please in Yorùbá</h2>
<p>${link('please')} means please. It begins with the same ${yo(e)}, so it suits an elder or a group.</p>
<p>${link('help')} ${W.help.gloss}</p>
<h2>Sorry in Yorùbá</h2>
<p>${link('sorry')} is sorry. Say it when you did something wrong, and also to somebody who is having a hard time.</p>
<p>People type them ${plain(W.one.display)}, ${plain(W.elder.display)}, ${plain(W.please.display)} and ${plain(W.sorry.display)}.</p>`;
const SITE = 'https://games.speaknigeria.org/', url = SITE + 'yoruba/thank-you/', q = (text, k) => ({ '@type': 'Question', eduQuestionType: 'Flashcard', text, acceptedAnswer: { '@type': 'Answer', text: W[k].display } });
const data = [
  { '@context': 'https://schema.org', '@type': 'LearningResource', name: 'Thank you in Yorùbá', url, inLanguage: 'en', teaches: ['one', 'elder', 'please', 'sorry'].map((k) => W[k].display), learningResourceType: 'interactive picture', dateModified: '2026-12-23', isAccessibleForFree: true,
    hasPart: ['one', 'elder', 'please', 'help', 'sorry'].filter((k) => W[k].audio).map((k) => ({ '@type': 'AudioObject', name: W[k].display, inLanguage: 'yo', encodingFormat: 'audio/mpeg', contentUrl: SITE + 'content/' + W[k].audio })) },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: SITE + 'yoruba/' }, { '@type': 'ListItem', position: 2, name: 'Thank you', item: url }] },
  { '@context': 'https://schema.org', '@type': 'Quiz', about: { '@type': 'Thing', name: 'Thank you, please and sorry in Yorùbá' }, educationalAlignment: { '@type': 'AlignmentObject', alignmentType: 'educationalSubject', targetName: 'Yorùbá' }, hasPart: [q('Thank you, to one person your age or younger', 'one'), q('Thank you, to an elder or to several people', 'elder'), q('Please, to an elder or to several people', 'please'), q('Sorry', 'sorry')] }];
const says = `To a friend, ${W.one.display}. To your grandmother, or to more than one person, ${W.elder.display}. Touch the people on the wall and hear the word change.`;
const head = `<title>Thank you in Yorùbá: ${W.one.display}, ${W.elder.display} (${plain(W.one.display)}, ${plain(W.elder.display)})</title>
<meta name="description" content="${says}">
<meta property="og:description" content="${says}">
<script type="application/ld+json">${JSON.stringify(data)}</script>`;
const page = fs.readFileSync(at('index.html'), 'utf8'); let html = page;
for (const [name, text] of Object.entries({ head, answer })) { const re = new RegExp(`(<!-- ${name}: build.mjs -->\\n)[^]*?(<!-- end -->)`); assert(re.test(html), 'index.html has no place for the ' + name); html = html.replace(re, (_, a, b) => a + text + '\n' + b); }
if (process.argv.includes('--check')) { assert.equal(fs.readFileSync(at('words.json'), 'utf8'), out, 'words.json is out of date: run build.mjs'); assert.equal(page, html, 'index.html is out of date: run build.mjs'); console.log('up to date'); }
else { fs.writeFileSync(at('words.json'), out); fs.writeFileSync(at('index.html'), html); for (const [k, w] of Object.entries(W)) console.log(k, '|', w.display, '|', w.audio ?? 'STAND-IN'); }
