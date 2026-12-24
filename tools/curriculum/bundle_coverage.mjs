// How well does what we have today cover each stage of a bundle, for each pack's words? Writes plan/bundles/coverage.md.
//   node tools/curriculum/bundle_coverage.mjs            write the table
//   node tools/curriculum/bundle_coverage.mjs --words=ebi_hunger,jeun_eat   print one set, word by word, and write nothing
// Everything is asked of the pages' own data (fit.js, THINGS, scenes, films, sentence links), never of a list kept here, except
// where a page has no fit.js: then its data file is read. A word counts only with a recording that may be played (engine/recording.js, usable).
import fs from 'node:fs';
import { PACKS } from '../../dev/games/curriculum/packs.js';
import { loadFits } from '../../dev/games/engine/fits.js';
import { usable } from '../../dev/games/engine/recording.js';
import { may } from '../../dev/games/engine/roles.js';

const G = new URL('../../dev/games/', import.meta.url), text = (f) => fs.readFileSync(new URL(f, G), 'utf8'), json = (f) => JSON.parse(text(f));
const kit = json('content/content.json').words, byId = Object.fromEntries(kit.map((w) => [w.id, w])), byAudio = Object.fromEntries(kit.filter((w) => w.audio).map((w) => [w.audio.split('/').pop(), w.id]));
const examples = Object.fromEntries(json('content/examples.json').examples.map((e) => [e.id, e])), links = json('content/sentence-links.json').sentences;
const fits = await loadFits(byId, { more: true }), fit = (key) => { const f = fits.find((x) => (x.mode ? `${x.game}:${x.mode}` : x.game) === key) ?? fits.find((x) => x.game === key); if (!f) throw new Error(`no fit ${key}`); return (id) => f.usable(byId[id]); };
const mod = (f) => import(new URL(f, G));
const direct = async (g) => { const m = await mod(`${g}/fit.js`), map = new Map(Object.entries(byId)); return (id) => !!byId[id] && m.fit.canUse(byId[id], map); };
const among = (list) => { const s = new Set(list); return (id) => s.has(id); };
/** Kit words a data file plays: by the recordings it names, and by the ids it quotes. */
const named = (...files) => { const s = new Set(); for (const f of files) { const t = text(f); for (const [, a] of t.matchAll(/audio\/([\w-]+\.mp3)/g)) if (byAudio[a]) s.add(byAudio[a]); for (const [, a] of t.matchAll(/["']([a-z][\w-]*_[\w-]+)["']/g)) if (byId[a]) s.add(a); } return among(s); };

const wordsIn = (id) => { const l = links[id]; return !l || l.hold ? [] : [...new Set([...l.tokens.map((t) => t.id), ...(l.phrases ?? []).map((p) => p.id), examples[id]?.wordInText === 'no' ? examples[id].wordId : null].filter(Boolean))]; }; // filed under a word it does not have (mú bàtà under mu): not that word's
const good = Object.keys(links).filter((id) => examples[id]?.audio && examples[id].releaseOk && !examples[id].captureFault && !links[id].hold), sentencesOf = (w) => good.filter((id) => wordsIn(id).includes(w));
/** Words of the recorded sentences a page's data names. */
const said = (f) => { const t = text(f), s = new Set(); for (const [, a] of t.matchAll(/["']([0-9a-f]{8}(?:-[0-9a-f-]{27})?)["']/g)) for (const id of Object.keys(examples)) if (id.startsWith(a)) for (const w of wordsIn(id)) s.add(w); return among(s); };

const kitchen = await mod('space-kitchen/fit.js'), room = await mod('room3d/fit.js'), where = await mod('space-where/fit.js'), cls = await mod('space-class/fit.js'), street = await mod('space-street/fit.js'), tour = await mod('space-tour/tour.js');
const house = json('space-words/house.json');
export const STAGES = {
  Hear: { train: fit('train'), drum: fit('drum'), river: fit('river'), 'rally syllables': fit('rally:syllables'), 'rally sequence': fit('rally:sequence'), gangan: fit('gangan'), stretchy: fit('stretchy'),
    'tone lesson': await direct('tonelesson'), 'letters lesson': await direct('soundslesson'), 'tone films': among(['film', 'film-come', 'film-room', 'film-smile'].flatMap((f) => Object.keys(json(`films/tones/${f}.json`).words))) },
  Meet: { house: fit('house'), 'word films': among(json('films/words/films.json').films?.map((f) => f.id) ?? Object.values(json('films/words/films.json')).flat().map((f) => f?.id)),
    'food page': named('yoruba/food/food.json'), 'home page': named('yoruba/home/home.json'), 'actions page': named('yoruba/actions/actions.json'), 'animals page': named('yoruba/animals/animals.json'), 'body page': named('yoruba/body/words.json'), 'family page': named('yoruba/mother-father/words.json') },
  Explore: { 'The Room': among(room.THINGS), 'The Kitchen': among(Object.values(kitchen.THINGS).filter(Boolean)), 'Where Is It?': among(where.NAMED), 'The Classroom': among(cls.THINGS), 'The Street': among(street.THINGS.map((t) => t.word)),
    'Come In': among([...Object.values(tour.THINGS), ...Object.values(tour.TOURS).flatMap((t) => t.stops.map((s) => s.word))]), 'A Day at Home': said('space-day/day.js'), Playroom: said('space-play/play.js') },
  Practise: { hungry: fit('hungry'), 'rally pictures': fit('rally:pictures'), fish: fit('fish'), theatre: await direct('theatre'), windows: await direct('windows'), sort: fit('sort'), parrot: fit('parrot'), giant: fit('giant'), yard: fit('yard'), visit: fit('visit'), errand: fit('errand'), helper: fit('helper'), where: fit('where'), baby: fit('baby') },
  Built: { together: fit('together'), 'word bricks': among(json('blocks/blocks.json').words.flatMap((w) => [w.id, ...w.parts.map((p) => p.id)])), 'house of words': among(Object.entries(house.rooms).flatMap(([id, r]) => [id, ...r.members])) },
  Sentences: { 'recorded sentences': (w) => sentencesOf(w).length > 0, story: fit('story'), 'story on stage': await direct('space-story') },
  Use: { patterns: await direct('patterns'), 'Change One Thing': said('space-change/scenes.js'), 'The Kitchen, asked': among(kitchen.TASKS.flatMap((t) => t.words)), 'Where Is It?, asked': among(where.PLACED.map((p) => p.thing)),
    'The Room, asked': among(room.SENTENCES.filter((x) => x.ask).map((x) => x.thing)), 'The Street, asked': among(street.SENTENCES.map((x) => x.proves).filter(Boolean)), studio: fit('studio'), magic: fit('magic') },
  Review: { picture: (id) => !!byId[id]?.image && !byId[id].imageCheck && may(byId[id], 'prompt').ok },
};
const names = Object.keys(STAGES), playable = (id) => usable(byId[id]);
export const cover = (id, stage) => (playable(id) ? Object.entries(STAGES[stage]).filter(([, f]) => { try { return f(id); } catch { return false; } }).map(([n]) => n) : []);
const pct = (n, d) => Math.round((100 * n) / d);
/** For a set of words: the share of its words each stage reaches, the page that carries most of them, and one score: the mean share, less half the gap to the weakest stage. */
export function rate(ids) {
  const stages = names.map((s) => { const got = ids.map((id) => cover(id, s)), n = got.filter((l) => l.length).length, best = Object.keys(STAGES[s]).map((g) => [g, got.filter((l) => l.includes(g)).length]).sort((a, b) => b[1] - a[1])[0]; return { stage: s, n, best }; });
  const share = stages.map((s) => s.n / ids.length), mean = share.reduce((a, b) => a + b, 0) / share.length, best = stages.map((s) => s.best[1] / ids.length).reduce((a, b) => a + b, 0) / stages.length;
  return { stages, sentences: new Set(ids.filter(playable).flatMap(sentencesOf)).size, all: ids.filter((id) => names.every((s) => cover(id, s).length)).length, score: Math.round(100 * ((mean + best) / 2 - (mean - Math.min(...share)) / 2)) };
}

const only = process.argv.find((a) => a.startsWith('--words='))?.slice(8).split(',');
if (only) {
  for (const id of only) { console.log(`\n${id}  ${byId[id]?.display ?? '(not in the kit)'}${playable(id) ? '' : '  NO USABLE RECORDING'}`); for (const s of names) console.log(`  ${s.padEnd(10)} ${cover(id, s).join(', ') || '-'}`); console.log(`  sentences  ${sentencesOf(id).length}`); }
  const r = rate(only); console.log('\n', r.score, r.stages.map((s) => `${s.stage} ${s.n}/${only.length} (${s.best})`).join('; '), `sentences ${r.sentences}`);
} else {
  const { BUNDLES } = await mod('bundle/bundles.js').catch(() => ({ BUNDLES: [] }));
  const isWord = (id) => !!byId[id], rows = PACKS.map((p) => ({ id: p.id, title: p.en, ids: p.live.filter(isWord), state: p.state })).filter((r) => r.ids.length >= 3).map((r) => ({ ...r, ...rate(r.ids) })).sort((a, b) => b.score - a.score);
  // Packs trimmed or extended by a few related words to six to nine, the size a bundle wants. What was tried, so that the choice can be argued with.
  const TRIED = [
    ['A meal', ['ebi_hunger', 'jeun_eat', 'ounje_food', 'mu_to_drink', 'mu_omi_drink_water', 'iresi_rice', 'isu_yam', 'iyan_pounded_yam']],
    ['A meal, with the plate and the cup', ['ebi_hunger', 'jeun_eat', 'ounje_food', 'mu_to_drink', 'iresi_rice', 'isu_yam', 'awo_plate', 'ife_cup']],
    ['Bedroom', ['yara_room', 'ibusun_bed', 'irori_pillow', 'ferese_window', 'tabili_table', 'aga_chair', 'bata_shoe', 'sun_to_sleep']],
    ['Morning at home', ['sun_to_sleep', 'ibusun_bed', 'we_to_bathe', 'aso_cloth', 'jokoo_sit', 'aga_chair', 'ile_home', 'jeun_eat']],
    ['On the road', ['moto_automobile', 'keke_bicycle', 'alupupu_motorcycle', 'oko_panapana_firetruck', 'rin_to_walk', 'lo_go', 'ile-iwe_school']],
    ['Things you wear', ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'doti_dirty', 'nu_clean', 'fun_give']],
    ['The dog at home', ['aja_dog', 'gbo_to_bark', 'sun_to_sleep', 'kekere_small', 'ile_home', 'bata_shoe', 'baba_father']],
  ].map(([title, ids]) => ({ id: title, title, ids, ...rate(ids) })).sort((a, b) => b.score - a.score);
  const line = (r) => `| ${r.title} (\`${r.id}\`) | ${r.ids.length} | ${r.stages.map((s) => `${s.n} (${s.best[1] ? `${s.best[0]} ${s.best[1]}` : 'none'})`).join(' | ')} | ${r.sentences} | ${r.all} | **${r.score}** |`;
  const head = `| Set | Words | ${names.join(' | ')} | Recorded | In every stage | Score |\n|---|---|${names.map(() => '---|').join('')}---|---|---|`;
  const bundles = BUNDLES.map((b) => ({ id: b.id, title: b.title, ids: b.words, ...rate(b.words) }));
  const out = `# What today's material covers, stage by stage

Made by \`node tools/curriculum/bundle_coverage.mjs\` from the pages' own rules and the kit. Do not edit by hand: run it again.

Each cell is the number of the set's words that at least one page can carry at that stage, then the page that carries the most of them and how many. A word whose recording is ruled out counts nowhere.

- **Hear**: syllable and tone games and lessons. The strict ones take only words whose recorded tune is clear, so this is usually the weakest stage.
- **Meet**: shown with its meaning: Wake the House, the word films, the answer pages.
- **Explore**: something in a 3D room, or a sentence heard there.
- **Practise**: games that ask for the word by its meaning.
- **Built**: taken apart or put together.
- **Sentences**: heard in a whole recorded sentence or a story.
- **Use**: the learner must do something with a whole sentence: build it, change it, or act on it.
- **Review**: has a clear picture and may be asked for, so a mixed review can bring it back.
- **Recorded** (the number): different recorded sentences with at least one of the set's words, faults and held ones left out.
- **Score**: half the mean share of words reached, half the mean share the single best page reaches, less half the distance from the mean to the weakest stage. It ranks the sets; it measures nothing about learning.

## The bundles

${head}
${bundles.map(line).join('\n')}

${bundles.map((b) => `### ${b.title}, word by word\n\n| Word | ${names.join(' | ')} | Recorded |\n|---|${names.map(() => '---|').join('')}---|\n${b.ids.map((id) => `| ${byId[id].display} (\`${id}\`) | ${names.map((s) => cover(id, s).join(', ') || '–').join(' | ')} | ${playable(id) ? sentencesOf(id).length : 0} |`).join('\n')}`).join('\n\n')}

## Packs trimmed or extended to six to nine words

${head}
${TRIED.map(line).join('\n').replace(/ \(`[^`]*`\)/g, '')}

## Every pack, richest first

Packs with fewer than three recorded words are left out (${PACKS.filter((p) => p.live.filter(isWord).length < 3).map((p) => p.id).join(', ')}).

${head}
${rows.map(line).join('\n')}
`;
  fs.mkdirSync(new URL('../../plan/bundles/', import.meta.url), { recursive: true }); fs.writeFileSync(new URL('../../plan/bundles/coverage.md', import.meta.url), out);
  for (const r of [...bundles, ...TRIED, ...rows]) console.log(String(r.score).padStart(3), r.id.padEnd(22), r.ids.length, r.stages.map((s) => `${s.stage} ${s.n}(${s.best.join(' ')})`).join('  '), 'sent', r.sentences, 'all', r.all);
}
