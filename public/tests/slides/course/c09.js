// Class 9, standard: my arms and hands. Curriculum slides 7, 13, 15, 19, 26. Added: clap, lift, write, in the sentence of class 7; the wrist is the neck of the hand.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome back!', tell: 'Say: “Fi ọwọ́ sí àgbọ̀n!”, then the neck and the ear. Then hold up your own hand: “Which hand did you use? What is a hand?”' },
  { kind: 'cards', words: ['ejika', 'apa', 'igunpa', 'abiya'] },
  { kind: 'body', fig: 'child', title: 'My arm', parts: ['ejika', 'apa', 'igunpa', 'owo'], turns: 4 },
  { kind: 'cards', lead: '“Follow the arm down to the end. What is there? You have said it many times: ọwọ́!”', words: ['owo', 'ika', 'eekanna', 'orunowo'] },
  { kind: 'body', fig: 'hand', title: 'My hand', parts: ['owo', 'ika', 'eekanna', 'orunowo'], turns: 4 },
  { kind: 'build', title: 'The hand has a neck! Where is it?', parts: [['ọrùn', 'neck'], ['ọwọ́', 'hand']], whole: 'ọrùn ọwọ́', w: 'orunowo', en: 'wrist: the neck of the hand' },
  { kind: 'coming', lead: 'Hold up both hands. “What can two hands do?” Let the children show you.', from: ['ejika', 'apa', 'owo', 'ika'], to: ['patewo', 'gbe', 'ko'], title: 'What are the hands doing?', tell: 'Let the children do each one with their own hands. Then go on to the words.' },
  { kind: 'cards', words: ['patewo', 'gbe', 'ko'] },
  { kind: 'change', grow: true, title: 'Pull a person. Pull what they do', line: [{ r: 0 }, 'ń', { r: 1 }, '.'], en: [{ r: 0 }, 'is', { r: 1 }, '.'], rails: [{ ids: ['baba', 'iya', 'oluko', 'omo'] }, { ids: ['patewo', 'gbe', 'ko', 'korin'], en: { patewo: 'clapping', gbe: 'lifting a box', ko: 'writing', korin: 'singing' } }], scene: { who: { r: 0 }, act: { r: 1 } }, tell: 'You know this sentence already: only the doing-words are new. The child pulls the pictures and says it; everybody acts it.' },
  { kind: 'build', lead: '“Look at these three pieces, and move your hands the way they say!”', title: 'Flat hands, put together. What is that?', parts: [['pa', 'put together', 'v'], ['àtẹ́', 'something flat'], ['ọwọ́', 'hand']], whole: 'pàtẹ́wọ́', w: 'patewo', en: 'to clap: to put your flat hands together' },
  { kind: 'ask', asks: [{ right: 'owo', from: ['owo', 'apa', 'ejika'] }, { right: 'patewo', from: ['patewo', 'gbe', 'ko'] }, { right: 'igunpa', from: ['igunpa', 'abiya', 'ejika', 'apa'] }, { right: 'eekanna', from: ['ika', 'eekanna', 'orunowo', 'owo'] }] },
  { kind: 'bye', words: ['ejika', 'apa', 'igunpa', 'abiya', 'owo', 'ika', 'eekanna', 'orunowo', 'patewo', 'gbe', 'ko'] },
];
