// Class 1, standard: names. Curriculum slides 1 to 6. Added: the first doing-words (stand up, sit down, come, go).
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome!', tell: 'Say hello to each child by name.' },
  { kind: 'steps', title: 'Our class', tell: 'Read each rule with the class.', items: [{ w: 'r_hand', en: 'Raise your hand to speak' }, { w: 'r_camera', en: 'Keep your camera on' }, { w: 'r_quiet', en: 'Listen when somebody is speaking' }, { w: 'r_one', en: 'Only one thing open: this class' }, { w: 'r_yoruba', en: 'Speak as much Yorùbá as you can' }, { w: 'r_joy', en: 'Enjoy the class and be proud!' }] },
  { kind: 'cards', words: ['oluko', 'akekoo'] },
  { kind: 'line', line: ['Orúkọ', 'mi', 'ni', { blank: 1 }], en: 'My name is ….', ask: ['Kí', 'ni', 'orúkọ', 'rẹ?'], askEn: 'What is your name?', turns: 10 },
  { kind: 'cards', words: ['dide', 'jokoo', 'wa', 'lo'] },
  { kind: 'simon', cmds: [{ w: 'dide', yo: ['Ẹ', { w: 'dide' }, '!'], en: 'Stand up, everybody!' }, { w: 'jokoo', yo: ['Ẹ', { w: 'jokoo' }, '!'], en: 'Sit down, everybody!' }, { w: 'wa', yo: ['Ẹ', { w: 'wa' }, '!'], en: 'Come, everybody! (Come close to the camera.)' }, { w: 'lo', yo: ['Ẹ', { w: 'lo' }, '!'], en: 'Go, everybody! (Go away from the camera.)' }, { w: 'dide', yo: ['Ẹ', { w: 'dide' }, '!'], en: 'Stand up, everybody!' }, { w: 'jokoo', yo: ['Ẹ', { w: 'jokoo' }, '!'], en: 'Sit down, everybody!' }] },
  { kind: 'change', title: 'Now you give the orders! Pull a picture', line: ['Ẹ', { r: 0 }, '!'], en: [{ r: 0 }, ', everybody!'], rails: [{ ids: ['dide', 'jokoo', 'wa', 'lo'], en: { dide: 'stand up', jokoo: 'sit down', wa: 'come', lo: 'go' } }], scene: { cast: ['child', 'friend'], act: { r: 0 } }, tell: 'The child pulls a picture and says the order. Everybody does it.' },
  { kind: 'ask', asks: [{ right: 'oluko', from: ['oluko', 'akekoo'] }, { right: 'dide', from: ['dide', 'jokoo', 'lo'] }, { right: 'akekoo', from: ['oluko', 'akekoo', 'wa'] }, { right: 'wa', from: ['dide', 'jokoo', 'wa', 'lo'] }] },
  { kind: 'bye', words: ['oluko', 'akekoo', 'dide', 'jokoo', 'wa', 'lo'] },
];
