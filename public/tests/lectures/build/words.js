// What each film joins. Forms, and what is made of what, are read from the kit (content/), the word web (wordweb/words.json) and the yard (sandbox/dictionary.json) by id; the short English is ours.
// key: [id, English, whose list it is in when it is not the kit's]
export const WORDS = {
  pa: ['pa_kill', 'kill'], ina: ['ina_fire', 'fire'], pana: ['pana_extinguish_fire', 'put out a fire'], panapana: ['panapana_firefighter', 'firefighter'], oko: ['oko_vehicle', 'vehicle'], firetruck: ['oko_panapana_firetruck', 'fire truck'],
  eja: ['eja_fish', 'fish'], peja: ['peja_to_fish', 'go fishing'], a: ['a-_agent_prefix', 'the one who'], apeja: ['apeja_fisherman', 'fisherman', 'web'],
  da: ['da_create', 'make'], dana: ['dana_cook', 'cook'], i: ['i-_abstract_or_instrument', 'the act of'], idana: ['idana_cooking', 'cooking'], ile: ['ile_home', 'house'], kitchen: ['ile_idana_kitchen', 'kitchen'],
  iwe: ['iwe_book', 'book'], school: ['ile-iwe_school', 'school'], donkey: ['ketekete_donkey', 'donkey'], abila: ['abila_striped', 'striped'], zebra: ['ketekete_abila_zebra', 'zebra'],
  omo: ['omo_child', 'child'], ehoro: ['ehoro_rabbit', 'rabbit'], bunny: ['omo_ehoro_baby_bunny', 'baby rabbit'], aja: ['aja_dog', 'dog'], puppy: ['omo_aja_puppy', 'puppy', 'yard'],
  ko: ['ko_recite', 'recite'], orin: ['orin_song', 'song'], korin: ['korin_sing', 'sing'], oju: ['oju_eye', 'eye, face'], omi: ['omi_water', 'water'], boat: ['oko_oju_omi_boat', 'boat', 'web'], ojuomi: [null, 'the face of the water', ['oju', 'omi']]
};
// [pieces, the word they make, how the pictures come together (app.js), word for word]
export const FILMS = {
  fire: [[['pa', 'ina'], 'pana', 'swat', 'kill fire'], [['pana', 'pana'], 'panapana', 'twice', 'put out a fire, put out a fire'], [['oko', 'panapana'], 'firetruck', 'into', 'vehicle of the firefighter']],
  fish: [[['pa', 'eja'], 'peja', 'swat', 'kill fish'], [['a', 'peja'], 'apeja', 'person', 'the one who goes fishing']],
  kitchen: [[['da', 'ina'], 'dana', 'light', 'make fire'], [['i', 'dana'], 'idana', 'frame', 'the act of cooking'], [['ile', 'idana'], 'kitchen', 'into', 'house of cooking']],
  school: [[['ile', 'iwe'], 'school', 'into', 'house of books']],
  zebra: [[['donkey', 'abila'], 'zebra', 'into', 'striped donkey']],
  young: [[['omo', 'ehoro'], 'bunny', 'young', 'child of a rabbit'], [['omo', 'aja'], 'puppy', 'young', 'child of a dog']],
  sing: [[['ko', 'orin'], 'korin', 'sing', 'recite a song']],
  boat: [[['oju', 'omi'], 'ojuomi', 'into', ''], [['oko', 'ojuomi'], 'boat', 'float', 'vehicle for the face of the water']],
  two: [[['pa', 'ina'], 'pana', 'swat', 'kill fire'], [['da', 'ina'], 'dana', 'light', 'make fire']],
  hunger: 'turn'
};
const cut = (s) => s.normalize('NFD').match(/\P{M}\p{M}*/gu) ?? [], bare = (c) => c.replace(/[\u0300\u0301\u0304]/g, '').toLowerCase();
export const letters = (s) => cut(s).map((c) => c.normalize('NFC'));
/** Which letter of which piece each letter of the whole is: the longest run of letters they share, in order. -> for each letter of the whole, [piece, letter] or null */
export function match(parts, whole) {
  const all = parts.flatMap((p, i) => cut(p).map((c, j) => ({ c: bare(c), at: [i, j] })).filter((q) => /\p{L}/u.test(q.c))), w = cut(whole).map(bare), n = all.length, m = w.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = all[i].c === w[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = new Array(m).fill(null); let i = 0, j = 0; while (i < n && j < m) if (all[i].c === w[j]) { out[j] = all[i].at; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; return out;
}
export async function load(json, usable, media) {
  const [kit, parts, web, yard] = await Promise.all(['../../content/content.json', '../../content/parts.json', '../../wordweb/words.json', '../../sandbox/dictionary.json'].map(json)), byId = new Map(kit.words.map((w) => [w.id, w])), bits = new Map([...Object.values(parts.parts), ...parts.pieces, ...parts.words].map((p) => [p.id, p])), more = new Map(yard.words.map((w) => [w.id, w])), lex = {};
  for (const [k, [id, en, from]] of Object.entries(WORDS)) { if (Array.isArray(from)) continue; const w = byId.get(id), text = from === 'web' ? web.words[id]?.text : from === 'yard' ? more.get(id)?.display : (w ?? bits.get(id))?.display; if (!text) throw new Error('no such word: ' + id); lex[k] = { k, en, text, url: usable(w) ? media(new URL('../../content/' + w.audio, import.meta.url).href) : null }; }
  for (const [k, [, en, from]] of Object.entries(WORDS)) if (Array.isArray(from)) lex[k] = { k, en, text: from.map((p) => lex[p].text).join(' '), url: null };
  // two that are said only inside a longer recording: that stretch of it (the syllables are timed in the kit)
  const truck = byId.get(WORDS.firetruck[0]), s = truck.naturalSyllables; if (lex.firetruck.url && s?.length === 6) { lex.oko.url = lex.panapana.url = lex.firetruck.url; lex.oko.cut = [s[0].startS, s[1].endS]; lex.panapana.cut = [s[2].startS, s[5].endS]; }
  return lex;
}
