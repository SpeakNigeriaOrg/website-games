// The one list of what we want to add to the dictionary: plan/dictionary-wanted.json and plan/dictionary-wanted.md.
//   node tools/kit/wanted.mjs            read every source and the dictionary (read-only), write the two files
//   node tools/kit/wanted.mjs --explain  write nothing; print what the script could not decide by itself
// It only reads its sources. Yorùbá is copied from them, never typed here: the tables below name rows by id.
// Rows are matched by id where there is one, then by exact spelling (NFC; capitals and a closing . ? ! are ignored) together
// with the English, because two words can share a spelling. The same letters with other marks are never merged: they are questions.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openDictionary, scrub } from './db.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), json = (f) => JSON.parse(read(f)), linesOf = (f) => read(f).split('\n');
const EXPLAIN = process.argv.includes('--explain');
const F = {
  script: 'plan/recording_script.json', scriptMd: 'plan/RECORDING_SCRIPT.md', drafts: 'plan/etymology-queue/all-drafts.json', queue: 'plan/dictionary-queue.md',
  next: 'plan/next-words.json', sentences: 'plan/sentences-as-entries.json', yard: 'dev/games/sandbox/WORDS-WANTED.md', coming: 'tools/curriculum/source.mjs',
  record: 'dev/games/path/RECORD_NEXT.md', gaps: 'plan/recording-gaps.md', course: 'dev/games/path/curriculum.json', colours: 'plan/prototypes/colours.md', kit: 'dev/games/content/content.json',
  foundations: 'plan/foundations.md', vetFirst: 'plan/etymology-queue/vet-first.md',
};
const JSON_OUT = 'plan/dictionary-wanted.json', MD_OUT = 'plan/dictionary-wanted.md';

// ---------------------------------------------------------------- topics
// The first sixteen are the sets of plan/foundations.md, whose titles are read from it so that the two documents agree. Its seventeenth,
// "First things around a child", mixes food, clothes and animals, so its words go under those; every row still names its set.
const SET_TOPIC = { 'àwọ̀': 'colours', 'numbers-1-to-10': 'num1', 'numbers-beyond-10': 'num2', 'question-words': 'questions', 'yes-no-not': 'yesno', 'kú': 'greetings', 'how-are-you': 'howare', 'days-of-the-week': 'days', 'time-words': 'time', 'how-much': 'howmuch', pronouns: 'pronouns', 'place-words': 'where', 'describing-words': 'describing', 'how-i-feel': 'feelings', 'family-and-people': 'family', 'everyday-verbs': 'actions', 'first-things': null };
const TOPICS = { ...Object.fromEntries(Object.values(SET_TOPIC).filter(Boolean).map((t) => [t, t])),
  body: 'Body', health: 'Health', food: 'Food and cooking', home: 'Home and things', clothing: 'Clothing', animals: 'Animals', farm: 'Plants and the farm', weather: 'Weather and sky', town: 'Town, market and travel', school: 'School, reading and language',
  work: 'Work and helping', faith: 'Faith', play: 'Play, stories and music', strength: 'Strength and power', grammar: 'Other small grammar words', ideas: 'Ideas and character', other: 'Not sorted yet',
};
// What a source's own field says. A block, pack or unit that mixes topics is left out, and the row falls to the tables below.
const BLOCK = { 1.01: 'howare', 1.03: 'greetings', 1.04: 'greetings', 1.05: 'howare', 1.07: 'colours', 1.08: 'num1', 1.09: 'num1', 1.14: 'greetings', 2.01: 'colours', 2.04: 'questions', 2.05: 'grammar', 2.06: 'pronouns',
  2.07: 'where', 2.09: 'describing', '2.10': 'greetings', 3.02: 'family', 3.03: 'time', 3.04: 'food', 3.05: 'actions', 3.06: 'pronouns', 5.01: 'num2' };
