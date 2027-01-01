// The pack sheets' data: one small JSON for each open pack of the curriculum, and one for the list of packs.
//   node tools/packsheets/build.mjs           after a rebuild of the kit or the curriculum; writes dev/games/packs/data/
//   node tools/packsheets/build.mjs --check   writes nothing; fails when what is there is not what would be written, or not the kit's
// No Yorùbá is written in this file or in the page: every form is copied from the kit by its id, and after writing, everything is read
// back and compared with the kit, letter for letter. Any difference, missing file or unknown id stops the build with exit code 1.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GAMES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dev/games'), OUT = path.join(GAMES, 'packs/data'), CHECK = process.argv.includes('--check');
const read = (f) => fs.readFileSync(path.join(GAMES, f), 'utf8'), json = (f) => JSON.parse(read(f)), from = (f) => import(path.join(GAMES, f));
const must = (ok, what) => { if (!ok) throw new Error('packsheets: ' + what); };
const { PACKS } = await from('curriculum/packs.js'), { coverageOf, ASK } = await from('engine/coverage.js'), { loadFits } = await from('engine/fits.js'), { may, roleOf } = await from('engine/roles.js'), { choose } = await from('engine/recording.js');
const kit = json('content/content.json').words, byId = Object.fromEntries(kit.map((w) => [w.id, w])), examples = json('content/examples.json').examples, exById = Object.fromEntries(examples.map((e) => [e.id, e]));
const links = json('content/sentence-links.json').sentences, nodes = Object.fromEntries(json('curriculum/nodes.json').nodes.map((n) => [n.id, n])), fits = await loadFits(byId, { more: true });
const open = PACKS.filter((p) => ['ready', 'short'].includes(p.state)); must(open.length > 0, 'no open packs');

// ---------------------------------------------------------------- words
/** The recording, by the rule of engine/recording.js for a use where only a real one will do ('tone': never a stand-in), and only one
 * that passed the kit's checks. */
const recording = (w) => (choose(w.id, 'tone', kit, null) && w.inclusion?.path === 'included' ? w.audio : null);
const picture = (w) => (w.image && !w.imageCheck ? w.image : null);
const tuneOf = (w) => { const t = (w.tone?.perSyllable ?? []).map((s) => ({ mid: 'middle' })[s.written] ?? s.written); return t.length && t.every((x) => ['high', 'middle', 'low'].includes(x)) ? t.join(', then ') : null; };
const wordOf = (w, sound) => ({ id: w.id, yo: w.display, en: w.gloss, img: picture(w), audio: recording(w), ...(sound ? { tune: tuneOf(w) } : {}) });

// ---------------------------------------------------------------- sentences
const MOST = 6, LEAST_SHARE = 1 / 3; // of every word, small ones too: under this the sentence is a string of strangers round one known word
const plain = (s) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\s]/gu, '').trim();
/** The kit's English with its first letter and a lone "i" made capitals and a full stop at the end; nothing else is touched. */
const tidy = (s) => { const t = s.trim().replace(/\bi\b(?!\.)/g, 'I'); return t[0].toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? '' : '.'); };
function sentencesOf(p, memory, now) {
  const models = new Set(p.items.flatMap((i) => nodes[i]?.models ?? [])), found = [];
  for (const e of examples) {
    const l = links[e.id]; if (!l || l.hold || e.kind !== 'sentence' || !e.audio || !e.releaseOk || e.captureFault || e.checks.length) continue;
    const mine = [...l.tokens, ...(l.phrases ?? [])].some((t) => p.items.includes(t.id) || p.items.includes(t.frame)); if (!mine && !models.has(e.id)) continue;
    const c = coverageOf(l, memory, { now }), followed = c.content.known > 0 && (!c.unknown.length || (c.content.known >= ASK.atLeast && c.content.share >= ASK.share));
    if (followed && c.all.share >= LEAST_SHARE) found.push({ e, score: (models.has(e.id) ? 3 : 0) + (p.items.includes(e.wordId) ? 2 : 0) + c.all.share + c.content.share });
  }
  const said = new Set();
  return found.sort((a, b) => b.score - a.score).filter(({ e }) => !said.has(plain(e.display)) && said.add(plain(e.display))).slice(0, MOST).map(({ e }) => ({ id: e.id, yo: e.display, en: tidy(e.gloss), audio: e.audio }));
}

