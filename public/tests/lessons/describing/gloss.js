// Every word of a sentence can be touched: a small bubble says what it means, and says it aloud when somebody has recorded that word alone.
// Any lesson can use it. Link gloss.css, then:
//   import { gloss, meaning } from '../describing/gloss.js';
//   gloss(box, { ex: '<sentence id>' })             writes that sentence of content/examples.json into box, one button for each word
//   gloss(box, { text: 'ẹwà' })  or  { kit: '<id>' } the same for any text, or for a phrase of content/content.json
//   gloss(box, { ex, sense: { 'wà': 'at', 'ní': 'have' } })   which word is meant, where one spelling is several words: a key of SENSES below
// It returns the buttons in order, to colour or light up: at once when text is given too, else a promise of them. A sentence's own links (tokens[].kitId) are used first,
// then the spelling in the kit, then DICT and MORE below. A spelling in SENSES with no sense given is not guessed: the bubble says it may be
// several words. A word found nowhere says "We don't have this word yet"; missing() lists those met so far.
// await meaning(word, { ex, sense }) -> { g: the English, short: its first few words, full: the entry whole, url: a sound, or null, mine: false when our dictionary lacks it } or null
// setBefore(f): f runs before a word speaks (to stop a sentence). It makes one bubble for the page and closes it on Escape or a touch elsewhere.
import { usable } from '../../engine/recording.js';
import { media } from '../../engine/media.js';

/** Entries of our own dictionary that are not in the kit, for words of the recorded sentences. Copied by a script, 25 December 2026. */
const DICT = {"abẹ́": ["under"], "alẹ́": ["evening, night (7pm to 10pm)"], "amóhùnmáwòrán": ["Television, TV; literally a thing that catches sound and picture"], "apá": ["arm"], "asọ̀rọ̀mágbèsì": ["radio"], "bàbà": ["dark red color; sorghum or copper"], "báwo": ["how"], "di": ["to become; to change to something else"], "dúró": ["to wait, stay, stop"], "ewéko": ["vegetable, farm crop, plant"], "fẹnukò": ["to agree; to kiss"], "fẹ́ẹ́rẹ́fẹ́": ["lightly, gently, thinly, or breezy"], "ihò": ["hole, empty space, cavity"], "jẹ": ["to eat, to consume"], "jọ̀wọ́": ["please"], "ká": ["to curl or fold something"], "kéré": ["to be small"], "kúulé": ["a greeting used when entering a home (usually used in response to káàbọ̀ (“welcome”))"], "kọ́": ["Is not; a negation particle, used specifically with emphatic pronouns and nouns. Often used in the context of: \"it is not [X].\""], "músẹ́": ["Gently, subtly, softly, or faintly"], "nu": ["to hand-feed (a baby or child)"], "náà": ["that, the"], "níbi": ["In this place, here"], "nísàlẹ̀": ["At the bottom, downstairs, or in the lower region (State of Rest)."], "obìnrin": ["woman, female"], "oko": ["farm, field"], "orúkọ": ["name"], "panápaná": ["firefighter"], "ríran": ["to see; to have sight; to have vision"], "sán": ["to shine powerfully, to strike, to be powerful"], "síbẹ̀": ["To there (state of action)"], "sísàlẹ̀": ["To the bottom, downwards, or downstairs (State of Motion)."], "síta": ["to outside; out (state of action)"], "sókè": ["up (as in the phrase \"speak up\")", "up (as in \"put it up high\")"], "sórí": ["atop; to the top; above. Implies action towards the top."], "ta": ["to splash, pop, explode"], "tèmi": ["Mine"], "tètè": ["quickly, early"], "tìẹ": ["yours, informal"], "tọ́ka": ["to point"], "wọ": ["You"], "àgbagbà": ["plantain"], "àgùtàn": ["sheep"], "àkàrà": ["a deep-fried ball made of beans"], "àpamọ́wọ́": ["purse, wallet, handbag"], "àpò": ["pocket, pouch, bag"], "àwọn": ["Precedes a noun to mark it as plural."], "àárọ̀": ["morning"], "èmi": ["me, I (emphatic first-person singular personal pronoun)"], "èwo": ["which; what"], "ìgbálẹ̀": ["broom"], "ìka": ["finger, toe"], "ìlà": ["mark, line; facial marks"], "ìsà": ["hole dug from the ground, pit, burrow"], "ìsàlẹ̀": ["bottom; lower part; down"], "ìwé": ["book"], "òyìnbó": ["white person, European"], "ńlá": ["big, large"], "ẹkún": ["tears, cry, weeping"], "ẹran": ["meat"], "ẹyin": ["egg"], "ọkọ̀": ["vehicle"], "ọwọ̀": ["broom"], "ọ̀dọ́": ["young child or animal; teenager, youth"], "ọ̀la": ["tomorrow"], "ọ̀sán": ["midday, afternoon (noon to 4pm)"]};
/** Words our dictionary lacks. The English is copied from its reference copy of Wiktionary, or from the source named. */
const MORE = {"tóbi": "to be big, to be large", "ga": "to be tall", "dùbúlẹ̀": "to lie down", "igi": "tree", "lẹ́gbẹ̀ẹ́": "next to; beside", "kan": "one", "agbára": "physical strength",
  "inú": "inside, stomach, heart", "ẹ̀rù": "fear", "ò": "not", "á": "him, her or it", // for lessons/feelings
  // for lessons/verbs/: the English of plan/dictionary-wanted.json (drafts of our dictionary); ibìkan and ilé-ẹ̀kọ́ from the English of the one recorded sentence that has each; ra and mò: plan/groundwork/linguistics-grammar.md 4.9 and 4.8
  "ra": "buy; it is rà when it stands alone", "tuntun": "new", "rẹwà": "is beautiful", "ṣiṣẹ́": "work", "fóònù": "phone", "mò": "I; it is mo, said lower because ń comes next", "ibìkan": "a place", "ìbàdàn": "Ibadan, a city", "bẹ̀rù": "be afraid",
  "máa": "will", "màá": "I will", "ọgbà": "garden", "ìlú": "town", "kọjá": "pass", "ilé-ẹ̀kọ́": "school", "lónìí": "today", "lọ́la": "tomorrow",
  "gan-an": "very", // the English of the ten recorded sentences that have it
  "lẹ́wà": "is beautiful; it says “has beauty”", "lówó": "is rich; it says “has money”", "lágbára": "is strong; it says “has strength”" }; // Rowlands, pp. 10 to 12 and 122
