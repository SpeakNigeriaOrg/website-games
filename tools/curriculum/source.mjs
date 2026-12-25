// The parts of the curriculum that a person writes (plan/spec/words-and-curriculum.md, sections 3 and 4). build.mjs merges them
// with what it works out from the kit, so rebuilding the kit cannot lose anything here.
// Kit items by id only, never a spelling or a gloss: both change. An item with no recording is a line of the recording script
// ('S1-008'); its English meaning is read from there. No Yorùbá is written in this file.
import { WHO, DOES } from '../../dev/games/magic/fit.js';
import { DOES as STUDIO_DOES, STOP } from '../../dev/games/studio/fit.js';
import { PARENTS, KIN } from '../../dev/games/family/fit.js';
import { USES } from '../../dev/games/patterns/fit.js';
const ids = (l) => l.map((x) => x.id), who = ids(WHO), does = ids(DOES), stop = ids(STUDIO_DOES.filter((d) => STOP.keys.includes(d.key)));

// One vote, let in because each finishes a pack (3.4, rule 2). A word named in a pack below is let in too, and says so in its `why`.
export const COMPLETERS = ['ehoro_rabbit', 'kiniun_lion', 'okere_squirrel', 'osan_orange', 'ogede_banana', 'digi_mirror', 'ileke_beads', 'ewe_leaf', 'keke_bicycle', 'alupupu_motorcycle', 'oko_panapana_firetruck', 'e_joo_please'];
export const SESSION1_COMPLETERS = ['S1-002', 'S1-010', 'S1-016', 'S1-019', 'S1-021', 'S1-023', 'S1-025', 'S1-033', 'S1-034', 'S1-035', 'S1-038', 'S1-043'];
// Session 1 lines that are not plain words. Grammar words are never a new item: they are heard inside a frame.
export const SESSION1_KIND = { chunk: [1, 2, 3, 4, 5, 6, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 26, 30, 31, 32, 33, 34, 35, 36, 37, 38, 47, 48], grammar: [7, 80, 81, 83, 84, 85, 91, 97, 100, 102, 104] };
export const RESPELLING = { 'S1-099': 'owo_hand' }; // the same word as a kit id, recorded again

// When a chunk is said, and to whom. `reply`: what answers it, when we have it.
export const CHUNKS = {
  o_se_thank_you: { moment: 'a friend has given you something or helped you', to: 'friend' },
  pele_sorry: { moment: 'somebody has fallen, been hurt or had bad luck', to: 'any' },
  e_joo_please: { moment: 'you are asking a grown-up for something', to: 'elder' },
  o_ti_to_enough: { moment: 'your plate or cup is full enough', to: 'any' },
  omo_daadaa_good_child: { moment: 'a child has done well', to: 'friend' },
  ma_sunkun_not_cry: { moment: 'a child is crying', to: 'friend' },
  ma_fowo_kan_an_no_touch: { moment: 'a child reaches for something dangerous', to: 'friend' },
  ma_se_bee_stop_that: { moment: 'a child is doing something they should not', to: 'friend' },
  fi_sile_leave_it: { moment: 'a child is holding something that should be put down', to: 'friend' },
  dii_mu_hold: { moment: 'something must be held firmly', to: 'friend' },
  nu_u_cleanit: { moment: 'something has been spilt', to: 'friend' },
  so_o_nu_throw_away: { moment: 'there is rubbish to throw out', to: 'friend' },
  fun_mi_give_me: { moment: 'you want something handed to you', to: 'friend' },
  wo_o_wear_it: { moment: 'a child is getting dressed', to: 'friend' },
  omo_mi_my_baby: { moment: 'a parent speaks warmly to or about their child', to: 'friend' },
  mu_omi_drink_water: { moment: 'somebody is thirsty', to: 'friend' },
  ebi_n_pa_e_you_hungry: { moment: 'somebody looks hungry', to: 'friend' },
  o_gbona_hot: { moment: 'something would burn you', to: 'any' },
  o_doti_dirty: { moment: 'something needs washing', to: 'any' },
};

