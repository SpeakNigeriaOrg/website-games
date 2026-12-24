// Orí!: the decks, dealt from the content kit. Pure module (no page, no storage): Node tests it too
// (node tools/devcheck/plays/forehead_decks.mjs prints every deck and checks the rules below against the kit).
//
// A card needs a picture, a recording and a recording that says the word once. Nothing here adds a Yorùbá form: every
// word is a kit entry, shown as the kit spells it.

/** The longest stretch of sound a card may play at a reveal: a party game cannot wait longer for the next card. */
export const MAX_CLIP_S = 3.2;

/** What to play of a word's recording: the whole file, or only the word where the kit knows where it is.
 * Some takes hold more than the word (a false start, a second attempt: the kit flags them more_than_one_utterance). Where
 * the kit's aligner found the word inside the take (alignStatus ok), only that stretch is played, with a little room at
 * each side. Returns { offset, duration } in seconds, or null when the recording cannot be used at a reveal. */
export function clip(w) {
  if (!w?.audio) return null;
  const d = w.durationS ?? 1, syl = w.alignStatus === 'ok' ? w.naturalSyllables : null;
  if (syl?.length) {
    const a = syl[0].startS, b = syl.at(-1).endS;
    if (a > 0.6 || d - b > 0.8) { const offset = Math.max(0, a - 0.12), end = Math.min(d, b + 0.2); return { offset, duration: end - offset, trimmed: true }; }
  }
  if (d > MAX_CLIP_S || (w.flags ?? []).includes('unexpectedly_long')) return null;
  return { offset: 0, duration: d, trimmed: false };
}

/** A word that can be a card. */
export const usable = (w) => !!w && !!w.image && (w.standalone ?? true) && clip(w) !== null;

/** The tune of a written word: one of 'low' | 'mid' | 'high' for each tone-bearing unit, read off the spelling alone
 * (grave = low, acute = high, unmarked = mid; a nasal carries a tone when it is marked, or opens a word before a
 * consonant). It says nothing about how the recording sounds. See dots(). */
export function tune(display) {
  const out = [], words = display.normalize('NFD').toLowerCase().split(/[\s-]+/);
  for (const word of words) {
    const units = word.match(/[a-z]\u0323?[\u0300\u0301\u0304]?/g) ?? [];
    units.forEach((u, i) => {
      const base = u[0], tone = u.includes('\u0301') ? 'high' : u.includes('\u0300') ? 'low' : 'mid', marked = tone !== 'mid' || u.includes('\u0304');
      if ('aeiou'.includes(base)) out.push(tone);
      else if ((base === 'n' || base === 'm') && (marked || (i === 0 && units[1] && !'aeiou'.includes(units[1][0])))) out.push(tone);
    });
  }
  return out;
}

/** The dots to draw under a card's word, or null. Drawn only where the kit's own tone record (`tone.perSyllable`, the
 * written tone of each syllable) says the same as the spelling on the card: where the kit has no record, or the two
 * differ (six words today, e.g. the card reads `lú` and the record says low), nothing is drawn rather than a guess. */
export function dots(w) {
  const k = w?.tone?.perSyllable?.map((s) => s.written), t = tune(w.display);
  return k && k.join() === t.join() ? t : null;
}

// ---------------------------------------------------------------- the decks

/** First words: the 38 words and phrases the toddler-checklist report (plan/groundwork/child-development-terms.md,
 * "First 50 Words") found recorded in the kit, in that report's order: people, animals, things, food and drink, the
 * body, everyday actions, then what a grown-up says. Twelve more belong here and have no recording yet (see the
 * write-up). The order is the report's grouping of the checklist's earliest words, not a per-word age ranking. */
export const FIRST_WORDS = ['baba_father', 'mama_mother', 'omo_child', 'omo_mi_my_baby', 'aja_dog', 'olongbo_cat', 'eye_bird', 'pepeye_duck',
  'boolu_ball', 'bata_shoe', 'moto_automobile', 'omi_water', 'ogede_banana', 'wara_milk', 'oju_eye', 'imu_nose', 'eti_ear', 'enu_mouth', 'owo_hand',
  'ese_leg', 'jeun_eat', 'mu_to_drink', 'sun_to_sleep', 'we_to_bathe', 'wa_come', 'lo_go', 'jokoo_sit', 'dide_stand', 'woo_look', 'fun_mi_give_me',
  'o_se_thank_you', 'e_joo_please', 'pele_sorry', 'o_gbona_hot', 'o_doti_dirty', 'o_ti_to_enough', 'ma_fowo_kan_an_no_touch', 'omo_daadaa_good_child'];
export const FIRST_WORDS_WAITING = 12; // of the report's 50: no recording in the kit

/** Left out of every deck: not for a children's party (to kill), or too vague to act or describe from its picture.
 * amotekun_cheetah: the kit glosses it "cheetah", its own example sentence says "leopard", and ekun_leopard is already a
 * card with a near-identical spotted cat. A fluent elder's right answer would be marked a pass, and the card would print
 * an English meaning the kit itself contradicts. It comes back when a speaker has settled the gloss. */
