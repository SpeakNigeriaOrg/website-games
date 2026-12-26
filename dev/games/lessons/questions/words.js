// What each word means here, and where it is first explained. Every sentence on the page is made of words that can be touched (../describing/gloss.js
// says what they mean); the words a sentence brings in for the first time are written out under it. tools/devcheck/plays/lesson_questions.js fails if one is not.
import { gloss, meaning, bare } from '../describing/gloss.js';
/** Question words and a few others that neither the kit nor the shared list has. src: where the meaning was copied from. */
export const HERE = {
  'wa': ['our, us', 'G 4.8'], 'fẹ́': ['want', 'K fe_want'],
  'ṣé': ['asks for a yes or a no. English has no word for it', 'G 4.12'], 'rárá': ['no', 'D rara_no'], 'kí': ['what', 'G 4.12'], 'ta': ['who', 'G 4.12'], 'níbo': ['where', 'G 4.12'], 'mélòó': ['how many', 'G 4.12'], 'èló': ['how much, of a price', 'G 4.12'],
  'ìgbà': ['ìgbà wo together: when', 'G 4.12'], 'wo': ['ìgbà wo together: when', 'G 4.12'], 'dà': ['where is …?', 'G 4.12'], 'ńkọ́': ['what about …?', 'G 4.12'], 'lo': ['ni and o run together', 'G 4.6'], 'ló': ['ni and ó, he, she or it, run together', 'G 4.6'],
  'ra': ['buy', 'G 4.9'], 'mẹ́fà': ['six', 'E 58661ebd'], 'dé': ['arrive', 'E fd574be3'], 'tuntun': ['new', 'E 821658f5'], 'iṣẹ́': ['work', 'E 38166aa1'], 'àkókò': ['time', 'E 22a3e344'],
  'adé': ['a person’s name', 'G 4.11'], 'fẹ́mi': ['a person’s name', 'E 9f8f124b'], 'ṣe': ['do; another word from ṣé', 'K se_to_do'], 'ọmọ': ['child', 'K omo_child'],
};
const SENSE = { 'ti': 'already', 'wà': 'at', 'ní': 'at', 'mi': 'my', 'fẹ́': 'want', 'pa': 'kill', 'yá': 'healthy', 'ó': 'they' };
const NAMES = { 'adé': 'Adé', 'fẹ́mi': 'Fẹ́mi' };
/** Words that are one thing together. The kit has the pair, recorded. */
const PAIR = { 'ìdáná': { id: 'ile_idana_kitchen', text: 'ilé ìdáná', en: 'kitchen: house + cooking' } };
export const NEW = {
  '6fa48926': ['o', 'ti', 'jẹun', 'bẹ́ẹ̀ni', 'mo'], '32259ff9': ['ọmọ', 'náà', 'ń', 'ṣeré'], '3ae3aaca': ['ajá', 'náà', 'ń', 'sùn'], 'a57f0451': ['màmá', 'wà', 'ní', 'ìdáná'], '58661ebd': ['ra', 'ẹyin', 'mẹ́fà', 'ní', 'ọjà'],
  'c22866b2': ['èwo', 'ni', 'o', 'fẹ́'], 'eyi_this_thing_person': ['èyí'], 'fd574be3': ['òní', 'dé'], '38166aa1': ['báwo', 'iṣẹ́', 'ṣe', 'lọ'], '6128c040': ['èyí', 'ìwé', 'mi'], 'alejo_guest': ['àlejò'], '821658f5': ['bàtà', 'tuntun'],
  '2f0e13b9': ['wà', 'dáadáa'], '9f8f124b': ['orúkọ', 'mi', 'fẹ́mi'],
};
const AS = { 'rà@': 'buy. At the market it was written ra, with no low mark, because the thing you buy came straight after it', 'wà@2f0e13b9': 'am; the word for being somewhere, now for how you are', 'wà@a57f0451': 'is somewhere; spelled like wà, drive, but another word', 'ní@58661ebd': 'in, at; not ni, which is “is”', 'ìdáná@a57f0451': 'cooking; ilé ìdáná, house of cooking, is the kitchen', 'ilé@a57f0451': 'house; ilé ìdáná is the kitchen', 'mí@b52f48dd': 'me; mi, without the mark, is my', 'náà@32259ff9': 'the, or that; it comes after the thing', 'ti@6fa48926': 'already. English says “have” here' };
const about = async (w, id) => { const f = bare(w); if (id === 'staff' && f === 'wà') return meaning(f, { sense: { 'wà': 'drive' } }); const own = AS[`${f}@${id}`] ?? HERE[f]?.[0]; if (!own) return meaning(f, { sense: SENSE }); const kit = f === 'ra' ? null : await meaning(f, { sense: SENSE }).catch(() => null); return { g: own, short: own, url: f in { ta: 1, wà: 1, dé: 1 } && !AS[`${f}@${id}`] ? null : kit?.url ?? null, mine: true }; };
/** Writes text into box as words to touch. Returns the buttons. */
export function touchable(box, text, id = '') { const all = gloss(box, { text, sense: SENSE }); for (const b of all) b.means = () => about(b.textContent, id); return all; }
/** "New:" and the words a sentence brings in, with what they mean. */
export function fresh(id, list = NEW[id]) { if (!list?.length) return null; const p = document.createElement('p'); p.className = 'new'; p.dataset.of = id; const lead = document.createElement('span'); lead.textContent = 'New: '; p.append(lead); const holds = list.map((w) => { const s = document.createElement('span'), b = document.createElement('b'); b.lang = 'yo'; b.className = 'yo'; b.textContent = PAIR[w]?.text ?? NAMES[w] ?? w; s.append(b, ' = '); p.append(s); return [w, s]; });
  p.ready = Promise.all(holds.map(async ([w, s]) => { const m = PAIR[w] ? { short: PAIR[w].en } : await about(w, id); s.append(m?.short ?? '?'); })); return p; }
