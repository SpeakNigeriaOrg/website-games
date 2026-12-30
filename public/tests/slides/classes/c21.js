// Class 21, standard: school things and furniture. Curriculum slides 41, 43, 45, 46. Added: climb, read, write.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Everybody holds up a book or something to write with.' },
  { kind: 'cards', words: [{ w: 'apoiwe', s: [{ w: 'iya' }, 'ra', { w: 'apoiwe' }, 'tuntun', 'fún', 'mi.'], se: 'Mother bought me a new school bag.' }, { w: 'iwe', s: ['Ayọ̀', { v: 'kọ' }, 'iṣẹ́', 'sínú', { w: 'iwe' }, '.'], se: 'Ayo wrote his work in the notebook.' }, { w: 'aago', s: [{ w: 'aago' }, 'yìí', 'ò', { v: 'ṣiṣẹ́' }, 'mọ́.'], se: 'This clock does not work any more.' }, { w: 'aagoowo', s: ['Mo', 'ti', { v: 'ní' }, { w: 'aagoowo' }, '.'], se: 'I have a wrist watch now.' }] },
  { kind: 'cards', words: [{ w: 'apoti', s: [{ w: 'gbe' }, { w: 'apoti' }, 'yẹn', 'fún', 'mi.'], se: 'Bring me that stool.' }, { w: 'akaba', s: ['Túndé', { v: 'gun' }, { w: 'akaba' }, '.'], se: 'Tunde climbed the ladder.' }, 'aga', 'tabili'] },
  { kind: 'cards', words: ['gun', 'gbe', 'ka', 'ko'] },
  { kind: 'put', title: 'Where is the book? Put it somewhere', thing: 'iwe', bg: 'school', size: 22, set: [['tabili', 27, 66, 50], ['apoiwe', 75, 64, 46]], spots: [{ yo: [{ w: 'lori' }, { w: 'tabili' }], en: 'on the table', at: [27, 40] }, { yo: [{ w: 'labe' }, { w: 'tabili' }], en: 'under the table', at: [27, 78], under: 1 }, { yo: [{ w: 'ninu' }, { w: 'apoiwe' }], en: 'in the school bag', at: [75, 40], under: 1 }] },
  { kind: 'scene', bg: 'school', title: 'In the classroom', items: ['apoiwe', 'iwe', 'aago', 'aagoowo', 'apoti', 'akaba', 'aga', 'tabili'], turns: 5 },
  { kind: 'build', title: 'What is a school bag?', parts: [['àpò', 'a bag'], ['ìwé', 'a book']], whole: 'àpò ìwé', w: 'apoiwe', en: 'school bag: a bag for books' },
  { kind: 'build', title: 'Where do books live?', parts: [['ilé', 'a house'], ['ìwé', 'a book']], whole: 'ilé ìwé', draw: 'school', en: 'school: the house of books' },
  { kind: 'build', title: 'And a wrist watch?', parts: [['aago', 'a clock'], ['ọwọ́', 'the hand']], whole: 'aago ọwọ́', w: 'aagoowo', en: 'wrist watch: a clock for the hand' },
  { kind: 'line', open: true, cast: ['child', 'friend'], line: ['Mo', { v: 'ní' }, { blank: 1 }], en: 'I have ….', title: 'What do you have at home?', tell: 'The curriculum’s homework, done together: each child shows or names a thing at home. Say its Yorùbá name for them, or look it up together.', ask: ['Kí', 'ni', 'èyí?'], askEn: 'What is this?', turns: 10 },
  { kind: 'ask', asks: [{ right: 'akaba', from: ['akaba', 'apoti', 'aga'] }, { right: 'iwe', from: ['apoiwe', 'iwe', 'tabili'] }, { right: 'gun', from: ['gun', 'gbe', 'ka'] }, { right: 'aago', from: ['aago', 'aagoowo', 'iwe', 'apoti'] }] },
  { kind: 'bye', words: ['apoiwe', 'iwe', 'aago', 'aagoowo', 'apoti', 'akaba', 'aga', 'tabili', 'gun', 'gbe', 'ka', 'ko'] },
];