// ---------------------------------------------------------------- away from the screen
const ROOMS = ['ile_home', 'yara_room', 'baluwe_bathroom', 'ile_idana_kitchen'], VEHICLES = ['moto_automobile', 'keke_bicycle', 'oko_panapana_firetruck', 'alupupu_motorcycle'], QUALITIES = ['kekere_small', 'doti_dirty', 'abila_striped'];
const NOT_ACTED = ['pa_kill', 'se_to_do', 'gbona_hot']; // nobody is asked to act killing; "to do" and "to be hot" have nothing to act
const NOT_FOUND = ['ina_fire', 'igbe_feces', 'ero_machine', 'ile_land', 'alejo_guest', 'oba_king']; // things to leave alone, too vague to look for, or in nobody's photographs
/** What can be done with a word, from its role, its category in the kit and the shape of its gloss. */
function groupOf(w) {
  const c = w.category; if (roleOf(w) === 'chunk') return c === 'command' && !/^to /i.test(w.gloss) ? 'order' : c === 'social' ? 'said' : null;
  if (QUALITIES.includes(w.id)) return 'quality'; if (NOT_ACTED.includes(w.id) || NOT_FOUND.includes(w.id)) return null;
  if (['action', 'transfer'].includes(c) || /^to /i.test(w.gloss)) return 'act'; if (ROOMS.includes(w.id)) return 'room';
  if (VEHICLES.includes(w.id) || (c === 'placeNature')) return 'outside'; if (['body', 'food', 'animal', 'people', 'object'].includes(c)) return c;
  return !c && picture(w) ? 'object' : null; // the kit gives some things in a house no category
}
const some = (l, word) => l.slice(0, 3).flatMap((w, i, a) => [...(i ? [i === a.length - 1 ? ` ${word} ` : ', '] : []), { w: w.id }]);
const DO = {
  order: (l) => ['Say ', ...some(l, 'or'), ' when you mean it, without adding the English.'],
  body: (l) => ['Say ', ...some(l, 'or'), '. The other person puts a finger on their own.'],
  act: (l) => ['Say ', ...some(l, 'or'), '. The other person acts it out. Then swap.'],
  animal: (l) => ['Move or sound like one of these: ', ...some(l, 'or'), '. The other person says which it is.'],
  food: (l) => ['At a meal or in a shop, point to ', ...some(l, 'or'), ' and say its name before you pick it up.'],
  said: (l) => ['Choose ', ...some(l, 'or'), '. Say it today at the moment you would have said the English.'],
  object: (l) => ['Call out ', ...some(l, 'or'), '. The other person finds a real one and touches it, or its picture here.'],
  outside: (l) => ['Look out for ', ...some(l, 'and'), ' when you are out. Whoever sees one first says its name.'],
  people: (l) => ['Get out some family photographs. Point to a face and choose the word for that person: ', ...some(l, 'or'), '.'],
  room: (l) => [...(l.length > 1 ? ['Say the name as you walk in: '] : ['Say its name as you walk in: ']), ...some(l, 'or'), '.'],
  quality: (l) => ['Find something nearby that is ', { w: l[0].id }, ' and hold it up or point to it.'],
};
function awayOf(p, words) {
  const out = [], groups = new Map(); for (const w of words) { const g = groupOf(w); if (g) groups.set(g, [...(groups.get(g) ?? []), w]); }
  if (p.strand === 'sound') out.push(['Hum one of the words with your mouth shut. The other person points to the word it could be.'], ['Say a word slowly. Lift your hand for a high beat, hold it level for a middle one and lower it for a low one.']);
  else if (p.items.includes('family:aunts-and-uncles') && p.strand === 'building') out.push(['Think of somebody you call aunt or uncle. Are they from your mother’s side or your father’s? Were they born before or after that parent? Find what to call them on this page.'], ['Do the same for a friend’s family. Ask the friend the questions.']);
  else for (const [g, l] of [...groups].sort((a, b) => b[1].length - a[1].length)) if (l.length > 1 || ['quality', 'room', 'said', 'order'].includes(g)) out.push(DO[g](l));
  if (words.filter(picture).length >= 4) out.push(['Print two copies and cut out the pictures of one. Say a word. The other person lays its picture on the sheet.']);
  out.push(['Cover the English with a strip of paper. Read each word aloud and say what it means.'], ['Say a word and spell out its marks: which letters have a dot below, and which have a line above?']);
  return out.slice(0, 3);
}