// Frames (3.2). fixed: the words that do not change; slots: what may go in, and how many of them a child must have met first.
// taught: the game that can show it is worked out from the games' fit.js, not said here.
export const FRAMES = [
  { id: 'frame:subject_n_verb', en: 'somebody is doing something', fixed: ['n_is'], slots: [{ name: 'who', of: who, min: 2 }, { name: 'does', of: does, min: 2 }] },
  { id: 'frame:ma_verb', en: "don't do that", fixed: ['ma_not'], slots: [{ name: 'does', of: stop, min: 2 }] },
  { id: 'frame:o_state', en: 'it is hot, it is dirty, it is enough', fixed: ['o_himherit'], slots: [{ name: 'state', of: ['doti_dirty', 'gbona_hot'], min: 1 }], ruling: 'the kit has the object pronoun only; the subject pronoun needs its own entry (spec 8)' },
  { id: 'frame:mo_fe', en: 'I want …', fixed: ['mo_i', 'fe_want'], slots: [{ name: 'does', of: USES['frame:mo_fe'], min: 3 }] }, // the actions of the lesson that teaches it (patterns/): three of its five
  { id: 'frame:mo_ti', en: 'I have already …', fixed: ['mo_i', 'ti_have'], slots: [{ name: 'does', of: USES['frame:mo_ti'], min: 3 }] },
  { id: 'frame:mo_feran', en: 'I like …', fixed: ['mo_i'], lines: ['S1-087'], slots: [{ name: 'what', of: [...does, 'boolu_ball', 'aja_dog', 'iresi_rice'], min: 3 }] },
  { id: 'frame:wa_ni', en: 'somebody is at a place', fixed: ['ni_at'], slots: [{ name: 'who', of: ['mama_mother', 'aja_dog', 'alejo_guest', 'erin_elephant'], min: 2 }, { name: 'place', of: ['ile_home', 'oja_market', 'yara_room', 'igbo_forest', 'ile-iwe_school', 'ile_idana_kitchen', 'baluwe_bathroom'], min: 2 }], ruling: 'the kit has "to drive" where the frame needs "to be somewhere" (spec 1.6)' },
  { id: 'frame:lo_si', en: 'going to a place', fixed: ['lo_go'], lines: ['S1-080'], slots: [{ name: 'place', of: ['ile_home', 'oja_market', 'ile-iwe_school', 'igbo_forest'], min: 2 }] },
  { id: 'frame:n_mi', en: 'my …', fixed: ['mi_my'], slots: [{ name: 'thing', of: ['mama_mother', 'egbon_older_sibling', 'aja_dog', 'bata_shoe', 'boolu_ball', 'ori_head'], min: 2 }] },
  { id: 'frame:fun_mi', en: 'give me …', fixed: ['fun_mi_give_me'], slots: [{ name: 'thing', of: ['boolu_ball', 'buredi_bread', 'osan_orange', 'iresi_rice', 'sibi_spoon'], min: 2 }] },
  { id: 'frame:x_ni', en: 'it is …', fixed: [], lines: ['S1-091'], slots: [{ name: 'thing', of: ['aja_dog', 'ile_home', 'oba_king'], min: 2 }] },
  { id: 'frame:ko_verb', en: 'somebody is not doing something', fixed: [], lines: ['S1-132', 'S1-133'], slots: [{ name: 'does', of: ['sun_to_sleep', 'jeun_eat', 'sare_run', 'sunkun_weep'], min: 2 }] },
];

// Tunes (3.2). The builder finds the words whose tune is plain (Gángan's rule). min: how many of each tune the child must have met.
export const SOUNDS = [
  { id: 'sound:high-low', en: 'high or low, one beat', tunes: ['H', 'L'], min: { H: 1, L: 2 } },
  { id: 'sound:mid', en: 'the middle, one beat', tunes: ['M'], min: { M: 2 } },
  { id: 'sound:mu-pair', en: 'drink and take: the same letters, two tunes', pair: ['mu_to_drink', 'mu_take'] },
  { id: 'sound:gba-pair', en: 'take and sweep: the same letters, two tunes', pair: ['gba_to_take', 'gba_sweep'] },
  { id: 'sound:flat-two', en: 'two beats, level', tunes: ['MM', 'LL'], min: { MM: 1, LL: 1 } },
  { id: 'sound:rise-from-mid', en: 'two beats, up from the middle', tunes: ['MH'], min: { MH: 1 } },
  { id: 'sound:rise-from-low', en: 'two beats, up from low', tunes: ['LH'], min: { LH: 1 } },
  { id: 'sound:fall-to-low', en: 'two beats, down to low', tunes: ['ML'], min: { ML: 1 } },
  { id: 'sound:three-low', en: 'three beats, all low', tunes: ['LLL'], min: { LLL: 2 } },
  { id: 'sound:three-moving', en: 'three beats, moving', tunes: ['LMH', 'LHL', 'LLH', 'MMH', 'MHM', 'MHL', 'LHH', 'HLH', 'HHH', 'HML', 'MLM', 'LMM', 'HLL', 'LHM'], min: null, any: 2 },
];

