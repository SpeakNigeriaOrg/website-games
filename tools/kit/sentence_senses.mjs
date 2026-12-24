// What an exact spelling match cannot tell about the words of the recorded example sentences. Every line here is an agent's
// reading of the sentence's own English gloss, for a volunteer who reads Yorùbá to confirm or strike out. Nothing here is a
// question for the speaker, and nothing here changes examples.json. Used by link_sentences.mjs. Every form is copied from
// dev/games/content/examples.json.

/** Small words, by spelling: they carry grammar, not a thing or an action, so they are never vocabulary items in the coverage
 * score. (Kit words whose role is grammar, echo, half, affix or letter join them by role.) */
export const SMALL = new Set(('náà sí àwọn ti a rẹ̀ mí láti kan máa lórí wa tó ni kí wọn àti rẹ i lè pé ló ò yóò á mò nígbà nítorí nínú sínú lẹ́yìn lẹ́gbẹ̀ẹ́ níwájú sórí lójú ' +
  'gbọ́dọ̀ kì ba bí ín ún ọ́n é ọ ẹ̀ ẹ sì ju nípa tèmi tìẹ tirẹ̀ màá wàá èmi pẹ̀lú wọ́n').split(' '));

/** People and places: neither counted for a learner nor against. */
export const NAMES = new Set('adé fẹ́mi kúnlé ìbàdàn èkó yorùbá ọlọ́run'.split(' '));

/** A kit word with the same spelling that is probably not the word in the sentence. in: null (everywhere but `not`), or the
 * sentences meant, as written. unless: a gloss that does speak for it. as: 'small' when the word in the sentence looks like grammar. */
export const DOUBTS = [
  { kit: 'wa_drive', as: 'small', in: null, not: [], why: 'the glosses say to be somewhere, or to be well; none says drive' },
  { kit: 'ko_meet', as: 'small', in: null, not: [], why: 'the glosses say not' },
  { kit: 'de_cover', in: null, not: ['Jọ̀wọ́, pa ìkòkò náà dé.'], why: 'the glosses say arrive' },
  { kit: 'fun_give', as: 'small', in: null, not: [], unless: /\bg[ai]ve\b/i, why: 'the gloss says for, to or of; nobody gives' },
  { kit: 'ba_conditional', in: ['Mi ò bá wọn ńlé', 'ìwọ àti ẹ̀ ni mò ń bá wí'], why: 'the glosses say meet, and talk to; not if' },
  { kit: 'gbe_put', in: ['Ẹ̀gbọ́n bàbá obìnrin mi ń gbé ní Èkó.'], why: 'the gloss says lives' },
  { kit: 'mo_to_mold', in: ['Ọmọ náà mọ bí a ṣe ń kà ní èdè Yorùbá.'], why: 'the gloss says knows: perhaps the low verb written mid' },
  { kit: 'ekun_district', in: null, not: [], why: 'the gloss says leopard' },
  { kit: 'fe_blow', in: null, not: [], why: 'the gloss says wants' },
  { kit: 'ran_shine', in: null, not: [], why: 'the glosses say help' },
  { kit: 'gba_sweep', in: ['Wọ́n gbá bọ́ọ̀lù náà.'], why: 'the gloss says kicked' },
  { kit: 'ya_draw', in: null, not: [], why: 'the gloss says surprised' },
  { kit: 'ya_comb', in: null, not: [], why: 'the gloss says divides' },
  { kit: 'ti_push', in: ['Ilẹ̀kùn náà tì pa'], why: 'the gloss says shut' },
  { kit: 'fo_jump', in: ['Bàtà náà ti fò ẹ́'], why: 'the gloss says no longer fits' },
  { kit: 'so_throw', in: ['Mo sọ òtítọ́.'], why: 'the gloss says told' },
  { kit: 'lo_go', in: ['Ó fẹ́ràn ìṣeré ju kí ó ka ìwé lọ.', 'Ìná owó mi pọ̀ ju ti oṣù tó kọjá lọ.'], as: 'small', why: 'the glosses compare (more than); nobody goes' },
  { kit: 'pele_sorry', in: ['Jọ̀wọ́, ṣe é pẹ̀lẹ́.'], why: 'the gloss says gently' },
  { kit: 'ya_ready', in: ['Ara mi yá dáadáa.'], why: 'the gloss says feeling well' },
  { kit: 'owo_hand', in: ['Ọmọ ọwọ́ náà ń sunkún.'], why: 'part of the word for a baby' },
];

