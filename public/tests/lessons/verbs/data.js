// What this lesson says, by recording. Every whole sentence is shown exactly as content/examples.json has it (the page reads the text from there);
// a few forms are written out here or in index.html. Where each came from: plan/lessons/verbs.md. The cuts and most ids are patterns/lessons.js's own.
import { EX as P, LESSONS } from '../../patterns/lessons.js';
export const EX = {
  wantEat: P.wantEat, wantNow: P.wantNow, wantFood: P.wantEatFood, wantYam: P.wantYam, wantDrink: P.wantDrink, wantPlay: P.wantPlay, ateA: P.ateA, ateB: P.ateB,
  dontTouch: P.dontTouch, dontDoThat: P.dontDoThat, dontFear: P.dontFear, dontFood: 'e0f62829-2044-4085-8500-46203ff8cfb3', dontCry: '08a5ef78-5697-427f-81e5-927827f99a53',
  wePlay: 'af14b21e-dd7c-4af3-95c6-fda614a7e889', shoes: '821658f5-0313-4811-b2c7-20dd5dae2fcb', rabbit: '733a49a1-e30b-4ee1-89a4-c9f4bd7209ea', elephant: 'fdc35eba-2dd5-485d-b24f-e26391fe32d9', cap: '69695a0a-c107-4ebf-ac25-3c4101e299b9', cloth: '294fcdac-fafd-4f55-96e1-ddc30456e17c', leaf: '792b7414-68c0-48cf-a890-64303f97afa4', beads: 'b8adc706-a0d1-4b3b-b4f9-cbaaafec5cb7', dirty: 'dc7d1ecc-7755-4b55-b26b-c9457a0c6aee',
  farmers: '393ebc3b-7bf9-4056-9593-def2e5c345ee',
  dog: '3ae3aaca-ef07-484d-883c-3296f6ac5d63', kitten: 'b3a566bf-c259-4e49-a485-9d96770cdb21', clock: '49e3656e-3205-4d71-9673-69c5693890df', baby: '9707499d-a330-4b29-8fdf-905ffcf08501', playing: '32259ff9-ba6e-428f-9aec-9149f0214dd5', mother: 'd81ce32f-a1e3-46e4-88d2-bb92a68f1279', father: 'cc0a18a6-a200-48bb-b264-6efe70dc165a',
  ibadan: 'd3e616cd-f2b6-450e-842e-b6b2cd1ad1d6', lastYear: 'c0c11331-16a4-40b6-8fa4-ce25375c3f7e', tomorrow: '463df2e7-0228-4f70-8a24-af791d957b8b', wont: 'e01b39cc-43e0-44d4-b9c2-cbc1966c3712', didnt: '2a12f378-d926-46fd-812a-6219afcc77a4',
};
export const PULL = [ // kit id, the English shapes
  { id: 'jeun_eat', en: ['eat', 'ate', 'eating', 'eaten'] }, { id: 'lo_go', en: ['go', 'went', 'going', 'gone'] }, { id: 'sun_to_sleep', en: ['sleep', 'slept', 'sleeping'] },
  { id: 'sunkun_weep', en: ['cry', 'cried', 'crying'] }, { id: 'sere_play', en: ['play', 'played', 'playing'] },
];
export const SERVE = [['wantEat', 'eat', 3], ['ateA', 'full', 6], ['wantYam', 'eat', 5, 'isu_yam'], ['ateB', 'full', 2], ['wantNow', 'eat', 6]]; // sentence, what they need, which child, food
export const RUBS = [['shoes', 'bata_shoe', 1, 'ra', 'buy'], ['rabbit', 'ehoro_rabbit', 1, 'rí', 'see'], ['cloth', 'aso_cloth', 2, 'lẹ́wà', 'be beautiful'], ['leaf', 'ewe_leaf', 2, 'rẹwà', 'be beautiful']]; // sentence, picture, index of the verb, verb, what it means
export const SORT = [['cap', 'fila_hat', 1, 'buy', 'did'], ['beads', 'ileke_beads', 2, 'be beautiful', 'is'], ['elephant', 'erin_elephant', 1, 'see', 'did'], ['dirty', 'o_doti_dirty', 2, 'be dirty', 'is']];
export const FIND = [['father', 'soro_talk', 'talk', 'talking'], ['mother', 'dana_cook', 'cook', 'cooking'], ['farmers', null, 'plant', 'plant', 'Farmers do this often: ń is for that too.']]; // the word after ń, in English; and why it is there
export const HEARMA = [['dontFear', 1], ['wantDrink', 0], ['dontCry', 1], ['wePlay', 0, 'That was máa, a longer word. It means “will”.']];
export const STOPS = [['lastYear', 1, 'last year', 'Mo, “I”, and nothing after it: I went.'], ['didnt', 1, 'today', 'Kò: he or she did not.'], ['ibadan', 2, 'now', 'Mò ń: I am going.'], ['tomorrow', 1, 'tomorrow', 'Màá: I will.'], ['wont', 3, 'tomorrow', 'mi ò ní: I will not.']]; // sentence, how many words stand in front of lọ
export const JOBS = [3, 2, 0]; // the stops asked for
export const CUT_TI = LESSONS['want-done'].sides[1].built; // "Mo ti", accepted in plan/patterns-inventory.md
export const EVENING = [ // sentence, the small word, what to look at, the picture
  ['playing', 'ń', 'The ball is still bouncing.', { action: 'play', state: 'during', kid: 6 }], ['wantEat', 'fẹ́', 'The plate is still full.', { action: 'eat', state: 'before', kid: 3 }],
  ['ateA', 'ti', 'The plate is empty.', { action: 'eat', state: 'after', kid: 3 }], ['kit:ma_sunkun_not_cry', 'má', 'Somebody is telling the little one to stop.', { action: 'cry', state: 'during', kid: 2 }], ['dog', 'ń', 'It is happening now.', null],
];