// Closed sets (3.2). members: kit ids or script lines, in order. Names are members of a set, never words of their own.
export const SETS = [
  { id: 'set:months', en: 'the twelve traditional months', ordered: true, bands: 'CD', members: ['seere_january', 'erele_february', 'erena_march', 'igbe_april', 'ebibi_may', 'okudu_june', 'agemo_july', 'ogun_august', 'owewe_september', 'owawa_october', 'beelu_november', 'ope_december'] },
  { id: 'set:aunts-and-uncles', en: 'the aunts and uncles we hold', ordered: false, bands: 'BCD', members: ids(KIN).filter((id) => !['aburo_iya_okunrin_younger_maternal_uncle', 'egbon_baba_obinrin_older_paternal_aunt', 'egbon_iya_obinrin_older_maternal_aunt'].includes(id)) },
  { id: 'set:three-colours', en: 'red, black, white', ordered: false, members: ['S1-049', 'S1-050', 'S1-051'] },
  { id: 'set:one-to-five', en: 'one to five, of something', ordered: true, members: ['S1-053', 'S1-054', 'S1-055', 'S1-056', 'S1-057'] },
  { id: 'set:six-to-ten', en: 'six to ten, of something', ordered: true, members: ['S1-058', 'S1-059', 'S1-060', 'S1-061', 'S1-062'] },
  { id: 'set:counting', en: 'one to ten, counting aloud', ordered: true, members: [69, 70, 71, 72, 73, 74, 75, 76, 77, 78].map((n) => `S1-0${n}`) },
  { id: 'set:times-of-day', en: 'morning, midday, evening', ordered: true, members: ['S1-008', 'S1-009', 'S1-011'] },
  { id: 'set:subject-pronouns', en: 'the short words for I, you, we and the rest', ordered: false, members: [], waits: 'no list of members is written yet' },
  { id: 'set:question-words', en: 'question words', ordered: false, members: [], waits: 'no list of members is written yet' },
  { id: 'set:days', en: 'the days of the week', ordered: true, members: [], waits: 'no list of members is written yet' },
];
// Texts (3.2): eight drafts exist outside this repository; none is ready, so none has lines here.
export const TEXTS = ['morning song', 'afternoon song', 'evening song', "a child's day", "the dog's day", 'bath time', "the animals' day", "one child's whole day"].map((en) => ({ id: `text:${en.replace(/'/g, '').replace(/ /g, '-')}`, en, waits: 'a draft in the curriculum repository, with open questions for a speaker' }));

// Families (3.2). piece: the part they share. The members of a family with `derive` are worked out from the dictionary's parts.
export const FAMILIES = [
  { id: 'family:hand', en: 'words with "hand" inside', piece: 'owo_hand', derive: true },
  { id: 'family:dont', en: 'things we tell a child not to do', piece: 'ma_not', derive: true },
  { id: 'family:hold', en: 'ways of holding', piece: 'di_bind', derive: true },
  { id: 'family:young', en: 'young animals', piece: 'omo_child', members: ['omo_ehoro_baby_bunny', 'omo_ologbo_kitten'] },
  { id: 'family:house', en: 'kinds of house and room', piece: 'ile_home', derive: true },
  { id: 'family:machine', en: 'machines', piece: 'ero_machine', members: ['ero_asoromagbesi_radio', 'ero_amohunmaworan_television'] },
  { id: 'family:aunts-and-uncles', en: 'aunts and uncles, three facts in one name', piece: 'egbon_older_sibling', members: ids(KIN).slice(0, 4).concat('egbon_iya_okunrin_older_maternal_uncle') },
  { id: 'family:maker', en: 'a doing becomes a thing', piece: null, members: ['idana_cooking', 'ife_love', 'ina_spending_money', 'irori_pillow', 'igbalejo_hospitality'], pattern: 'maker + a doing' },
  { id: 'family:echo', en: "the verb's vowel said again: it", piece: null, members: ['nu_u_cleanit', 'wo_o_wear_it', 'so_o_nu_throw_away', 'dii_mu_hold', 'ma_fowo_kan_an_no_touch'], pattern: 'verb + echo' },
  { id: 'family:it-is', en: 'it is hot, dirty, enough', piece: null, members: ['o_gbona_hot', 'o_doti_dirty', 'o_ti_to_enough'], pattern: 'it + a state' },
];

