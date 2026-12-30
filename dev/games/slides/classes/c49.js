// Class 49, standard: magic words: sorry and thank you. Curriculum slides 117 to 120. Added: fall down, break, give; how dúpẹ́ is built.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today: magic words.', tell: 'Ask: “What do you say when somebody falls down?”' },
  { kind: 'bubble', scenes: [
    { cast: ['friend', 'child'], acts: ['fall', 'call'], by: 1, en: 'A friend falls down.', right: ['Pẹ̀lẹ́!'], mean: 'Sorry!' },
    { cast: ['grandma', 'child'], acts: ['cry', 'touch'], by: 1, en: 'Grandmother is not well.', right: ['Ẹ', 'pẹ̀lẹ́!'], mean: 'Sorry! (to an older person)', tell: 'With ẹ in front we show respect. Everybody says it gently.' },
    { cast: ['friend', 'child'], acts: ['cry', 'talk'], by: 1, thing: '=brokenbowl', en: 'I broke my friend’s bowl.', right: ['Má', { v: 'bínú!' }], mean: 'I am sorry! (Don’t be angry.)' },
    { cast: ['mum', 'child'], acts: ['look', 'kneel'], by: 1, thing: '=brokenbowl', en: 'And this was Mother’s bowl.', right: ['Ẹ', 'má', { v: 'bínú!' }], mean: 'I am sorry! (to an older person)' }] },
  { kind: 'cards', words: [{ w: 'subu', s: [{ w: 'omo' }, 'ń', { w: 'subu' }, '.'], se: 'The child is falling down.' }, { w: 'pele', s: ['Pẹ̀lẹ́,', 'óyá', { w: 'dide' }, '.'], se: 'Sorry! Come on, stand up.' }, { w: 'emabinu', s: ['Ẹ', 'má', { v: 'bínú' }, 'pé', 'mi', 'ò', { v: 'fọ' }, { w: 'abo' }, '.'], se: 'I am sorry that I did not wash the bowls.' }] },
  { kind: 'bubble', scenes: [
    { cast: ['friend', 'child'], acts: ['give', 'laugh'], by: 1, en: 'A friend gives me something.', right: ['O', { v: 'ṣe' }, 'é!'], mean: 'Thank you!' },
    { cast: ['mum', 'child'], acts: ['give', 'kneel'], by: 1, en: 'Mother gives me new clothes.', right: ['Ẹ', { v: 'ṣe' }, 'é!'], mean: 'Thank you! (to an older person)' }] },
  { kind: 'cards', words: [{ w: 'ese_e', s: [{ w: 'iya' }, 'mi,', 'ẹ', { v: 'ṣe' }, 'é', 'tí', 'ẹ', { v: 'ra' }, { w: 'aso' }, 'fún', 'mi', '.'], se: 'Mother, thank you for buying me clothes.' }] },
  { kind: 'build', title: 'How do we give thanks?', parts: [['dá', 'give', 'v'], ['ọpẹ́', 'thanks']], whole: 'dúpẹ́', w: 'dupe', en: 'give thanks', why: 'Mo dúpẹ́ also means “thank you”.' },
  { kind: 'change', title: 'What are you thankful for? Pull a picture', line: ['Ẹ', { v: 'ṣe' }, 'é', 'tí', 'ẹ', { v: 'ra' }, { r: 0 }, 'fún', 'mi', '.'], en: ['Thank you for buying me', { r: 0 }, '.'], bg: 'market', rails: [{ ids: ['aso', 'bata', 'iwe', 'fila', 'isu'], en: { aso: 'clothes', bata: 'shoes', iwe: 'a book', fila: 'a cap', isu: 'a yam' } }], scene: { cast: ['child'], act: 'kneel', thing: { r: 0 } } },
  { kind: 'sort', title: 'To whom do I say it? Touch a card, then its box', boxes: [{ w: 'ore', yo: [{ w: 'ore' }], en: 'a friend' }, { w: 'iyaagba', yo: [{ w: 'iyaagba' }], en: 'grandmother' }], cards: [{ yo: ['Pẹ̀lẹ́!'], b: 0 }, { yo: ['Ẹ', 'ṣe', 'é!'], b: 1 }, { yo: ['Má', 'bínú!'], b: 0 }, { yo: ['Ẹ', 'pẹ̀lẹ́!'], b: 1 }, { yo: ['O', 'ṣe', 'é!'], b: 0 }, { yo: ['Ẹ', 'má', 'bínú!'], b: 1 }] },
  { kind: 'bye', title: 'Magic words we know', words: ['pele', 'epele', 'mabinu', 'emabinu', 'ose_e', 'ese_e', 'dupe'] },
];