// ---------------------------------------------------------------- games
/** The names on the site's own menu, so that a game is called one thing everywhere. The last entry for a folder is its settled name. */
const NAMES = {}; for (const m of read('lab/index.html').matchAll(/href: '([\w-]+)\/', img: '[^']*', name: (?:'((?:[^'\\]|\\.)*)'|"([^"]*)")/g)) NAMES[m[1]] = (m[2] ?? m[3]).replace(/\\'/g, "'").replace(/\s*\(.*\)$/, '');
function gamesOf(p, words) {
  const best = new Map();
  for (const f of fits) {
    if (f.turn === 'shown' || f.later || !NAMES[f.game]) continue; // only a game that asks something practises it
    const ids = words.filter((w) => f.usable(w)).map((w) => w.id); if (ids.length < 2) continue;
    const score = ids.length / Math.sqrt(kit.filter((w) => f.usable(w)).length); // a game made for a few words, these among them, before one that takes any word
    if (!best.has(f.game) || best.get(f.game).score < score) best.set(f.game, { score, f, ids });
  }
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, 6).map(({ f, ids }) => ({ game: f.game, name: NAMES[f.game], n: ids.length, url: `../${f.game}/?${new URLSearchParams({ path: 'pack-' + p.id, from: 'village', ...(f.mode ? { mode: f.mode } : {}), focus: ids.join(','), level: 1 }).toString().replace(/%2C/g, ',')}` }));
}

// ---------------------------------------------------------------- build
const now = Date.now(), DAY = 864e5, today = Math.floor(now / DAY), memory = {}; // a learner who knows this pack and every one before it
const files = {}, list = [], thin = [];
open.forEach((p, i) => {
  for (const id of [...p.items, ...p.pulls]) { must(byId[id] || nodes[id], `${p.id}: ${id} is in neither the kit nor the curriculum`); memory[id] = { n: 3, clean: 3, s: 30, t: now, days: [today - 2, today - 1, today] }; }
  const words = p.items.map((id) => byId[id]).filter((w) => w && may(w, 'newItem').ok); must(words.length, `${p.id}: no words`);
  const sheet = { id: p.id, en: p.en, canDo: p.canDo, words: words.map((w) => wordOf(w, p.strand === 'sound')), sentences: sentencesOf(p, memory, now), away: awayOf(p, words), games: gamesOf(p, words), of: open.length, n: i + 1,
    prev: open[i - 1] ? { id: open[i - 1].id, en: open[i - 1].en } : null, next: open[i + 1] ? { id: open[i + 1].id, en: open[i + 1].en } : null };
  must(sheet.away.length === 3, `${p.id}: ${sheet.away.length} things to do, not 3`); files[`${p.id}.json`] = sheet;
  list.push({ id: p.id, en: p.en, canDo: p.canDo, words: sheet.words.map(({ id, yo, en, img }) => ({ id, yo, en, img })) });
  const mute = sheet.words.filter((w) => !w.audio).map((w) => w.id), blind = sheet.words.filter((w) => !w.img).map((w) => w.id);
  if (sheet.sentences.length < 3 || mute.length || blind.length || sheet.games.length < 2) thin.push(`${p.id.padEnd(18)} sentences ${sheet.sentences.length}, games ${sheet.games.length}${mute.length ? '; no recording: ' + mute.join(' ') : ''}${blind.length ? '; no picture: ' + blind.join(' ') : ''}`);
});
files['index.json'] = { packs: list };

const text = Object.fromEntries(Object.entries(files).map(([f, d]) => [f, JSON.stringify(d) + '\n']));
if (!CHECK) { fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); for (const [f, t] of Object.entries(text)) fs.writeFileSync(path.join(OUT, f), t); }

// ---------------------------------------------------------------- read back what is on disk and compare it with the kit
const wrong = [], bad = (ok, what) => { if (!ok) wrong.push(what); }, onDisk = fs.existsSync(OUT) ? fs.readdirSync(OUT) : [];
for (const f of new Set([...onDisk, ...Object.keys(text)])) {
  if (!onDisk.includes(f)) { bad(false, `${f} is missing`); continue; } if (!text[f]) { bad(false, `${f} belongs to no open pack`); continue; }
  const raw = fs.readFileSync(path.join(OUT, f), 'utf8'), d = JSON.parse(raw); bad(raw === text[f], `${f} is out of date: run the build`);
  const media = (m, what) => bad(!m || fs.existsSync(path.join(GAMES, 'content', m)), `${f}: ${what}: no file ${m}`);
  for (const w of d.words ?? d.packs.flatMap((p) => p.words)) { bad(byId[w.id]?.display === w.yo, `${f}: ${w.id} is "${w.yo}", the kit has "${byId[w.id]?.display}"`); bad(byId[w.id]?.gloss === w.en, `${f}: ${w.id}: the English is not the kit's`); media(w.img, w.id); media(w.audio, w.id); }
  for (const s of d.sentences ?? []) { bad(exById[s.id]?.display === s.yo, `${f}: sentence ${s.id} is "${s.yo}", the kit has "${exById[s.id]?.display}"`); bad(s.audio === exById[s.id]?.audio, `${f}: sentence ${s.id}: another recording`); media(s.audio, s.id); }
  for (const part of (d.away ?? []).flat()) { if (typeof part === 'string') bad(!/[\u0300\u0301\u0323ẹọṣàáèéìíòóùúńǹ]/iu.test(part), `${f}: Yorùbá typed into a line: ${part}`); else bad(d.words.some((w) => w.id === part.w), `${f}: a line names ${part.w}, which is not on the sheet`); }
  for (const g of d.games ?? []) bad(fs.existsSync(path.join(GAMES, g.game, 'index.html')), `${f}: no game ${g.game}`);
}
if (wrong.length) { console.error('FAIL\n  ' + wrong.join('\n  ')); process.exit(1); }
console.log(`${open.length} packs, ${new Set(list.flatMap((p) => p.words.map((w) => w.id))).size} words, ${Object.values(files).reduce((n, s) => n + (s.sentences?.length ?? 0), 0)} sentence places: every form is the kit's\nthin:\n  ${thin.join('\n  ')}`);
if (process.argv.includes('--lines')) for (const s of Object.values(files)) if (s.away) console.log(`${s.id}\n${s.away.map((l) => '   ' + l.map((x) => (x.w ? byId[x.w].display : x)).join('')).join('\n')}\n   games: ${s.games.map((g) => `${g.name} ${g.n}`).join(', ')}`);