// Packs (3.5). kind 'now': works on today's kit. 'opens': works on today's kit once the child knows a little; opens = [{ min, of }].
// 'session1': waits for the first recording session. en and canDo are for grown-ups.
//
// THE ORDER MATTERS (23 December 2026). It is the order the planner prefers when two packs would do equally well, and the order of the words
// inside a pack is the order they are met. Within a theme, and between themes, what comes first is what opens our own recorded sentences:
// a word in a sentence whose other words are already here comes before one in no sentence. check.mjs measures it (sentences a learner can
// follow at 30, 60 and 100 words) and fails if a change loses it. The votes still decide what gets in; sentences only decide when.
// A word whose recording failed its checks stands in its pack all the same (`left` says why): it joins the day a clean take does.
// A pack holds the parts of its compounds itself when their own pack comes later: do and game before play (is-doing), kill before put out a fire
// (on-the-road). They stand in their own packs too.
// strand 'actions' is things people do: packs of verbs, so that "something else" need not be more names of things.
export const PACKS = [
  { id: 'morning', strand: 'words', en: 'Morning and bedtime', canDo: 'talk through waking, washing and going to bed', items: ['jokoo_sit', 'aga_chair', 'sun_to_sleep', 'ile_home', 'aso_cloth', 'we_to_bathe', 'ibusun_bed'] },
  { id: 'yard-animals', strand: 'words', en: 'Animals around the house', canDo: 'name the animals around the house', items: ['aja_dog', 'gbo_to_bark', 'kekere_small', 'adiye_chicken', 'maluu_cow', 'eye_bird'] },
  { id: 'kind-words', strand: 'talk', en: 'Kind words', canDo: 'say thank you, sorry, please and enough', items: ['o_se_thank_you', 'pele_sorry', 'o_ti_to_enough', 'ebi_n_pa_e_you_hungry', 'fun_mi_give_me', 'e_joo_please', 'omo_daadaa_good_child'] },
  { id: 'is-doing', kind: 'opens', strand: 'sentences', en: 'Who is doing what', canDo: 'understand and build "somebody is doing something"', opens: [{ min: 2, of: who }, { min: 2, of: does }], items: ['frame:subject_n_verb', 'se_to_do', 'ere_game', 'sere_play', 'luwe_swim', 'jeun_eat', 'sare_run', 'rin_to_walk', 'sunkun_weep'] },
  { id: 'give-and-take', strand: 'actions', en: 'Give and take', canDo: 'say who gives, takes, ties and carries', items: ['mu_take', 'fun_give', 'bata_shoe', 'di_bind', 'owo_money', 'gba_to_take', 'ru_carry', 'wa_come'] },
  { id: 'mealtime', strand: 'words', en: 'Mealtime', canDo: 'say what you are eating and drinking', items: ['awo_plate', 'tabili_table', 'ounje_food', 'mu_to_drink', 'jeun_eat', 'iresi_rice', 'ebi_hunger', 'mu_omi_drink_water', 'omi_water'] },
  { id: 'family', strand: 'words', en: 'Family and visitors', canDo: 'name the people at home', items: ['mama_mother', 'alejo_guest', 'egbon_older_sibling', 'iya_mother', 'omo_mi_my_baby', 'agba_adult', 'oba_king', 'omo_child', 'baba_father', 'family:aunts-and-uncles'] },
  { id: 'play', strand: 'words', en: 'Play', canDo: 'talk about games and toys', items: ['ere_game', 'boolu_ball', 'isere_toy', 'so_throw', 'patewo_clap'] },
  { id: 'body-moves', strand: 'actions', en: 'My body moves', canDo: 'name hands and legs, and say what they do', items: ['owo_hand', 'ori_head', 'kan_touch', 'se_to_do', 'rin_to_walk', 'wo_to_look', 'so_say', 'ese_leg', 'patewo_clap'] },
  { id: 'want-and-done', kind: 'opens', strand: 'sentences', en: 'I want to, I have already', canDo: 'tell "I want to" from "I have already", and say both', opens: [{ min: 1, of: USES['frame:mo_fe'] }], items: ['frame:mo_fe', 'frame:mo_ti', 'jeun_eat', 'mu_omi_drink_water', 'we_to_bathe', 'dana_cook', 'peja_to_fish'] },
  { id: 'my-room', strand: 'words', en: 'My room', canDo: 'name what is in a room', items: ['ile_land', 'yara_room', 'tabili_table', 'irori_pillow', 'ferese_window', 'ilekun_door'] },
  { id: 'cleaning-up', strand: 'words', en: 'Cleaning up', canDo: 'talk about washing and wiping', items: ['doti_dirty', 'ose_soap', 'nu_clean', 'gba_sweep', 'baluwe_bathroom', 'o_doti_dirty', 'nu_u_cleanit', 'igbe_feces'] },
  { id: 'dont', kind: 'opens', strand: 'sentences', en: "Don't!", canDo: 'tell "do it" from "don\'t do it"', opens: [{ min: 1, of: stop }], items: ['frame:ma_verb', 'ma_sunkun_not_cry', 'rerin-in_laugh', 'korin_sing', 'soro_talk', 'ma_fowo_kan_an_no_touch', 'ma_se_bee_stop_that', 'family:dont'] },
  { id: 'market', strand: 'words', en: 'At the market', canDo: 'name what you buy, and pay', items: ['oja_market', 'lo_go', 'owo_money', 'ra_buy', 'isu_yam', 'ewa_beans', 'osan_orange', 'ogede_banana', 'buredi_bread', 'wara_milk'] },
  { id: 'feeling', strand: 'talk', en: 'Feelings', canDo: 'notice how somebody feels and say something kind', items: ['ebi_hunger', 'sunkun_weep', 'rerin-in_laugh', 'ebi_n_pa_e_you_hungry', 'pele_sorry', 'ma_sunkun_not_cry', 'daadaa_good'] },
  { id: 'kitchen', strand: 'words', en: 'In the kitchen', canDo: 'talk about cooking, and what is hot', items: ['ina_fire', 'dana_cook', 'idana_cooking', 'ile_idana_kitchen', 'ikoko_pot', 'abo_plate', 'iyan_pounded_yam', 'o_gbona_hot', 'gbona_hot'] },
  { id: 'getting-dressed', strand: 'words', en: 'Getting dressed', canDo: 'name what you put on', items: ['aso_cloth', 'bata_shoe', 'abila_striped', 'sokoto_pants', 'fila_hat', 'ya_comb', 'digi_mirror', 'ileke_beads'] },
  { id: 'jobs', strand: 'actions', en: 'Jobs to do', canDo: 'say what somebody is busy doing', items: ['se_to_do', 'dana_cook', 'gba_sweep', 'peja_to_fish', 'ru_carry', 'nu_clean', 'ero_machine'] },
  { id: 'jump-and-dance', kind: 'opens', strand: 'sentences', en: 'Jump, dance, sing', canDo: 'say more of what somebody is doing', opens: [{ min: 2, of: who }, { min: 2, of: does }], items: ['frame:subject_n_verb', 'fo_jump', 'jo_dance', 'korin_sing', 'subu_to_fall', 'dide_stand'] },
  { id: 'my-face', strand: 'words', en: 'My face', canDo: 'point to and name the parts of the head', items: ['ori_head', 'irun_hair', 'oju_eye', 'eti_ear', 'imu_nose', 'enu_mouth', 'eyin_tooth'] },
  { id: 'outside', strand: 'words', en: 'Outside', canDo: 'name the sky, the land and the trees', items: ['ile_land', 'igbo_forest', 'ewe_leaf', 'osupa_moon', 'irawo_star', 'okuta_stone'] },
  { id: 'on-the-road', strand: 'words', en: 'On the road', canDo: 'name what goes past, and where you are going', items: ['lo_go', 'ile-iwe_school', 'moto_automobile', 'keke_bicycle', 'oko_panapana_firetruck', 'pa_kill', 'pana_extinguish_fire', 'alupupu_motorcycle'] },
  { id: 'my-body', strand: 'words', en: 'My whole body', canDo: 'name the parts of the body from the neck to the knee', items: ['orunkun_knee', 'orun_neck', 'aya_chest', 'eyin_back', 'ika_owo_finger', 'atelewo_palm'] },
  { id: 'story-animals', strand: 'words', en: 'Animals from stories', canDo: 'name the animals of the stories', items: ['ehoro_rabbit', 'erin_elephant', 'ijapa_tortoise', 'ejo_snake', 'alangba_lizard', 'kiniun_lion'] },
  { id: 'more-animals', strand: 'words', en: 'More animals outside', canDo: 'name more animals you see out of doors', items: ['pepeye_duck', 'esin_horse', 'ketekete_donkey', 'okere_squirrel', 'esinsin_fly'] },
  { id: 'grandma-says', strand: 'talk', en: 'Things grown-ups say', canDo: 'do what a grown-up asks', items: ['ma_sunkun_not_cry', 'ma_fowo_kan_an_no_touch', 'fi_sile_leave_it', 'dii_mu_hold', 'nu_u_cleanit', 'so_o_nu_throw_away', 'ma_se_bee_stop_that'] },
  { id: 'it-is', kind: 'opens', strand: 'sentences', en: 'It is hot, it is dirty', canDo: 'say how something is', opens: [{ min: 1, of: ['doti_dirty'] }], items: ['frame:o_state', 'family:it-is', 'o_doti_dirty', 'o_gbona_hot', 'o_ti_to_enough'] },
  { id: 'one-beat-tunes', kind: 'opens', strand: 'sound', en: 'Tunes of one beat', canDo: 'hear high, middle and low', opens: [], items: ['sound:high-low', 'sound:mid', 'sound:mu-pair', 'gbo_to_bark', 'sun_to_sleep', 'we_to_bathe', 'mu_to_drink', 'pa_kill'] },
  { id: 'two-beat-tunes', kind: 'opens', strand: 'sound', en: 'Tunes of two beats', canDo: 'hear a tune go up, down or stay level', opens: [{ min: 4, of: 'tunes:2' }], items: ['sound:flat-two', 'sound:rise-from-mid', 'sound:rise-from-low', 'sound:fall-to-low', 'irun_hair', 'fila_hat', 'aja_dog', 'keke_bicycle', 'ile_land'] },
  { id: 'aunts-and-uncles', kind: 'opens', strand: 'building', en: 'Aunts and uncles', canDo: 'work out who somebody is from their name', opens: [{ min: 1, of: ['egbon_older_sibling'] }], items: ['family:aunts-and-uncles', PARENTS.iya.id, ...ids(KIN).slice(0, 4), 'egbon_iya_okunrin_older_maternal_uncle'] },
  { id: 'hand-words', kind: 'opens', strand: 'building', en: 'Words with a hand inside', canDo: 'guess a new word from "hand"', opens: [{ min: 1, of: ['owo_hand'] }], items: ['family:hand', 'atelewo_palm', 'ika_owo_finger', 'fowo_with_hand', 'fowokan_touch'] },

  { id: 'good-morning', kind: 'session1', strand: 'talk', en: 'Good morning, good afternoon', canDo: 'greet a friend and an elder by day', items: ['S1-008', 'S1-022', 'S1-014', 'S1-009', 'S1-023', 'S1-015'] },
  { id: 'night-and-goodbye', kind: 'session1', strand: 'talk', en: 'Good evening, good night, goodbye', canDo: 'greet in the evening and take your leave', items: ['S1-010', 'S1-016', 'S1-011', 'S1-025', 'S1-017', 'S1-037', 'S1-036'] },
  { id: 'welcome', kind: 'session1', strand: 'talk', en: 'Hello and welcome', canDo: 'welcome somebody, and greet those at home', items: ['S1-030', 'S1-031', 'S1-012', 'S1-026', 'S1-018', 'S1-019'] },
  { id: 'how-are-you', kind: 'session1', strand: 'talk', en: 'How are you?', canDo: 'ask how somebody is, and answer', items: ['S1-032', 'S1-033', 'S1-034', 'S1-035', 'S1-013', 'S1-020'] },
  { id: 'my-name', kind: 'session1', strand: 'talk', en: 'What is your name?', canDo: 'ask a name and give yours', items: ['S1-046', 'S1-047', 'S1-048', 'S1-045', 'frame:x_ni'] },
  { id: 'yes-no-please', kind: 'session1', strand: 'talk', en: 'Yes, no, please', canDo: 'answer yes or no, and be polite to a friend and an elder', items: ['S1-005', 'S1-004', 'S1-003', 'S1-001', 'S1-002', 'S1-006'] },
  { id: 'birthday-and-festival', kind: 'session1', strand: 'talk', en: 'Birthdays and festivals', canDo: 'wish somebody well on a special day', items: ['S1-039', 'S1-038', 'odun_year', 'S1-021', 'orin_song'] },
  { id: 'three-colours', kind: 'session1', strand: 'words', en: 'Three colours', canDo: 'name red, black and white', items: ['S1-052', 'S1-049', 'S1-050', 'S1-051', 'set:three-colours'] },
  { id: 'one-to-five', kind: 'session1', strand: 'numbers', en: 'One to five', canDo: 'say how many, up to five', items: ['S1-053', 'S1-054', 'S1-055', 'S1-056', 'S1-057', 'S1-063', 'set:one-to-five'] },
  { id: 'six-to-ten', kind: 'session1', strand: 'numbers', en: 'Six to ten', canDo: 'say how many, up to ten', opens: [{ min: 5, of: ['S1-053', 'S1-054', 'S1-055', 'S1-056', 'S1-057'] }], items: ['S1-058', 'S1-059', 'S1-060', 'S1-061', 'S1-062', 'set:six-to-ten'] },
  { id: 'where-is-it', kind: 'session1', strand: 'sentences', en: 'Where is it?', canDo: 'say where somebody is and where they are going', opens: [{ min: 2, of: ['ile_home', 'oja_market', 'ile-iwe_school', 'igbo_forest'] }], items: ['frame:wa_ni', 'frame:lo_si', 'S1-115', 'yara_room', 'ibi_place'] },
  { id: 'not', kind: 'session1', strand: 'sentences', en: 'It is not happening', canDo: 'tell "is" from "is not"', opens: [{ min: 2, of: ['sun_to_sleep', 'jeun_eat', 'sare_run', 'sunkun_weep'] }], items: ['frame:ko_verb', 'sun_to_sleep', 'jeun_eat', 'sare_run', 'sunkun_weep'] },
];
// Words the owner asked for that nobody has recorded yet. They are not in a pack's items, so no learner is offered them; when a line below is in the
// kit, move its kit id into the pack's items, after its parts. made: its parts, as dictionary ids, each to be met first (check.mjs holds
// dev/games/path/curriculum.json to that order). say: what the parts say together, told only after the learner has guessed.
export const COMING = [
  { line: 'S5-108', packs: ['feeling'], made: ['i-_abstract_or_instrument', 'mo_know', 'ni_at', 'ara_body'], say: 'knowing in the body' },
  { line: 'S5-109', packs: ['feeling'], made: ['i-_abstract_or_instrument', 'pa_kill', 'ni_at', 'ara_body'], say: 'damage on the body' },
  // first at the end of the kitchen, where fire and eating are; again with the feelings, beside the plain way to say it (S5-111)
  { line: 'S5-110', packs: ['kitchen', 'feeling'], made: ['gba_to_take', 'ina_fire', 'je_eat'], say: 'to grab fire and eat it' },
  { line: 'S5-112', packs: ['my-face'], made: ['omo_child', 'ni_at', 'eti_ear'], say: 'the child in the ear' },
  { line: 'S5-111', packs: ['feeling'], made: ['inu_inside', 'n_is'], say: 'my inside is angry' },
];
// Which pack each answer page opens (3.7), by the page's slug.
export const VISITS = { animals: 'yard-animals', kids: 'yard-animals', 'body-parts': 'my-face', family: 'family', 'first-words': 'family', food: 'mealtime', please: 'kind-words', sorry: 'kind-words', 'thank-you': 'kind-words', 'things-parents-say': 'grandma-says', months: 'morning' };
// Ready, let in by the votes, and in no pack on purpose: the reason, for check.mjs.
export const UNPLACED = {
  sun_to_cry: 'means the same as sunkun_weep, with nearly the same picture (verbs.js, DUPLICATE); sunkun_weep is in more of our sentences and in a chunk',
};
// What somebody with no history and no page is offered (3.7, point 7).
export const FIRST = ['morning', 'yard-animals', 'kind-words'];
