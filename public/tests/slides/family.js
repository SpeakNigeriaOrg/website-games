// The family trees of the classes. A person: [id, Yorùbá, English, portrait, x, y] in hundredths of the slide; me: the one who is speaking. links: [the couple, their children].
const n = (...t) => t.map((x) => ({ n: x }));
const top = (a, b, c, e) => [['bb', n('bàbá', 'bàbá'), 'father’s father', 'grandpa', a, 15], ['ib', n('ìyá', 'bàbá'), 'father’s mother', 'oldwoman', b, 15], ['bi', n('bàbá', 'ìyá'), 'mother’s father', 'oldman', c, 15], ['ii', n('ìyá', 'ìyá'), 'mother’s mother', 'grandma', e, 15]];
export const TREES = {
  // parents and children
  small: { size: 34, people: [['b', n('bàbá'), 'father', 'dad', 28, 24], ['i', n('ìyá'), 'mother', 'mum', 72, 24], ['ok', n('ọmọ', 'ọkùnrin'), 'boy child, son', 'friend', 28, 72], ['ob', n('ọmọ', 'obìnrin'), 'girl child, daughter', 'child', 72, 72]], links: [['b', 'i', ['ok', 'ob']]] },
  // grandparents, parents, brothers and sisters
  grand: { size: 22, me: 'me', people: [...top(13, 37, 63, 87), ['b', n('bàbá'), 'father', 'dad', 25, 48], ['i', n('ìyá'), 'mother', 'mum', 75, 48], ['eg', n('ẹ̀gbọ́n'), 'older brother or sister', 'tall', 22, 81], ['me', n('èmi'), 'I, me', 'child', 50, 81], ['ab', n('àbúrò'), 'younger brother or sister', 'small', 78, 81]], links: [['bb', 'ib', ['b']], ['bi', 'ii', ['i']], ['b', 'i', ['eg', 'me', 'ab']]] },
  // the brothers and sisters of father and mother, and their children
  wide: { size: 20, me: 'me', people: [...top(13, 37, 63, 87), ['eb', n('ẹ̀gbọ́n', 'bàbá'), 'father’s older brother: uncle', 'uncle', 13, 48], ['b', n('bàbá'), 'father', 'dad', 37, 48], ['i', n('ìyá'), 'mother', 'mum', 63, 48], ['ai', n('àbúrò', 'ìyá'), 'mother’s younger sister: aunt', 'miss', 87, 48], ['oeb', n('ọmọ', 'ẹ̀gbọ́n', 'bàbá'), 'uncle’s child: cousin', 'cousin2', 13, 81], ['me', n('èmi'), 'I, me', 'child', 50, 81], ['oai', n('ọmọ', 'àbúrò', 'ìyá'), 'aunt’s child: cousin', 'cousin', 87, 81]], links: [['bb', 'ib', ['eb', 'b']], ['bi', 'ii', ['i', 'ai']], ['b', 'i', ['me']], ['eb', null, ['oeb']], ['ai', null, ['oai']]] },
};
