// The words of the strength trail that the kit does not have, with where each one comes from: makes dev/games/wordweb/words.json, which the word web
// (dev/games/wordweb/), the lifting game (dev/games/lift/) and the trail (bundle/bundles.js, { web: key }) read.
//   cut: how many letters of the whole belong to each part but the last, where the letters alone would tell it wrong
//   node tools/curriculum/strength_words.mjs            KAIKKI=<path> for another copy of the extract
// No Yorùbá is typed here. A spelling is copied from the Wiktionary extract by entry id, from agbára's own list of derived terms by its English there, from
// the kit by word id, or from a word of a recorded sentence. The English is ours, as short as will do; `source` holds the source's own.
// parts are the source's own breakdown. how: 'said' the source spells the breakdown out, 'seen' the parts are plain words in the term, 'ours' our reading.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MADE, PIECES } from './web_table.mjs';
const G = new URL('../../dev/games/', import.meta.url), json = (f) => JSON.parse(fs.readFileSync(new URL(f, G), 'utf8')), nfc = (s) => (s ?? '').normalize('NFC');
const FILE = process.env.KAIKKI ?? path.join(os.homedir(), 'Dev/kaikki-yoruba/data/dictionary-Yoruba.jsonl');
const byEntry = new Map(); for (const l of fs.readFileSync(FILE, 'utf8').split('\n')) if (l) { const r = JSON.parse(l); for (const s of r.senses ?? []) if (s.id) byEntry.set(s.id, { r, s }); }
const kit = Object.fromEntries(json('content/content.json').words.map((w) => [w.id, w])), pieces = json('content/parts.json').parts, ex = json('content/examples.json').examples;
const formOf = (r) => nfc(r.forms?.find((f) => f.tags?.includes('canonical'))?.form ?? r.word);

const wk = (entry, en, parts, o = {}) => { const e = byEntry.get(entry); if (!e) throw new Error('no such entry: ' + entry); const text = formOf(e.r); return { text, en, parts, ...o, source: { wiktionary: entry, says: e.s.glosses?.[0], made: nfc(e.r.etymology_text).split('\n')[0] || undefined } }; };
const STRENGTH = 'en-agbara-yo-noun-Legi43cl', terms = byEntry.get(STRENGTH).r.derived;
const term = (english, en, parts, o = {}) => { const l = terms.filter((t) => t.english === english); if (l.length !== 1) throw new Error(`${l.length} terms for "${english}"`); return { text: nfc(l[0].word), en, parts, how: 'seen', ...o, source: { wiktionary: STRENGTH, listed: 'derived terms', says: english } }; };
const kt = (id, en, parts, o = {}) => { const w = kit[id] ?? pieces[id]; if (!w) throw new Error('not in the kit: ' + id); return { text: nfc(w.display), en, parts, kit: id, ...o, source: { dictionary: id, says: w.gloss } }; };
const inside = (id, i, en, parts, o = {}) => { const e = ex.find((x) => x.id.startsWith(id)); return { text: nfc(e.tokens[i].text).replace(/[.,!?]/g, '').toLowerCase(), en, parts, ex: e.id, i, ...o, source: { sentence: e.id, says: e.gloss, ...o.src }, src: undefined }; };

