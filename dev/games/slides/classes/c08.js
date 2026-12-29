// Class 8, game day: my face and neck.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', tell: 'Make a face: laugh, then cry. The children say which one it is.' },
  { kind: 'mime', words: ['rerin', 'sunkun', 'korin', 'jeun', 'mu', 'wo'], turns: 5 },
  { kind: 'board', words: ['oju', 'eti', 'imu', 'enu', 'eyin', 'ete', 'ereke', 'agbon', 'orun', 'rerin', 'sunkun', 'korin'] },
  { kind: 'missing', rounds: [{ show: ['eyin', 'ete', 'ereke', 'agbon'], gone: 'ereke' }, { show: ['rerin', 'sunkun', 'korin', 'wo'], gone: 'korin' }, { show: ['orun', 'ihoimu', 'imu', 'enu', 'oju'], gone: 'orun' }] },
  { kind: 'act', title: 'Who does what?', who: ['baba', 'iya', 'omo'], verbs: ['rerin', 'sunkun', 'korin', 'jeun', 'mu'], turns: 6 },
  { kind: 'ask', road: true, title: 'Listen, touch the picture, and the car drives on', asks: [{ right: 'ete', from: ['ete', 'eyin', 'enu', 'agbon'] }, { right: 'rerin', from: ['sunkun', 'rerin', 'korin', 'mu'] }, { right: 'agbon', from: ['agbon', 'orun', 'ereke', 'imu'] }, { right: 'sunkun', from: ['korin', 'sunkun', 'wo', 'rerin'] }, { right: 'ihoimu', from: ['ihoimu', 'imu', 'eti', 'oju'] }, { right: 'orun', from: ['ori', 'orun', 'irun', 'ete'] }] },
  { kind: 'bye', title: 'We know all of these!', words: ['eyin', 'ete', 'ereke', 'agbon', 'orun', 'ihoimu', 'rerin', 'sunkun', 'korin'] },
];
