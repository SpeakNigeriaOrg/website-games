// Class 63, standard: the times of the day and their greetings. Curriculum slides 163 to 170. Added: how ojúmọ́ and ìrọ̀lẹ́ are built.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Ask: “Is it light or dark where you are? What do you see outside?”' },
  { kind: 'cards', words: [{ w: 'idaji', s: [{ n: 'Àkùkọ' }, 'ń', { v: 'kọ' }, 'ní', { w: 'idaji' }, '.'], se: 'The cock crows at dawn.' }, { w: 'iyaleta', s: ['Mò', 'ń', { w: 'kawe' }, 'ní', { w: 'iyaleta' }, '.'], se: 'I read in the late morning.' }, { w: 'irole', s: ['À', 'ń', { w: 'sere' }, 'ní', { w: 'irole' }, '.'], se: 'We play in the evening.' }, { w: 'oru', s: ['Mò', 'ń', { w: 'sun' }, 'ní', { w: 'oru' }, '.'], se: 'I sleep in the middle of the night.' }] },
  { kind: 'sky', title: 'Move the sun through the whole day', tell: 'Press the orange button to move the sun. Say each greeting. Then give turns.', stops: [
    { w: 'idaji', sky: 'dawn', time: 'before 6', yo: ['Ẹ', 'kú', 'ìdájí!'], en: 'Good morning, very early!' },
    { w: 'aaro', sky: 'morning', time: '5 to 10', yo: ['Ẹ', 'káàárọ̀!'], en: 'Good morning!' },
    { w: 'iyaleta', sky: 'morning', time: '10 to 12', yo: ['Ẹ', 'kú', 'ìyálẹ̀ta!'], en: 'Good late morning!' },
    { w: 'osan', sky: 'noon', time: '12 to 4', yo: ['Ẹ', 'káàsán!'], en: 'Good afternoon!' },
    { w: 'irole', sky: 'evening', time: '4 to 6:30', yo: ['Ẹ', 'kúrọ̀lẹ́!'], en: 'Good evening!' },
    { w: 'ale', sky: 'night', time: '6:30 to 12', yo: ['Ẹ', 'káalẹ́!'], en: 'Good evening! (at night)' },
    { w: 'oru', sky: 'deep', time: 'after 12', yo: ['Ẹ', 'kú', 'ààjìn!'], en: 'A greeting for the middle of the night' }] },
  { kind: 'build', title: 'What is a new day?', parts: [['ojú', 'face'], ['mọ́', 'be clean', 'v']], whole: 'ojúmọ́', w: 'aaro', en: 'daybreak: the face of the day is clean', why: 'So we greet: “Ẹ kú ojúmọ́!”', then: [{ title: 'And ìrọ̀lẹ́?', parts: [['ì', 'the thing that…'], ['rọ̀', 'be soft', 'v'], ['alẹ́', 'night']], whole: 'ìrọ̀lẹ́', w: 'irole', en: 'evening: when the day grows soft' }] },
  { kind: 'change', title: 'What do you do, and when? Pull the pictures', line: ['Mò', 'ń', { r: 0 }, 'ní', { r: 1 }, '.'], en: ['I', { r: 0 }, { r: 1 }, '.'], rails: [{ ids: ['foyin', 'jeun', 'kawe', 'sere', 'sun'], en: { foyin: 'brush my teeth', jeun: 'eat', kawe: 'read', sere: 'play', sun: 'sleep' } }, { ids: ['aaro', 'iyaleta', 'osan', 'irole', 'ale'], en: { aaro: 'in the morning', iyaleta: 'in the late morning', osan: 'in the afternoon', irole: 'in the evening', ale: 'at night' } }], scene: { cast: ['child'], act: { r: 0 }, thing: { r: 1 } }, tell: 'The child pulls both pictures and says the sentence. Is it true?' },
  { kind: 'ask', asks: [{ right: 'iyaleta', from: ['iyaleta', 'irole', 'oru'] }, { right: 'irole', from: ['aaro', 'irole', 'ale'] }, { right: 'idaji', from: ['oru', 'osan', 'idaji'] }, { right: 'oru', from: ['oru', 'idaji', 'irole'] }] },
  { kind: 'bye', words: ['idaji', 'aaro', 'iyaleta', 'osan', 'irole', 'ale', 'oru'] },
];
