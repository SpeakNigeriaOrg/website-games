// Class 75, standard: my, your, his and her; me, you, him and her. Curriculum slides 196 to 198, 48 and 49. Added: each small word stands in a phrase with a thing we know.
const notes = { oo: 'One word for his, her and its: rẹ̀. The voice goes down.', o: 'For a friend: rẹ.', e: 'For more than one, or for one older person: yín.' }, give = { oo: 'After fún we say un: fún un.', o: 'You will also hear: fún ọ.' };
export default [
  { kind: 'hello', yo: ['Ìwé', 'mi!'], en: 'My book! Today: my, your, his and her.', act: 'lift', tell: 'Hold something up: “Ìwé mi!” Each child holds up something of their own and says “… mi!”' },
  { kind: 'persons', mode: 'mine', title: 'Whose is it?', set: ['mo', 'o', 'oo'], things: ['iwe', 'bata', 'aja'], notes, tell: 'Press the orange button. The one in the light is the owner. Then give turns.' },
  { kind: 'persons', mode: 'mine', title: 'Whose is it? More than one owner', set: ['a', 'e', 'won'], things: ['ile', 'aja', 'aso'], notes, tell: 'Press the orange button, then give turns.' },
  { kind: 'meant', mode: 'mine', title: 'Listen! Whose is it?', calls: [{ p: 'mo', v: 'iwe', or: ['oo', 'bata'] }, { p: 'won', v: 'ile', or: ['a', 'aja'] }, { p: 'o', v: 'aja', or: ['mo', 'iwe'] }] },
  { kind: 'persons', mode: 'obj', title: 'The teacher gave it to … whom?', set: ['mo', 'o', 'oo', 'a', 'e', 'won'], things: ['iwe', 'bata', 'aso'], notes: give, tell: 'Fún is “give”. Press the orange button to hear all six. Then give turns.' },
  { kind: 'meant', mode: 'obj', title: 'Listen! Who got it?', calls: [{ p: 'mo', v: 'iwe', or: ['a', 'aso'] }, { p: 'oo', v: 'bata', or: ['o', 'iwe'] }, { p: 'won', v: 'aso', or: ['oo', 'bata'] }] },
  { kind: 'bye', title: 'Say it: … mi!', words: ['iwe', 'bata', 'aja', 'ile', 'aso', 'apoiwe'] },
];