/** Sentences kept off the page and out of the turn until somebody answers. The recording is not in question. */
export const HOLD = [
  // people's names: the owner decides (plan/spec/sentences-and-recordings.md, 9.4 and 12)
  ...['Orúkọ mi ni Fẹ́mi.', 'Àwọn ọ̀rẹ́ Fẹ́mi ń sọ̀rọ̀ kẹ́lẹ́kẹ́lẹ́ kí ẹlòmíràn má ba lè gbọ́ wọn.', 'Kúnlé fẹ́ gba ẹ̀bùn.', 'Adé fẹ́ràn láti kọrin.', 'Adé ń rìn ín lára.'].map((text) => ({ text, kind: 'name', why: 'has a person\'s name in it' })),
  // the list of section 9.4, rechecked against today's examples.json and kit. Two are settled by the dictionary since: ex97 (the kit
  // writes kẹ́rù now, as the sentence does) and ex84 (lùwẹ̀ is glossed to swim, to bathe now)
  { text: 'O ṣe dáadáa.', kind: 'text', why: 'glossed he or she; "O" is you' },
  { text: 'Mò ń rò nípa rẹ̀.', kind: 'text', why: 'glossed about you; "rẹ̀" is him or her' },
  { text: 'Àbúrò bàbá ọkùnrin mi máa ń gba mí nímọ̀ràn.', kind: 'text', why: 'a low verb before a pronoun is written low elsewhere: gbà mí?' },
  { text: 'Màmá ń rìn ọmọ rẹ̀.', kind: 'text', why: 'a low verb before a noun is written mid elsewhere: rin?' },
  { text: 'mo fi amọ̀ mọ ikòkò', kind: 'text', why: 'the kit writes ìkòkò' },
  { text: 'Ìjàpá inú omi lè lúwẹ̀ẹ́ dáadáa.', kind: 'text', why: 'the kit writes lùwẹ̀' },
  { text: 'mo sọ fun wí pé ó dọ̀tí', kind: 'text', why: '"fun", or fún?' },
  { text: 'Lọ sílé màmá e', kind: 'text', why: '"e", or ẹ?' },
  { text: 'Èyí dára gán-an.', kind: 'text', why: 'gan-an in ten other sentences' },
  { text: 'Erin ni etí ńlá', kind: 'text', why: 'glossed have: ní?' },
  { text: 'Akẹ́rù náà gbé ẹrù lọ sí ọjà.', kind: 'text', why: 'the kit writes akẹrù' },
  { text: 'Àwọn ọmọ ń bọ́ adìẹ ní ẹ̀yìn ilé.', kind: 'text', why: 'the kit writes adìyẹ' },
  { text: 'Àmọ̀tẹ́kùn máa ń sọdẹ àwọn ẹranko mìíràn.', kind: 'gloss', why: 'glossed leopard; the kit word is glossed cheetah' },
  { text: 'Ìyá náà ń nù ún ní ògì.', kind: 'gloss', why: 'glossed breastfeeding with pap' },
  { text: 'Ó dúró Síta.', kind: 'text', why: 'a capital in the middle' },
  { text: 'Wòó,aṣọ náà wà lórí tábìlì', kind: 'text', why: 'no space after the comma' },
  // found in this pass
  { text: 'Jọ̀ọ́,kó ìgbẹ́ ọmọ náà kúrò.', kind: 'text', why: 'no space after the comma' },
  { text: 'má ṣe bẹ́ẹ̀', kind: 'gloss', why: 'glossed do not be afraid; the same words are glossed don\'t do that in another sentence' },
  { text: 'Nu omi náà nù', kind: 'gloss', why: 'glossed clean the water; a sentence with the same verb says wiped the water' },
  { text: 'gbogbo wọn ló pàtẹ́wọ́', kind: 'gloss', why: 'glossed clapped for him; no word for him is written' },
  { text: 'Mo rí ẹkùn kan ní ọgbà ẹranko.', kind: 'gloss', why: 'says leopard, and is filed under the word for a district' },
  { text: 'Ọmọ náà gbé omi rù.', kind: 'gloss', why: 'the English repeats water' },
  { text: 'Bàbá ra ẹ̀rọ asọ̀rọ̀mágbèsì tuntun.', kind: 'gloss', why: 'the English has lost its first letter (ather)' },
  { text: 'ìsín yìí ni mo dé ilé.', kind: 'text', why: 'its headword is written ìsìn now' },
];