const PACK = { 'the-a-all': 'grammar', 'people-i-know': 'family', 'what-is-it-like': 'describing', 'i-he-we': 'pronouns', 'my-our': 'pronouns', you: 'pronouns', 'on-the-farm': 'farm', where: 'where', 'reading-writing': 'school', when: 'time', feeling: 'feelings', 'my-face': 'body', kitchen: 'food' };
const UNIT = { 'I1.U2': 'body', 'I1.U3': 'food', 'I1.U4': 'feelings', 'I1.U6': 'family', 'I1.U7': 'home', 'I1.U8': 'clothing', 'I1.U9': 'play', 'I1.U10': 'animals', 'I2.U2': 'family', 'I2.U3': 'time', 'I2.U4': 'food', 'I2.U5': 'clothing', 'I2.U6': 'weather', 'I2.U7': 'school', 'I2.U8': 'town', 'I2.U9': 'health', 'I2.U10': 'play' };
const idTable = (o) => new Map(Object.entries(o).flatMap(([t, ids]) => ids.trim().split(/\s+/).filter(Boolean).map((id) => [id, t])));
// Topics given here, because no source has a usable one: row ids, in English letters. `--explain` lists the ids that are still unsorted.
const ASSIGNED = {
  num1: `eemeji_twice leemeji_twice eekan_once ko_first ako-_first`,
  num2: `ida_fraction iyokuro_subtraction ikaniyan_census`,
  greetings: `juwo__to_wave_the_hand daaro__good_night dobale__to_prostrate`,
  yesno: `ko_gbodo_must_not agbedo_never o__yes i__in_ki_i ni__will_not_in_o mo__no_longer`,
  days: ``,
  time: `o_ya__let_s_go_it dola__see_you_tomorrow ogan_immediacy araaro_every_morning ni_owuro_in_the_morning logan_immediately lowolowo_at_present nigba_gbogbo_always to_koja_last
     osan_gangan_noon ojo_iwaju_future lojumo nigba_when nigba_ti_when ni_ojo_kan maa_n_usually isin`,
  howmuch: `gbogbo_eniyan_everyone ohun_gbogbo_everything nibi_gbogbo_everywhere elomiran__another_person enikan_someone nnkan_thing ju_lo_more_than`,
  pronouns: `tiwa_ours tiwon_theirs tiyin_yours tire_yours tire_his re_him_her_it re_you e_him_her_it e_his mi__i`,
  questions: `ki_nidi__why bi__how`,
  where: `iwa_front egbe_side aarin_middle lati_from segbee_to_the_side egbeegbe_all_sides siwaju_forwards ibikan mole nile ikeyin_end keyin_to_be_last
    gbeyin_to_come_last sile iwaju_front`,
  describing: `o_lewa__she_he_or_it ologbon__a_clever_one tun_to_be_new pataki_important ye_to_be_fit to_to_be_true da_to_be_good werewere_quickly se_pataki_to_be_important kiakia_quickly kia_quick otun_newness titun_new titobi_greatness
    tokantokan_heartily yeni_proper daradara_well tobi_julo_biggest akotun_new lile pipe wewe tobi tito gbogboogbo   
    aloju_excessive_use gan-an_exactly gan_very gangan_exactly julo_most`,
  feelings: `oorun_n_kun_mi iye_mind okan_heart adun_sweetness dun_mo_to_please bi_to_be_angry feran_to_like awada__fun_joke_jest_comedy dun_to_hurt gbadun_to_enjoy ya__to_surprise_in_ya eru_n_ba_mi oju_ti_mi enu_ya_mi
     inu_mi_o_dun inu_mi_baje mo_nifee_re mo_feran_re nifee__love jiya_to_suffer iya_suffering`,
  family: `taye__twins_name kehinde__twins_name omo_mi_n_rerin_in omoba__prince_princess eniyan_person ara_relative lokunrin_male lobinrin_female olufe_lover onile_house_owner aburo_obinrin_younger_sister egbon_obinrin_older_sister arabinrin_sister eeyan_person
    arakunrin_brother arewa_someone_who_is_beautiful bunlomo_blessed_with_a_child ojugba_agemate olugbe_resident akobi_firstborn ayanfe_lover ejire_twins ibare_friendship eda-eniyan_human_being omoniyan_humanity
    orebinrin_girlfriend orekunrin_boyfriend sore_to_be_friends re_to_befriend ife_mi__my_love ayaba__queen olori__queen_a_king_s ololufe_mi__my_beloved oko_mi__my_husband
    iyawo_mi__my_wife ore_mi__my_friend ololufe ewe__adolescent_youth_young_person oruko_mi_ni ki_ni_oruko_re mi_o_mo_on iferan`,
  actions: `mo_ka_boolu mo_ya_moto mo_ti_moto mo_wo_boolu mo_gba_boolu mo_te_boolu lo_sun__go_to_sleep so_boolu__throw_the_ball mu_un_wa omo_n_jo goke__to_climb_up ija__a_fight fun_mi_ni
    ijapa_n_rin oga_ni_ka_lo_sere kuro_to_leave wi_to_say ja_to_snap run_to_originate yori_to_turn_out_well gbe_to_live yan_to_choose yo_to_sneak pe_to_say yo_kuro_to_remove gboran_to_obey koo_to_leave
    naka_to_point_one_s_finger yori_si_to_result_in re_koja_to_pass_over so_dotun_to_renew paayan_to_kill_people so_fun_to_tell fenu_ko__to_kiss gun__to_climb_to_ride ni__to_say
    ba__to_meet wo__to_enter ya__to_branch_off_to dii__hold bowo__respect dagba__to_age_to_grow lo__to_use_to_engage pin__to_divide_to_share da sisare po ba_wi_to_scold`,
  body: `wa_we__come_and_have_a fo_owo_re nu_oju_re iwe__a_bath eyinju__eyeball agbon__chin irungbon__beard edo_liver omo_oju_pupil_of_the_eye omo_ese_toe gbo_to_hear lenu loju lara
    ori_n_fo_mi`,
  health: `ilera_health egboogi_medicine ongbe_n_gbe_mi_i_am_thirsty pa_lara_to_hurt gbogbe_to_be_wounded ogbe_wound ara_mi_o_ya toju__to_care_for_to luwee`,
  food: `omo_ko_jeun mama_n_jeun mama_n_dana o_dun__it_tastes_good didun_sweet dun_to_be_sweet igi_idana_firewood erangbe_bushmeat omodo_pestle odo_mortar gbina_to_catch_fire egusi__the_name_of_two ikoko 
    o_ti_tan mo_fe_si_i fun_mi_ni_omi mo_fe_je_eja mo_fe_je_iresi mo_fe_je_iyan mo_fe_je_ewa mo_ti_mu_omi se`,
  home: `mo_nu_tabili mo_kan_tabili mo_ru_tabili omo_wa_ni_yara omo_wa_ni_baluwe baba_wa_ni_baluwe baba_wa_ni_ile_idana alejo_wa_ni_yara_igbalejo baba_wa_ni_yara_igbalejo omo_wa_ni_ile iyewu__bedroom
    eru__a_load_your_things nu_omi_naa_nu agbala_courtyard asigba_door_frame irinse_tool omo_agadagodo_key agadagodo_padlock fitila__lamp opa_stick
    ile_abila__a_striped_house boolu_abila__a_striped_ball ategun__the_act_of_stepping ko_kuro_to_pack_away elo`,
  clothing: `lo_mu_bata_wa mo_fo_sokoto mo_wo_bata mo_di_bata wo_bata_re wo_aso_re a_ti_ra_bata_ati_aso yeti_earring iro__a_cloth_wrapped_around`,
  animals: `aja_ko_sun aja_wa_ni_yara erin_wa_ni_igbo aja_wa_ni_igbo aja_n_sun erin_n_sunkun ehoro_n_fo wo_aja__look_a_dog aguntan__a_sheep erinmi__hippo eyin_erin__tusk ile_oyin__beehive ajako_jackal
    ogba_eranko_zoo omo_eranko_young_animal ayekooto_parrot omonile_wall_gecko aja_abila__a_striped_dog ehoro_abila__a_striped_rabbit erin_abila__a_striped_elephant ijapa_abila__a_striped_tortoise
    eja_abila__a_striped_fish adie__chicken ikarahun__snailshell`,
  farm: `gbin_to_plant gbe_to_plant egbo_root iru_seed igbe_bush gbingbin_planting irugbin_seed egbin_plant ogbin_planting ise_agbe_farming oja_agbe_farmers_market akoso_first_fruits amo__clay sode
   `,
  weather: `omi_naa_gbona omi_naa_tutu akoro_first_rain irawo_owuro_morning_star okunkun__darkness_evil_the_date osumare__rainbow_python_specifically_it imole__light_brightness_glow ojo_n_ro afefe_n_fe
    ile_ti_su`,
  town: `ta__to_sell lo_mu_boolu_wa mama_wa_ni_oja baba_wa_ni_oja mo_fa_keke ile_oba__palace mi_o_ni_lo_si_oja_ni_ola ma_se_na_owo_re_lori_ohun_ti_ko_se_pataki ina_owo_mi_po_ju_ti_osu_to_koja_lo ibadan_ibadan igberiko_countryside
    oloja_market_seller ona_road loju_ona_on_the_road ayokele_car opopona_street boosi__bus onigi_wood_seller ilu__town eko__lagos awako koja_to_pass gbera_to_take_off`,
  school: `omo_wa_ni_ile_iwe egbon_wa_ni_ile_iwe yoruba_yoruba akowe_secretary ayelujara_the_internet ko_leta_to_write_a_letter akoni_teacher gbede_to_understand_a_language igi_iwe_bookworm olukoni_teacher akoto_orthography
    ogbufo_translator ise_amurele_homework idanilekoo_teaching imo_knowledge ewi__poetry_poem_the_yoruba kilaasi__class ile_iwe__school ile_eko leti nimoran`,
  work: `olori__leader_the_head_one se_to_work ise_work sise_to_work takuntakun_hard apeja_fisherman dari_to_lead gbiyanju_to_try oluranlowo_helper ifeyinti_retirement iranlowo_help ti_leyin_to_support aseyori_success agegi_woodcutter
    akoleta_mail_carrier asogba_gatekeeper oludari_leader olopaa_police saseyori_to_succeed atileyin_support asiwaju_leader ileese_company kuna_to_fail airisese_unemployment ilosiwaju_progress sise_takuntakun_work_hard
    alabaasisepo_coworker osise_worker satileyin_to_support akeru oga__boss_chief_master_a nilo ran__first_half_of_help ran_mi_lowo ranse_send_message`,
  faith: `ope_gratitude adura_prayer aawe_fast eda_creation olodumare_supreme_being oluwa_the_lord dupe_to_give_thanks gbadura_to_pray gbagbo_to_believe afadurajagun_prayer_warrior gbaawe_to_fast adura_owuro_morning_prayer
    sope_to_give_thanks olorun_god dupe_lowo_to_thank idupe_thanksgiving igbagbo_belief irekoja_passover amin__amen`,
  play: `baba_n_sere egbon_n_korin wa_sere__come_and_play agbaboolu__footballer ayeye__celebration_festival_party_ceremony asa__tradition_culture ebun_gift ore_gift bun_to_give_as_a_gift abunni_giver bunlebun_to_give_a_gift ilu__drum
    gbe__to_carve_or_sculpt itan__a_story`,
  strength: `agbara_strength`,
  grammar: `sa__emphasis_word ma__emphasis_word ni_pataki_especially re_his lowo_from iwo_ati_e_ni_mo_n_ba_wi o_mo_ti_gbo mo_ti_gbo_e ti_which_that ni_to_have ki_marks_a_duty pe_that ba_with gbodo_must wa_us won_them ati_purpose a_will po_together
    bakan_naa_likewise kan_naa_the_same tabi_or amo_but lati_to_infinitive lo_it_is_that maa_i_will waa_you_will wi_pe_that o_ye_ki_should le_ma_may_not tori_because wonyi_these
    wonyen_those ni_lati_have_to nitori_pe_because nitori_naa_therefore nitori_eyi_because_of_this ntori_because itori_reason fun_for e_you_underdot o_you_underdot   
    to__before_in_ki_to je__to_let ka__let_us_in_je nipa ba na fun ati_and gan_an a_himherit`,
  ideas: `pataki_importance oran_matter ominira_freedom ohun_pataki_something_important apaniyan_murderer iyemeji_doubt awijare_argument_in_defence iwa_character eye_honour otito_truth ooto_truth nitooto_truly olooto_faithful_person
    akose_beginning ibawi_discipline isodotun_renewal ole__thief alaaanu__merciful_one_compassionate_one ihuwasi laye ipade__meeting_get_together_the opin__end_finish`,
};
// These win over every other rule: words of "First things", pieces and relatives a network file holds that belong elsewhere, and words of two sets.
const MOVED = {
  num1: `akoko_first`,
  howare: `daaro__good_night`,
  num2: `iye_amount`,
  time: `osu_month`,
  howmuch: `gbogbo_all`,
  pronouns: `won_they e_you_underdot o_you_underdot wa_our wa_us won_their won_them a_himherit re_his re_your`,
  where: `le_upon lati_from`,
  describing: `dun_to_be_sweet`,
  feelings: `gbera_ga_to_be_proud igberaga_pride igbadun_enjoyment gbokan_le_to_trust gbadun_to_enjoy okan_heart adun_sweetness`,
  family: `igbeyawo_wedding`,
  actions: `gbese_le_to_ban yera_to_give_way bura_to_swear fura_to_suspect gbera_to_take_off`,
  body: `idi_bottom igbese_step`,
  health: `yee_ouch`,
  food: `epo_oil epo_pupa_palm_oil ewedu_jute_mallow obe_soup eba_eba dodo_fried_plantain iyo_salt suga_sugar agbawo_waiter`,
  home: `igo_bottle eni_straw_mat apoti_box foonu_phone aso_ibora_blanket ero_agbeniroke_elevator alagbeeka_mobile ibi_ise__workplace`,
  clothing: `ewu_dress ibose_sock gele_headwrap`,
  animals: `ewure_goat eku_rat omo_adiye_chick`,
  farm: `ododo_flower koriko_grass`,
  weather: `otutu_cold ooru_heat ojo_rain afefe_wind ara_thunder`,
  town: `soobu_shop oko_oju_omi_boat`,
  school: `iroyin_news iwe_agberoyinjade_newspaper`,
  work: `ise_work ofin_law ase_authority pase_to_command ejo_case agbejoro_lawyer ijoba_government gbaradi_to_prepare igbaradi_preparation`,
  play: `ere_idaraya_sport`,
  grammar: `maa_will a_will lati_to_infinitive ran__first_half_of_help`,
};
// A recorded sentence has the topic of the entry it is filed under: the kit's category where that says enough, else this table of entry ids.
const CATEGORY = { animal: 'animals', food: 'food', body: 'body', people: 'family', number: 'num1', spatial: 'where', time: 'time', pronoun: 'pronouns', particle: 'grammar', action: 'actions', transfer: 'actions', object: 'home' };
const FILED = {
  greetings: 'ku_greetings aaro_morning', howare: 'pele_sorry o_se_thank_you daadaa_good', clothing: 'aso_cloth bata_shoe sokoto_pants fila_hat wo_o_wear_it ileke_beads abila_striped', health: 'oogun_medicine wa_drive ya_ready',
  town: 'moto_automobile oko_ayokele_car keke_bicycle alupupu_motorcycle oko_panapana_firetruck oja_market', school: 'gege_pencil kalamu_pen ile-iwe_school oruko_name ko_write ka_read oro_word esi_answer ko_recite olu-_non_productive_agent wo_you', play: 'boolu_ball isere_toy ere_game orin_song korin_sing jo_dance woran_watch o-_dot_nominalizing_prefix abi-_prefix',
  food: 'ebi_hunger n_is ti_have ebi_n_pa_e_you_hungry fowo_with_hand mu_omi_drink_water o_gbona_hot eyin_egg ile_idana_kitchen idana_cooking ro_soft fe_want ge_je_bite nu_handfeed pade_shut nisinyii_now', farm: 'ewe_leaf oko_farm eweko_vegetable igbo_forest ge_cut ile_land', animals: 'ekun_district abo_female bo_feed fo_jump',
  weather: 'ofuurufu_sky irawo_star osupa_moon ina_fire', home: 'ile_home yara_room yara_igbalejo_living_room baluwe_bathroom amohunmaworan_television asoromagbesi_radio ferese_window tabili_table owo_broom igbale_broom aago_clock agogo_bell ooya_comb ife_cup kokoro_key irori_pillow apo_bag apamowo_purse ikole_dustpan mo_clean pa_tight si_open fi_sile_leave_it woo_look igbe_feces oni-_owner',
  family: `omo_daadaa_good_child aburo_younger_sibling obinrin_woman iya_mother aburo_baba_obinrin_younger_paternal_aunt egbon_baba_obinrin_older_paternal_aunt aburo_iya_obinrin_younger_maternal_aunt egbon_iya_obinrin_older_maternal_aunt oko_husband okunrin_man aburo_baba_okunrin_younger_paternal_uncle egbon_baba_okunrin_older_paternal_uncle
    aburo_iya_okunrin_younger_maternal_uncle egbon_iya_okunrin_older_maternal_uncle omo_owo_baby oruko_omo_child_name aburo_lokunrin_younger_brother egbon_lokunrin_older_brother ife_love igbalejo_hospitality mo_i je_to_be mo_know`,
  body: 'ara_body rin_lara_tickle rin_tickle iran_sight riran_see iho_imu_nostril iho_eti_ear_canal iho_eyin_cavity', feelings: 'ma_sunkun_not_cry ma_se_bee_stop_that ma_not muse_gently rin_laugh erin_smile rerin-in_muse_smile dimo_hug dimora_hug fenuko_kiss',
  time: 'odun_year lodun_in_year lodun_yii_this_year lale_at_night lale_yii_tonight oni_today ola_tomorrow ana_yesterday ranti_remember isin_present', work: 'ran_lowo_help ran_shine pari_finish iwo_you eni_person ti_when to_enough',
  where: 'isale_bottom ninu_inside lori_atop si_toward oke_mountain loke_above soke_up soke_up_prep sori_atop sinu_into abe_under labe_under sabe_beneath nisale_bottom sisale_to_bottom ita_outside nita_outside sita_outside ibe_there nibe_there sibe_to_there nibi_here sibi_to_place nibeyen_right_there sibeyen_to_right_there isa_pit iho_hole u_himherit',
  grammar: 'to_when_it ba_conditional ko_meet e-_low_nominalizing_prefix', pronouns: 'yii_this eyi_this_thing_person emi_me ti_ownership temi_mine yen_that iyen_that_thing_person tie_yours a_we', describing: 'doti_dirty o_doti_dirty gbona_hot kekere_small ewa_beauty kelekele_gently kele_quietly yara_hurry e-_nominalizing_prefix',
  actions: `fun_mi_give_me so_o_nu_throw_away nu_u_cleanit dii_mu_hold jokoo_je_sit_still dide_nle_get_up fe_blow mu_wa_bring de_cover ya_draw fa_to_pull ri_see han_show fi_han_reveal ibu_a_fall subu_to_fall fowokan_touch dimu_hold ti_push gbe_put ta_splash duro_stop yi_swing fo_wash ro_think ma_fowo_kan_an_no_touch`,
  ideas: 'aye_world ogbon_wisdom ohun_voice ohun_thing', howmuch: 'o_ti_to_enough',
};
const FILED_OF = idTable(FILED);
// Asks the English could not settle, read by the agent who wrote this: "source/form in plain letters/first words of its English" and
// the entry or draft it is. Everything `--explain` calls "kept apart" is a different word, or is not known to be the same one.
const SENSE = {
  'script/ko_tope/the_usual_reply_to': 'ko_tope_youre_welcome', 'script/ku/the_greeting_word': 'ku_greetings', 'script/ni/is': 'ni_to_be', 'record/ni/it_is': 'ni_to_be', 'record/e/you': 'e_you', 'course/e/you': 'e_you', 'course/ni/it_is': 'ni_to_be', 'script/omo_mi/my_child': 'omo_mi_my_baby', 'script/abe/the_underneath': 'abe_under',
  'script/oko_ofuurufu/aeroplane': 'oko_ofuurufu_airplane', 'script/yo/to_take_off': 'yo_to_remove', 'script/eekanna/fingernail': 'eekanna_nail', 'script/akeru/porter': 'akeru_carries_loads', 'script/lu/a_part_as_the': 'lu_beat', 'script/nle/the_second_word_of': 'nle_on_ground',
  'script/nu_u/wipe_it': 'nu_u_cleanit', 'script/iyen/that_one': 'iyen_that_thing_person', 'script/eyi/this_one': 'eyi_this_thing_person', 'script/erin/a_laugh': 'erin_smile', 'script/olodumare/the_almighty': 'olodumare_supreme_being', 'script/sori/onto_the_head': 'sori_atop',
  'script/yoruba/yoruba': 'yoruba_yoruba', 'script/agbalagba/a_grown_up_elderly': 'agbalagba_elder', 'next/pa/hunger_is_on_somebody': 'pa_kill', 'next/dun/delicious': 'dun_to_be_sweet', 'next/owo/in_omo_owo_baby': 'owo_hand', 'next/isale/under': 'isale_bottom', 'next/lowo/second_half_of_help': 'lowo_from',
  'next/awon/makes_the_children_the': 'awon_plural', 'next/ya/be_well': 'ya_ready', 'next/ki/so_that_let_before': 'ki_marks_a_duty', 'next/a/how_to_construction': 'a_we', 'course/ta_ni/who_is_it': 'ta_ni_who_is', 'script/daadaa_ni/i_am_well': 'daadaa_ni_i_am_fine', 'script/ewu/shirt_top': 'ewu_dress', 'course/ewu/a_shirt_a_top': 'ewu_dress', 'script/agbara_osupa/power_from_the_moon': 'agbara_osupa_lunar_energy', 'drafts/fenuko/to_kiss': 'fenuko_kiss', 'record/le/upon': 'le_upon', 'gaps/le/upon': 'le_upon', 'gaps/je/is': 'je_to_be',
  'script/iya_iya/mother_s_mother': 'iya_iya_maternal_grandmother', 'course/iya_iya/mother_s_mother': 'iya_iya_maternal_grandmother', 'script/baba_iya/mother_s_father': 'baba_iya_maternal_grandfather', 'course/baba_iya/mother_s_father': 'baba_iya_maternal_grandfather',
  'script/iya_baba/father_s_mother': 'iya_baba_paternal_grandmother', 'course/iya_baba/father_s_mother': 'iya_baba_paternal_grandmother', 'script/baba_baba/father_s_father': 'baba_baba_paternal_grandfather', 'course/baba_baba/father_s_father': 'baba_baba_paternal_grandfather', 'queue/ni/have_to_in_ni': 'ni_to_have', 'sentences/dide_nle/rise_up_from_the': 'dide_nle_get_up',
};
const TOPIC_OF = idTable(ASSIGNED), MOVED_TO = idTable(MOVED);

