// The word trails, as data. Pure module: the pages, tools/curriculum/bundle_coverage.mjs and tools/curriculum/bundle_check.mjs import it.
// No Yorùbá is written here: words are kit ids or keys of `vocab`, sentences are ids of whole recordings (content/examples.json) or of kit phrases.
// How to write another one, and what makes an order a good one: plan/bundles/README.md. The rule tools/curriculum/bundle_check.mjs holds every trail to:
// no sentence is played with a word in it that the trail has not taught, unless its English stands beside it.
//
//   words      kit ids with a picture: what the games and the review ask about
//   small      the other words the trail teaches, and the ones built from them: keys of vocab
//   vocab      words with no picture, or none of their own in the kit, and shorter English for some: see words.js. bound: a piece that is never said alone
//   art        { kit id: name of a picture in bundle/art/ }
//   apart      groups of words whose pictures could each be a right answer for the other: never two of a group in one question of the review
//   steps      id     never reuse or rename: progress is kept under it
//              kind   what the learner does: Listen, Watch, Explore, Take apart, Build, Play, Use, Check
//              page   the folder that opens, from dev/games/;  query: what else it is opened with;  focus, review, level, job: as for any game (engine.js, path)
//              about  what a teacher who loves the language would say to somebody about to open this step. {key} is that word as the kit spells it, {ex:id} a whole sentence
//              todo   shown on the page itself: what to do there
//              note   for whoever edits the trail: why the step is here. Never shown
//              teaches   the words that are new in this step, and explained in it
//              learned   one line on the end card: what the learner has got out of the step
//              optional  true: never recommended before the rest, and marked so
//              find   words to find there: small pictures that light up as each is heard
//              done   'finished' the page says when its round, lesson or film is over;  { found: n } n of the words in `find` have been heard
//              says      a line the page shows about one of its words or sentences, by kit id or example id, once that has been done or heard
//              builds    page blocks/: sentences to build, [{ ex, keys: its words in order, extra: words that do not belong, pic: a picture in bundle/art/ }]
//              words     page patterns/ with bare: what each word of a sentence is, for whoever touches it: { ex: [keys] }
//   sentences  what the learner can understand at the end. word: the kit word a right answer in the review is counted for
//   revisits   words of an earlier trail that this one brings back: [{ bundle, words, step }]
//   later      trails that are planned, not built, and what of this one they would bring back: [{ title, words }]
const HUNGRY = 'b52f48dd-a8ea-49de-8e6d-312629993bbd', WANT_EAT = '0235b1d2-f098-484c-847d-6d5c32d4f0f2', EATEN = '7c099fec-3a22-4232-9054-7c6a996c6c69', WANT_FOOD = '100dd84d-f51a-4949-8174-788f330d2741',
  WANT_YAM = 'b92ba7e7-1f0d-45cb-823c-164f0a264d29', WANT_DRINK = 'a2921261-9a83-4eee-9e8e-8de75b6b558d', RAT = 'a72f1951-e984-4cc4-acf2-f1ffdd3796f2', FISHERMEN = 'b30695a5-53c2-4933-8895-98d6ffc2deec';
