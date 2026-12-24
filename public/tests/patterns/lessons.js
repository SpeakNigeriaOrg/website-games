// The contrasts this page can teach, as data. Adding one is adding an entry here and, for a new action, a pose in scene.js.
// Pure module: fit.js, the inventory script and Node import it.
//
// A lesson is two sentences that differ in one small word, and the two pictures that go with them.
//   sides   small: the word as our recordings spell it ('' = nothing there); node: the curriculum node an answer about it is reported to;
//           state: the picture (scene.js) that is true; built: what is joined in front of the action when nobody has recorded the whole
//           sentence (a cut from a whole recording, or a kit word); real: whole recordings by action, best first; models: whole recordings
//           of the same small word, heard after a built sentence
//   actions kit ids that stand last in the sentence, so none of them changes its tune here. see: what to look at in each picture
//   toy     the pair with a whole recording on both sides: the lesson starts there, and nothing joined is heard in it
//   see/at  may have one entry, `all`, for every action, and a list where a side has more than one picture (alt)
//   scene   how the pictures are staged (scene.js, cast): none = one child at a table; 'talkers' = two, and one of them is speaking; 'called' = who is told
//   given   the making stage asks for something: a picture and a line of English are given, and the learner puts the small word in. It can be got wrong.
//           A number: how many right ones before the arrow lights. tasks: the line of English, by side.
//   build   what the learner makes sentences with; the other actions are first met in the practice, so a right answer there cannot be memory
// Recordings: ex ids are content/examples.json (whole sentences), kit ids are content/content.json.
export const EX = { // the sentences used whole, by the first eight characters of their id
  wantEat: '0235b1d2-f098-484c-847d-6d5c32d4f0f2', wantEatFood: '100dd84d-f51a-4949-8174-788f330d2741', wantYam: 'b92ba7e7-1f0d-45cb-823c-164f0a264d29', wantDrink: 'a2921261-9a83-4eee-9e8e-8de75b6b558d', wantPlay: 'f5d36db8-6d7f-4cbb-bdf0-bd59ab205940', wantNow: 'b8b44dcc-6b08-4add-9d47-b00b642fb088',
  ateA: '7c099fec-3a22-4232-9054-7c6a996c6c69', ateB: '378a40ec-19ed-40fb-94ad-59083c067222', seen: '06a91ce9-a568-4c49-9a15-6c4859d00995', bought: '10cd8a61-48e7-4d1d-a7bf-8aebcbc5b975', hot: 'fd59f124-f5a2-476d-b027-e3c90a71bc59',
  dontDoThat: '72ecaf6c-8234-468e-9293-fd1758d2cf86', dontFear: '3cb41c38-c483-430a-b9ce-f8c1a3136fa4', dontTouch: 'efe374e5-042b-404a-a9df-c454ef0af5a9',
  hungryA: 'b52f48dd-a8ea-49de-8e6d-312629993bbd', hungryB: 'cb7b3dde-c641-4172-89e0-d3d548908302', lookAtMe: '52f75069-aadf-47a5-a27a-af485c4ebd35', kneeHurts: 'b4b933f9-b6ed-45d3-a505-e5911a3cf85d', helpMe: '8b04425c-450a-470b-9bf1-702cd36eec7e',
  seeHungry: 'aacd1edd-eb65-4111-b61e-c73645fb2ee0', shoeSmall: '58d6752c-cb74-4e26-be77-04feaa0b8752',
  sitPlease: 'd19650a3-84b9-4b29-91c9-478f50df3bb8', notInEar: 'babf408f-6fc1-4390-991c-6b13559e565c',
  cutWant: '6ab5c21b-c6cf-48aa-aa12-17a2be1dec57', cutDone: 'a72f1951-e984-4cc4-acf2-f1ffdd3796f2',
};
const ACT = {
  eat: { id: 'jeun_eat', en: 'eat', done: 'eaten' }, drink: { id: 'mu_omi_drink_water', en: 'drink water', done: 'drunk water' }, bathe: { id: 'we_to_bathe', en: 'bathe', done: 'bathed' }, cook: { id: 'dana_cook', en: 'cook', done: 'cooked' }, fish: { id: 'peja_to_fish', en: 'fish', done: 'fished' },
  cry: { id: 'sunkun_weep', en: 'cry' }, sing: { id: 'korin_sing', en: 'sing' }, laugh: { id: 'rerin-in_laugh', en: 'laugh' }, sleep: { id: 'sun_to_sleep', en: 'sleep' }, talk: { id: 'soro_talk', en: 'talk' },
  hungry: { id: 'ebi_hunger', en: 'hungry' }, sit: { id: 'jokoo_sit', en: 'sit down' },
};
export const LESSONS = {
  'want-done': {
    id: 'want-done', name: 'Not yet, or finished?', lead: 'Mo', third: 'during',
    sides: [
      { small: 'fẹ́', node: 'frame:mo_fe', state: 'before', built: { ex: EX.cutWant, words: 2, span: [0.04, 0.64] }, en: (a) => `I want to ${a.en}.`, real: { eat: [EX.wantEat], drink: [EX.wantDrink] }, models: [EX.wantEat, EX.wantDrink, EX.wantPlay, EX.wantYam, EX.wantEatFood, EX.wantNow], says: 'you want to, and it has not happened yet.' },
      { small: 'ti', node: 'frame:mo_ti', state: 'after', built: { ex: EX.cutDone, words: 2, span: [0.08, 0.63] }, en: (a) => `I have ${a.done}.`, real: { eat: [EX.ateA, EX.ateB] }, models: [EX.ateA, EX.seen, EX.ateB, EX.bought, EX.hot], says: 'you have done it already.' },
    ],
    toy: 'eat', build: ['eat', 'drink', 'bathe'], actions: ['eat', 'drink', 'bathe', 'cook', 'fish'],
    see: { eat: ['The plate is still full.', 'Nothing left on the plate.'], drink: ['The glass is still full.', 'Not a drop left.'], bathe: ['Still muddy.', 'Clean. Look at the bucket.'], cook: ['The yam is still in its skin.', 'The yam is on the plate.'], fish: ['Nothing in the bucket yet.', 'Two fish in the bucket.'] },
    at: { eat: [[287, 360], [287, 360]], drink: [[287, 350], [287, 350]], bathe: [[300, 290], [238, 352]], cook: [[332, 372], [326, 362]], fish: [[250, 356], [290, 350]] }, // where the small word points
    parent: [
      ['fẹ́', 'goes in front of what you want to do.'], ['ti', 'goes in front of what you have done already.'],
      'The action does not change: jẹun, and jẹun again. So a child who only knows jẹun cannot tell a hungry person from a full one.',
      'At table, ask before you take the plate away.',
    ],
  },
  dont: {
    id: 'dont', name: 'Do it, or don’t?', lead: '', third: null,
    sides: [
      { small: '', node: null, state: 'during', built: null, en: (a) => cap(a.en) + '!', real: { cry: ['kit:sunkun_weep'] }, whole: true, models: [], says: 'with nothing in front, go on and do it.' },
      { small: 'má', node: 'frame:ma_verb', state: 'held', built: { kit: 'ma_not', words: 1 }, en: (a) => `Don’t ${a.en}!`, real: { cry: ['kit:ma_sunkun_not_cry'] }, models: ['kit:ma_sunkun_not_cry', EX.dontDoThat, EX.dontFear, EX.dontTouch], says: 'don’t.' },
    ],
    toy: 'cry', build: ['eat', 'sing', 'sleep'], actions: ['eat', 'sing', 'laugh', 'sleep', 'talk'],
    see: { cry: ['Tears everywhere.', 'It has stopped. Nearly.'], eat: ['The rice is going down.', 'Hands off the plate.'], sing: ['The whole street can hear.', 'Mouth shut. Just about.'], laugh: ['Holding the belly.', 'Holding it in.'], sleep: ['Gone.', 'Wide awake now.'], talk: ['Talking and talking.', 'A hand over the mouth.'] },
    at: { cry: [[250, 215], [300, 225]], eat: [[287, 360], [330, 312]], sing: [[270, 228], [270, 228]], laugh: [[290, 310], [300, 226]], sleep: [[262, 210], [262, 206]], talk: [[250, 214], [280, 229]] },
    parent: [
      ['má', 'in front of an action means don’t.'],
      'Leave it out and you are telling them to do it.',
      'To an elder, or to several people, the order starts another way. That one is not recorded here yet.',
    ],
  },
  'me-you': {
    id: 'me-you', name: 'Me, or you?', lead: '', third: null, scene: 'talkers', given: 4,
    sides: [
      { small: 'mí', node: null, state: 'me', built: null, en: () => 'I am hungry.', real: { hungry: [EX.hungryA, EX.hungryB] }, models: [EX.lookAtMe, EX.kneeHurts, EX.helpMe], says: 'me, the one talking.' },
      { small: 'ẹ́', node: null, state: 'you', built: null, en: () => 'You are hungry.', real: { hungry: ['kit:ebi_n_pa_e_you_hungry'] }, models: [EX.seeHungry, EX.shoeSmall], says: 'you, the one listening.' },
    ],
    toy: 'hungry', build: [], actions: [],
    see: { all: ['The one talking has an empty plate.', 'The one listening has an empty plate.'] },
    at: { all: [[238, 196], [330, 196]] },
    tasks: [() => 'Touch the word that makes it say: I am hungry.', () => 'Touch the word that makes it say: You are hungry.'],
    parent: [
      ['mí', 'at the end: the hungry one is me.'], ['ẹ́', 'at the end: the hungry one is you.'],
      'The rest of the sentence stays the same. The last word says who.',
      'Ask who is hungry, and wait for the last word before you serve.',
    ],
  },
  'who-told': {
    id: 'who-told', name: 'Who are you telling?', lead: '', third: null, scene: 'called', given: 5,
    sides: [
      { small: '', node: null, state: 'one', built: null, en: (a) => cap(a.en) + '!', real: { sit: ['kit:jokoo_sit'] }, whole: true, models: [], says: 'with nothing in front, you are telling one child.' },
      { small: 'ẹ', node: null, state: 'more', built: { kit: 'e_you', words: 1 }, en: (a) => cap(a.en) + ', please.', real: { sit: [EX.sitPlease] }, models: [EX.sitPlease, EX.notInEar], says: 'for someone older, or for more than one person.' },
    ],
    toy: 'sit', build: ['eat', 'drink', 'sing'], actions: ['eat', 'drink', 'sing', 'laugh'],
    see: { all: ['One child.', ['Grandfather.', 'Three of them.']] },
    at: { all: [[287, 225], [287, 215]] },
    tasks: [(a) => `Tell this child to ${a.en}.`, (a, alt) => `Tell ${alt ? 'all of them' : 'Grandfather'} to ${a.en}.`],
    parent: [
      ['ẹ', 'goes in front when you tell an older person to do something, or several people at once.'],
      'To one child, say the action by itself.',
      'At table, let your child be the one who tells Grandfather to sit down.',
    ],
  },
};
/** Something to watch, before or after a lesson: one child, a few whole recordings in the order they would be said (?watch=<name>). scene: the lesson whose staging is used
 *  (none: the child alone). action and state are the picture; act: what the picture then does, before the next beat. */
export const STORIES = {
  plate: [{ action: 'hungry', state: 'sayHungry', ex: EX.hungryA }, { action: 'eat', state: 'before', ex: EX.wantEat }, { action: 'eat', from: 'before', state: 'after', ex: EX.ateA }],
};
function cap(s) { return s[0].toUpperCase() + s.slice(1); }
export const actionOf = (key) => ACT[key];
/** Whole kit recordings that are sentences here, by 'kit:' id. */
export const isKit = (x) => x.startsWith('kit:');
