// What this lesson says, by recording. Every whole sentence is shown exactly as content/examples.json has it (the page reads the text from there);
// a few forms are written out here or in index.html. Where each came from: plan/lessons/verbs.md. The cuts and most ids are patterns/lessons.js's own.
import { EX as P, LESSONS } from '../../patterns/lessons.js';
export const EX = {
  wantEat: P.wantEat, wantDrink: P.wantDrink, wantPlay: P.wantPlay, ateA: P.ateA, ateB: P.ateB,
  dontTouch: P.dontTouch, dontDoThat: P.dontDoThat, dontFear: P.dontFear, 
  clothes: '01834fb5-1457-48b4-900b-086864c25a60', ball: '9f64e2e2-e84a-4d80-a3e4-cce9f635ed13', trousers: '1df24928-07f8-4c72-a25a-097c915f69ca', wePlay: 'af14b21e-dd7c-4af3-95c6-fda614a7e889', shoes: '821658f5-0313-4811-b2c7-20dd5dae2fcb', cloth: '294fcdac-fafd-4f55-96e1-ddc30456e17c', leaf: '792b7414-68c0-48cf-a890-64303f97afa4', dirty: 'dc7d1ecc-7755-4b55-b26b-c9457a0c6aee',
  
  dog: '3ae3aaca-ef07-484d-883c-3296f6ac5d63', kitten: 'b3a566bf-c259-4e49-a485-9d96770cdb21', clock: '49e3656e-3205-4d71-9673-69c5693890df', baby: '9707499d-a330-4b29-8fdf-905ffcf08501', playing: '32259ff9-ba6e-428f-9aec-9149f0214dd5', father: 'cc0a18a6-a200-48bb-b264-6efe70dc165a',
  ibadan: 'd3e616cd-f2b6-450e-842e-b6b2cd1ad1d6', lastYear: 'c0c11331-16a4-40b6-8fa4-ce25375c3f7e', tomorrow: '463df2e7-0228-4f70-8a24-af791d957b8b', wont: 'e01b39cc-43e0-44d4-b9c2-cbc1966c3712', didnt: '2a12f378-d926-46fd-812a-6219afcc77a4',
};
export const PULL = [ // kit id, the English shapes
  { id: 'jeun_eat', en: ['eat', 'ate', 'eating', 'eaten'] }, { id: 'lo_go', en: ['go', 'went', 'going', 'gone'] }, { id: 'sun_to_sleep', en: ['sleep', 'slept', 'sleeping'] },
  { id: 'sunkun_weep', en: ['cry', 'cried', 'crying'] }, { id: 'sere_play', en: ['play', 'played', 'playing'] },
];
export const SERVE = [['wantEat', 'eat', 3], ['ateA', 'full', 6], ['ateB', 'full', 2], ['wantEat', 'eat', 5]]; // sentence, what they need, which child
export const RUBS = [['shoes', 'bata_shoe', 1], ['clothes', 'aso_cloth', 1], ['cloth', 'aso_cloth', 2], ['dirty', 'o_doti_dirty', 2]]; // sentence, picture, index of the verb
export const SORT = [['ball', 'boolu_ball', 1, 'buy', 'did'], ['leaf', 'ewe_leaf', 2, 'be beautiful', 'is'], ['trousers', 'sokoto_pants', 1, 'buy', 'did']];
export const FIND = [['playing', 'play', 'playing'], ['father', 'talk', 'talking']]; // the word after ń, in English
export const HEARMA = [['dontFear', 1], ['wantDrink', 0], ['kit:ma_sunkun_not_cry', 1], ['wePlay', 0, 'That was máa, a longer word. It means “will”.']];
/** Which words are new at each place, in the order of the page: "<place> <sentence>". Each is written out there with its meaning, before or beside its first use. The check reads this. */
export const NEW = {
  'hero wantEat': ['mo', 'fẹ́', 'jẹun'], 'hero ateA': ['ti'], 'rub shoes': ['ra', 'bàtà', 'tuntun'], 'rub clothes': ['a', 'aṣọ'], 'rub cloth': ['náà', 'lẹ́wà'], 'rub dirty': ['dọ̀tí'],
  'sort ball': ['bọ́ọ̀lù'], 'sort leaf': ['ewé', 'rẹwà'], 'sort trousers': ['ṣòkòtò'],
  'yard clock': ['aago', 'ń', 'ṣiṣẹ́', 'dáadáa'], 'yard baby': ['ọmọ', 'ọwọ́', 'ń', 'sunkún'], 'yard dog': ['ajá', 'ń', 'sùn'], 'yard kitten': ['ọmọ', 'ológbò', 'ń', 'ṣeré', 'níta'],
  'find playing': ['ọmọ', 'ṣeré'], 'find father': ['bàbá', 'sọ̀rọ̀', 'lórí', 'fóònù'], 'dip ibadan': ['mò', 'lọ', 'sí', 'ibìkan', 'ní', 'ìbàdàn'],
  'pot dontTouch': ['má', 'kàn', 'án'], 'pot dontDoThat': ['ṣe', 'bẹ́ẹ̀'], 'ear dontFear': ['ṣe', 'bẹ̀rù'], 'ear wantDrink': ['mu', 'omi'], 'ear wePlay': ['máa', 'ọgbà'],
  'momo ibadan': ['lọ', 'sí', 'ibìkan', 'ní', 'ìbàdàn'], 'bus lastYear': ['sí', 'ìlú', 'ìbàdàn', 'lọ́dún', 'tó', 'kọjá'], 'bus didnt': ['kò', 'ilé-ẹ̀kọ́', 'lónìí'], 'bus tomorrow': ['màá', 'ọjà', 'lọ́la'], 'bus wont': ['mi ò ní', 'ọ̀la'], 'evening dog': ['ajá', 'sùn'], 'recap dog': ['ajá', 'sùn'],
};
/** Said after the new words, where two of them make something else together. */
export const TOGETHER = { 'yard baby': 'Together, ọmọ ọwọ́ is a baby.', 'yard kitten': 'Together, ọmọ ológbò is a kitten. English puts in “the” here; this sentence has no náà.', 'find father': 'As in English, talking “on” the phone.', 'sort leaf': 'You met lẹ́wà with the clothes. Both words mean “is beautiful”.', 'bus lastYear': 'Together, the last three say “last year”.', 'bus wont': 'The last stop said lọ́la. That is ní ọ̀la run together.' };
/** The part of a longer entry that is meant in these sentences, for the line of new words. The bubble has the entry whole. */
export const BRIEF = { 'fẹ́': 'want to', 'jẹun': 'eat', 'aṣọ': 'cloth, clothes', 'sunkún': 'cry', 'ṣeré': 'play', 'lórí': 'on', 'bàbá': 'father', 'tó': 'that', 'án': 'it' };
/** Which word is meant, where one spelling is several (describing/gloss.js, SENSES). The same in every sentence here, but for mi ò ní, which app.js explains as one. */
export const SENSE = { 'fẹ́': 'want', ti: 'already', 'ní': 'at', 'kò': 'not', 'tó': 'that' };
export const STOPS = [['lastYear', 1, 'last year', 'Mo, “I”, and nothing after it: I went.'], ['didnt', 1, 'today', 'Kò: he or she did not.'], ['ibadan', 2, 'now', 'Mò ń: I am going.'], ['tomorrow', 1, 'tomorrow', 'Màá: “I will”, said as one word.'], ['wont', 3, 'tomorrow', 'mi ò ní: I will not.']]; // sentence, how many words stand in front of lọ
export const JOBS = [3, 2, 0]; // the stops asked for
export const CUT_TI = LESSONS['want-done'].sides[1].built; // "Mo ti", accepted in plan/patterns-inventory.md
export const EVENING = [ // sentence, the small word, what to look at, the picture
  ['playing', 'ń', 'The ball is still bouncing.', { action: 'play', state: 'during', kid: 6 }], ['wantEat', 'fẹ́', 'The plate is still full.', { action: 'eat', state: 'before', kid: 3 }],
  ['ateA', 'ti', 'The plate is empty.', { action: 'eat', state: 'after', kid: 3 }], ['kit:ma_sunkun_not_cry', 'má', 'Somebody is telling the little one to stop.', { action: 'cry', state: 'during', kid: 2 }], ['dog', 'ń', 'It is happening now.', null],
];
