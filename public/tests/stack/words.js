// Which words can be built on the stall, and what their pieces are. Pure module: the page, the robots and the check script read it.
// Every Yorùbá form is copied from the kit (content/); nothing here is typed.
import { usable } from '../engine/recording.js';
import { may } from '../engine/roles.js';

const nfd = (t) => String(t ?? '').normalize('NFD').toLowerCase();
/** The letters alone, without tone marks and dots: pieces that share them share a cloth, so only the marks (and the ear) tell them apart. */
export const bare = (t) => nfd(t).replace(/\p{M}/gu, '');
/** The letters as they stand under their marks: drawn in ink over the marked form in red, so that the marks are what is red. */
export const plain = (t) => [...t.normalize('NFC')].map((c) => { const d = c.normalize('NFD'), b = d.replace(/\p{M}/gu, ''); return b === 'i' && /[\u0300\u0301]/.test(d) ? '\u0131' : b; }).join('');
const toneOf = (t) => (/\u0300/.test(nfd(t)) ? 'low' : /\u0301/.test(nfd(t)) ? 'high' : 'middle'), dotted = (t) => /\u0323/.test(nfd(t));
/** What sets a apart from its near twin b, in a word or two: its tone, its dot, or both. */
export const apart = (a, b) => [toneOf(a) !== toneOf(b) && toneOf(a), dotted(a) !== dotted(b) && (dotted(a) ? 'dot' : 'no dot')].filter(Boolean).join(', ');
const joined = (t) => t.normalize('NFC').toLowerCase().replace(/[\s-]/g, '');
/** The first meaning, short enough to take in at a glance. */
export const short = (g) => { const a = String(g).split(/[;(.]/)[0].trim().replace(/^an? /i, '').replace(/ of any .*/, ''), b = a.length > 14 && a.includes(',') ? a.split(',')[0] : a; return b[0].toLowerCase() + b.slice(1); };

const SKIP = new Set(['igbe_feces', 'atete_first', 'ekun_district', 'ohun_voice', 'oyiya_comb']); // no picture a stranger could name; and one word for comb, the same one as in Run the Tune

function whyNot(w) {
  if (!usable(w)) return 'no usable recording';
  if (w.person !== 'Femi') return 'another voice than the pieces';
  if (!w.image) return 'no picture';
  if (!may(w, 'prompt').ok) return may(w, 'prompt').why;
  if (/\s|-/.test(w.display)) return 'more than one written word';
  const n = w.syllables?.length ?? 0; if (n < 2 || n > 4) return 'not two to four syllables';
  if (joined(w.syllables.map((s) => s.text).join('')) !== joined(w.display)) return 'its syllables do not spell it';
  if (w.alignStatus !== 'ok' || w.durationS > 1.6) return 'said twice, or slowly';
  return SKIP.has(w.id) ? 'left out by hand' : null;
}

/** A plainer English word where the dictionary's first one is clumsy on a small card. */
const PLAIN = { ketekete_donkey: 'donkey', idana_cooking: 'cooking', kelekele_gently: 'very quietly', ile_land: 'ground, soil', ile_home: 'house, home', sunkun_weep: 'to cry', abila_striped: 'has stripes', odo_young: 'young', pana_extinguish_fire: 'to put out a fire', o_himherit: 'it', gbona_hot: 'to be hot', wo_wear: 'to wear', daadaa_good: 'good', omo_daadaa_good_child: 'good child', ma_sunkun_not_cry: "don't cry", o_himherit_underdot: 'it' }, english = (w) => PLAIN[w.id] ?? short(w.gloss);

/** Words made of two words. The order is the order they are met: the plainest first; one not built before comes before one that was. Ids only; spelling, parts and meaning come from the kit,
 * and a word whose breakdown the dictionary does not mark 'teach' is dropped however it is listed here. */
const BIG = ['ile_idana_kitchen', 'ketekete_abila_zebra', 'mu_omi_drink_water', 'omo_ehoro_baby_bunny', 'pana_extinguish_fire', 'ile-iwe_school', 'soro_talk', 'ounje_food', 'dana_cook', 'ika_owo_finger',
  'ranti_remember', 'peja_to_fish', 'korin_sing', 'keru_carry_load', 'o_gbona_hot', 'ma_sunkun_not_cry', 'nle_at_home', 'orunkun_knee', 'sere_play', 'kelekele_gently', 'pari_finish', 'omo_daadaa_good_child', 'luwe_swim',
  'sunkun_weep', 'omo_mi_my_baby', 'wo_o_wear_it', 'ogede_agbagba_plantain', 'yara_igbalejo_living_room'];

/** { words, bigs, sounds }. sounds: every toned syllable a piece may carry -> its clip. */
export function pool(content, parts, inventory) {
  const words = content.words, byId = Object.fromEntries(words.map((w) => [w.id, w])), sounds = new Map();
  const list = words.filter((w) => !whyNot(w)).map((w) => ({ id: w.id, display: w.display, gloss: english(w), image: w.image, audio: w.audio, start: w.naturalSyllables?.[0]?.startS ?? 0, pieces: w.syllables.map((s) => s.text.normalize('NFC')) }));
  for (const w of words) if (usable(w) && w.person === 'Femi') for (const s of w.syllables) if (s.audio && !sounds.has(s.text)) sounds.set(s.text, s.audio);
  for (const s of inventory.syllables) if (s.voice === 'femi.o' && usable(byId[s.canonical.wordId]) && byId[s.canonical.wordId].syllables.some((q) => q.text === s.syllable)) sounds.set(s.syllable, s.canonical.audio); // the clip chosen as the clearest
  const facts = Object.fromEntries([...parts.pieces, ...Object.values(parts.parts), ...parts.words].map((p) => [p.id, p])), rows = Object.fromEntries(parts.words.map((p) => [p.id, p]));
  const bigs = BIG.flatMap((id) => {
    const w = byId[id], p = rows[id]; if (!usable(w) || p?.breakdown !== 'teach' || p.parts.length !== 2) return [];
    const two = p.parts.map((q) => { const pid = q.id ?? q, k = byId[pid], f = k ?? facts[pid]; return f && { id: pid, text: f.display.normalize('NFC'), gloss: english(f), image: k?.image ?? null, audio: usable(k) ? k.audio : null, start: k?.naturalSyllables?.[0]?.startS ?? 0 }; });
    return two.some((q) => !q) ? [] : [{ id, display: w.display, gloss: english(w), image: w.image, audio: w.audio, start: w.alignStatus === 'ok' ? w.naturalSyllables?.[0]?.startS ?? 0 : 0, big: true, beats: w.syllables?.length || (nfd(w.display).match(/[aeiou]\p{M}*n?|[mn]\p{M}+(?![aeiou])/gu) ?? []).length, parts: two, pieces: two.map((q) => q.text) }];
  });
  // a word shown as two words is never also shown as syllables: one way of building each
  const two = new Set(bigs.map((b) => b.id)); for (let i = list.length - 1; i >= 0; i--) if (two.has(list[i].id)) list.splice(i, 1);
  // look-alikes: the same letters with another tone, or with and without the dot
  const like = new Map(); for (const t of new Set(list.flatMap((w) => w.pieces))) like.set(t, [...sounds.keys()].filter((o) => o !== t && bare(o) === bare(t)));
  return { words: list, bigs, sounds, like };
}