// ---------------------------------------------------------------- text
const nfc = (s) => String(s ?? '').normalize('NFC').trim();
const norm = (s) => nfc(s).toLowerCase().replace(/\s+/g, ' ').replace(/[\s.!?…]+$/, '');
const letters = (s) => norm(s).normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '').normalize('NFC');           // other tone marks
const loose = (s) => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s'’-]/g, '');               // other dots, hyphens or spaces too
const clean = (s) => nfc(s).replace(/<[^>]+>/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\s+/g, ' ');
const STOP = new Set('a an the to be of in on at or and for with is it its this that by from as into one used after before verb word who what you your somebody someone something person thing form very get have has not'.split(' '));
const stem = (w) => w.replace(/(?:ing|ed|es|s|y)$/, '');
const core = (s) => clean(s).toLowerCase().split(/ — | \(|, as in | in ["“]/)[0].trim() || clean(s).toLowerCase();
const parts = (s) => core(s).split(/[;,:/]| or /).map((x) => x.replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:(?:to|be|a|an|the|your)\s+)+(?=\S)/, '')).filter(Boolean);
const tokens = (s) => parts(s).flatMap((p) => p.split(' ')).filter((w) => w.length > 2 && !STOP.has(w)).map(stem);
/** Do two pieces of English say the same thing? True, false, or null when one of them is empty. */
const sameEnglish = (a, b) => { if (!a || !b) return null; const p = new Set(parts(b)); if (parts(a).some((x) => p.has(x))) return true; const t = new Set(tokens(b)); return tokens(a).some((x) => t.has(x)); };
const words = (s) => norm(s).split(' ').length;
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const ascii = (s) => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const slug = (s) => core(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').split('_').slice(0, 4).join('_');

// ---------------------------------------------------------------- the dictionary and the kit
let dict;
try {
  const db = await openDictionary();
  try { dict = (await db.q('select word_id, display_text, definition, english_gloss, pos, entry_type from golden_record order by word_id')).map((r) => ({ id: r.word_id, form: nfc(r.display_text), english: clean(r.definition) || clean(r.english_gloss), alt: clean(r.english_gloss), pos: r.pos })); } finally { await db.end(); }
} catch (e) { console.error(`${scrub(e)}\nNothing was written: the list needs the dictionary, to know what is already in it.`); process.exit(1); }
const dictById = new Map(dict.map((d) => [d.id, d])), dictBy = new Map();
for (const d of dict) dictBy.set(norm(d.form), [...(dictBy.get(norm(d.form)) ?? []), d]);
const idEnglish = (id) => id.replace(/^[^_]*_/, '').replace(/_/g, ' ');
const isEntry = (d, english) => [d.english, d.alt, idEnglish(d.id)].map((g) => sameEnglish(english, g)).includes(true);
const kit = new Map(json(F.kit).words.map((w) => [w.id, w]));

// ---------------------------------------------------------------- every ask, one reader per source
const asks = [], noForm = [], setAside = { names: 0, sentenceForms: 0, joinedTyping: 0 };
const ask = (a) => { a.form = nfc(a.form); a.english = clean(a.english); asks.push(a); };
const NOT_WORDS = /clips of all|read with a clear pause|protocol|third voices/; // jobs for a recording session, not words
const none = (what, why, file, at) => NOT_WORDS.test(what) || noForm.push({ what: nfc(what), why: nfc(why), file, at });
const WHO = ['kit', 'dictionary', 'owner', 'Wiktionary', 'published source', 'nobody yet'];
const ticks = (s) => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const cells = (l) => l.split('|').slice(1, -1).map((c) => c.trim());
/** Every table row of a markdown file, with its line number, its section heading and its header cells. */
function tables(f) {
  const out = []; let section = '', head = null;
  linesOf(f).forEach((l, i, all) => {
    if (/^#+ /.test(l)) { section = l.replace(/^#+ /, ''); head = null; return; }
    if (!l.startsWith('|')) { head = null; return; }
    if (/^\|[\s:|-]+\|$/.test(l)) return;
    if (/^\|[\s:|-]+\|$/.test(all[i + 1] ?? '')) { head = cells(l); return; }
    out.push({ at: i + 1, section, head, c: cells(l) });
  });
  return out;
}

const anchor = (h) => h.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replace(/ /g, '-');
const linkFile = (c) => c.match(/\]\(([^)]+)\.md\)/)?.[1].split('/').pop(), noLinks = (c) => c.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
// the foundation sets: title, open questions, what to enter first, and which drafts are in each
const SETS = new Map(), STRENGTH = path.basename(fs.readdirSync(path.join(ROOT, 'plan/etymology-queue')).find((f) => f.normalize('NFD').replace(/[\u0300-\u036f]/g, '') === 'agbara.json') ?? 'none', '.json');
for (const r of tables(F.foundations)) { const file = r.section === 'Set by set' && linkFile(r.c[0]); if (file) SETS.set(nfc(file), { file: nfc(file), title: r.c[0].match(/\*\*(.+?)\*\*/)[1], questions: r.c.at(-1), queue: r.c[3], members: new Set() }); }
for (const r of tables(F.vetFirst)) { const x = r.section.startsWith('Foundations') && SETS.get(nfc(linkFile(r.c[0]) ?? '')); if (x) { x.first = r.c[2]; x.waits = r.c[3]; x.section = r.section; } }
const topicOfSet = new Map(Object.entries(SET_TOPIC).map(([f, t]) => [nfc(f), t]));
for (const [f, x] of SETS) { const t = topicOfSet.get(f); if (t === undefined) { console.error(`plan/foundations.md has a new set, ${f}: give it a topic in SET_TOPIC.`); process.exit(1); } if (t) TOPICS[t] = x.title;
  const whole = nfc(read(`plan/etymology-queue/${f}.md`)).split('## The whole set')[1]?.split('\n## ')[0] ?? ''; for (const m of whole.matchAll(/\*\*([^*]+)\*\* \(draft\)/g)) x.members.add(norm(m[1])); }
const top40 = [], ownerAsked = new Set();
for (const r of tables(F.vetFirst)) { const id = r.c.join(' ').match(/`([a-z0-9_-]+)`/)?.[1]; if (!id) continue; if (r.section === 'What unlocks the most' && /^\d+$/.test(r.c[0])) top40.push(id); if (r.section.startsWith('You asked for these') && r.head?.[0] === 'Draft') ownerAsked.add(id); }
const headingOf = (start) => linesOf(F.vetFirst).find((l) => l.startsWith(`## ${start}`))?.slice(3) ?? start;

// 1. the etymology drafts come first: each has an id and one sense
const drafts = json(F.drafts).drafts, formCount = new Map(); for (const d of drafts) formCount.set(norm(d.form), (formCount.get(norm(d.form)) ?? 0) + 1);
const networks = (d) => d.draftedIn.map((f) => nfc(path.basename(f, '.json')));
const setOf = (d) => networks(d).find((n) => SETS.has(n)) ?? [...SETS.values()].find((x) => x.members.has(norm(d.form)) && formCount.get(norm(d.form)) === 1)?.file ?? null;
for (const d of drafts) {
  const g = d.versions[0].golden_record ?? {}, from = g.display_text?.source ?? '', english = d.gloss ?? g.definition?.value ?? g.english_gloss?.value ?? '';
  const inSentence = d.sentences > 0, vouch = [];
  if (d.cites === 'Wiktionary') vouch.push(['Wiktionary', `entry ${d.wiktionaryEntry}`]);
  else if (d.class === 'WIKTIONARY') vouch.push(['Wiktionary', 'named in the draft, which does not cite an entry of its own']);
  if (d.class === 'PUBLISHED') vouch.push(['published source', 'named in the draft']);
  if (ownerAsked.has(d.id)) vouch.push(['owner', 'asked for this word']);
  if (inSentence) vouch.push(['dictionary', `written in ${d.sentences} recorded example sentence${d.sentences > 1 ? 's' : ''}`]);
  const piece = /^-|-$/.test(d.form) || g.only_in_derived_terms?.value === true || g.pos?.value === 'prefix';
  ask({ src: 'drafts', file: F.drafts, at: d.id, form: d.form, english, draft: d, vouch, spelling: d.spellingUnconfirmed ? nfc(from) : null, kind: piece ? 'piece' : g.entry_type?.value === 'phrase' || words(d.form) > 1 ? 'phrase' : 'word',
    unlocks: { sentences: d.sentences, drafts: d.draftsDependingInAll }, questions: d.disagreements.map((x) => `${x.about}: ${x.inOneLine}`) });
}

// 2. the recording script
const script = json(F.script), mdLine = new Map();
linesOf(F.scriptMd).forEach((l, i) => { const m = l.match(/^\|\s*(S\d-\d{3})\s*\|/); if (m && !mdLine.has(m[1])) mdLine.set(m[1], i + 1); });
const blockTitle = new Map(script.sessions.flatMap((s) => s.blocks.map((b) => [b.block, b.title])));
const KIND = { 'greeting + reply': 'greeting', 'whole sentence': 'sentence', phrase: 'phrase', word: 'word', 'context form': 'word' };
for (const l of script.lines) {
  const u = l.unlocks, vouch = [];
  if (l.status === 'kit spelling') vouch.push(['kit', 'copied from the kit']); else if (l.status === 'dictionary entry') vouch.push(['dictionary', `entry ${l.entryId}`]);
  for (const a of l.attestation) {
    if (/Wiktionary/.test(a)) vouch.push(['Wiktionary', a]); else if (/our own recorded example|recorded example of our own/.test(a)) vouch.push(['dictionary', a]);
    else if (/every word is a kit or dictionary/.test(a)) vouch.push(['dictionary', 'each word by itself; the whole is not in it']);
  }
  const unit = /^5\.I/.test(l.block) ? l.block.slice(2) : null, wanted = /Asked for by the owner/.test(l.note);
  if (wanted) vouch.push(['owner', 'asked for this word']);
  ask({ src: 'script', file: F.script, at: l.line, also: mdLine.has(l.line) ? `${F.scriptMd}:${mdLine.get(l.line)}` : null, form: l.text, english: l.meaning, entry: l.entryId, vouch, kind: words(l.text) > 1 && l.kind === 'context form' ? 'phrase' : KIND[l.kind],
    topic: BLOCK[l.block] ? [BLOCK[l.block], `recording script, block ${l.block}`] : unit && UNIT[unit] ? [UNIT[unit], `course unit ${unit}`] : null, block: `${l.block} ${blockTitle.get(l.block)}`, note: l.note,
    unlocks: { pages: u.answerPages, frames: u.sentenceFrames, compounds: u.compoundsCompleted.map((x) => x.word), games: [...new Set(u.prototypeClips.map((x) => x.split(':')[0]))], sentences: u.ownRecordedSentencesContainingIt }, score: l.unlockScore, held: l.alreadyHeldAsExample });
}
for (const x of script.notLinesYet) none(x.what, x.why, F.script, 'notLinesYet');
for (const x of script.draftSpellingsNotSeparateLines) ask({ src: 'script', file: F.script, at: `draftSpellingsNotSeparateLines`, form: x.draft, english: x.meaning, note: x.why, questions: /spell|write/.test(x.why) ? [`Two spellings: ${x.why}.`] : [], vouch: [], unlocks: {} });

// 3. the colour sheet that decision 2 of the script points to, and the forms the decision itself names
const colourQ = script.decisionsBeforeRecording.find((x) => /colour inventory/i.test(x.decision));
const LETTER = { W: ['Wiktionary', 'the colour sheet cites it'], YY: ['published source', 'Yorùbá Yé Mi, chapter 4'], UGA: ['published source', 'University of Georgia lesson; its tone marks are damaged'], DB: ['dictionary', 'a recorded example sentence'] };
const sheetVouch = (s) => Object.entries(LETTER).filter(([k]) => new RegExp(`(^|[^A-Za-z])${k}(?![A-Za-z])`).test(s)).map(([, v]) => v);
const colourRow = (form, english, r, sources, note) => ask({ src: 'colours', file: F.colours, at: r.at, form, english, vouch: sheetVouch(sources), topic: ['colours', 'the colour sheet'], note, unlocks: { games: ['colours'] } });
for (const r of tables(F.colours)) {
  if (r.section.startsWith('A. Teach now')) colourRow(ticks(r.c[0])[0], r.c[1], r, r.c[2]);
  if (r.section.startsWith('C. Described colours')) {
    // sources are split by ";" in step with the candidates; where the counts differ, the whole cell is kept as a note and nobody is named
    const cand = r.c[1].split(';').map((x) => x.trim()), src = r.c[2].split(';').map((x) => x.trim());
    cand.forEach((c, i) => ticks(c).forEach((form) => colourRow(form, r.c[0], r, cand.length === src.length ? src[i] : '', `Candidate for "${r.c[0]}". Sources in the sheet: ${r.c[2]}.${/label not read|labels not read/.test(c) ? ' The English label in Wiktionary was not read.' : ''}`)));
  }
}
linesOf(F.colours).forEach((l, i, all) => { if (/^\d\. With a noun/.test(l)) ticks(`${l} ${all[i + 1]}`).slice(0, 2).forEach((form) => ask({ src: 'colours', file: F.colours, at: i + 1, form, english: 'green cloth', vouch: [], topic: ['colours', 'the colour sheet'], note: 'One of two ways to put a described colour after a noun; the sheet asks which.', unlocks: { games: ['colours'] } })); });
if (colourQ) ticks(colourQ.detail).filter((f) => !/\//.test(f)).forEach((form) => ask({ src: 'script', file: F.script, at: `decision ${colourQ.n}`, form, english: '', topic: ['colours', `recording script, decision ${colourQ.n}`], vouch: [], unlocks: {} }));

// 4. the words of the recorded sentences that have no entry
const missing = json(F.sentences), exById = new Map(missing.sentences.map((s) => [s.exampleId.slice(0, 8), s]));
const example = (ids) => { const s = exById.get(ids?.[0]); return s ? { text: nfc(s.text), english: clean(s.english) } : null; };
const heard = (n) => ['dictionary', `written in ${n} recorded example sentence${n > 1 ? 's' : ''}`];
missing.missingWords.forEach((m) => {
  const wik = [...new Set((m.wiktionaryEntriesSpelledSo ?? []).map((w) => clean(w.gloss)).filter(Boolean))];
  ask({ src: 'missing', file: F.sentences, at: `missingWords ${m.form}`, form: m.form, english: m.senseFromEnglish ?? '', wik, vouch: [heard(m.sentences), ...(wik.length ? [['Wiktionary', 'has a word spelled so']] : [])], example: example(m.exampleIds), mark: m.kind === 'spelling question', unlocks: { sentences: m.sentences } });
});

const SENTENCE_FORMS = new Set(), dq = F.queue;
for (const r of tables(dq)) {
  const s = r.section, links = [...(r.c.at(-1) ?? '').matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]), n = Number(r.c[1]);
  if (s.startsWith('Sentence forms of')) { SENTENCE_FORMS.add(norm(r.c[0])); setAside.sentenceForms++; continue; }
  if (s.startsWith('The entry with this spelling is probably')) ask({ src: 'queue', file: dq, at: r.at, form: r.c[0], english: r.c[3], vouch: [heard(n)], unlocks: { sentences: n } });
  const two = s.startsWith('No entry at all, in two'), one = s.startsWith('No entry at all, in one'), marks = s.startsWith('No entry with this spelling');
  if (!two && !one && !marks) continue;
  const note = r.c.at(-1);
  if (/person's name|a name here/.test(note)) { setAside.names++; continue; }
  if (/two words: no space/.test(note)) { setAside.joinedTyping++; continue; }
  const quoted = note.match(/^"([^"]+)"/)?.[1], count = one ? 1 : n;
  const senses = (/^(\[[^\]]+\]\([^)]*\)[;\s]*)+$/.test(note) ? links : []).filter((x) => !/^(systems|its draft)$/.test(x) && x.toLowerCase() !== r.c[0].toLowerCase());
  for (const english of senses.length ? senses : [quoted ?? '']) ask({ src: 'queue', file: dq, at: r.at, form: r.c[0], english, mark: marks, note: marks || !senses.length ? note.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') : '', nearest: marks ? r.c[2] : null, vouch: [heard(count)], unlocks: { sentences: count } });
}
linesOf(dq).forEach((l, i) => { const m = l.match(/^With neither \(\d+\): (.*?)\.?$/); if (m) m[1].split(', ').forEach((form) => ask({ src: 'queue', file: dq, at: i + 1, form, english: '', vouch: [heard(1)], unlocks: { sentences: 1 } })); });

// 5. the ranked next words
const next = json(F.next), packsOf = new Map();
for (const p of next.packs) for (const m of p.members) packsOf.set(m.key, [...(packsOf.get(m.key) ?? []), p]);
for (const w of [...next.words, ...next.otherWordForms]) {
  const packs = packsOf.get(w.key) ?? [], t = packs.find((p) => PACK[p.id]);
  ask({ src: 'next', file: F.next, at: w.rank ? `rank ${w.rank}` : `otherWordForms ${w.key}`, form: w.form, english: w.gloss?.text ?? '', entry: w.id, known: w.status !== 'in neither', vouch: [heard(w.sentences)], topic: t ? [PACK[t.id], `next-words pack "${t.en}"`] : null,
    note: (w.needsSpeaker ?? []).join('; '), unlocks: { sentences: w.sentences, packs: packs.map((p) => p.en) } });
}

// 6. whole sentences and phrases proposed as entries
const filed = (id) => FILED_OF.has(id) ? [FILED_OF.get(id), 'assigned by this script'] : CATEGORY[kit.get(id)?.category] ? [CATEGORY[kit.get(id).category], `kit category of ${id}, the entry it is filed under`] : null;
missing.sentences.forEach((s) => {
  ask({ src: 'sentences', file: F.sentences, at: `example ${s.exampleId.slice(0, 8)}`, form: s.text, english: s.english, kind: s.kind === 'sentence' ? 'sentence' : 'phrase', single: s.kind === 'single term', entry: s.filedUnder, whole: true, vouch: [['dictionary', 'a recorded example sentence']], held: true,
    topic: filed(s.filedUnder), ready: s.status, waits: [...(s.waitsForDrafts ?? []), ...(s.blockedBy ?? [])], questions: (s.doubts ?? []).map((d) => d.question), unlocks: {} });
});

// 7. The Yard
for (const r of tables(F.yard)) {
  if (r.section.startsWith('A pair players try')) { none(r.c[1], `Players join ${r.c[0].replace(/"([^"]*)"/g, '“$1”')}`, F.yard, r.at); continue; }
  const said = r.section.startsWith('Already said by you');
  ask({ src: 'yard', file: F.yard, at: r.at, form: r.c[0], english: r.c[1], vouch: said ? [['owner', 'confirmed it']] : [], note: said ? r.c[2] : 'A guess put together from dictionary words.', kind: words(r.c[0]) > 1 ? 'phrase' : 'word', unlocks: { games: ['The Yard'] }, topic: r.section === 'Little ones' ? ['animals', 'The Yard, "Little ones"'] : null });
}

// 8. words waiting in the curriculum
const { COMING } = await import(pathToFileURL(path.join(ROOT, F.coming)));
const comingLine = (id) => linesOf(F.coming).findIndex((l) => l.includes(`line: '${id}'`)) + 1;
for (const c of COMING) { const l = script.lines.find((x) => x.line === c.line); if (l) ask({ src: 'coming', file: F.coming, at: comingLine(c.line), form: l.text, english: l.meaning, of: c.line, vouch: [], topic: PACK[c.packs.at(-1)] ? [PACK[c.packs.at(-1)], `curriculum pack "${c.packs.at(-1)}"`] : null, unlocks: { packs: c.packs } }); }

// 9. what the games want recorded: only the lines that say the word has no entry
{ let hand = false; // the lists added by hand put one or more words, each with its English in brackets, in bold
  linesOf(F.record).forEach((l, i) => {
    if (/^## /.test(l)) hand = /^## Added by hand/.test(l);
    const waits = /needs a dictionary entry first|not in the dictionary yet/.test(l) && l.match(/^- (.+?) \((.*?)(?:, tier (\d))?\)? — (?:needs a|not in)/), found = waits ? [[0, waits[1], waits[2]]] : hand && l.startsWith('- ') ? [...l.matchAll(/\*\*(.+?)\*\*/g)].flatMap((b) => [...b[1].matchAll(/(?:^|, )(.+?) \(([^)]*)\)/g)]) : [];
    for (const m of found) ask({ src: 'record', file: F.record, at: i + 1, form: m[1], english: m[2].replace(/`$/, ''), vouch: [], unlocks: {} });
  }); }

// 10. the gaps report: forms asked for in the sections that begin "Wanted", and what has no written form
for (const r of tables(F.gaps)) {
  if (!/^\d+\. Wanted/.test(r.section)) continue;
  const cell = r.c[0].replace(/\*\*/g, ''), forms = ticks(cell); if (!forms.length) { none(cell, r.c[1], F.gaps, r.at); continue; }
  const after = cell.split(/`[^`]+`/).slice(1).map((x) => x.replace(/^[\s,]+(and\s+)?|[\s,]+(and)?\s*$/g, '')), list = after.at(-1).split(/,\s*/), zip = forms.length > 1 && !after.slice(0, -1).some(Boolean);
  if (/syllable by syllable/.test(cell)) continue;
  const known = after.map((x) => x.replace(/,? again$/, ''));
  forms.forEach((form, i) => ask({ src: 'gaps', file: F.gaps, at: r.at, form, english: zip ? (list.length === forms.length ? list[i] : '') : known[i], vouch: [], unlocks: { games: /trail/.test(r.section) ? [`word trail ${r.section.match(/"([^"]+)"/)?.[0] ?? ''}`] : [] } }));
}
{ let on = false; linesOf(F.gaps).forEach((l, i) => { if (/^## /.test(l)) on = /^## 4\. /.test(l); if (on && /^\*\*/.test(l)) l.replace(/^\*\*.*?\*\*\s*/, '').replace(/\.$/, '').split(/[;] |, (?=[a-z]+ [a-z]+ \()/).forEach((x) => none(x.replace(/\s*\(\d+\)/g, ''), 'No written form in the repo; the number of its page is in the report.', F.gaps, i + 1)); }); }

// 11. the course draft: what it teaches that has no word id
{ const all = linesOf(F.course); let from = 0;
  for (const u of json(F.course)) for (const it of u.items) {
    const at = all.findIndex((l, i) => i >= from && l.includes(`"yo": ${JSON.stringify(it.yo)}`)); if (at >= 0) from = at + 1;
    if (it.wordIds.length) continue;
    ask({ src: 'course', file: F.course, at: at + 1 || `${u.unit}`, form: it.yo, english: it.en, vouch: [], topic: UNIT[u.unit] ? [UNIT[u.unit], `course unit ${u.unit}`] : null, unlocks: { units: [u.unit] } });
  } }

// 12. what the foundations report found in no list at all
linesOf(F.foundations).forEach((l, i) => { const m = l.match(/^- \*\*Four things have no written form in any document we hold:\*\* (.+?)\. /); if (m) none(m[1], 'Only a speaker can supply them.', F.foundations, i + 1); });
{ let on = ''; linesOf(F.foundations).forEach((l, i) => {
    if (/^## /.test(l)) on = /^## Discussed as foundational/.test(l) ? 'written' : ''; else if (on && /^(Named as not ready|On the recording script, but)/.test(l)) on = ''; // both repeat what the script and the gaps report say
    if (!on || !l.startsWith('- ')) return; const text = l.slice(2).replace(/\s*\([^)]*\)/g, '').replace(/\.$/, ''); if (!/\*\*/.test(text)) return text.split('; ').filter((x) => !noForm.some((n) => tokens(x).every((t) => tokens(n.what).includes(t)))).forEach((x) => none(x, 'Discussed as foundational; no form written in any document.', F.foundations, i + 1));
    let english = ''; const bits = text.split(/\*\*([^*]+)\*\*/); for (let k = 1; k < bits.length; k += 2) { const lead = bits[k - 1].replace(/^[\s,]*(and\s+)?(the\s+)?/i, '').replace(/[\s,]*(as|and)?\s*$/, ''); if (lead) english = lead.match(/"([^",]+),?"/)?.[1] ?? lead.replace(/s$/, ''); ask({ src: 'foundations', file: F.foundations, at: i + 1, form: bits[k], english, vouch: [], unlocks: {} }); } }); }
// 'Two "missing" forms that were not missing': the report found them, so they leave the list of what nobody has written
const FOUND = /^Counting 6 to 9|^13, 14, 17|^everyday month names/, foundNow = noForm.filter((n) => FOUND.test(n.what) && read(F.foundations).includes('"missing" forms that were not missing')); for (const n of foundNow) noForm.splice(noForm.indexOf(n), 1);

// ---------------------------------------------------------------- one row per wanted entry
const rows = [], byForm = new Map(), there = new Map(), guesses = [], here = (a) => `${a.src}:${a.at}`, name = (a) => `${a.src}/${ascii(a.form)}/${slug(a.english)}`;
const add = (row, a) => { row.asks.push(a); return row; };
const start = (a) => { const row = { asks: [a] }; rows.push(row); byForm.set(norm(a.form), [...(byForm.get(norm(a.form)) ?? []), row]); return row; };
const already = (d, a) => there.set(d.id, [...(there.get(d.id) ?? []), a]);
/** Of the words spelled so, the one whose first English fits best; the row's later English counts only when no first one does. */
const pick = (cands, english) => { const p = parts(english)[0]; return cands.find((r) => parts(r.asks[0].english)[0] === p) ?? cands.find((r) => sameEnglish(english, r.asks[0].english)) ?? cands.find((r) => rowIs(r, english)); };
const rowIs = (row, english) => row.asks.map((x) => sameEnglish(english, x.english)).includes(true);
// asks that state a sense go first, those with no English last, so that they find a row to join
const settle = (a) => {
  const key = norm(a.form), inDict = dictBy.get(key) ?? [], cands = byForm.get(key) ?? [], said = SENSE[name(a)];
  if (said) { if (dictById.has(said)) return already(dictById.get(said), a); const r = cands.find((x) => x.asks[0].draft?.id === said || name(x.asks[0]) === said); if (r) return add(r, a); guesses.push(`the decision for ${name(a)} names ${said}, which is gone`); }
  if (a.single && dictById.has(a.entry)) return already(dictById.get(a.entry), a);
  if (a.known && dictById.has(a.entry)) return already(dictById.get(a.entry), a);
  if (!a.draft && SENTENCE_FORMS.has(key) && !cands.some((r) => rowIs(r, a.english)) && !inDict.some((d) => isEntry(d, a.english))) { setAside.asSentenceForm = (setAside.asSentenceForm ?? 0) + 1; return null; }
  if (words(a.form) > 2) { if (inDict.length) return already(inDict[0], a); if (cands.length) return add(cands[0], a); return start(a); }
  if (!a.draft) { const d = inDict.find((x) => isEntry(x, a.english)); const r = pick(cands, a.english); if (r && !(d && a.entry === d.id)) return add(r, a); if (d) return already(d, a); }
  if (a.draft) return start(a);
  if (!a.english && a.src === 'next') { if (inDict.length) return already(inDict[0], a); if (cands.length !== 1) { setAside.noSense = (setAside.noSense ?? 0) + 1; return null; } }
  if (!a.english) {
    if (cands.length === 1 && !inDict.length) return add(cands[0], a);
    if (inDict.length === 1 && !cands.length) { guesses.push(`${here(a)} ${a.form}: no English; taken as the entry ${inDict[0].id}`); return already(inDict[0], a); }
    if (cands.length) { guesses.push(`${here(a)} ${a.form}: no English, and more than one word has this spelling: ${[...cands.map((r) => r.asks[0].draft?.id ?? r.asks[0].english), ...inDict.map((d) => d.id)].join(' | ')}`); a.unsure = true; return add(cands[0], a); }
  }
  if (cands.length || inDict.length) guesses.push(`${here(a)} ${a.form} "${a.english}": same spelling as ${[...cands.map((r) => `${r.asks[0].draft?.id ?? here(r.asks[0])} "${r.asks[0].english}"`), ...inDict.map((d) => `ENTRY ${d.id} "${d.english || idEnglish(d.id)}"`)].join(' | ')}; kept apart`);
  return start(a);
};
const ORDER = ['drafts', 'script', 'colours', 'coming', 'missing', 'next', 'yard', 'record', 'gaps', 'course', 'foundations', 'queue', 'sentences'];
[...asks.keys()].sort((x, y) => (!!asks[y].english - !!asks[x].english) || ORDER.indexOf(asks[x].src) - ORDER.indexOf(asks[y].src) || x - y).forEach((i) => settle(asks[i]));

// ---------------------------------------------------------------- fill the rows in
const uniq = (l) => [...new Set(l.filter(Boolean))], RANK = ['greeting', 'sentence', 'piece', 'phrase', 'word'], used = new Map();
const list = rows.map((r) => {
  const as = r.asks, d = as.find((a) => a.draft)?.draft, first = as.find((a) => a.draft) ?? as[0], wik = uniq(as.flatMap((a) => a.wik ?? []));
  const english = as.find((a) => a.english)?.english ?? '', guess = english || wik.slice(0, 3).join('; ');
  let id = d?.id ?? `${ascii(first.form).slice(0, 48)}${words(first.form) < 3 && guess ? `__${slug(guess)}` : ''}`; const n = (used.get(id) ?? 0) + 1; used.set(id, n); if (n > 1) id += `_${n}`;
  const kind = (first.draft && first.kind !== 'phrase' && !as.some((a) => a.kind === 'greeting') ? first.kind : null) ?? RANK.find((k) => as.some((a) => a.kind === k)) ?? (/[.?!]$/.test(first.form) ? 'sentence' : words(first.form) > 1 ? 'phrase' : 'word');
  const vouch = uniq(as.flatMap((a) => a.vouch).filter((v) => !/^entry (?!en-)/.test(v[1])).map((v) => v.join('\u0001'))).map((v) => v.split('\u0001')).sort((a, b) => WHO.indexOf(a[0]) - WHO.indexOf(b[0]));
  const u = {}; for (const k of ['pages', 'games', 'frames', 'packs', 'compounds', 'units']) { const v = uniq(as.flatMap((a) => a.unlocks[k] ?? [])).sort(cmp); if (v.length) u[k] = v; }
  const max = (k) => Math.max(0, ...as.map((a) => a.unlocks[k] ?? 0)); if (max('sentences')) u.sentences = max('sentences'); if (max('drafts')) u.drafts = max('drafts');
  const total = Object.values(u).reduce((s, v) => s + (Array.isArray(v) ? v.length : v), 0);
  // a source's own topic, then this script's table, then the course unit, whose units mix topics, then the entry a sentence is filed under
  const own = (srcs) => srcs.map((s) => as.find((a) => a.src === s && a.topic)?.topic).find(Boolean), mine = TOPIC_OF.get(id) && [TOPIC_OF.get(id), 'assigned by this script'], fromUnit = as.find((a) => a.topic && /^course unit/.test(a.topic[1]))?.topic;
  const block = as.find((a) => a.src === 'script' && a.topic && !/^course unit/.test(a.topic[1]))?.topic, set = d ? setOf(d) : null, inSet = set && topicOfSet.get(set) && [topicOfSet.get(set), `foundation set ${set}`], moved = MOVED_TO.get(id) && [MOVED_TO.get(id), 'assigned by this script'], strong = d && networks(d).includes(nfc(STRENGTH)) ? ['strength', 'the network of a word the owner asked for'] : null;
  const [topic, topicFrom] = moved ?? inSet ?? strong ?? block ?? own(['colours', 'coming', 'next', 'yard']) ?? mine ?? fromUnit ?? own(['sentences']) ?? ['other', 'nobody has sorted it'];
  const ex = as.find((a) => a.example)?.example, whole = as.find((a) => a.whole);
  return {
    id, form: first.form, english: english || null, ...(!english && wik.length ? { englishGuess: wik.join('; '), englishGuessFrom: 'Wiktionary words spelled so; which one is meant is not settled' } : {}), kind, topic, topicFrom, ...(set ? { foundationSet: SETS.get(set).title } : {}),
    vouchedBy: vouch[0]?.[0] ?? 'nobody yet', vouchedHow: vouch.map(([who, how]) => ({ who, how })), unlocks: u, unlocksTotal: total, scriptScore: Math.max(0, ...as.map((a) => a.score ?? 0)),
    draft: d ? { id: d.id, file: d.draftedIn?.[0] ?? null, parts: d.parts.map((p) => ({ form: nfc(p.form), entry: p.word_id ?? null, state: p.state ?? null })) } : null,
    recording: as.some((a) => a.held) ? 'whole, as an example sentence' : u.sentences ? `only inside ${u.sentences} recorded sentence${u.sentences > 1 ? 's' : ''}` : 'none',
    ...(ex ? { example: ex } : {}), ...(whole ? { ready: whole.ready, waitsFor: whole.waits } : {}),
    questions: uniq([...as.flatMap((a) => a.questions ?? []), ...as.map((a) => a.spelling && `Spelling: ${a.spelling}`), as.some((a) => a.unsure) && 'One source gives no English, so which word it means is not certain.']),
    notes: uniq(as.map((a) => a.note)),
    sources: as.map((a) => ({ file: a.file, at: a.at, ...(a.also ? { also: a.also } : {}), form: a.form, ...(a.english ? { english: a.english } : {}) })),
  };
});
list.forEach((r, i) => { rows[i].out = r; });

// ---------------------------------------------------------------- the same letters with other marks, and the same English
const pairs = [], PRONOUN = /him_?her|^e_his$/; // the forms of "him, her, it" change with the verb's tone by rule: one question, not one per pair
{ const all = [...list.map((r) => ({ row: r, id: r.id, form: r.form, english: r.english ?? r.englishGuess ?? '' })), ...dict.map((d) => ({ entry: d, id: d.id, form: d.form, english: d.english || idEnglish(d.id) }))], groups = new Map();
  for (const x of all) { const k = loose(x.form); if (k) groups.set(k, [...(groups.get(k) ?? []), x]); }
  for (const g of groups.values()) for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
    const [a, b] = [g[i], g[j]]; if (!a.row || norm(a.form) === norm(b.form)) continue;
    const how = letters(a.form) === letters(b.form) ? 'tone marks' : 'underdots, hyphens or spaces'; if (how !== 'tone marks' && Math.min(loose(a.form).length, 9) < 3) continue;
    const same = sameEnglish(a.english, b.english) || (b.entry && isEntry(b.entry, a.english)), whole = words(a.form) > 2 && words(b.form) > 2, empty = (x) => !x.english, marked = b.entry && rows[list.indexOf(a.row)].asks.some((x) => x.mark) && !a.row.english, blank = how === 'tone marks' && (empty(a) || empty(b) || marked);
    pairs.push({ a: a.id, aForm: a.form, aEnglish: a.english, b: b.id, bForm: b.form, bEnglish: b.english, inDictionary: !!b.entry, differIn: how, chain: PRONOUN.test(a.id) && PRONOUN.test(b.id), question: !!(same || whole || blank) && !(PRONOUN.test(a.id) && PRONOUN.test(b.id)) });
  } }
// nearly the same letters and the same English as an entry (one letter more or fewer), for rows nobody has drafted
const near = (a, b) => { if (a === b || Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false; let i = 0; while (a[i] === b[i] && i < a.length) i++; const [x, y] = [a.slice(i), b.slice(i)]; return x.slice(1) === y || x === y.slice(1); };
for (const r of list) if (!r.draft && words(r.form) < 3) for (const d of dict) if (words(d.form) === words(r.form)) { const e = r.english ?? r.englishGuess; if (near(loose(r.form), loose(d.form)) && sameEnglish(e, d.english)) pairs.push({ a: r.id, aForm: r.form, aEnglish: e, b: d.id, bForm: d.form, bEnglish: d.english, inDictionary: true, differIn: 'one letter', question: true }); }
for (const r of list) if (!r.draft && words(r.form) < 3) for (const d of list) if (d.draft && words(d.form) === words(r.form) && near(loose(r.form), loose(d.form)) && sameEnglish(r.english ?? r.englishGuess, d.english)) pairs.push({ a: r.id, aForm: r.form, aEnglish: r.english ?? r.englishGuess, b: d.id, bForm: d.form, bEnglish: d.english, inDictionary: false, differIn: 'one letter', question: true });
const questions = pairs.filter((p) => p.question).sort((x, y) => cmp(y.inDictionary, x.inDictionary) || cmp(x.a, y.a) || cmp(x.b, y.b)), tonePairs = pairs.length - questions.length;
for (const q of questions) {
  const say = (form, inDict) => `${q.differIn === 'one letter' ? 'One letter away from' : 'Same letters as'} ${form}${inDict ? ', which is in the dictionary' : ', also on this list'}. One word, or two?`, a = list.find((r) => r.id === q.a), b = list.find((r) => r.id === q.b);
  a.questions.push(say(q.bForm, q.inDictionary)); if (q.inDictionary) a.maybeEntry = [...(a.maybeEntry ?? []), q.b]; if (b) b.questions.push(say(q.aForm, false));
}
for (const [i, r] of rows.entries()) if (r.asks.some((a) => a.mark) && !list[i].questions.length && !list[i].draft) list[i].questions.push('The sentence lists ask whether this is a slip for a word that is already there.');
// where sources write one row in two ways that the match ignores (a capital, a closing mark), keep them in sight
for (const r of list) { const w = uniq(r.sources.map((s) => s.form)); if (w.length > 1) r.writtenAs = w; }

if (EXPLAIN) {
  console.log(`## could not be decided by the English (${guesses.length})\n${guesses.join('\n')}`);
  console.log(`\n## not sorted (${list.filter((r) => r.topic === 'other').length})\n${list.filter((r) => r.topic === 'other').map((r) => `${r.id} | ${r.form} | ${(r.english ?? r.englishGuess ?? '').slice(0, 60)} | ${r.kind}`).join('\n')}`);
  console.log(`\n## questions (${questions.length})\n${questions.map((q) => `${q.a}=${q.b} | ${q.aForm} "${q.aEnglish.slice(0, 40)}" / ${q.bForm} "${q.bEnglish.slice(0, 40)}"${q.inDictionary ? ' ENTRY' : ''} (${q.differIn})`).join('\n')}`);
  console.log(`\n## topic from a course unit\n${list.filter((r) => /^course unit/.test(r.topicFrom)).map((r) => `${r.topic} | ${r.id}`).join('\n')}`);
  console.log(`\n## drafts with the form and English of an entry\n${drafts.flatMap((d) => (dictBy.get(norm(d.form)) ?? []).filter((e) => isEntry(e, d.gloss ?? '')).map((e) => `${d.id} "${d.gloss}" | ${e.id} "${e.english}"`)).join('\n')}`);
  console.log(`\n## joined\n${list.filter((r) => uniq(r.sources.map((s) => s.english)).length > 1).map((r) => `${r.id}: ${uniq(r.sources.map((s) => `${s.english}`)).join(' | ')}`).join('\n')}`);
  console.log(`\n## already there\n${[...there].map(([id, as]) => `${id} "${(dictById.get(id).english || '').slice(0, 60)}": ${uniq(as.map((a) => a.english)).join(' | ')}`).join('\n')}`);
  console.log(`\n## no form\n${noForm.map((n) => `${n.at}: ${n.what}`).join('\n')}\n${JSON.stringify(setAside)}`);
  const stale = [...TOPIC_OF.keys(), ...MOVED_TO.keys()].filter((id) => !list.some((r) => r.id === id)); console.log(`\n## table ids another rule decides\n${list.filter((r) => TOPIC_OF.has(r.id) && !/assigned/.test(r.topicFrom)).map((r) => r.id).join(' ')}`); console.log(`\n## topic ids with no row (${stale.length})\n${stale.join(' ')}`);
  process.exit(0);
}
// ---------------------------------------------------------------- what the sources have out of date or crossed
const crossed = [], late = [];
for (const a of asks) {
  if (a.src === 'script' && a.entry && ![...there].some(([id, as]) => id === a.entry && as.includes(a))) { const to = [...there].find(([, as]) => as.includes(a))?.[0] ?? rows.find((r) => r.asks.includes(a))?.out.id; crossed.push({ file: a.file, at: a.at, form: a.form, english: a.english, saysEntry: a.entry, whichIs: dictById.get(a.entry)?.english ?? 'not in the dictionary', fits: to ?? null }); }
}
for (const [id, as] of there) { const missed = as.filter((a) => a.english).filter((a) => (a.src === 'script' && !a.entry && /^S/.test(a.at)) || a.src === 'record' || a.src === 'course' || (a.src === 'next' && !a.known)); if (missed.length) late.push({ entry: id, form: dictById.get(id).form, english: dictById.get(id).english || idEnglish(id), stillAskedForIn: missed.map((a) => `${a.file} ${a.at}`) }); }
late.sort((x, y) => cmp(x.entry, y.entry));

// ---------------------------------------------------------------- checks: stop rather than write a list that is wrong
const problems = [];
for (const r of list) {
  if (!r.sources.length || r.sources.some((s) => !s.file || !s.at)) problems.push(`${r.id}: no source line`);
  if (r.sources.some((s) => norm(s.form) !== norm(r.form))) problems.push(`${r.id}: holds a differently spelled form`);
  if (!r.draft && r.english) for (const d of dictBy.get(norm(r.form)) ?? []) if (isEntry(d, r.english)) problems.push(`${r.id}: already the entry ${d.id}`);
}
if (new Set(list.map((r) => r.id)).size !== list.length) problems.push('two rows share an id');
if (problems.length) { console.error(`Nothing was written:\n${problems.join('\n')}`); process.exit(1); }

// ---------------------------------------------------------------- write
const count = (l, f) => { const m = {}; for (const x of l) m[f(x)] = (m[f(x)] ?? 0) + 1; return Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1] || cmp(a[0], b[0]))); };
list.sort((a, b) => Object.keys(TOPICS).indexOf(a.topic) - Object.keys(TOPICS).indexOf(b.topic) || b.unlocksTotal - a.unlocksTotal || b.scriptScore - a.scriptScore || cmp(a.id, b.id));
const isSentence = (r) => r.kind === 'sentence', topicCounts = Object.keys(TOPICS).map((t) => { const g = list.filter((r) => r.topic === t); return { topic: t, title: TOPICS[t], wanted: g.length, wordsAndPhrases: g.filter((r) => !isSentence(r)).length, sentences: g.filter(isSentence).length, drafted: g.filter((r) => r.draft).length, assignedHere: g.filter((r) => /assigned/.test(r.topicFrom)).length }; }).filter((t) => t.wanted).sort((a, b) => b.wanted - a.wanted || cmp(a.title, b.title));
const thereIds = [...there.keys()].sort(cmp), counts = { wanted: list.length, byKind: count(list, (r) => r.kind), byWhoVouches: count(list, (r) => r.vouchedBy), withDraft: list.filter((r) => r.draft).length, perhapsAnEntryUnderAnotherSpelling: list.filter((r) => r.maybeEntry && !r.draft).length, askedForButAlreadyInTheDictionary: there.size, questions: questions.length, noWrittenForm: noForm.length,
  leftOut: { sentenceFormsOfAWord: SENTENCE_FORMS.size, personsNames: setAside.names, typingSlips: setAside.joinedTyping, sharedSpellingWithNoEnglish: setAside.noSense ?? 0 } };
fs.writeFileSync(path.join(ROOT, JSON_OUT), `${JSON.stringify({ about: 'Everything we want to add to the dictionary, merged from every list that names it. Generated by tools/kit/wanted.mjs: change the sources, not this file.', rebuild: 'node tools/kit/wanted.mjs', builtFrom: Object.values(F), counts, topics: topicCounts, questions, sameLettersDifferentEnglish: pairs.filter((p) => !p.question), wrongEntryInTheScript: crossed, alreadyInTheDictionaryButStillAskedFor: late, noWrittenForm: noForm, alreadyThere: thereIds, wanted: list }, null, 1)}\n`);

const SHORT = { [F.script]: 'script', [F.drafts]: 'draft', [F.queue]: 'queue', [F.next]: 'next', [F.sentences]: 'sentences', [F.yard]: 'yard', [F.coming]: 'coming', [F.record]: 'record-next', [F.gaps]: 'gaps', [F.course]: 'course', [F.colours]: 'colour sheet', [F.foundations]: 'foundations' };
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' '), row = (...c) => `| ${c.map(cell).join(' | ')} |`, head = (...c) => `${row(...c)}\n|${c.map(() => '---').join('|')}|`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const unlocks = (u) => [u.sentences && plural(u.sentences, 'sentence'), u.drafts && plural(u.drafts, 'draft'), u.pages && `page: ${u.pages.join(', ')}`, u.games && `game: ${u.games.join(', ')}`, u.frames && plural(u.frames.length, 'sentence pattern'), u.packs && `pack: ${u.packs.join(', ')}`, u.compounds && plural(u.compounds.length, 'longer word'), u.units && `course ${u.units.join(', ')}`].filter(Boolean).join('; ');
const asked = (r) => uniq(r.sources.map((s) => (s.file === F.drafts ? null : `${SHORT[s.file]} ${typeof s.at === 'number' ? `line ${s.at}` : s.at.replace(/^(missingWords|otherWordForms) .*$/, '$1').replace('draftSpellingsNotSeparateLines', 'other spellings')}`))).join('; ') || 'the drafts only';
const english = (r) => r.english ? core(r.english) === r.english.toLowerCase() || r.english.length < 70 ? r.english : `${r.english.slice(0, 67)}…` : r.englishGuess ? `perhaps: ${r.englishGuess.length > 70 ? `${r.englishGuess.slice(0, 67)}…` : r.englishGuess}` : r.example ? `no English yet; in “${r.example.text}” (${r.example.english})` : 'no English yet';
const mark = (r) => `${r.form}${r.questions.length ? ' **?**' : ''}`, topicMark = (r) => /assigned/.test(r.topicFrom) ? ' °' : '';
const o = [];
o.push('# What we want to add to the dictionary', '', `Generated by \`tools/kit/wanted.mjs\`. Do not edit it: change the lists it reads, then run \`node tools/kit/wanted.mjs\`. Every field is in [dictionary-wanted.json](dictionary-wanted.json).`, '',
  `**${list.length} entries wanted:** ${list.filter((r) => !isSentence(r)).length} words, phrases, greetings and pieces, and ${list.filter(isSentence).length} whole sentences. ${counts.withDraft} already have a draft with its parts. ${there.size} more entries that some list asks for are in the dictionary already, so they are left out.`, '',
  'Every Yorùbá form is copied as its source writes it. Nobody has checked the ones marked "nobody yet".', '');
o.push('## By topic', '', head('Topic', 'Wanted', 'Words and phrases', 'Sentences', 'With a draft'), ...topicCounts.map((t) => row(`[${t.title}](#${t.title.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-')})`, t.wanted, t.wordsAndPhrases, t.sentences, t.drafted)), row('**All**', list.length, list.filter((r) => !isSentence(r)).length, list.filter(isSentence).length, counts.withDraft), '');
o.push('## By who vouches for the form', '', head('Who', 'Entries', 'What it means'), ...Object.entries({ kit: 'copied from the kit', dictionary: 'not an entry, but written in a recorded example sentence, or made only of words that are entries', owner: 'you said or confirmed it', Wiktionary: 'Wiktionary has the word spelled so', 'published source': 'a dictionary, textbook or lesson named in the source; some of these print no tone marks', 'nobody yet': 'only an agent or a draft course wrote it' }).filter(([w]) => counts.byWhoVouches[w]).map(([w, m]) => row(w, counts.byWhoVouches[w], m)), '', 'Each entry is counted once, under the first of these that applies. The JSON lists them all.', '');
o.push('## Questions for you: nearly the same spelling', '', `${questions.length} pairs. The two forms have the same letters (or all but one), and either their English agrees or one has no English to compare. Nothing was merged. ${pairs.length - questions.length} more pairs have the same letters and clearly different English, or are forms of "him, her, it" that change with the verb by rule; they are in the JSON.`, '', head('Wanted', 'English', 'The other form', 'English', 'Where the other is', 'They differ in'), ...questions.map((q) => row(q.aForm, q.aEnglish || '–', q.bForm, q.bEnglish || '–', q.inDictionary ? 'in the dictionary' : 'on this list', q.differIn)), '');
o.push('## How to read the tables', '', '- **?** after a form: there is an open question about it, in the JSON under `questions`.', '- **°** after the English: no list gave a topic, so this script\'s author chose it.', '- **Unlocks**: what names the word or would use it. The most-unlocking come first in each topic, by a plain count of those things.', '- **Draft**: its parts are written out in `plan/etymology-queue/` or `plan/etymology-pilot/`, waiting for you to vet.', `- **Asked for by**: ${Object.entries(SHORT).filter(([f]) => f !== F.drafts).map(([f, n]) => `${n} = \`${f}\``).join('; ')}.`, '- No list shows a recording of its own for any wanted word. "In sentences" means people can hear it inside a recorded sentence.', '');
for (const t of Object.keys(TOPICS)) {
  const g = list.filter((r) => r.topic === t); if (!g.length) continue;
  o.push(`## ${TOPICS[t]}`, '');
  const x = [...SETS.values()].find((y) => topicOfSet.get(y.file) === t), here40 = top40.map((id) => g.find((r) => r.id === id)).filter(Boolean), things = [...SETS.values()].find((y) => topicOfSet.get(y.file) === null), vet = (start, label) => `[${label}](etymology-queue/vet-first.md#${anchor(headingOf(start))})`;
  if (x) { const inIt = drafts.filter((d) => networks(d).includes(x.file)), away = inIt.map((d) => list.find((r) => r.id === d.id)).filter((r) => r && r.topic !== t); o.push(`**Enter first** (${vet('Foundations', 'vet-first')}): ${noLinks(x.first ?? 'not listed')}. **Waits:** ${noLinks(x.waits ?? '–')}. **Open questions:** ${x.questions}.`, '', `Foundation set [${x.file}](etymology-queue/${encodeURI(x.file)}.md), ${inIt.length} drafts${away.length ? `; ${away.map((r) => `${r.form} is under ${TOPICS[r.topic]}`).join(', ')}` : ''}. See [foundations.md](foundations.md).`, ''); }
  else { const early = (things?.first ?? '').split(/, /).filter((f) => g.some((r) => r.draft && norm(r.form) === norm(f) && r.foundationSet === things.title)); if (early.length) o.push(`**Enter first** (${vet('Foundations', 'vet-first')}, "${things.title}"): ${early.join(', ')}.`, ''); if (t === 'strength') o.push(`**Enter first:** the table "agbára, in the order that opens the trail" in ${vet('You asked for these', 'vet-first')}.`.replace('agbára', nfc(STRENGTH)), ''); if (here40.length) o.push(`Among the 40 drafts that unlock the most (${vet('What unlocks the most', 'vet-first')}): ${here40.map((r) => r.form).join(', ')}.`, ''); if (!early.length && !here40.length && t !== 'strength') o.push(`No list in ${vet('Foundations', 'vet-first')} covers this topic yet.`, ''); }
  if (t === 'colours') {
    const say = (l) => l.map((r) => `${r.form}`).join(', '), nouns = g.filter((r) => r.sources.some((y) => /^S2-0(0[6-9]|1\d|2[0-3])$/.test(y.at))), plain = g.filter((r) => !nouns.includes(r));
    o.push(`**With a draft (${plain.filter((r) => r.draft).length}):** ${say(plain.filter((r) => r.draft))}.`, '', `**No draft yet (${plain.filter((r) => !r.draft).length}):** ${say(plain.filter((r) => !r.draft))}. The ${nouns.length} "thing + colour" phrases of the Colour Shop have none either.`, '');
    const inDict = dict.filter((d) => /\bcolou?r\b/i.test(d.english)), qs = linesOf(F.colours), from = qs.findIndex((l) => l.startsWith('### D. Questions')) + 1, to = qs.findIndex((l, i) => i > from && /^#/.test(l));
    o.push(`**Still open** (the recording script, decision ${colourQ.n}): ${colourQ.detail}`, '', `The colour sheet (\`${F.colours}\`) puts it as these questions:`, '', ...qs.slice(from, to).join('\n').trim().split('\n'), '', `Already in the dictionary with a colour in its meaning: ${inDict.map((d) => `${d.form} (${d.english})`).join('; ') || 'nothing'}.`, '');
  }
  const w = g.filter((r) => !isSentence(r)), s = g.filter(isSentence);
  if (w.length) o.push(head('Wanted', 'English', 'Kind', 'Who vouches', 'Unlocks', 'Draft', 'Recording', 'Asked for by'), ...w.map((r) => row(mark(r), `${english(r)}${topicMark(r)}`, r.kind, r.vouchedBy, unlocks(r.unlocks), r.draft ? 'yes' : '', /^only inside/.test(r.recording) ? 'in sentences' : r.recording === 'none' ? '' : 'whole', asked(r))), '');
  if (s.length) o.push(`### ${TOPICS[t]}: whole sentences`, '', head('Sentence', 'English', 'Recorded', 'Its words', 'Asked for by'), ...s.map((r) => row(mark(r), `${english(r)}${topicMark(r)}`, /^whole/.test(r.recording) ? 'yes' : 'no', { READY: 'all are entries', 'READY AFTER VETTING': `${r.waitsFor?.length ? plural(r.waitsFor.length, 'draft') : 'drafts'} to vet`, BLOCKED: `missing: ${(r.waitsFor ?? []).filter((x) => !drafts.some((d) => d.id === x)).join(', ')}` }[r.ready] ?? 'not checked', asked(r))), '');
}
o.push('## Wanted, but nobody has written the form', '', head('What', 'Why', 'Asked for by'), ...noForm.map((n) => row(n.what, n.why, `${SHORT[n.file]} ${typeof n.at === 'number' ? `line ${n.at}` : 'not lines yet'}`)), '');
o.push('## Already in the dictionary', '', `${there.size} entries that a list asks for are there already, most of them because they need a recording. ${late.length} of those are still marked as missing in a list. That is probably out of date, unless it means another word with the same spelling. Open ones are group (i) of [questions-for-owner.md](etymology-queue/questions-for-owner.md):`, '', head('Entry', 'English', 'Still marked as missing in'), ...late.map((l) => row(l.form, l.english, l.stillAskedForIn.join('; '))), '');
if (crossed.length) o.push('## The recording script names the wrong entry', '', head('Line', 'Form', 'English in the script', 'Entry it names', 'What that entry means'), ...crossed.map((c) => row(c.at, c.form, c.english, c.saysEntry, c.whichIs)), '');
o.push('## Left out on purpose', '', `- ${SENTENCE_FORMS.size} spellings a word takes inside a sentence (a low verb before its object). The dictionary form is the entry.`, `- ${plural(setAside.names, 'personal name')}.`, `- ${plural(setAside.joinedTyping, 'typing slip')} with no space after a comma.`, ...(foundNow.length ? [`- ${plural(foundNow.length, 'gap')} the script still keeps under "Not lines yet", though [foundations.md](foundations.md) found the forms written and the queue has drafts: ${foundNow.map((n) => n.what).join('; ')}.`] : []), `- ${plural(setAside.noSense ?? 0, 'spelling')} in the next-words list with no English, shared by several words.`, '');
fs.writeFileSync(path.join(ROOT, MD_OUT), `${o.join('\n').trim()}\n`);
console.log(`${list.length} wanted, ${there.size} already there, ${questions.length} questions, ${noForm.length} with no written form\n${topicCounts.map((t) => `${String(t.wanted).padStart(4)}  ${t.title} (${t.wordsAndPhrases} + ${plural(t.sentences, 'sentence')})`).join('\n')}\n${JSON_OUT}, ${MD_OUT}`);
