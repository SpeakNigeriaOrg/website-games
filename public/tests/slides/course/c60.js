// Class 60, game day: sorry and thank you.
const P = [['Pẹ̀lẹ́!'], ['Ẹ', 'pẹ̀lẹ́!'], ['Má', 'bínú!'], ['Ẹ', 'má', 'bínú!'], ['O', 'ṣe', 'é!'], ['Ẹ', 'ṣe', 'é!']];
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Say thank you to one person in the class.' },
  { kind: 'bubble', scenes: [
    { cast: ['friend', 'child'], acts: ['fall', 'call'], by: 1, en: 'A friend falls down.', right: P[0], mean: 'Sorry!', from: [P[0], P[2], P[4]] },
    { cast: ['dad', 'child'], acts: ['give', 'laugh'], by: 1, en: 'Father gives me something.', right: P[5], mean: 'Thank you! (to an older person)', from: [P[4], P[5], P[1]] },
    { cast: ['mum', 'child'], acts: ['look', 'kneel'], by: 1, thing: '=brokenbowl', en: 'I broke Mother’s bowl.', right: P[3], mean: 'I am sorry! (to an older person)', from: [P[3], P[2], P[5]] },
    { cast: ['grandpa', 'friend'], acts: ['cry', 'touch'], by: 1, en: 'Grandfather is not well.', right: P[1], mean: 'Sorry! (to an older person)', from: [P[0], P[1], P[3]] },
    { cast: ['child', 'friend'], acts: ['give', 'laugh'], by: 1, en: 'A friend gives me something.', right: P[4], mean: 'Thank you!', from: [P[5], P[2], P[4]] }] },
  { kind: 'friends', hidden: true, title: 'A present! What did you give me?', q: ['Kí', 'lo', { v: 'fẹ́' }, '?'], qEn: 'What do you want?', p: ['salubata', 'fila_pupa', 'aagoowo', 'keke', 'aja_funfun', 'wura'], line: [{ v: 'Fún' }, 'mi', 'ní', { p: 0 }, '!'], lineEn: 'Give me {0}!', en: { salubata: 'sandals', fila_pupa: 'a red cap', aagoowo: 'a watch', keke: 'a bicycle', aja_funfun: 'a white dog', wura: 'gold' }, start: [{ v: 'Fún' }, 'mi'], turns: 5, tell: 'One child asks. The other one says what they want as a present. The class finds it, and everybody pretends to give it. Then: “O ṣe é!”' },
  { kind: 'friends', hidden: true, lead: '“You asked for presents. And look, here they come!”', title: 'The presents are here! Who gave you what?', q: ['Kí', 'ni', { r: 0 }, { v: 'fún' }, 'ẹ', '?'], qEn: 'What did {r} give you?', r: ['iya', 'baba', 'iyaagba', 'oluko'], p: ['aso', 'bata', 'iwe', 'fila', 'keke', 'aago'], line: [{ r: 0 }, { v: 'fún' }, 'mi', 'ní', { p: 0 }, '.'], lineEn: '{r} gave me {0}.', en: { iya: 'Mother', baba: 'Father', iyaagba: 'Grandmother', oluko: 'the teacher', aso: 'clothes', bata: 'shoes', iwe: 'a book', fila: 'a cap', keke: 'a bicycle', aago: 'a clock' }, turns: 5, tell: 'The children know fún from “Olùkọ́ fún mi ní ìwé”. One child asks about a person, the other one says what they got. Then everybody thanks that person: “Ẹ ṣe é!”' },
  { kind: 'mime', words: ['subu', 'sunkun', 'dide', 'kunle', 'rerin', 'fun'], turns: 4 },
  { kind: 'spell', turns: 8, title: 'Put the pieces in order', unit: 'piece', rounds: [{ w: 'dupe', letters: ['dú', 'pẹ́'] }, { w: 'pele', letters: ['Pẹ̀', 'lẹ́'] }, { w: 'mabinu', letters: ['Má', 'bí', 'nú'] }, { w: 'emabinu', letters: ['Ẹ', 'má', 'bí', 'nú'] }] },
  { kind: 'bye', title: 'Magic words we know', words: ['pele', 'epele', 'mabinu', 'emabinu', 'ose_e', 'ese_e', 'dupe'] },
];