const WORDS = {
  // ---- the middle
  agbara: wk(STRENGTH, 'strength, power', ['a', 'gbe', 'ara'], { lit: 'what carries the body' }),
  a: kt('a-_agent_prefix', 'the one that', [], { bound: true }), gbe: kt('gbe_put', 'carry, lift', []), ara: kt('ara_body', 'body', []),
  oni: kt('oni-_owner', 'the one who has', [], { bound: true }), i: kt('i-_abstract_or_instrument', 'the act of', [], { bound: true }), ni: kt('ni_at', 'in, on', []),
  ni_have: wk('en-ni-yo-verb-11K4IPdV', 'have', []),
  // ---- gbé at work
  gbera: wk('en-gbera-yo-verb-6cmZBR1k', 'set off, take off', ['gbe', 'ara'], { lit: 'lift the body' }),
  ga: wk('en-ga-yo-verb-lfyLYT4c', 'high', []),
  gbera_ga: wk('en-gbera_ga-yo-verb-UviW8JOn', 'be proud, too proud', ['gbe', 'ara', 'ga'], { lit: 'carry yourself high' }),
  igberaga: wk('en-igberaga-yo-noun-OYZdRCcI', 'pride', ['i', 'gbe', 'ara', 'ga'], { lit: 'carrying the body high' }),
  ese: kt('ese_leg', 'foot', []), okan: wk('en-ọkan-yo-noun-OowwC5zp', 'heart', []), awo: kt('awo_plate', 'dish', []), le: wk('en-le-yo-prep-rAVAJ2Wx', 'on, upon', []), adun: wk('en-adun-yo-noun-~b6MwB3e', 'sweetness', []),
  igbese: wk('en-igbesẹ-yo-noun-n-uia8Zy', 'a step', ['i', 'gbe', 'ese'], { lit: 'the act of lifting your foot' }),
  gbadun: wk('en-gbadun-yo-verb-6UtvX9tY', 'enjoy', ['gbe', 'adun'], { lit: 'carry sweetness' }),
  igbadun: wk('en-igbadun-yo-noun-3m-BLxlh', 'enjoyment', ['i', 'gbadun'], { lit: 'carrying sweetness' }),
  gbokan_le: wk('en-gbọkan_le-yo-verb-ejfn-VMX', 'trust, count on', ['gbe', 'okan', 'le'], { lit: 'carry the heart upon' }),
  gbese_le: wk('en-gbẹsẹ_le-yo-verb-pdZ4fhnb', 'ban', ['gbe', 'ese', 'le'], { lit: 'put the foot on' }),
  agbawo: wk('en-agbawo-yo-noun-7qIK7b2~', 'waiter, waitress', ['a', 'gbe', 'awo'], { lit: 'dish carrier' }),
  ero: kt('ero_machine', 'machine', []), eni: kt('eni_person', 'person', []), re: { text: null }, oke: kt('oke_mountain', 'the top', []),
  elevator: wk('en-ẹrọ_agbeniroke-yo-noun-WIY4LyGR', 'lift, escalator', ['ero', 'a', 'gbe', 'eni', 're', 'oke'], { lit: 'a machine that carries a person to the top' }),
  iwe: kt('iwe_book', 'paper, book', []), iroyin: { text: null }, jade: { text: null },
  newspaper: wk('en-iwe_agberoyinjade-yo-noun-8pxFEWcv', 'newspaper', ['iwe', 'a', 'gbe', 'iroyin', 'jade'], { lit: 'paper that carries the news out' }),
  rock: kt('okuta_stone', 'rock', []), leopard: kt('ekun_leopard', 'leopard', []), elephant: kt('erin_elephant', 'elephant', []), radio: kt('redio_radio', 'radio', []), father: kt('baba_father', 'father', []), // lifted in the game, and no word comes of it
  // ---- the body in other words
  di: kt('di_bind', 'tie', []), mo_against: kt('mo_against', 'against', []), dimora: kt('dimora_hug', 'hug', ['di', 'mo_against', 'ara'], { lit: 'tie yourself against a body' }),
  rin: kt('rin_tickle', 'tickle', []), rinlara: kt('rin_lara_tickle', 'tickle', ['rin', 'ni', 'ara'], { lit: 'tickle on the body' }),
  ya: kt('ya_ready', 'be quick, be ready', []), yara: kt('yara_hurry', 'hurry', ['ya', 'ara'], { lit: 'quick body' }),
  le_firm: { text: null }, ilera: wk('en-ilera-yo-noun-YkhOIqal', 'health', ['i', 'le_firm', 'ara'], { lit: 'the body being firm' }),
  mo_know: kt('mo_know', 'know', []), imolara: wk('en-imọlara-yo-noun-b9B0iXDA', 'feeling', ['i', 'mo_know', 'ni', 'ara'], { lit: 'knowing in the body' }),
  // ---- agbára at work
  alagbara: term('a powerful person, someone who is strong', 'a strong person', ['oni', 'agbara'], { lit: 'the one who has strength', how: 'ours', cut: [2] }),
  lagbara: inside('f36094d5', 4, 'strong', ['ni_have', 'agbara'], { lit: 'have strength', how: 'ours' }),
  esin: kt('esin_horse', 'horse', []), osupa: kt('osupa_moon', 'moon', []), oorun: wk('en-oorun-yo-noun--Z-Zba9F', 'sun', []), ooru: { text: null }, fe: kt('fe_blow', 'blow', []),
  afefe: wk('en-afẹfẹ-yo-noun-~3ZHPhiY', 'wind', ['a', 'fe', 'fe'], { lit: 'the one that blows' }),
  horsepower: term('horsepower', 'horsepower', ['agbara', 'esin'], { lit: 'the strength of a horse' }), moonpower: term('lunar energy', 'power from the moon', ['agbara', 'osupa'], { lit: 'the strength of the moon' }),
  windpower: term('wind energy', 'wind power', ['agbara', 'afefe'], { lit: 'the strength of the wind' }), heatpower: term('steam', 'steam power, heat', ['agbara', 'ooru'], { lit: 'the strength of heat' }),
  electric: term('electric power, current', 'electric power', ['agbara', 'electricity'], { lit: 'strength, and a word you already know' }), electricity: { text: null },
};
/** A word only met inside another entry's own breakdown: the i-th part named in that entry's template. */
const named = (entry, i, en, says) => { const e = byEntry.get(entry), t = e.r.etymology_templates.find((x) => ['af', 'affix', 'compound', 'com'].includes(x.name)); const text = nfc(t.args[String(i + 2)]); if (!text) throw new Error('no part ' + i + ' of ' + entry); return { text, en, parts: [], source: { wiktionary: entry, named: 'in its breakdown', says } }; };
Object.assign(WORDS, {
  re: named('en-ẹrọ_agbeniroke-yo-noun-WIY4LyGR', 4, 'go', 'to go'), iroyin: named('en-iwe_agberoyinjade-yo-noun-8pxFEWcv', 3, 'news', 'news, storytelling, report'), jade: named('en-iwe_agberoyinjade-yo-noun-8pxFEWcv', 4, 'out', 'out'),
  le_firm: named('en-ilera-yo-noun-YkhOIqal', 1, 'be firm', 'to be firm'),
  ooru: { ...[...byEntry.values()].filter(({ r }) => r.etymology_templates?.some((t) => t.args?.t2 === 'heat')).map(({ r, s }) => ({ text: nfc(r.etymology_templates.find((t) => t.args?.t2 === 'heat').args['3']), en: 'heat', parts: [], source: { wiktionary: s.id, named: 'in its breakdown', says: 'heat' } }))[0] },
  electricity: { text: WORDS.electric.text.split(' ')[1], en: 'electric', parts: [], source: { wiktionary: STRENGTH, listed: 'second word of the derived term', says: 'electric power, current' } },
});
// the sun: Wiktionary's list writes its word for the sun one way in the term and another way in the sun's own entry. The entry's spelling is also the recorded sentence's
// ("Plants need water and sunlight to grow") and Yorùbá Wikipedia's for the whole term, so that is the one used. The owner is asked about it.
WORDS.sunpower = { text: `${WORDS.agbara.text} ${WORDS.oorun.text}`, en: 'sun power, solar energy', parts: ['agbara', 'oorun'], lit: 'the strength of the sun', how: 'seen', source: { wikipedia: 'yo.wikipedia.org, “Solar Energy as a Sustainable Solution”, first words', says: 'the power we get from sunlight and the heat of the sun', alsoWritten: terms.filter((t) => t.english === 'solar energy').map((t) => nfc(t.word)) } };

