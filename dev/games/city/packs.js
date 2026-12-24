// The city's places and what is inside each: packs of 5 to 13 words from the kit, in the order the path teaches them.
// A place IS a topic. Pure module (the page and Node's fit_report.mjs both read it). Every word of the path's order belongs
// to exactly one pack; a word the lists below miss falls into a place by its kit category (see `place()`), so a kit rebuild
// cannot leave a word homeless.
//
// `sign` is the hand-painted signboard: always a kit word's own `display`, upper-cased by the page, never typed here.
// `residents` are games that live at the place and open in free play (their own words) whatever the learner model says.
// `missing` is what the topic promises and the kit cannot yet deliver: shown to grown-ups as "recording needed".
export const PLACES = [
  { id: 'compound', en: "Grandma's compound", topic: 'Animals', sign: null, residents: ['gangan', 'yard'], packs: [
    { id: 'yard-animals', en: 'Animals in the yard', canDo: 'name the animals around the house', ids: ['aja_dog', 'adiye_chicken', 'maluu_cow', 'ehoro_rabbit', 'gbo_to_bark', 'elede_pig', 'pepeye_duck', 'esinsin_fly', 'pa_kill', 'esin_horse', 'ketekete_donkey', 'eye_bird', 'alangba_lizard'] },
    { id: 'wild-animals', en: 'Wild and young animals', canDo: 'name animals from stories and the bush', ids: ['ijapa_tortoise', 'ejo_snake', 'erin_elephant', 'okere_squirrel', 'kiniun_lion', 'agunfon_giraffe', 'ekun_leopard', 'amotekun_cheetah', 'abila_striped', 'ketekete_abila_zebra', 'odo_agutan_lamb', 'omo_ehoro_baby_bunny', 'ijapa_inu_omi_aquatic_turtle'] },
    { id: 'outdoors', en: 'Outside the gate', canDo: 'talk about the land, the trees and the river', ids: ['ile_land', 'ewe_leaf', 'igbo_forest', 'okuta_stone', 'peja_to_fish', 'luwe_swim', 'oba_king'] }] },
  { id: 'pitch', en: 'The football pitch', topic: 'Actions', sign: 'boolu_ball', residents: ['magic', 'doit'], packs: [
    { id: 'actions', en: 'Things we do', canDo: 'follow and say everyday actions', ids: ['kan_touch', 'wo_to_look', 'patewo_clap', 'rin_to_walk', 'sare_run', 'so_throw', 'lo_go', 'ra_crawl', 'ru_carry', 'se_to_do', 'di_bind'] },
    { id: 'play', en: 'Play', canDo: 'talk about games and toys', ids: ['boolu_ball', 'ere_game', 'isere_toy'] }] },
  { id: 'school', en: 'The school gate', topic: 'Sounds, numbers and reading', sign: 'ile-iwe_school', residents: ['numbers', 'cook'], sound: true, missing: ['Counting 2 to 10 (the kit has oókan and ogún only)', 'The days of the week'], packs: [
    { id: 'school-sky', en: 'School and the sky', canDo: 'name things from the classroom and the night sky', ids: ['ile-iwe_school', 'gege_pencil', 'osupa_moon', 'irawo_star', 'ofuurufu_sky', 'aye_world', 'aworan_picture'] }] },
  { id: 'home', en: 'The flats', topic: 'Home and routines', sign: 'ile_home', residents: ['home', 'house'], packs: [
    { id: 'home-day', en: 'Morning and bedtime', canDo: 'talk through waking, sitting down and going to bed', ids: ['sun_to_sleep', 'ibusun_bed', 'ile_home', 'we_to_bathe', 'jokoo_sit', 'yara_room', 'aga_chair', 'tabili_table', 'irori_pillow'] },
    { id: 'home-wash', en: 'Washing', canDo: 'talk about washing and cleaning up', ids: ['nu_clean', 'gba_sweep', 'ose_soap', 'doti_dirty', 'ifoyin_toothbrush', 'inura_towel', 'baluwe_bathroom', 'igbe_feces', 'o_doti_dirty', 'nu_u_cleanit', 'so_o_nu_throw_away', 'dii_mu_hold', 'fi_sile_leave_it'] },
    { id: 'home-living', en: 'The living room', canDo: 'name the things in the sitting room', ids: ['yara_igbalejo_living_room', 'redio_radio', 'ero_asoromagbesi_radio', 'ero_amohunmaworan_television', 'ero_machine'] }] },
  { id: 'kitchen', en: 'The canteen kitchen', topic: 'Food', sign: 'ounje_food', residents: ['cook', 'hungry'], packs: [
    { id: 'kitchen-eat', en: 'Mealtime', canDo: 'say what you are eating and drinking, and that you are hungry', ids: ['mu_to_drink', 'wara_milk', 'ounje_food', 'jeun_eat', 'iresi_rice', 'buredi_bread', 'ebi_hunger', 'mu_omi_drink_water', 'ebi_n_pa_e_you_hungry', 'iyan_pounded_yam', 'amala_amala', 'akara_oyinbo_cake', 'o_ti_to_enough'] },
    { id: 'kitchen-cook', en: 'Cooking', canDo: 'name what is used to cook and serve', ids: ['sibi_spoon', 'abo_plate', 'ina_fire', 'ikoko_pot', 'dana_cook', 'pana_extinguish_fire', 'idana_cooking', 'ile_idana_kitchen', 'awo_plate', 'obe_knife', 'o_gbona_hot'] }] },
  { id: 'tailor', en: "The tailor's shop", topic: 'Clothes and colours', sign: 'aso_cloth', residents: ['sort', 'together'], missing: ['Colours: pupa, dúdú, funfun and the word àwọ̀ (no colour is recorded)'], packs: [
    { id: 'clothes', en: 'Getting dressed', canDo: 'name what you put on', ids: ['aso_cloth', 'sokoto_pants', 'bata_shoe', 'fila_hat', 'ileke_beads', 'digi_mirror', 'kekere_small'] }] },
  { id: 'barber', en: "The barber's and salon", topic: 'My body', sign: 'irun_hair', residents: ['giant'], packs: [
    { id: 'head', en: 'Head and face', canDo: 'point to and name the parts of the head', ids: ['ori_head', 'oju_eye', 'eti_ear', 'enu_mouth', 'imu_nose', 'irun_hair', 'eyin_tooth', 'ya_comb', 'oyiya_comb', 'orun_neck', 'ete_lip'] },
    { id: 'body', en: 'The rest of me', canDo: 'point to and name the parts of the body', ids: ['owo_hand', 'ese_leg', 'ikun_stomach', 'ejika_shoulder', 'atelewo_palm', 'orunkun_knee', 'eyin_back', 'aya_chest', 'eekanna_nail', 'itan_thigh', 'idodo_navel'] }] },
  { id: 'market', en: 'The market', topic: 'Buying, and whole sentences', sign: 'oja_market', residents: ['errand', 'studio'], missing: ['Èló ni? (how much is it?) and prices', 'Numbers for counting what you buy'], packs: [
    { id: 'market-buy', en: 'Buying', canDo: 'ask for something, take it and pay', ids: ['mu_take', 'fun_mi_give_me', 'gba_to_take', 'ra_buy', 'oja_market', 'owo_money'] },
    { id: 'market-stall', en: 'On the stalls', canDo: 'name the fruit, vegetables and grains on a stall', ids: ['osan_orange', 'isu_yam', 'ogede_banana', 'ewa_beans', 'ibepe_papaya', 'alubosa_onion', 'kasu_cashew', 'goomu_gum', 'ewuro_bitterleaf', 'oka_grain', 'ogede_agbagba_plantain', 'oka_baba_sorghum'] }] },
  { id: 'stop', en: 'The bus stop', topic: 'Greetings and kind words', sign: 'moto_automobile', residents: ['greetings', 'say', 'okada'], missing: ['Greetings for the time of day (ẹ káàárọ̀ and the rest of the ẹ kú family: none is recorded)', 'Báwo ni? and its replies'], packs: [
    { id: 'kind-words', en: 'Kind words and feelings', canDo: 'say thank you and sorry, and comfort someone', ids: ['o_se_thank_you', 'sun_to_cry', 'rerin-in_laugh', 'pele_sorry', 'ro_think', 'sunkun_weep', 'kelekele_gently', 'ma_fowo_kan_an_no_touch', 'ma_sunkun_not_cry', 'so_say', 'soro_talk'] },
    { id: 'road', en: 'On the road', canDo: 'name what goes past on the street', ids: ['keke_bicycle', 'moto_automobile', 'alupupu_motorcycle', 'oko_panapana_firetruck'] }] },
  { id: 'call', en: 'The video call (family abroad)', topic: 'Family', sign: null, residents: ['family', 'visit'], missing: ['Most family words have a recording and no picture: ìyá, àbúrò, ọkọ and the aunts and uncles'], packs: [
    { id: 'family', en: 'Family and visitors', canDo: 'name the people in the family', ids: ['mama_mother', 'egbon_older_sibling', 'agba_adult', 'omo_mi_my_baby', 'alejo_guest'] }] },
];
const BY_CATEGORY = { animal: 'yard-animals', body: 'body', food: 'market-stall', people: 'family', social: 'kind-words', command: 'kind-words', action: 'actions', transfer: 'market-buy', placeNature: 'outdoors', object: 'home-living', state: 'kind-words', mental: 'kind-words', manner: 'kind-words' };
/** Lays the path's order over the places: { places, packOf, placeOf, strays }. Words missing from the kit or the order are dropped. */
export function settle(order, byId) {
  const inOrder = new Set(order), seen = new Set(), strays = [];
  const places = PLACES.map((p) => ({ ...p, packs: p.packs.map((k) => ({ ...k, place: p.id, ids: k.ids.filter((id) => inOrder.has(id) && byId[id] && !seen.has(id) && seen.add(id)) })) }));
  const pack = (id) => places.flatMap((p) => p.packs).find((k) => k.id === id);
  for (const id of order) if (!seen.has(id)) { (pack(BY_CATEGORY[byId[id]?.category] ?? 'home-living')).ids.push(id); strays.push(id); }
  const packOf = {}, placeOf = {};
  for (const p of places) { for (const k of p.packs) { k.ids.sort((a, b) => order.indexOf(a) - order.indexOf(b)); for (const id of k.ids) { packOf[id] = k; placeOf[id] = p; } } p.ids = p.packs.flatMap((k) => k.ids); }
  return { places, packOf, placeOf, strays };
}
