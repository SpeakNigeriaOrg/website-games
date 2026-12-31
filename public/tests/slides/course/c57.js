// Class 57, standard: my, your, his, our; whose is it? And to whom is it given?
const notes = { oo: 'One word for his, her and its: rẹ̀. The voice goes down.', o: 'For a friend: rẹ.', e: 'For more than one, or for one older person: yín.' }, give = { oo: 'After fún we say un: fún un.', o: 'You will also hear: fún ọ.' };
export default [
  { kind: 'hello', yo: ['Ìwé', 'mi!'], en: 'My book! Today: my, your, his and her.', act: 'lift', tell: '“We showed our family: ìyá mi, bàbá mi. That small word mi works for everything you have!” Hold something up: “Ìwé mi!” Each child holds up something of their own and says “… mi!”' },
  { kind: 'persons', mode: 'mine', title: 'Whose is it?', set: ['mo', 'o', 'oo'], things: ['iwe', 'bata', 'aja'], notes, tell: 'Press the orange button. The one in the light is the owner. Then give turns.' },
  { kind: 'persons', mode: 'mine', title: 'Whose is it? More than one owner', set: ['a', 'e', 'won'], things: ['ile', 'aja', 'aso'], notes, tell: 'Press the orange button, then give turns.' },
  { kind: 'meant', mode: 'mine', title: 'Listen! Whose is it?', calls: [{ p: 'mo', v: 'iwe', or: ['oo', 'bata'] }, { p: 'won', v: 'ile', or: ['a', 'aja'] }, { p: 'o', v: 'aja', or: ['mo', 'iwe'] }] },
  { kind: 'friends', lead: 'Look everywhere, then hold something up: “Ìwé mi dà? … Ìwé ta ni?” You know ta from “Ta ni èyí?”', title: 'Lost and found', r: ['iwe', 'fila', 'apoiwe', 'aja', 'keke', 'foonu'], en: { iwe: 'book', fila: 'cap', apoiwe: 'school bag', aja: 'dog', keke: 'bicycle', foonu: 'phone' }, asks: [
    { q: [{ r: 0 }, 'mi', 'dà', '?'], qEn: 'Where is my {r}?', answers: [{ yo: [{ r: 0 }, 'rẹ', 'rèé', '!'], en: 'Here is your {r}!', act: 'give' }, { yo: ['Mi', 'ò', { v: 'mọ̀' }, '.'], en: 'I don’t know.', act: 'shake' }] },
    { q: [{ r: 0 }, 'ta', 'ni', '?'], qEn: 'Whose {r} is it?', answers: [{ yo: ['Tèmi', 'ni', '!'], en: 'It is mine!', act: 'glad' }, { yo: ['Tìrẹ', 'ni', '!'], en: 'It is yours!', act: 'hand' }], start: ['Tèmi'] }], turns: 5, tell: 'Remember the end of the song about the body, “Tìrẹ ni Olúwa”? Tìrẹ is yours, tèmi is mine.' },
  { kind: 'persons', lead: '“Somebody has a book. Where did they get it? The teacher gave it!” Give a child something through the camera.', mode: 'obj', title: 'The teacher gave it to … whom?', set: ['mo', 'o', 'oo', 'a', 'e', 'won'], things: ['iwe', 'bata', 'aso'], notes: give, tell: 'Fún is “give”. Press the orange button to hear all six. Then give turns.' },
  { kind: 'meant', mode: 'obj', title: 'Listen! Who got it?', calls: [{ p: 'mo', v: 'iwe', or: ['a', 'aso'] }, { p: 'oo', v: 'bata', or: ['o', 'iwe'] }, { p: 'won', v: 'aso', or: ['oo', 'bata'] }] },
  { kind: 'bye', title: 'Say it: … mi!', words: ['iwe', 'bata', 'aja', 'ile', 'aso', 'apoiwe'] },
];