// The id each word will have once it is in the dictionary (plan/etymology-queue/agbára.md and the files it names). When the kit has a row with it, that row's spelling
// and recording are used by themselves: nothing here or in the games has to be changed.
const WILL = { agbara: 'agbara_strength', ni_have: 'ni_to_have', gbera: 'gbera_to_take_off', ga: 'ga_to_be_tall', gbera_ga: 'gbera_ga_to_be_proud', igberaga: 'igberaga_pride', okan: 'okan_heart', le: 'le_upon', adun: 'adun_sweetness', igbese: 'igbese_step', gbadun: 'gbadun_to_enjoy', igbadun: 'igbadun_enjoyment', gbokan_le: 'gbokan_le_to_trust', gbese_le: 'gbese_le_to_ban', agbawo: 'agbawo_waiter', elevator: 'ero_agbeniroke_elevator', iroyin: 'iroyin_news', jade: 'jade_to_go_out', newspaper: 'iwe_agberoyinjade_newspaper', le_firm: 'le_to_be_hard', ilera: 'ilera_health', imolara: 'imolara_feeling', alagbara: 'alagbara_strong_person', lagbara: 'lagbara_to_be_strong', oorun: 'oorun_the_sun', ooru: 'ooru_heat', afefe: 'afefe_wind', horsepower: 'agbara_esin_horsepower', moonpower: 'agbara_osupa_lunar_energy', windpower: 'agbara_afefe_wind_energy', heatpower: 'agbara_ooru_steam', electric: 'agbara_electric_electric_power', sunpower: 'agbara_oorun_solar_energy' };
for (const [k, id] of Object.entries(WILL)) WORDS[k].will = id;
// ---- the rest of the web: the words of web_table.mjs, spelled and taken apart by the dictionary or by the drafts for it
const P = json('content/parts.json'), PW = Object.fromEntries([...P.words, ...P.pieces].map((w) => [w.id, w])), DRAFTS = Object.fromEntries(JSON.parse(fs.readFileSync(new URL('../../plan/etymology-queue/all-drafts.json', import.meta.url), 'utf8')).drafts.map((d) => [d.id, d]));
const KEY = {}; for (const [k, w] of Object.entries(WORDS)) for (const id of [w.kit, w.will]) if (id) KEY[id] ??= k; const keyOf = (id) => KEY[id] ?? id, tidy = (t) => t.replace(/\{([^}]+)\}/g, (_, id) => `{${keyOf(id)}}`);
const spelled = (id) => { const k = kit[id] ?? PW[id] ?? pieces[id], d = DRAFTS[id]; if (k) return { text: nfc(k.display), kit: id, source: { dictionary: id, says: k.gloss } }; if (!d) throw new Error('nobody spells ' + id); if (!['WIKTIONARY', 'PUBLISHED'].includes(d.class) || d.spellingUnconfirmed) throw new Error(`not a source to teach from: ${id} ${d.class} ${d.spellingUnconfirmed ?? ''}`); return { text: nfc(d.form), will: id, source: { draft: d.shown.file, class: d.class, says: d.gloss, ...(d.wiktionaryEntry ? { wiktionary: d.wiktionaryEntry } : { published: d.glossSource }) } }; };
const partsOf = (id) => { const k = PW[id]; if (k?.parts?.length) { if (!['teach', 'mention'].includes(k.breakdown)) throw new Error('on hold: ' + id); return k.parts.map((x) => x.id); } const d = DRAFTS[id]; if (!d?.parts.length || d.parts.some((x) => !x.word_id)) throw new Error('nobody takes apart ' + id); return d.parts.map((x) => x.word_id); };
for (const [id, en] of Object.entries(PIECES)) { const k = keyOf(id); if (!WORDS[k]) { WORDS[k] = { ...spelled(id), en, parts: [], ...(/-$|^-/.test(spelled(id).text) ? { bound: true } : {}) }; KEY[id] = k; } }
for (const [key, [en, lit, tell]] of Object.entries(MADE)) { const id = WORDS[key]?.kit ?? key, k = keyOf(id); WORDS[k] = { ...(WORDS[k] ?? spelled(id)), en, lit, tell: tidy(tell), parts: partsOf(id).map(keyOf), how: 'said' }; KEY[id] = k; }
WORDS.adun = { ...WORDS.adun, parts: ['a', keyOf('dun_to_be_sweet')], lit: 'what is sweet', tell: 'Carry it, and you are enjoying yourself.' };

for (const [k, w] of Object.entries(WORDS)) { if (!w.text) throw new Error('no spelling for ' + k); for (const p of w.parts) if (!WORDS[p]) throw new Error(`${k} has an unknown part ${p}`); if (w.parts.length && !w.how) w.how = 'said'; }
fs.writeFileSync(new URL('wordweb/words.json', G), JSON.stringify({ made: 'node tools/curriculum/strength_words.mjs', words: WORDS }, null, 1) + '\n');
for (const [k, w] of Object.entries(WORDS)) console.log(k.padEnd(12), w.text.padEnd(24), w.en.padEnd(28), w.parts.map((p) => WORDS[p].text).join(' + '), w.kit ? '(kit)' : '');