export const LEFT_OUT = new Set(['pa_kill', 'se_to_do', 'irin_walk', 'ero_machine', 'irin_iron', 'ohun_thing', 'amotekun_cheetah',
  // Held back until a speaker has read the spelling (review, 22 December 2026): a card prints its word 96 px tall.
  // The kit's own tone record contradicts the kit's spelling of these four:
  'ogi_pap_raw', 'ika_owo_finger', 'keru_carry_load', 'lu_beat',
  // and these three are spelled with no tone mark at all and have no tone record (the record of the finger entry
  // above ends on a high tone where this spelling of "hand" has none):
  'owo_hand', 'ejika_shoulder', 'idodo_navel']);

const OUTSIDE = new Set(['alupupu_motorcycle', 'oko_panapana_firetruck', 'moto_automobile', 'oko_ayokele_car', 'keke_bicycle', 'owo_money', 'okuta_stone', 'pako_timber',
  'oja_market', 'ile-iwe_school', 'ofuurufu_sky', 'irawo_star', 'osupa_moon', 'ina_fire', 'igbo_forest', 'ewe_leaf', 'ile_land', 'aye_world']);
const ROOMS = new Set(['baluwe_bathroom', 'ile_idana_kitchen', 'yara_room', 'yara_igbalejo_living_room', 'ile_home', 'igbe_feces']);
// pictured kit words with no category yet (recorded 2026-12-22): things in a home
const HOME_EXTRA = new Set(['ferese_window', 'tabili_table', 'aago_clock', 'ooya_comb', 'ife_cup', 'kokoro_key', 'oogun_medicine', 'irori_pillow']);
// actable words the kit files under giving and taking, and under states
const ACT_EXTRA = new Set(['ra_buy', 'fun_give', 'mu_take', 'gbona_hot', 'doti_dirty', 'kekere_small', 'ebi_hunger']);

/** id, the grown-up's name for it, how to give clues (English, for the grown-up), two colours, and which words. */
export const DECKS = [
  { id: 'first', name: 'First words', clue: 'The words a small child hears all day. Act them, point, say when you use them.', c: ['#E2583E', '#FFD9A8'], ordered: true,
    pick: (w) => FIRST_WORDS.includes(w.id), sort: (a, b) => FIRST_WORDS.indexOf(a.id) - FIRST_WORDS.indexOf(b.id) },
  { id: 'known', name: 'Words we know', clue: 'Words this child has met in the other games, the shakiest first.', c: ['#D9A441', '#FFF1B8'], ordered: true, fromMemory: true },
  { id: 'animals', name: 'Animals', clue: 'Move like it. Make its noise. Say where it lives and what it eats.', c: ['#2F9E4F', '#CFF0C2'], pick: (w) => w.category === 'animal' },
  { id: 'food', name: 'Food', clue: 'Pretend to cook it, peel it, eat it. Say how it tastes and when you eat it.', c: ['#D8342A', '#FFD3C4'], pick: (w) => w.category === 'food' },
  { id: 'body', name: 'Body', clue: 'Point to yours! Wiggle it. Say what you do with it.', c: ['#8E1E4D', '#F8CFE0'], pick: (w) => w.category === 'body' },
  { id: 'act', name: 'Act it out', clue: 'Charades: do the action. No talking, or only Yorùbá.', c: ['#1F9E8A', '#C4F0E6'], pick: (w) => (w.category === 'action' || ACT_EXTRA.has(w.id)) },
  { id: 'home', name: 'At home', clue: 'Point at one in the room, or pretend to use it.', c: ['#3D4FA8', '#D3DAFA'], pick: (w) => (w.category === 'object' && !OUTSIDE.has(w.id)) || ROOMS.has(w.id) || HOME_EXTRA.has(w.id) },
  { id: 'out', name: 'Out and about', clue: 'The street, the market, school, the sky. Make the engine noise!', c: ['#20242C', '#F7C21C'], pick: (w) => OUTSIDE.has(w.id) },
];

export const KNOWN_MIN = 6; // "Words we know" opens once this many of the child's words can be cards

/** The decks with their cards. `words`: the kit's words (loadContent().words). `memory`: the learner model's store
 * (engine memory.read()). `recall(entry, now)`: the learner model's chance the child still knows a word. */
export function build(words, memory = {}, recall = () => 1, now = Date.now()) {
  const cards = words.filter((w) => usable(w) && !LEFT_OUT.has(w.id));
  return DECKS.map((d) => {
    let list;
    if (d.fromMemory) list = cards.filter((w) => (memory[w.id]?.clean ?? 0) >= 1).sort((a, b) => recall(memory[a.id], now) - recall(memory[b.id], now));
    else { list = cards.filter(d.pick); if (d.sort) list.sort(d.sort); }
    return { ...d, words: list, open: !d.fromMemory || list.length >= KNOWN_MIN };
  });
}

/** The order to deal a round in. `dealt`: ids already guessed in this deck since it was last gone through; `again`:
 * ids passed last time. Passed words come first (a second chance while the clue is fresh), then words not yet dealt
 * (in order for an ordered deck, shuffled otherwise), then the rest. */
export function deal(deck, { dealt = [], again = [] } = {}, shuffle = (a) => a) {
  const has = (id) => deck.words.some((w) => w.id === id), first = again.filter(has).map((id) => deck.words.find((w) => w.id === id));
  const fresh = deck.words.filter((w) => !dealt.includes(w.id) && !first.includes(w)), old = deck.words.filter((w) => dealt.includes(w.id) && !first.includes(w));
  return [...first, ...(deck.ordered ? fresh : shuffle(fresh)), ...(deck.ordered ? old : shuffle(old))];
}
