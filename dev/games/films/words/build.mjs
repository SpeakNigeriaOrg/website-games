// Chooses the word films and writes films.json (what the page loads) and nofilm.json (every other kit word, and why it has none).
//   node dev/games/films/words/build.mjs            after every kit rebuild, or after adding a line to FILMS
//   node dev/games/films/words/build.mjs --check    changes nothing; fails if a file is out of date
// A film is one line of FILMS: word, sentence, who, where, what happens (templates.js). Nothing here is typed Yorùbá: ids only; every form, English
// line, sound and timing is copied from dev/games/content. Whether a picture fits a word was judged by hand, here, from the kit's gloss and the
// sentence. A word that is not in FILMS must be in one of the NEEDS or NEVER lists, or the build fails.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { PACKS } from '../../curriculum/packs.js';
const FILMS = [ // word, sentence, actor, scene, action
  ['jeun_eat', '7c099fec', 'kid', 'table', 'eat'],
  ['mu_to_drink', 'a2921261', 'boy', 'table', 'drink'],
  ['ife_cup', '51f55bc5', 'kid', 'table', 'cup'],
  ['gbona_hot', 'a4bcd53e', 'boy', 'table', 'hot'],
  ['sun_to_sleep', 'beb2832a', 'kid', 'night', 'sleep'],
  ['irori_pillow', 'b07dd0d0', 'dad', 'night', 'pillow'],
  ['aja_dog', '3ae3aaca', 'dog', 'yard', 'dog'],
  ['gbo_to_bark', 'a8d2c7a3', 'dog', 'yard', 'bark'],
  ['kekere_small', '3db20d05', 'boy', 'street', 'small'],
  ['jokoo_sit', '7671e05a', 'boy', 'sitting', 'sit'],
  ['aga_chair', '0199dff5', 'kid', 'sitting', 'chair'],
  ['si_open', '514156b0', 'kid', 'sitting', 'open'],
  ['ilekun_door', '560582cc', 'boy', 'sitting', 'door'],
  ['fun_give', 'dcf046f9', 'boy', 'sitting', 'give'],
  ['jo_dance', '6fda7bb4', 'kid', 'sitting', 'dance'],
  ['soro_talk', 'cc0a18a6', 'dad', 'sitting', 'talk'],
  ['wa_come', '82c4b438', 'kid', 'yard', 'come'],
  ['yara_hurry', 'dba39001', 'boy', 'yard', 'hurry'],
  ['lo_go', 'd3e616cd', 'boy', 'street', 'go'],
  ['dide_stand', '23814c9d', 'kid', 'street', 'stand'],
  ['subu_to_fall', 'b310d1cb', 'boy', 'street', 'fall'],
  ['sere_play', '32259ff9', 'boy', 'street', 'play'],
  ['boolu_ball', '50ac55e8', 'boy', 'street', 'kick'],
  ['rerin-in_laugh', '252ea183', 'kid', 'street', 'laugh'],
  ['ma_sunkun_not_cry', '08a5ef78', 'kid', 'street', 'comfort'],
  ['luwe_swim', '3c756096', 'kid', 'bath', 'wash'],
  ['we_to_bathe', 'e7625d0c', 'boy', 'bath', 'wash'],
  ['aso_cloth', '7ea40986', 'kid', 'washing', 'cloth'],
  ['bata_shoe', '52170e02', 'boy', 'yard', 'shoes'],
  ['dimo_hug', '16aa1e2b', 'kid', 'yard', 'hug'],
];
// a template that is not drawn yet -> the words it would give a film
const NEEDS = {
  'market stall (buying, selling, a vendor)': 'ohun_thing wara_milk gege_pencil sokoto_pants oja_market ra_buy fila_hat ero_asoromagbesi_radio idana_cooking oyiya_comb alupupu_motorcycle keru_carry_load akeru_carries_loads',
  'cooking pot and stove (a grown-up cooks, serves)': 'iyan_pounded_yam ata_pepper ikoko_pot amala_amala iresi_rice dana_cook ile_idana_kitchen ogi_pap_raw isu_yam ewuro_bitterleaf ounje_food de_cover pade_shut ro_soft abo_plate mama_mother iya_mother akara_oyinbo_cake ogede_agbagba_plantain ge_cut',
  'touch your own body (point to it, use it)': 'ika_owo_finger orunkun_knee atelese_sole imu_nose oju_eye ori_head owo_hand eti_ear ara_body atelewo_palm irun_hair eyin_tooth ooya_comb fi_to_use_something_to_do_something_else fowokan_touch',
  'animal of the farm or the wild (one body each)': 'ehoro_rabbit elede_pig olongbo_cat odo_agutan_lamb ketekete_donkey eye_bird maluu_cow abila_striped omo_ehoro_baby_bunny erin_elephant omo_ologbo_kitten kiniun_lion ketekete_abila_zebra okere_squirrel ekun_leopard ekun_district amotekun_cheetah ijapa_tortoise ijapa_inu_omi_aquatic_turtle tolotolo_turkey peja_to_fish fo_jump bo_feed eyin_back pa_kill',
  'thing on a table (put it down, take it up)': 'tabili_table kokoro_key gbe_put sile_downward fi_sile_leave_it awo_plate aago_clock agogo_bell woo_look te_press iwe_book aworan_picture',
  'wipe, sweep, tidy': 'nu_clean nu_u_cleanit nu_away u_himherit so_o_nu_throw_away o_himherit_underdot gba_sweep mo_clean ikole_dustpan poo_potty igbe_feces yara_room omi_water',
  'sitting-room visitor (greet, sit, watch television)': 'alejo_guest yara_igbalejo_living_room igbalejo_hospitality woran_watch ero_amohunmaworan_television oni-_owner',
  'reading and writing (book, letter, school)': 'ka_read ko_write ile-iwe_school ran_send fi_han_reveal han_show aburo_lokunrin_younger_brother olu-_non_productive_agent ko_recite',
  'car, bicycle or fire engine moving on the road': 'moto_automobile oko_ayokele_car keke_bicycle oko_panapana_firetruck',
  'farm or garden (plant, pick, leaf)': 'oka_grain oka_baba_sorghum elegede_pumpkin ewe_leaf igbo_forest ofuurufu_sky',
  'a caress, a tickle, a push between two people': 'rin_tickle rin_lara_tickle dimu_hold dimora_hug ti_push fa_to_pull di_bind mu_take dii_mu_hold patewo_clap erin_smile rin_laugh gba_to_take ran_lowo_help lu_beat kan_touch fowo_with_hand an_himherit ma_fowo_kan_an_no_touch',
  'lamp or fire put out': 'pana_extinguish_fire ina_fire',
  'dressing (put it on, too small)': 'wo_wear wo_o_wear_it e_you_underdot_high ileke_beads doti_dirty o_doti_dirty',
  'singing': 'orin_song korin_sing',
  'going home': 'ile_home nle_at_home baba_father',
  'window (daylight, opens)': 'ferese_window',
};
// words these sentences give no true picture of
const NEVER = {
  'small grammar word or part of a word: a picture would show the sentence, not the word': 'a-_agent_prefix o-_low_nominalizing_prefix e-_dot_low_nominalizing_prefix o-_dot_low_nominalizing_prefix e-_low_nominalizing_prefix o-_dot_nominalizing_prefix o-_nominalizing_prefix e-_dot_nominalizing_prefix e-_nominalizing_prefix u-_dot_low_nominalizing_prefix a_we e_you o_you mi_my o_himherit i_himherit ti_have n_is ni_at ma_not bee_like_that je_to_be ti_when to_when_it ba_conditional yii_this eyi_this_thing_person yen_that iyen_that_thing_person iwo_you mo_i ti_ownership a_the_first_letter_of_the_yoruba_alphabet mo_against se_to_do',
  'an idea, a time or a feeling: nothing to draw that could not be taken for something else': 'aye_world ojo_day daadaa_good omo_daadaa_good_child o_ti_to_enough to_enough ro_think ibi_place atete_first mo_know ohun_voice ranti_remember ero_machine so_say oro_word esi_answer eni_person ran_shine iran_sight ri_see wo_to_look fe_want ife_love pari_finish ya_ready nisinyii_now odun_year lodun_in_year lale_at_night lale_yii_tonight oni_today na_spend ina_spending_money ana_yesterday kele_quietly kelekele_gently isere_toy ere_game owo_money oogun_medicine',
  'relations: a picture cannot say whose sister or uncle somebody is': 'egbon_older_sibling aburo_younger_sibling abo_female oko_husband okunrin_man aburo_baba_obinrin_younger_paternal_aunt aburo_iya_obinrin_younger_maternal_aunt aburo_baba_okunrin_younger_paternal_uncle egbon_baba_okunrin_older_paternal_uncle egbon_iya_okunrin_older_maternal_uncle omo_mi_my_baby omo_child agba_adult',
  'the sentence uses another word of the same letters, or another sense': 'pele_sorry so_throw ja_to_pluck_off mo_to_mold fe_blow ya_comb ya_draw wa_drive ko_meet pa_tight ibu_a_fall yi_swing to_urinate rin_to_walk',
  'already shown by another film': 'mu_omi_drink_water ebi_hunger ebi_n_pa_e_you_hungry kun_growl jokoo_je_sit_still ile_land nle_on_ground dide_nle_get_up o_gbona_hot ibusun_bed ma_se_bee_stop_that fun_mi_give_me',
  'its own recording runs long or carries another sound': 'sunkun_weep o_se_thank_you',
  'the sentence spells it differently (a low-tone verb before its object)': 'fo_wash ru_carry',
  'the sentence is about bad news': 'sun_to_cry',
};
const content = new URL('../../content/', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, content), 'utf8'));
const E = read('examples.json'), ex = E.examples, L = read('sentence-links.json').sentences, tm = read('timings.json'), kit = new Map(read('content.json').words.map((w) => [w.id, w]));
const bare = (s) => s.normalize('NFC').toLocaleLowerCase('yo').replace(/[^\p{L}\p{M}' -]/gu, '').trim(), kb = (f) => fs.statSync(new URL(f, content)).size / 1024;
const seen = new Set();
const films = FILMS.map(([word, short, actor, scene, action]) => {
  assert(!seen.has(word), word + ' twice'); seen.add(word); const w = kit.get(word); assert(w?.audio, word + ': no real recording');
  const hits = ex.filter((e) => e.id.startsWith(short)); assert.equal(hits.length, 1, short); const e = hits[0], times = tm.sentences[e.id];
  assert(e.kind === 'sentence' && e.releaseOk && e.audio && !e.captureFault && !e.checks?.length && times && !L[e.id]?.hold, `${e.display}: may not be used`);
  const text = e.display.split(/\s+/); assert.equal(text.length, times.length, e.display);
  const want = bare(w.display).split(' '), at = text.findIndex((_, i) => want.every((q, k) => bare(text[i + k] ?? '') === q)); assert(at >= 0, `${w.display} is not, as spelled, in: ${e.display}`);
  return { id: word, display: w.display, gloss: w.gloss.split(/[;(]/)[0].trim(), audio: w.audio, seconds: w.durationS, actor, scene, action, kb: Math.round(kb(w.audio) + kb(e.audio)), say: { id: e.id, text, gloss: e.gloss, audio: e.audio, seconds: e.durationS, times: times.map((t) => t.slice(0, 2)), at, n: want.length } };
});
const packs = PACKS.map((p) => ({ id: p.id, en: p.en, films: p.items.filter((i) => seen.has(i)) })).filter((p) => p.films.length > 1);
const qualify = [...kit.values()].filter((w) => w.audio && E.byWord[w.id]?.some((id) => ex.find((e) => e.id === id && e.kind === 'sentence' && e.releaseOk))), none = {}, sorted = new Map();
for (const [kind, table] of [['needs', NEEDS], ['never', NEVER]]) for (const [why, ids] of Object.entries(table)) for (const id of ids.split(' ')) sorted.set(id, { [kind]: why });
const lost = qualify.filter((w) => !seen.has(w.id) && !sorted.has(w.id)).map((w) => w.id); assert(!lost.length, 'no verdict for: ' + lost.join(' '));
for (const w of qualify) if (!seen.has(w.id)) none[w.id] = { display: w.display, gloss: w.gloss.slice(0, 60), ...sorted.get(w.id) };
const count = {}; for (const v of Object.values(none)) if (v.needs) count[v.needs] = (count[v.needs] ?? 0) + 1;
const unlock = Object.entries(count).sort((a, b) => b[1] - a[1]);
const out = { 'films.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', films, packs }) + '\n', 'nofilm.json': JSON.stringify({ note: 'Made by build.mjs: kit words with a recording and a recorded sentence but no film yet, and why.', counts: { qualify: qualify.length, films: films.length, needTemplate: Object.values(none).filter((v) => v.needs).length, noTruePicture: Object.values(none).filter((v) => v.never).length }, unlock, words: none }, null, 1) + '\n' };
for (const [f, text] of Object.entries(out)) { const u = new URL(f, import.meta.url); if (process.argv.includes('--check')) assert.equal(fs.existsSync(u) ? fs.readFileSync(u, 'utf8') : '', text, f + ' is out of date'); else fs.writeFileSync(u, text); }
console.log(JSON.parse(out['nofilm.json']).counts, unlock.slice(0, 6), packs.map((p) => p.id + ':' + p.films.length).join(' ')); console.log('KB of sound a film:', films.map((f) => f.kb).join(' '), '| films.json', (out['films.json'].length / 1024).toFixed(1));
for (const f of films) console.log(f.display, f.seconds, '|', f.say.text.join(' '), '|', f.say.gloss);