/** One spelling, several words. kit: an entry of the kit. The one meant is given by the page. g without kit: Wiktionary's copy, or Rowlands. plain: easier English for the entry. */
const SENSES = {
  'wà': { at: { g: 'is somewhere' }, drive: { kit: 'wa_drive' } }, 'ní': { have: { g: 'have, has' }, at: { kit: 'ni_at' } }, 'ó': { they: { g: 'he, she or it' }, them: { kit: 'o_himherit' } },
  'mi': { my: { kit: 'mi_my' }, me: { g: 'me' } }, 'mí': { me: { g: 'me' } }, 'ẹ́': { you: { kit: 'e_you_underdot_high', plain: 'you' } }, 'ń': { ing: { kit: 'n_is', plain: '-ing: it is going on now' } },
  'ti': { already: { kit: 'ti_have', plain: 'already' }, of: { kit: 'ti_ownership' } }, 'pa': { kill: { kit: 'pa_kill' }, tight: { kit: 'pa_tight' } }, 'mọ́': { clean: { kit: 'mo_clean' }, against: { kit: 'mo_against' } },
  'èyí': { this: { kit: 'eyi_this_thing_person', plain: 'this, this one' } },
  'yá': { healthy: { kit: 'ya_ready', plain: 'is healthy' }, fast: { kit: 'ya_ready', plain: 'is fast' }, ready: { kit: 'ya_ready', plain: 'is ready' } },
  'dúró': { stand: { g: 'stand', full: 'to wait, stay, stop' } }, 'kò': { not: { g: 'not', full: 'not (placed before a verb to negate it)' }, meet: { kit: 'ko_meet' } }, 'fẹ́': { want: { kit: 'fe_want' }, blow: { kit: 'fe_blow' } }, 'sọ': { say: { kit: 'so_say' }, throw: { kit: 'so_throw' } },
  'rìn': { walk: { kit: 'rin_to_walk' }, tickle: { kit: 'rin_tickle' } }, 'kọ': { write: { kit: 'ko_write' }, recite: { kit: 'ko_recite' } }, 'a': { we: { kit: 'a_we' } }, 'tó': { enough: { kit: 'to_enough' }, that: { kit: 'to_when_it' } }, 'nù': { away: { kit: 'nu_away' }, clean: { kit: 'nu_clean' } },
  'yà': { comb: { kit: 'ya_comb' }, draw: { kit: 'ya_draw' } }, 'ẹkùn': { leopard: { kit: 'ekun_leopard' }, district: { kit: 'ekun_district' } }, 'kọ́': { not: { g: 'is not' } }, 'gbó': { bark: { kit: 'gbo_to_bark' }, old: { g: 'to be old' } }, 'dé': { cover: { kit: 'de_cover' } }, 'fò': { jump: { kit: 'fo_jump' } }, 'ràn': { shine: { kit: 'ran_shine' } }, 'ká': { curl: { g: 'to curl or fold something' } }, 'wọ': { you: { g: 'You' } }, 'nu': { feed: { g: 'to hand-feed (a baby or child)' } },
  'ẹ̀rín': { laugh: { kit: 'erin_smile', plain: 'laughter, a smile' } }, // path/curriculum.json: "a laugh, laughter"; the entry has only "smile; grin"
  // for lessons/feelings: Wiktionary's copy; the sense of rẹ̀ is from plan/verbs-not-adjectives.md 4, and Rowlands p. 127 says bí has no meaning apart from this use
  'dùn': { sweet: { g: 'to be sweet, to be pleasant' }, hurt: { g: 'to hurt' } }, 'bí': { anger: { g: 'to anger, said like this only with inú' }, birth: { g: 'to give birth to' } }, 'bà': { hit: { g: 'to hit' }, ferment: { g: 'to ferment' } }, 'rẹ̀': { tire: { g: 'to tire' }, his: { g: 'his, her, its' } },
};
const ALONE = new Set(['ẹ̀rín', 'mí', 'ẹ́', 'ń', 'dúró', 'a', 'èyí']); // spellings with one sense above that is the usual one: no need to ask

