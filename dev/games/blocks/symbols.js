// Drawings for pieces that have no picture: one small system, drawn in code, so a pronoun, a particle or a prefix can
// stand on the table beside a pictured noun.
//
//   who    a person in a round badge: the people a word points at (me, you, you elders, that one)
//   sign   a road sign: the little words that steer a sentence (don't, is ...ing, already, at, like that, this)
//   do     a moving drawing in a soft square with speed lines: an action or a state
//   thing  a plain drawing on a card: a noun nobody has drawn a picture for yet
//   maker  a stamp in a six-sided nut: a piece that is never said alone and makes a new word from another (ì-, oní-)
//
// The frame tells the kind before the drawing is understood. A piece with no drawing of its own gets its kind's plain
// frame (a stamp, three speed lines, an empty sign): it says "a doing word" or "a maker", and no more than that.
// Motion is CSS (style.css, .sy-*), and stops under prefers-reduced-motion.

const INK = '#2b2118', SKIN = '#8d5a3b', SKIN2 = '#b77a4f';
const person = (x, y, s, shirt, skin = SKIN, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13 22c0-10 5-15 13-15s13 5 13 15z" fill="${shirt}"/><circle r="8.5" cy="-2" fill="${skin}"/>${extra}<circle cx="-3" cy="-3" r="1.1" fill="${INK}"/><circle cx="3" cy="-3" r="1.1" fill="${INK}"/><path d="M-3 1.5q3 2.6 6 0" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/></g>`;
const arrow = (d, c = INK, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const cap = `<path d="M-8.5 -5q0-8 8.5-8t8.5 8q-8.5-3-17 0z" fill="#7b3fa0"/>`; // a fìlà: an elder

const G = {
  // ---- who
  me: person(24, 22, 1.15, '#e4572e') + `<g class="sy-nod">${arrow('M41 12q5 9-3 17M38 29l1-6M38 29l6-1', '#e4572e')}</g>`,
  you: person(24, 20, 1.05, '#3f7cd9', SKIN2) + `<g class="sy-poke">${arrow('M24 46v-7M24 39l-4 4M24 39l4 4', '#3f7cd9')}</g>`,
  youAll: person(15, 21, 0.85, '#7b3fa0', SKIN, cap) + person(33, 21, 0.85, '#3f7cd9', SKIN2) + `<g class="sy-poke">${arrow('M24 46v-6M24 40l-4 4M24 40l4 4', '#7b3fa0')}</g>`,
  that: `<g opacity=".55">${person(32, 21, 0.95, '#29a36a')}</g><path d="M17 6v36" stroke="${INK}" stroke-width="1.6" stroke-dasharray="2 4" stroke-linecap="round"/><g class="sy-side">${arrow('M3 26h9M12 26l-4-4M12 26l-4 4', '#29a36a')}</g>`,
  person: person(24, 22, 1.15, '#f2b33d'),
  man: person(24, 22, 1.15, '#3f7cd9', SKIN, `<path d="M-8.5 -4q0-8 8.5-8t8.5 8q-8.5-4-17 0z" fill="${INK}"/><path d="M-4 5q4 3 8 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
  woman: person(24, 22, 1.15, '#b05ad6', SKIN2, `<path d="M-10 -3q-2-11 10-11t10 11q-3-6-10-6t-10 6z" fill="#e4572e"/><circle cx="-8.5" cy="3" r="1.6" fill="#f2b33d"/><circle cx="8.5" cy="3" r="1.6" fill="#f2b33d"/>`),
  younger: `<g opacity=".4">${person(31, 19, 1.05, '#888')}</g>` + person(15, 28, 0.7, '#29a36a') + `<g class="sy-poke">${arrow('M15 6v8M15 14l-3-3M15 14l3-3', '#29a36a')}</g>`,
  // ---- sign
  dont: `<circle cx="24" cy="24" r="19" fill="#fff" stroke="#d62f2f" stroke-width="5"/><g class="sy-stop"><path d="M17 29v-9a2 2 0 0 1 4 0v-4a2 2 0 0 1 4 0v-1a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v10q0 9-9 9-6 0-9-7l-3-6q2-3 5 2z" fill="${SKIN}"/></g><path d="M11 11l26 26" stroke="#d62f2f" stroke-width="5" stroke-linecap="round"/>`,
  ongoing: `<circle cx="24" cy="24" r="19" fill="#3f7cd9"/><g class="sy-spin">${arrow('M24 11a13 13 0 0 1 12 8M36 19l1-7M36 19l-7-1M24 37a13 13 0 0 1-12-8M12 29l-1 7M12 29l7 1', '#fff', 3.4)}</g>`,
  done: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#29a36a"/><g class="sy-pop">${arrow('M13 25l8 8 15-17', '#fff', 5)}</g>`,
  at: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#3f7cd9"/><g class="sy-bob"><path d="M24 39q-10-12-10-19a10 10 0 0 1 20 0q0 7-10 19z" fill="#fff"/><circle cx="24" cy="20" r="4" fill="#3f7cd9"/></g>`,
  is: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#f2b33d"/><path d="M14 19h20M14 29h20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  likeThat: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#3f7cd9" stroke-width="4"/><g class="sy-side"><path d="M12 22h14v-5l10 8-10 8v-5H12z" fill="#3f7cd9"/></g><circle cx="38" cy="38" r="0"/>`,
  use: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#3f7cd9" stroke-width="4"/><g class="sy-nod"><path d="M30 12l5 5-16 17-6 1 1-6z" fill="#f2b33d" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="17" cy="32" r="6" fill="${SKIN}"/></g>`,
  hand: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#3f7cd9" stroke-width="4"/><g class="sy-nod"><path d="M16 30v-11a2 2 0 0 1 4 0v-5a2 2 0 0 1 4 0v-1a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v11q0 9-9 9-6 0-9-7l-3-5q2-3 5 1z" fill="${SKIN}"/></g>`,
  here: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#29a36a" stroke-width="4"/><circle cx="24" cy="35" r="4.5" fill="#29a36a"/><g class="sy-poke" style="--d:1">${arrow('M24 11v14M24 25l-5-5M24 25l5-5', '#29a36a', 3.6)}</g>`,
  there: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#29a36a" stroke-width="4"/><circle cx="36" cy="14" r="4" fill="#29a36a"/><g class="sy-side">${arrow('M12 36l15-15M27 21h-7M27 21v7', '#29a36a', 3.6)}</g>`,
  when: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#f2b33d" stroke-width="4"/>${arrow('M24 38v-12M24 26l-9-12M24 26l9-12', '#f2b33d', 4)}`,
  onto: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#3f7cd9" stroke-width="4"/><rect x="27" y="14" width="9" height="20" rx="2" fill="#3f7cd9"/><g class="sy-side"><rect x="12" y="18" width="12" height="12" rx="2" fill="#f2b33d"/></g>`,
  away: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#e4572e" stroke-width="4"/><g class="sy-fly">${arrow('M12 34q10-2 20-18M32 16l-8 1M32 16l1 8', '#e4572e', 3.6)}</g>`,
  now: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#f2b33d" stroke-width="4"/><circle cx="24" cy="24" r="12" fill="none" stroke="${INK}" stroke-width="2.5"/><g class="sy-spin">${arrow('M24 24v-8', INK, 2.6)}</g>${arrow('M24 24h6', INK, 2.6)}`,
  // ---- do
  wear: `<g class="sy-drop"><path d="M15 12l6-4q3 3 6 0l6 4 6 7-5 4-3-3v18H17V20l-3 3-5-4z" fill="#e4572e" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></g>`,
  know: person(24, 28, 1, '#3f7cd9') + `<g class="sy-pop"><path d="M24 4a6 6 0 0 1 3 11v2h-6v-2a6 6 0 0 1 3-11z" fill="#ffd23f" stroke="${INK}" stroke-width="1.3"/></g>`,
  enough: `<path d="M13 12h22l-3 28H16z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><g class="sy-fill"><path d="M14.4 18h19.2l-2.2 20.5H16.6z" fill="#3f7cd9"/></g>${arrow('M9 18h30', '#29a36a', 2.5)}`,
  soft: `<g class="sy-squish"><rect x="8" y="18" width="32" height="20" rx="10" fill="#b05ad6" stroke="${INK}" stroke-width="1.8"/><path d="M14 24q10 6 20 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><g class="sy-poke" style="--d:1">${arrow('M24 4v9M24 13l-3-3M24 13l3-3', INK, 2.4)}</g>`,
  spend: `<path d="M8 22h22v16H8z" fill="#7a4a2a" stroke="${INK}" stroke-width="1.6"/><g class="sy-fly"><circle cx="34" cy="16" r="7" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/><path d="M34 12v8M31.5 14h4M31.5 18h5" stroke="${INK}" stroke-width="1.2"/></g>`,
  show: `<path d="M5 24q19-22 38 0-19 22-38 0z" fill="#fff" stroke="${INK}" stroke-width="2"/><g class="sy-pop"><circle cx="24" cy="24" r="7" fill="#7a4a2a"/><circle cx="24" cy="24" r="3" fill="${INK}"/></g>`,
  cover: `<path d="M10 26h28v10q0 6-6 6H16q-6 0-6-6z" fill="#888" stroke="${INK}" stroke-width="1.8"/><g class="sy-drop"><path d="M8 22h32q-4-9-16-9T8 22z" fill="#bbb" stroke="${INK}" stroke-width="1.8"/><circle cx="24" cy="11" r="2.5" fill="${INK}"/></g>`,
  sing: `<path d="M10 26q14 14 28 0z" fill="#b5352a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><g class="sy-fly"><path d="M26 16V5l9-2v10" fill="none" stroke="#3f7cd9" stroke-width="2.4"/><circle cx="23.500" cy="16" r="3" fill="#3f7cd9"/><circle cx="32.500" cy="13" r="3" fill="#3f7cd9"/></g>`,
  laugh: `<g class="sy-bob"><circle cx="24" cy="24" r="17" fill="#ffd23f" stroke="${INK}" stroke-width="1.8"/><path d="M14 20q3-4 6 0M28 20q3-4 6 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M13 27q11 13 22 0z" fill="#fff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/></g>`,
  tickle: `<g class="sy-wiggle"><path d="M14 6v14M20 4v16M26 6v14M32 9v12" stroke="${SKIN}" stroke-width="4.4" stroke-linecap="round"/><path d="M10 20h26v6q0 8-13 8T10 26z" fill="${SKIN}"/></g>${arrow('M12 41q3-3 6 0t6 0 6 0 6 0', '#e4572e', 2.2)}`,
  fast: `<g class="sy-side"><path d="M20 14l18 10-18 10 4-10z" fill="#e4572e" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></g>${arrow('M5 17h10M3 24h12M5 31h10', INK, 2.4)}`,
  shine: `<circle cx="24" cy="24" r="8" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/><g class="sy-pulse">${arrow('M24 5v6M24 37v6M5 24h6M37 24h6M10.500 10.500l4 4M33.500 33.500l4 4M10.500 37.500l4-4M33.500 14.500l4-4', '#f2b33d', 3)}</g>`,
  want: `<g class="sy-pulse"><path d="M24 40Q6 27 9 16q3-8 10-5 3 1 5 5 2-4 5-5 7-3 10 5 3 11-15 24z" fill="#e4572e" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></g>`,
  shut: `<rect x="11" y="22" width="26" height="20" rx="4" fill="#f2b33d" stroke="${INK}" stroke-width="1.8"/><g class="sy-drop"><path d="M16 22v-6a8 8 0 0 1 16 0v6" fill="none" stroke="${INK}" stroke-width="3.4"/></g><circle cx="24" cy="32" r="3" fill="${INK}"/>`,
  fall: `<g class="sy-tip">${person(24, 22, 1, '#3f7cd9')}</g>${arrow('M6 44h36', INK, 2.4)}`,
  remember: person(18, 29, 0.95, '#29a36a') + `<g class="sy-pop"><circle cx="30" cy="16" r="2"/><path d="M33 3h9q4 0 4 4v4q0 4-4 4h-9q-4 0-4-4V7q0-4 4-4z" fill="#fff" stroke="${INK}" stroke-width="1.4"/><circle cx="35" cy="9" r="1.2"/><circle cx="38.500" cy="9" r="1.2"/><circle cx="42" cy="9" r="1.2"/></g>`,
  recite: `<path d="M7 9h34q3 0 3 3v17q0 3-3 3H22l-9 9v-9H7q-3 0-3-3V12q0-3 3-3z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><g class="sy-pulse">${arrow('M12 17h24M12 24h16', '#3f7cd9', 3)}</g>`,
  // ---- thing
  body: `<circle cx="24" cy="9" r="6" fill="${SKIN}"/><path d="M14 44V25q-6-2-7-9l4-1q2 5 6 5h14q4 0 6-5l4 1q-1 7-7 9v19h-6V33h-8v11z" fill="${SKIN}"/>`,
  song: `<g class="sy-bob"><path d="M18 34V10l20-5v24" fill="none" stroke="#3f7cd9" stroke-width="3.4" stroke-linejoin="round"/><ellipse cx="13" cy="35" rx="6" ry="4.500" fill="#3f7cd9"/><ellipse cx="33" cy="30" rx="6" ry="4.500" fill="#3f7cd9"/></g>`,
  word: `<path d="M7 9h34q3 0 3 3v17q0 3-3 3H22l-9 9v-9H7q-3 0-3-3V12q0-3 3-3z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><g class="sy-pulse"><circle cx="15" cy="20.500" r="2.6" fill="#e4572e"/><circle cx="24" cy="20.500" r="2.6" fill="#e4572e"/><circle cx="33" cy="20.500" r="2.6" fill="#e4572e"/></g>`,
  eye: `<path d="M5 24q19-22 38 0-19 22-38 0z" fill="#fff" stroke="${INK}" stroke-width="2"/><g class="sy-side"><circle cx="24" cy="24" r="7" fill="#7a4a2a"/><circle cx="24" cy="24" r="3" fill="${INK}"/></g>`,
  night: `<rect x="4" y="4" width="40" height="40" rx="9" fill="#27325e"/><path d="M30 10a14 14 0 1 0 8 22 12 12 0 0 1-8-22z" fill="#ffe9a8"/><g class="sy-pulse"><circle cx="13" cy="13" r="1.4" fill="#fff"/><circle cx="18" cy="35" r="1.2" fill="#fff"/><circle cx="37" cy="14" r="1.200" fill="#fff"/></g>`,
  year: `<rect x="7" y="9" width="34" height="32" rx="5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M7 18h34" stroke="#e4572e" stroke-width="6"/><path d="M15 5v8M33 5v8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><g fill="#3f7cd9"><circle cx="15" cy="27" r="2"/><circle cx="24" cy="27" r="2"/><circle cx="33" cy="27" r="2"/><circle cx="15" cy="34" r="2"/><circle cx="24" cy="34" r="2"/></g>`,
  // ---- maker
  stamp: `<g class="sy-stamp"><path d="M19 7h10v12l5 7H14l5-7z" fill="#7a4a2a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><rect x="10" y="26" width="28" height="7" rx="2" fill="#f2b33d" stroke="${INK}" stroke-width="1.6"/></g><path d="M12 41h24" stroke="#e4572e" stroke-width="3.4" stroke-linecap="round"/>`,
  owner: person(19, 24, 1, '#f2b33d') + `<g class="sy-nod"><circle cx="37" cy="17" r="5" fill="none" stroke="#e4572e" stroke-width="3"/><path d="M37 22v14M37 30h5M37 35h4" stroke="#e4572e" stroke-width="3" stroke-linecap="round"/></g>`,
  under: `<path d="M6 16h36v8H6z" fill="#b77a4f" stroke="${INK}" stroke-width="1.6"/><g class="sy-poke">${arrow('M24 44V30M24 30l-5 5M24 30l5 5', '#e4572e', 3.6)}</g>`,
  // ---- plain frames for pieces with no drawing of their own
  anyDo: `<g class="sy-side"><circle cx="29" cy="24" r="9" fill="#e4572e"/></g>${arrow('M5 17h10M3 24h12M5 31h10', INK, 2.4)}`,
  anyThing: `<path d="M10 8h20l10 10v22H10z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M30 8v10h10" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  anySign: `<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" stroke="#3f7cd9" stroke-width="4"/>`,
};

const KIND = {
  who: ['me', 'you', 'youAll', 'that', 'person', 'man', 'woman', 'younger'],
  sign: ['dont', 'ongoing', 'done', 'at', 'is', 'likeThat', 'use', 'hand', 'here', 'there', 'when', 'onto', 'away', 'now', 'anySign'],
  do: ['wear', 'know', 'enough', 'soft', 'spend', 'show', 'cover', 'sing', 'laugh', 'tickle', 'fast', 'shine', 'want', 'shut', 'fall', 'remember', 'recite', 'anyDo'],
  thing: ['body', 'song', 'word', 'eye', 'night', 'year', 'anyThing'],
  maker: ['stamp', 'owner', 'under'],
};
const kindOf = (g) => Object.keys(KIND).find((k) => KIND[k].includes(g));

/** Which drawing a piece gets, by its id in the kit. Pieces with a picture never reach here. */
const BY_ID = {
  mi_my: 'me', o_you: 'you', e_you: 'youAll', e_you_underdot_high: 'you', wo_you: 'you',
  o_himherit: 'that', o_himherit_underdot: 'that', u_himherit: 'that', an_himherit: 'that', i_himherit: 'that',
  eni_person: 'person', oko_husband: 'man', okunrin_man: 'man', iya_mother: 'woman', obinrin_woman: 'woman', aburo_younger_sibling: 'younger',
  ma_not: 'dont', n_is: 'ongoing', ti_have: 'done', ni_at: 'at', '-ni-_to_have': 'at', je_to_be: 'is', bee_like_that: 'likeThat',
  fi_to_use_something_to_do_something_else: 'use', fowo_with_hand: 'hand', yii_this: 'here', yen_that: 'there', ti_when: 'when',
  mo_against: 'onto', nu_away: 'away', isin_present: 'now',
  wo_wear: 'wear', mo_know: 'know', to_enough: 'enough', ro_soft: 'soft', de_soft: 'soft', na_spend: 'spend', han_show: 'show', de_cover: 'cover',
  ko_recite: 'recite', rin_laugh: 'laugh', rin_tickle: 'tickle', ya_ready: 'fast', ran_shine: 'shine', fe_want: 'want', pa_tight: 'shut',
  ibu_a_fall: 'fall', ranti_remember: 'remember',
  ara_body: 'body', orin_song: 'song', oro_word: 'word', iran_sight: 'eye', lale_at_night: 'night', ale_evening: 'night', odun_year: 'year',
  'oni-_owner': 'owner', 'abi-_prefix': 'owner', 'atele-_underside': 'under',
};

export function glyphFor(piece) {
  if (BY_ID[piece.id]) return BY_ID[piece.id];
  if (piece.bound) return 'stamp';
  if (piece.category === 'pronoun') return 'that';
  if (piece.category === 'particle' || piece.category === 'spatial') return 'anySign';
  return /^to /i.test(piece.gloss ?? '') || ['action', 'state', 'transfer', 'mental'].includes(piece.category) ? 'anyDo' : 'anyThing';
}
/** The drawing for a piece without a picture: an <svg> string in its kind's frame. `plain` is true when the piece has no drawing of its own. */
export function symbol(piece) {
  const g = glyphFor(piece), kind = kindOf(g);
  return { kind, glyph: g, plain: g.startsWith('any') || (g === 'stamp' && !BY_ID[piece.id]), html: `<span class="sy sy-${kind}" data-glyph="${g}"><svg viewBox="0 0 48 48" aria-hidden="true">${G[g]}</svg></span>` };
}
export const GLYPHS = Object.keys(G), kinds = KIND;