/** Headwords whose own sentence shows another word of the same spelling: a question for whoever keeps the dictionary, not for the speaker. */
export const HEADWORD_ELSEWHERE = ['wa_drive', 'de_cover', 'ko_meet', 'ekun_district', 'fe_blow', 'ran_shine', 'gba_sweep', 'ya_draw', 'so_throw'];

const low = (s) => s.toLowerCase();
/** The pattern (a frame node of dev/games/curriculum/nodes.json) that explains the small word at i, or null. */
export function frameOf(words, i, gloss) {
  const w = words.map(low), t = w[i], p = w[i - 1], n = w[i + 1];
  if (t === 'ń') return p === 'máa' ? null : 'frame:subject_n_verb';
  if (t === 'má' && (i === 0 || (i === 1 && p === 'ẹ'))) return 'frame:ma_verb';
  if (t === 'ṣe' && p === 'má' && n !== 'bẹ́ẹ̀') return 'frame:ma_verb';
  if (t === 'ó' && ['dọ̀tí', 'gbóná'].includes(n)) return 'frame:o_state';
  if (t === 'mo' && ['fẹ́', 'ti', 'fẹ́ràn'].includes(n)) return { fẹ́: 'frame:mo_fe', ti: 'frame:mo_ti', fẹ́ràn: 'frame:mo_feran' }[n];
  if (p === 'mo' && ['fẹ́', 'ti', 'fẹ́ràn'].includes(t)) return { fẹ́: 'frame:mo_fe', ti: 'frame:mo_ti', fẹ́ràn: 'frame:mo_feran' }[t];
  if (t === 'wà' && n === 'ní') return 'frame:wa_ni';
  if (t === 'ní' && p === 'wà') return 'frame:wa_ni';
  if (t === 'sí' && p === 'lọ') return 'frame:lo_si';
  if (t === 'mi' && p === 'fún') return /\bgive me\b|\bgave me\b/i.test(gloss) ? 'frame:fun_mi' : null;
  if (t === 'mi' && i > 0 && !['sí', 'mọ́'].includes(p)) return 'frame:n_mi';
  if (t === 'ni' && /^(this is|my name is)/i.test(gloss)) return 'frame:x_ni';
  if (['kò', 'ò'].includes(t)) return 'frame:ko_verb';
  return null;
}
/** Words that are vocabulary elsewhere but belong to the pattern here (I want, I like, it is at). */
export const inFrame = (words, i, gloss) => ['fẹ́', 'fẹ́ràn', 'wà', 'ṣe'].includes(low(words[i])) && !!frameOf(words, i, gloss);
/** The pattern of plan/spec/sentences-and-recordings.md, section 2, for small words that have no node yet. */
export const SPEC_PATTERN = { náà: 'G1, G11 (part of the model sentence)', máa: 'G16', lórí: 'G10', nínú: 'G10', lẹ́yìn: 'G10', lẹ́gbẹ̀ẹ́: 'G10', yìí: 'G12', yẹn: 'G12', mo: 'G5' };
