// Every Yorùbá form this lesson speaks, copied by a script from its source and never typed. ex: a recorded sentence (content/examples.json), from: only its end is
// played, from that second on; kit: a word or phrase of the kit (content/content.json); cur: a line of path/curriculum.json, not recorded yet. r: a letter for each
// word: d goes first, v what it does, m the one it happens to. time: where each word lies in the recording (content/timings.json), for lighting it only.
// sense: which word is meant where one spelling is several (../describing/gloss.js). lit: the English, word by word.
export const L = {
  ebi_mi: {"t": "Ebi ń pa mí.", "en": "I am hungry.", "r": "d.vm", "ex": "b52f48dd-a8ea-49de-8e6d-312629993bbd", "time": [[0.09, 0.45], [0.45, 0.56], [0.56, 0.75], [0.75, 0.93]], "sense": {"pa": "kill"}, "lit": "Hunger <b>is-killing</b> me."},
  ebi_mi2: {"t": "Ebi ń pa mí.", "en": "I am hungry.", "r": "d.vm", "ex": "cb7b3dde-c641-4172-89e0-d3d548908302", "time": [[0.09, 0.45], [0.45, 0.63], [0.63, 0.77], [0.77, 1.07]], "sense": {"pa": "kill"}, "lit": "Hunger <b>is-killing</b> me."},
  knee: {"t": "Orúnkún mi ń dùn mí.", "en": "My knee hurts.", "r": "dd.vm", "ex": "b4b933f9-b6ed-45d3-a505-e5911a3cf85d", "time": [[0.4, 1.05], [1.05, 1.19], [1.19, 1.27], [1.27, 1.51], [1.51, 1.56]], "sense": {"mi": "my", "dùn": "hurt"}, "lit": "Knee my <b>is-hurting</b> me."},
  well: {"t": "Ara mi yá dáadáa.", "en": "I am feeling well.", "r": "ddv.", "ex": "d2447a76-dc33-471e-ad6c-7a9552e1874a", "time": [[0.01, 0.48], [0.48, 0.73], [0.73, 0.93], [0.93, 2]], "sense": {"mi": "my", "yá": "healthy"}, "lit": "Body my <b>is-healthy</b> well."},
  laugh: {"t": "Ẹ̀rín ọmọ náà dùn mọ́ mi.", "en": "The child's laughter pleases me.", "r": "dddv.m", "ex": "c34969d1-d2f0-43f6-b6f7-645315110199", "time": [[0.07, 0.63], [0.63, 0.81], [0.81, 1.25], [1.25, 1.49], [1.49, 1.71], [1.71, 1.92]], "sense": {"dùn": "sweet", "mọ́": "against", "mi": "me"}, "lit": "Laughter child the <b>is-sweet</b> onto me."},
  eaten: {"t": "Mo ti jẹun.", "en": "I have eaten.", "r": "d.v", "ex": "7c099fec-3a22-4232-9054-7c6a996c6c69", "time": [[0.09, 0.34], [0.34, 0.57], [0.57, 0.94]], "sense": {"ti": "already"}, "lit": "I already <b>eat</b>."},
  want: {"t": "Mo fẹ́ jẹun.", "en": "I want to eat.", "r": "dvv", "ex": "0235b1d2-f098-484c-847d-6d5c32d4f0f2", "time": [[0.15, 0.64], [0.64, 0.94], [0.94, 1.29]], "sense": {"fẹ́": "want"}, "lit": "I <b>want</b> <b>eat</b>."},
  look: {"t": "Jọ̀wọ́, wò mí.", "en": "Please, look at me.", "r": ".vm", "ex": "52f75069-aadf-47a5-a27a-af485c4ebd35", "time": [[0.01, 0.63], [0.63, 0.85], [0.85, 0.96]], "lit": "Please, <b>look-at</b> me."},
  hit: {"t": "Ó lù mí.", "en": "He/she hit me.", "r": "dvm", "ex": "72d01a73-4f68-495a-be6c-0b43c58379e8", "time": [[0.11, 0.37], [0.37, 0.61], [0.61, 0.76]], "sense": {"ó": "they"}, "lit": "He-or-she <b>hit</b> me."},
  ebi_a: {"t": "ebi ń pa á.", "en": "He or she is hungry.", "r": "d.vm", "ex": "0bd13b75-872a-4213-93cb-efaa653b9cbe", "from": 1.88, "time": [[1.86, 2.24], [2.24, 2.56], [2.56, 2.71], [2.71, 2.89]], "sense": {"pa": "kill"}, "lit": "Hunger <b>is-killing</b> him or her."},
  ebi_e: {"t": "ebi ń pa ẹ́", "en": "You are hungry", "r": "d.vm", "kit": "ebi_n_pa_e_you_hungry", "sense": {"pa": "kill"}, "lit": "Hunger <b>is-killing</b> you."},
  fun_mi: {"t": "fún mi", "en": "give me", "r": "vm", "kit": "fun_mi_give_me", "sense": {"mi": "me"}, "lit": "<b>Give</b> me."},
  ebi: {"t": "ebi", "en": "Hunger", "r": "", "kit": "ebi_hunger"},
  n: {"t": "ń", "en": "Is / Am / Are (placed before verbs to indicate an ongoing, continuous action)", "r": "", "kit": "n_is"},
  pa: {"t": "pa", "en": "to kill", "r": "", "kit": "pa_kill"},
  e_high: {"t": "ẹ́", "en": "you (second-person singular non-honorific object pronoun following a low- or mid-tone monosyllabic verb)", "r": "", "kit": "e_you_underdot_high"},
  mi: {"t": "mi", "en": "my", "r": "", "kit": "mi_my"},
  ara: {"t": "ara", "en": "body", "r": "", "kit": "ara_body"},
  mo: {"t": "mo", "en": "I (first-person singular personal pronoun)", "r": "", "kit": "mo_i"},
  fe: {"t": "fẹ́", "en": "to want, to desire, to love", "r": "", "kit": "fe_want"},
  jeun: {"t": "jẹun", "en": "to eat food", "r": "", "kit": "jeun_eat"},
  orunkun: {"t": "orúnkún", "en": "knee", "r": "", "kit": "orunkun_knee"},
  fun: {"t": "fún", "en": "give", "r": "", "kit": "fun_give"},
  lu: {"t": "lù", "en": "to beat, strike", "r": "", "kit": "lu_beat"},
  happy: {"t": "Inú mi dùn", "en": "I'm happy (my inside is sweet)", "r": "ddv", "cur": 1, "sense": {"mi": "my", "dùn": "sweet"}, "lit": "Inside my <b>is-sweet</b>."},
  unhappy: {"t": "Inú mi ò dùn", "en": "I'm not happy, I'm sad", "r": "dd.v", "cur": 1, "sense": {"mi": "my", "dùn": "sweet"}, "lit": "Inside my not <b>is-sweet</b>."},
  angry: {"t": "Inú ń bí mi", "en": "I'm angry — the whole sentence, with the `bí` and the `inú` of `bínú` in it", "r": "d.vm", "cur": 1, "sense": {"bí": "anger", "mi": "me"}, "lit": "Inside <b>is-angering</b> me."},
  scared: {"t": "Ẹ̀rù ń bà mí", "en": "I'm scared — the whole sentence", "r": "d.vm", "cur": 1, "sense": {"bà": "hit"}, "lit": "Fear <b>is-hitting</b> me."},
  tired: {"t": "Ó rẹ̀ mí", "en": "I'm tired — the whole sentence", "r": "dvm", "cur": 1, "sense": {"ó": "they", "rẹ̀": "tire"}, "lit": "It <b>tires</b> me."},
  inu: {"t": "inú", "en": "the inside, the tummy", "r": "", "cur": 1},
  mi_high: {"t": "mí", "en": "me — after a low or mid doing word: `dùn mí`, `pa mí`", "r": "", "cur": 1},
  dun: {"t": "dùn", "en": "to taste nice, to be sweet", "r": "", "cur": 1},
};
/** Which words are new at each place, in the order of the page: each gets its meaning written out there, once. */
export const NEW = {
  "opening ebi_mi": [
    "ebi",
    "ń",
    "pa",
    "mí"
  ],
  "pass ebi_e": [
    "ẹ́"
  ],
  "pass ebi_a": [
    "á"
  ],
  "knee knee": [
    "orúnkún",
    "mi",
    "dùn"
  ],
  "knee well": [
    "ara",
    "yá",
    "dáadáa"
  ],
  "ends want": [
    "mo",
    "fẹ́",
    "jẹun"
  ],
  "ends eaten": [
    "ti"
  ],
  "saw look": [
    "jọ̀wọ́",
    "wò"
  ],
  "saw hit": [
    "ó",
    "lù"
  ],
  "saw fun_mi": [
    "fún",
    "mi"
  ],
  "saw angry": [
    "inú",
    "bí"
  ],
  "inside happy": [
    "dùn"
  ],
  "inside unhappy": [
    "ò"
  ],
  "inside laugh": [
    "ẹ̀rín",
    "ọmọ",
    "náà",
    "mọ́"
  ],
  "shutters scared": [
    "ẹ̀rù",
    "bà"
  ],
  "shutters tired": [
    "rẹ̀"
  ]
};
// Single words cut from the spelling of those sentences.
export const W = {"a_high": "á", "wo": "wò", "bi": "bí", "o_not": "ò", "eru": "ẹ̀rù", "ti": "ti", "o_it": "Ó", "Mo": "Mo", "laughter": "ẹ̀rín"};