export const BUNDLES = [
  {
    id: 'eat', title: 'Hunger Is Killing Me', img: 'bundle/art/cover.webp',
    lead: 'That is how you say you are hungry in Yorùbá: {ex:' + HUNGRY + '}. A girl says it in front of an empty plate, a fisherman turns out to have something to do with it, and by the time Father says it in the kitchen you will know every word.',
    words: ['iresi_rice', 'isu_yam', 'iyan_pounded_yam', 'ewa_beans', 'ounje_food', 'jeun_eat', 'mu_to_drink', 'mu_omi_drink_water', 'ebi_hunger', 'pa_kill', 'peja_to_fish', 'ile_idana_kitchen'],
    small: ['je', 'omi', 'mo', 'fe', 'ti', 'n', 'mi', 'e', 'mu_take', 'gba_sweep', 'gba_to_take', 'eja', 'apeja', 'ina_fire', 'dana_cook', 'idana_cooking'],
    vocab: {
      je: { ex: WANT_FOOD, i: 2, en: 'eat' }, omi: { kit: 'omi_water', en: 'water' }, mo: { kit: 'mo_i', en: 'I' }, fe: { kit: 'fe_want', en: 'want' }, ti: { kit: 'ti_have', en: 'have, already' }, n: { kit: 'n_is', en: 'is, now' },
      mi: { ex: HUNGRY, i: 3, en: 'me' }, e: { kit: 'e_you_underdot_high', en: 'you' }, ohun: { kit: 'ohun_thing', en: 'thing' }, jije: { part: 'jije_eating', en: 'eating' }, eku: { ex: RAT, i: 3, en: 'rat' }, naa: { ex: RAT, i: 4, en: 'the' },
      eja: { part: 'eja_fish', en: 'fish' }, a: { kit: 'a-_agent_prefix', en: 'the one who', bound: true }, apeja: { ex: FISHERMEN, i: 6, en: 'fisherman' }, da: { part: 'da_create', en: 'make' }, i: { part: 'i-_abstract_or_instrument', en: 'the act of', bound: true },
      ina_fire: { kit: 'ina_fire', en: 'fire' }, ile_home: { kit: 'ile_home', en: 'house' }, idana_cooking: { kit: 'idana_cooking', en: 'the cooking' }, dana_cook: { kit: 'dana_cook', en: 'cook' }, mu_take: { kit: 'mu_take', en: 'catch' }, gba_sweep: { kit: 'gba_sweep', en: 'kick' }, gba_to_take: { kit: 'gba_to_take', en: 'accept' }, okunrin_man: { kit: 'okunrin_man', en: 'man' }, ile_idana_kitchen: { kit: 'ile_idana_kitchen', en: 'kitchen' },
      pa_kill: { kit: 'pa_kill', en: 'kill' }, mu_to_drink: { kit: 'mu_to_drink', en: 'drink' }, isu_yam: { kit: 'isu_yam', en: 'yam' }, ebi_hunger: { kit: 'ebi_hunger', en: 'hunger' }, ounje_food: { kit: 'ounje_food', en: 'food' },
      iresi_rice: { kit: 'iresi_rice', en: 'rice' }, ewa_beans: { kit: 'ewa_beans', en: 'beans' }, jeun_eat: { kit: 'jeun_eat', en: 'eat' }, peja_to_fish: { kit: 'peja_to_fish', en: 'go fishing' },
    },
    // this trail's own painted pictures (bundle/art/), by kit id: every game and page a step opens shows these instead of the kit's
    art: { iresi_rice: 'rice', isu_yam: 'yam', iyan_pounded_yam: 'pounded', ewa_beans: 'beans', ounje_food: 'food', jeun_eat: 'eating', jije_eating: 'eating', mu_to_drink: 'drinks', mu_omi_drink_water: 'drink', omi_water: 'water', ohun_thing: 'things', ebi_hunger: 'hungry', ebi_n_pa_e_you_hungry: 'youhungry', e_you_underdot_high: 'you',
      pa_kill: 'kill', peja_to_fish: 'fish_go', eja_fish: 'fish', ina_fire: 'fire', dana_cook: 'cook', idana_cooking: 'hearth', ile_home: 'house', ile_idana_kitchen: 'kitchen', mu_take: 'catch', gba_sweep: 'kick', gba_to_take: 'accept' },
    apart: [...['iresi_rice', 'isu_yam', 'iyan_pounded_yam', 'ewa_beans', 'jeun_eat'].map((id) => ['ounje_food', id]), ['jeun_eat', 'iresi_rice'], ['mu_to_drink', 'mu_omi_drink_water']],
    // words whose pictures are alike in kind: a question of the mix draws its wrong answers from here first, or it would be too easy
    near: [['iresi_rice', 'isu_yam', 'iyan_pounded_yam', 'ewa_beans'], ['jeun_eat', 'mu_to_drink', 'mu_omi_drink_water', 'ebi_hunger'], ['pa_kill', 'peja_to_fish', 'ile_idana_kitchen']],
    steps: [
      { id: 'scene', kind: 'Watch', title: 'The girl with the empty plate', page: 'patterns/', query: { watch: 'plate' }, focus: [], teaches: [], img: 'bundle/thumbs/scene.jpg', done: 'finished',
        about: 'This girl has an empty plate, and she has something to say about it. Do not worry about the words yet. You will hear her again at the end, and by then you will know them.',
        todo: 'Listen to what she says before she eats, and what she says after.',
        says: { [HUNGRY]: 'What she really says is that hunger is killing her.' },
        learned: 'The first thing she said has a killing in it. You will find out which word that is.',
        note: 'The language comes first, whole, from one child who comes back all through the trail. The painted child of patterns/ acts it. The same three sentences close the trail without English.' },
      { id: 'foods', kind: 'Explore', title: 'What is on the table', page: 'yoruba/food/', focus: ['iresi_rice', 'isu_yam', 'iyan_pounded_yam', 'ewa_beans', 'ounje_food'], teaches: ['iresi_rice', 'isu_yam', 'iyan_pounded_yam', 'ewa_beans', 'ounje_food', 'jeun_eat'], img: 'yoruba/food/thumb.jpg', done: { found: 5 }, 
        find: ['iresi_rice', 'isu_yam', 'iyan_pounded_yam', 'ewa_beans', 'ounje_food'],
        about: 'A boy has a table full of food in front of him, and he has not started yet. Find out what everything on it is called.',
        todo: 'Touch the plates and the red sign to hear their names. The boy behind the table is hungry as well.',
        note: 'Concrete, visible, touchable words before anything abstract.' },
      { id: 'race', kind: 'Play', title: 'Race for the rice', page: 'rally/', query: { mode: 'pictures', only: 1 }, focus: ['iresi_rice', 'isu_yam', 'iyan_pounded_yam', 'ewa_beans'], teaches: [], level: 2, job: 'practice', img: 'bundle/thumbs/race.jpg', done: 'finished',
        about: 'Somebody calls out a food, and two of them hang over the road. When you hear {isu_yam}, steer for the yam. The dot under the s in {isu_yam} makes it the sound in “sheep”.',
        todo: 'Listen for the food, then touch the left or the right side of the road to drive through its gate.',
        learned: 'You know all four of these by ear now.',
        note: 'The first time anything is asked, and it is a game. Both gates are always foods of this trail, so the word has to be known.' },
      { id: 'ask', kind: 'Explore', title: 'What does she want?', page: 'space-change/', query: { scenes: 'ask,eat' }, focus: ['isu_yam', 'jeun_eat'], teaches: ['mo', 'fe', 'je', 'mu_to_drink', 'omi', 'mu_omi_drink_water', 'ti'], img: 'bundle/thumbs/ask.jpg', done: 'finished', says: { eat: '{jeun_eat} is eat too, when you do not say what. The dot under the e opens it a little wider than a plain e.' },
        about: 'The girl has not got her yam yet, so she asks for it: {ex:' + WANT_YAM + '}. Touch the other things too, and listen for the part that changes and the part that stays.',
        todo: 'Touch the yam, the tray and the water, one at a time, and listen to how she asks. Then touch the arrow at the bottom, and move the sun.',
        note: 'The frame Mo fe with the object changed by hand; je is the word that stays. Then want against have, on the same girl. Only whole recordings.' },
      { id: 'bricks', kind: 'Take apart', title: 'Open up the word for food', page: 'blocks/', focus: ['mu_omi_drink_water', 'ounje_food'], teaches: ['ohun', 'jije'], job: 'teach', img: 'bundle/thumbs/bricks.jpg', done: 'finished',
        about: 'Yorùbá words are often made of smaller ones. {mu_omi_drink_water} is easy to pull apart, so begin there. Then try {ounje_food}, food, and see what was inside it all along.',
        todo: 'Touch a brick to pull it out of the word. When they are all out, touch the green button to put the word back together.',
        says: { mu_omi_drink_water: '{mu_to_drink} is drink and {omi} is water. Both words stay just as they are, side by side.', ounje_food: 'Food is a thing for eating: {ohun}, thing, and {jije}, eating, which comes from {je}. Put together, the two words lose a few letters, and you just saw them fall.' },
        learned: 'Words join in Yorùbá, and where they meet, a letter or two may drop out.',
        note: 'A word they know, pulled open. mu omi first because nothing is lost in it. The dictionary gives the word for eating as the verb said twice; it does not say how the first half came to sound as it does, so nor do we.' },
      { id: 'film', kind: 'Watch', title: 'The old man wants a drink', page: 'films/tones/', query: { f: 'drink' }, focus: ['mu_to_drink'], teaches: ['mu_take', 'gba_sweep', 'gba_to_take'], img: 'bundle/thumbs/film.jpg', done: 'finished',
        about: 'In Yorùbá the tune of your voice is part of the word. An old man under a tree would like something to drink, and he is about to get the tune wrong.',
        todo: 'Watch what the girl brings the old man, and listen to which way his voice goes. The film is about a minute long.',
        note: 'The reward for knowing the word: the joke lands now, and tone changes a meaning for the first time.' },
      { id: 'drum', kind: 'Play', title: 'Say it on the drum', page: 'gangan/', query: { only: 1 }, focus: ['mu_to_drink', 'mu_take', 'gba_sweep', 'gba_to_take'], teaches: [], level: 1, job: 'practice', img: 'bundle/thumbs/drum.jpg', done: 'finished',
        about: 'The talking drum has no letters, only high, middle and low, and that is enough to say all four words from the film. Look at the little marks as you play, because they tell you where to strike.',
        todo: 'Listen to the word, then strike the drum where the voice went: near the top for high, in the middle, or near the bottom for low.',
        learned: 'A mark that leans up is a high voice, one that leans down is a low voice, and no mark is the middle.',
        note: 'Straight after the film, with the film’s own four words and pictures. The first word shows where to strike, the second only once, and from the third there is the ear and the written mark. Then the drum calls one of a pair by itself.' },
      { id: 'pot', kind: 'Build', title: 'From a fire to a kitchen', page: 'together/', query: { only: 1, review: 'jeun_eat,ounje_food,ile_home' }, focus: ['dana_cook', 'idana_cooking', 'ile_idana_kitchen'], teaches: ['ina_fire', 'da', 'dana_cook', 'i', 'idana_cooking', 'ile_home', 'ile_idana_kitchen'], job: 'teach', img: 'bundle/thumbs/pot.jpg', done: 'finished',
        about: 'Back to the food. The yam on that table did not cook itself: somebody had to make a fire. {da} is make and {ina_fire} is fire, so put them both in the pot and guess what comes out. Then it goes back in with something else.',
        todo: 'Touch the two pieces to put them in the pot. Then touch the picture you think they make.',
        says: { dana_cook: 'Make a fire, and you are cooking: {dana_cook}. The fire is still in the word, only its first letter has gone.', idana_cooking: '{dana_cook} is what you do, and {idana_cooking} is the cooking itself. The little {i} in front makes that difference.', ile_idana_kitchen: 'The house of the cooking is the kitchen, {ile_idana_kitchen}. You made it out of a fire.' },
        learned: 'One little word for fire, and it is still there in the kitchen.',
        note: 'Words they do not know yet, so they predict: that is what the pot is for. What comes out goes back in, three times. Wrong pictures are words of this trail.' },
      { id: 'meyou', kind: 'Take apart', title: 'What she said about hunger', page: 'patterns/', query: { lesson: 'me-you', stop: 'make', open: 1 }, focus: ['ebi_hunger', 'pa_kill'], teaches: ['ebi_hunger', 'n', 'pa_kill', 'mi', 'e'], img: 'bundle/thumbs/meyou.jpg', done: 'finished',
        about: 'You know what the girl meant by {ex:' + HUNGRY + '}. Now open it up and see what she really said. After that somebody else at the table gets hungry, and one word has to change.',
        todo: 'Touch each word of what she says. Then change the last word, and see whose plate is empty.',
        words: { [HUNGRY]: ['ebi_hunger', 'n', 'pa_kill', 'mi'] },
        says: { [HUNGRY]: 'Hunger is killing me. It sounds desperate, but it is simply how you say that you are hungry. {n} says it is going on right now.' },
        learned: 'The last word says who: {mi} for me, and {e} for you. Now they have both been fed.',
        note: 'The sentence is opened first, word by word, with a picture for each: the breakdown is one to mention, so the literal meaning is said outright. Then only its last word changes. Ends after four right ones; the photographs of the full lesson are left out.' },
      { id: 'yard', kind: 'Explore', title: 'Follow “kill” down to the river', page: 'space-yard/', query: { mode: 'look' }, focus: ['pa_kill', 'ina_fire', 'peja_to_fish'], teaches: ['eja', 'peja_to_fish', 'a', 'apeja', 'eku', 'naa', 'okunrin_man'], level: 1, job: 'practice', img: 'bundle/thumbs/yard.jpg', done: 'finished',
        about: 'You know {pa_kill} from hunger, and here it turns up again. Start with the man with the fishing rod. The fire and the food have relatives in this yard too, and there is no hurry.',
        todo: 'Touch somebody to hear a word for them. Touch them again, and the word comes apart and shows you who else has a piece of it. When you have seen enough, touch “Find family”.',
        learned: 'To fish is to kill fish, and with {a} in front you have the one who does it, {apeja}.',
        note: 'The heart of the trail: one verb in the hungry boy, the girl with the broom, the fishing and the fisherman, and the fish goes on to the mat of food. Then the pot’s words again, standing together.' },
      { id: 'say', kind: 'Build', title: 'Now you say it', page: 'blocks/', focus: ['jeun_eat', 'isu_yam', 'mu_omi_drink_water', 'ebi_hunger'], teaches: [], job: 'apply', img: 'bundle/thumbs/say.jpg', done: 'finished',
        about: 'You are at the table now. Say that you are hungry, ask for the yam and the water, and tell them when you have eaten. Say it out loud if you can.',
        todo: 'Read what you want to say, and touch the words in the order you would say them. If you are stuck, the speaker will say it for you.',
        builds: [{ ex: HUNGRY, keys: ['ebi_hunger', 'n', 'pa_kill', 'mi'], extra: ['e'], pic: 'hungry' }, { ex: WANT_YAM, keys: ['mo', 'fe', 'je', 'isu_yam'], extra: ['mu_to_drink'], pic: 'yam' }, { ex: WANT_DRINK, keys: ['mo', 'fe', 'mu_to_drink', 'omi'], extra: ['je'], pic: 'drink' }, { ex: EATEN, keys: ['mo', 'ti', 'jeun_eat'], extra: ['fe'], pic: 'ate' }],
        learned: 'Hungry, yam, water, finished. That is a whole meal, and you said all of it.',
        note: 'Production, in the order things happen at a table. Only sentences that exist as whole recordings. The extra brick is always the one that would change the meaning.' },
      { id: 'help', kind: 'Use', title: 'Help Father in the kitchen', page: 'space-kitchen/', query: { mode: 'help', tasks: [HUNGRY, WANT_YAM, WANT_DRINK, EATEN].join(',') }, focus: ['ebi_hunger', 'jeun_eat', 'mu_omi_drink_water', 'isu_yam'], teaches: [], level: 1, job: 'apply', img: 'space-kitchen/thumb.jpg', done: 'finished',
        about: 'Father is in the {ile_idana_kitchen}, and hunger is killing him too. He says what he needs, first to last, in sentences you have built yourself. Think about where a plate goes when somebody has eaten.',
        todo: 'Listen to Father. Touch the thing he needs, and then touch where it should go.',
        learned: 'You looked after him from hungry to finished, and nobody told you in English what he wanted.',
        note: 'Real use, in the order it would happen. query.tasks holds only sentences whose every word has been taught.' },
      { id: 'again', kind: 'Listen', title: 'Back at the girl’s table', page: 'patterns/', query: { watch: 'plate', bare: 1 }, focus: ['ebi_hunger', 'jeun_eat'], teaches: [], job: 'apply', img: 'bundle/thumbs/again.jpg', done: 'finished',
        about: 'Here she is again with her empty plate, saying just what she said the first time. Back then you needed the English.',
        todo: 'Listen to her. If a word has slipped your mind, touch it.',
        words: { [HUNGRY]: ['ebi_hunger', 'n', 'pa_kill', 'mi'], [WANT_EAT]: ['mo', 'fe', 'jeun_eat'], [EATEN]: ['mo', 'ti', 'jeun_eat'] },
        learned: 'Everything she said, and you did not need a word of English.',
        note: 'The opening again without English. The payoff, and the end of the trail.' },
      { id: 'review', kind: 'Check', title: 'For another day', page: 'bundle/review/', focus: ['iresi_rice', 'isu_yam', 'iyan_pounded_yam', 'ewa_beans', 'ounje_food', 'jeun_eat', 'mu_to_drink', 'mu_omi_drink_water', 'ebi_hunger', 'pa_kill', 'peja_to_fish', 'ile_idana_kitchen'], teaches: [], level: 1, job: 'check', optional: true, img: 'bundle/review/thumb.jpg', done: 'finished',
        about: 'Come back tomorrow, or later in the week, and see how much has stayed. The yam, the water, the fisherman and the hungry girl come in any order.',
        todo: 'Listen, and touch the picture or the English that matches.',
        note: 'The only real test, and it is worth more after a night’s sleep than straight after the kitchen.' },
    ],
    sentences: [
      { ex: HUNGRY, word: 'ebi_hunger' }, { ex: WANT_EAT, word: 'jeun_eat' }, { ex: EATEN, word: 'jeun_eat' }, { ex: WANT_FOOD, word: 'ounje_food' }, { ex: WANT_YAM, word: 'isu_yam' }, { ex: WANT_DRINK, word: 'mu_to_drink' },
    ],
    revisits: [],
    later: [],
  },
];
export const bundleOf = (id) => BUNDLES.find((b) => b.id === id) ?? null;
/** The address of a step's page, from the folder dev/games/ (root). */
export function hrefOf(bundle, step, root) {
  return `${root}${step.page}?` + new URLSearchParams({ gaps: 1, gentle: 1, ...step.query, bundle: bundle.id, path: step.id, focus: step.focus.join(','), level: step.level ?? 1, job: step.job ?? 'meet' });
}
/** Words of earlier trails this one brings back, and which built trails bring back this one's. */
export const broughtBackBy = (id) => BUNDLES.flatMap((b) => b.revisits.filter((r) => r.bundle === id).map((r) => ({ title: b.title, id: b.id, words: r.words })));