const KIT = new URL('../../content/', import.meta.url).href, get = (f) => fetch(KIT + f).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); });
let kit = new Map(), forms = new Map(), sents = new Map();
export const bare = (t) => t.normalize('NFC').toLowerCase().replace(/[.,!?;:“”"]/g, '').trim();
export const ready = Promise.all([get('content.json'), get('examples.json')]).then(([c, e]) => { kit = new Map(c.words.map((w) => [w.id, w])); for (const w of c.words) forms.set(bare(w.display), [...forms.get(bare(w.display)) ?? [], w]); sents = new Map(e.examples.map((x) => [x.id, x])); return true; }, () => false);
const short = (g) => g.split(/[;(]/)[0].trim().replace(/[,.]$/, '').replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase()), lost = new Set();
export const missing = () => [...lost];
/** An entry as a learner reads it: the notes in brackets left out, "to be big" as "is big", "to kill" as "kill". The entry whole is in full. */
const easy = (g) => g.replace(/\s*\([^)]*\)/g, '').replace(/\bto be\b/gi, 'is').replace(/(^|[,;] )to /gi, '$1').trim();
const entry = (w, x = {}) => ({ g: x.plain ?? easy(w.gloss), short: short(x.plain ?? easy(w.gloss)), full: w.gloss, url: usable(w, 'hear') ? media(KIT + w.audio) : null, mine: true }), given = (g, mine, full = null) => ({ g: easy(g), short: short(easy(g)), full, url: null, mine });
/** What one word means here. */
export async function meaning(word, { ex = null, at = -1, sense = {} } = {}) {
  await ready; const f = bare(word), S = SENSES[f];
  if (S) { const key = sense[f] ?? (ALONE.has(f) ? Object.keys(S)[0] : null), one = key && S[key]; if (key && !one) throw new Error(`gloss: ${f} has no sense "${key}"`);
    const read = (x) => (x.kit ? (kit.get(x.kit) ? entry(kit.get(x.kit), x) : null) : given(x.g, !!x.full, x.full)); if (one) return read(one); const all = Object.values(S).map(read).filter(Boolean); return { ...given(all.map((x) => x.short).join(' / '), true), unsure: true }; }
  const linked = ex && kit.get(sents.get(ex)?.tokens[at]?.kitId), w = linked && bare(linked.display) === f ? linked : forms.get(f)?.[0]; if (w?.gloss) return entry(w);
  if (DICT[f]) return given(DICT[f].join(' / '), true); if (MORE[f]) return given(MORE[f], false); lost.add(f); return null;
}

let bubble = null, from = null, before = () => {}, one = null; const HAND = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M11 8v14l12-7z"/></svg>';
export const setBefore = (f) => { before = f; };
export function close() { if (!bubble) return; bubble.hidden = true; from?.classList.remove('asked'); from?.setAttribute('aria-expanded', 'false'); from = null; }
/** Opens the bubble at a word. */
export async function show(b) {
  if (from === b) return close(); close(); before(); from = b; b.classList.add('asked'); b.setAttribute('aria-expanded', 'true'); const m = await b.means(); if (from !== b) return;
  if (!bubble) { bubble = document.body.appendChild(document.createElement('div')); bubble.className = 'gw-bubble'; bubble.setAttribute('role', 'status'); }
  const word = document.createElement('b'), en = document.createElement('p'), say = (t) => { const p = bubble.appendChild(document.createElement('small')); p.textContent = t; }; word.lang = 'yo'; word.textContent = bare(b.textContent); en.textContent = m ? m.g : 'We don’t have this word yet.'; bubble.replaceChildren(word, en);
  if (m?.unsure) say('This spelling is more than one word. We haven’t marked which one is meant here.');
  if (m?.url) { const p = document.createElement('button'); p.className = 'gw-play'; p.innerHTML = HAND; p.setAttribute('aria-label', 'Hear this word'); p.onclick = () => play(m.url); word.append(p); play(m.url); } else if (m) say('Nobody has recorded this word by itself for us yet.');
  bubble.hidden = false; const r = b.getBoundingClientRect(), w = bubble.offsetWidth, x = Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, r.x + r.width / 2 - w / 2)), up = r.top - bubble.offsetHeight - 12 > 60; bubble.style.left = x + 'px'; bubble.style.top = (up ? r.top - bubble.offsetHeight - 12 : r.bottom + 12) + scrollY + 'px'; bubble.style.setProperty('--at', r.x + r.width / 2 - x + 'px'); bubble.classList.toggle('below', !up);
}
export const spoken = []; // for scripted play-throughs
function play(url) { spoken.push(url); one ??= new Audio(); one.pause(); one.src = url; one.play().catch(() => {}); }
export const quiet = () => one?.pause();
for (const t of ['pointerdown', 'click']) document.addEventListener(t, (e) => { if (from && !e.target.closest?.('.gw-bubble, .gw')) close(); }); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); }); addEventListener('resize', close);

/** Writes the words, each a button. */
export function gloss(box, { ex = null, kit: id = null, text = null, sense = {} } = {}) {
  const make = (t) => { box.replaceChildren(); return t.split(/\s+/).map((w, at) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'gw'; b.lang = 'yo'; b.textContent = w; b.setAttribute('aria-expanded', 'false'); b.means = () => meaning(w, { ex, at, sense }); b.addEventListener('click', (e) => { e.stopPropagation(); show(b); }); if (at) box.append(' '); box.append(b); return b; }); };
  if (text) return make(text); const later = ready.then(() => make((ex ? sents.get(ex) : kit.get(id)).display.normalize('NFC'))); return later;
}
