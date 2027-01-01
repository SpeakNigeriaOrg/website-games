// Class 50, game day: parents and children, and what they do at home.
export default [
  { kind: 'hello', yo: ['Ẹ', 'káàbọ̀!'], en: 'Welcome! Today we play.', act: 'dance', cast: ['dad', 'child', 'mum', 'friend'], tell: 'Hold up a photo or a drawing of a person: “Ta ni yẹn?” Then each child shows somebody at home: “… mi nìyí.”' },
  { kind: 'tree', tree: 'small', calls: ['ob', 'b', 'i', 'ok'] },
  { kind: 'stage', bg: 'kitchen', who: ['baba', 'iya', 'omokunrin', 'omobinrin'], verbs: ['dana', 'jeun', 'mu', 'jo'], plays: [['baba', 'dana'], ['omobinrin', 'jeun'], ['iya', 'jo'], ['omokunrin', 'mu'], ['baba', 'jeun']] },
  { kind: 'missing', rounds: [{ show: ['okunrin', 'obinrin', 'omokunrin', 'omobinrin'], gone: 'omokunrin' }, { show: ['ebi', 'obi', 'ore', 'oluko'], gone: 'ebi' }, { show: ['baba', 'ebi', 'omobinrin', 'obi', 'oluko'], gone: 'obi' }] },
  { kind: 'change', turns: 10, lead: '“Everybody at home has something to do. Say who does what!”', title: 'Who does what at home? Pull the pictures', line: [{ r: 0 }, 'mi', 'ń', { r: 1 }, '.'], en: ['My', { r: 0 }, 'is', { r: 1 }, '.'], rails: [{ ids: ['iya', 'baba', 'ore', 'oluko'], en: { iya: 'mother', baba: 'father', ore: 'friend', oluko: 'teacher' } }, { ids: ['dana', 'gba', 'sun', 'ka', 'jo'], en: { dana: 'cooking', gba: 'sweeping', sun: 'sleeping', ka: 'reading', jo: 'dancing' } }], scene: { who: { r: 0 }, act: { r: 1 } } },
  { kind: 'simon', lead: '“Now we are all somebody in the family!”', cmds: [{ w: 'sun', yo: ['Ẹ', { w: 'sun' }, 'bí', { w: 'omo' }, '!'], en: 'Sleep like a child!' }, { w: 'jo', yo: ['Ẹ', { w: 'jo' }, 'bí', { w: 'iya' }, '!'], en: 'Dance like Mother!' }, { w: 'dana', yo: ['Ẹ', { w: 'dana' }, 'bí', { w: 'baba' }, '!'], en: 'Cook like Father!' }] },
  { kind: 'mime', words: ['dana', 'gba', 'sun', 'jeun', 'fo_', 'ka'], turns: 4 },
  { kind: 'windows', items: ['noosi', 'omobinrin', 'ebi', 'jagunjagun', 'obi', 'oluko'], lead: '“Not everybody at the door is family. Ta ni yẹn?”' },
  { kind: 'bye', title: 'We know all of these!', words: ['ebi', 'obi', 'baba', 'iya', 'okunrin', 'obinrin', 'omokunrin', 'omobinrin'] },
];
