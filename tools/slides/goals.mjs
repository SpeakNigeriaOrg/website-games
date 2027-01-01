// What a slide is for, in one plain sentence made from what is on it: what the children learn or practise, with the real words and sentences. teach.mjs puts it in the lesson plan.
// Write it as one teacher tells another. No general remark that would fit every slide of its kind, no hint at something to be discovered, no personification.
// *…* is Yorùbá. say: the sentences of the slide, { yo, en, ask }; fresh: the words that are new in this class; old: whether the class has words from before.
export function goalOf(s, { W, say, fresh, n }) {
  const end = (t) => (/[.!?…]$/.test(t) ? t : t + '.'), nice = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1)), id = (w) => (typeof w === 'string' ? w : w.w), plain = (a) => [].concat(a ?? []).map((t) => (typeof t === 'string' ? t : t.w ? W[t.w].yo : t.v ?? t.n ?? '')).join(' ').replace(/\s+([,.!?;:…])/g, '$1').trim(), yo = (w) => `*${W[id(w)]?.yo ?? plain(w.yo)}*`;
  const some = (l, max = 6) => { const u = [...new Set(l.filter((w) => w && (W[id(w)]?.yo || w.yo)).map(yo))]; return u.length > max ? u.slice(0, max).join(', ') + ' and others' : nice(u); };
  const low = (t) => t.replace(/\s*\([^)]*\)/g, '').trim().replace(/\.$/, ''), ex = (x) => `*${x.yo}*${x.en ? ` (${low(x.en)})` : ''}`, tell = say.filter((x) => !x.ask), asks = say.filter((x) => x.ask), one = tell[0] ?? say[0], like = one ? ex(one) : '', two = (l = tell) => nice(l.slice(0, 2).map(ex));
  const joined = (b) => { const p = b.parts.map(([y, en]) => `*${y}* (${en})`); return `*${b.whole}* (${b.en.split(':')[0]}) is made of ${nice(p)}`; }, rails = (s.rails ?? []).length;
  const PEOPLE = { sub: { mo: 'I', o: 'you', oo: 'he or she', a: 'we', e: 'you (several people)', won: 'they', e1: 'you (one older person)', won1: 'he or she (one older person)' }, mine: { mo: 'my', o: 'your', oo: 'his or her', a: 'our', e: 'your (several people)', won: 'their' }, obj: { mo: 'me', o: 'you', oo: 'him or her', a: 'us', e: 'you (several people)', won: 'them' } }, WHO = (l, m = 'sub') => nice([...new Set(l)].filter((p) => !l.includes('e1') || /1$/.test(p)).map((p) => `“${PEOPLE[m][p]}”`));
  const G = {
    hello: () => (n === 1 ? 'Greet the children and hear their names.' : 'Greet each child by name and get them speaking before the new part begins.'),
    bye: () => 'Repeat the words of this class and say goodbye.',
    steps: () => 'Explain the rules of the class: when to speak, when to listen, and that the camera stays on.',
    cards: () => { const l = (s.words ?? []).map(id), a = l.filter((w) => fresh.has(w)), b = l.filter((w) => !fresh.has(w)), with_ = a.length && say.length ? ' They also hear some of them in a sentence.' : ''; return (a.length ? `Teach ${some(a, 9)}. The children repeat ${a.length > 1 ? 'each word' : 'it'} after you.` : say.length ? `Use words that the children know in a new sentence. For example, ${nice(say.slice(0, 2).map(ex))}.` : `Repeat ${some(b, 9)} from earlier classes.`) + (a.length && b.length ? ` Repeat ${some(b)} from earlier classes.` : '') + with_; },
    line: () => `Each child completes this sentence for themselves: ${like}`,
    film: () => (s.tone ? `The children hear the difference in tone between ${some([s.tone.a, s.tone.b].filter(Boolean))}.` : say.length ? `Introduce ${nice(say.slice(0, 3).map(ex))}. The pictures show the meaning, so let the children say what they think it is before you explain.` : (() => { const l = [...new Set((s.shots ?? []).flatMap((x) => [x.say, ...(x.items ?? []).map((i) => i.say)]).filter(Boolean).map((t) => plain(t).replace(/ · /g, '·')))].filter((t) => !/^[….\s]*$/.test(t)).slice(0, 4); return `Introduce ${nice(l.map((t) => `*${t}*`))}. The pictures show the meaning, so let the children say what they think it is before you explain.`; })()),
    simon: () => `Check that the children understand sentences such as ${like}. They answer with a movement and do not need to speak.`,
    change: () => `Practise a sentence by changing ${rails > 1 ? 'the words' : 'one word'} in it. ${tell.length > 1 ? `For example, ${two()}` : `For example: ${like}`}`,
    ask: () => `Check that the children know ${some(s.asks.map((a) => a.right), 8)} when they hear ${s.asks.length > 1 ? 'them' : 'it'}.`,
    friends: () => { const q = asks.slice(0, 3); return q.length === 1 && tell[0] ? `Two children practise asking ${ex(q[0])} and answering, for example ${ex(tell[0])}` : `Two children practise asking and answering${q.length ? `: ${nice(q.map(ex))}` : '.'}`; },
    parrot: () => `The children hear a sentence, compare it with the picture, and answer *Bẹ́ẹ̀ni* (yes) or *Rárá* (no). For example: ${like}`,
    mime: () => `Practise saying ${some(s.words)}. One child acts a word and the others say it.`,
    caller: () => `One child at a time practises saying a sentence to the class, and the class responds. For example: ${like}`,
    from: () => `Each child says where their family comes from, in answer to ${ex(asks[0] ?? say[0])}`,
    build: () => `Explain that ${[s, ...(s.then ?? [])].map(joined).join('. Then explain that ')}.`,
    act: () => `Each child says who is doing what. They choose a person (${some(s.who)}) and an action (${some(s.verbs)}).`,
    windows: () => `Check that the children recognize ${some(s.items)} when they hear them.`,
    body: () => (s.line ? `Practise saying what hurts, with the parts of the body: ${some(s.parts, 8)}. For example: *${W[id(s.parts[0])].yo.replace(/^./u, (c) => c.toUpperCase())} ${plain(s.line.slice(1))}*` : `Practise the names of parts of the body: ${some(s.parts, 8)}.`),
    sort: () => { const en = s.boxes.map((b) => low(b.en ?? '')), box = nice(s.boxes.map((b, i) => (en[i] ? `“${en[i]}”` : `*${plain(b.yo)}*`))), cards = some(s.cards, 8), k = ['', '', 'two', 'three', 'four'][s.boxes.length];
      return en.every((t) => /^as in/.test(t)) ? `Practise telling similar letters apart. The children sort ${cards} by the letter they see and hear.` : en.some((t) => /vowel/.test(t)) ? `Practise the three kinds of syllable: ${box}.` : en[0] === 'one' ? `Practise counting the syllables of ${cards}.` : `Check that the children know ${cards}. They sort them into ${k} groups: ${box}.`; },
    board: () => `Review ${some(s.words, 7)} in a game of three in a row.`,
    stage: () => `Check that the children understand both the person and the action in a sentence. For example: ${like}`,
    coming: () => `Prepare for ${some(s.to)}. The children say in English what they see, and then they learn the words.`,
    ours: () => `Each child chooses pictures and says a sentence of their own. For example: ${like}`,
    bubble: () => { const r = [...new Set((s.scenes ?? []).map((x) => plain(x.right ?? x.say)).filter(Boolean))]; return s.scenes?.some((x) => x.right) ? `Practise choosing the right thing to say in a situation: ${nice(r.slice(0, 5).map((t) => `*${t}*`))}` : `Teach what people say in these situations: ${nice((r.length ? r : say.map((x) => x.yo)).slice(0, 5).map((t) => `*${t}*`))}`; },
    song: () => 'Sing together and practise the words of the song.',
    think: () => `Review ${some(s.words)}. The children practise saying *Mò ń ronú* (I am thinking) when they need time, and *Mi ò mọ̀* when they do not know.`,
    visit: () => { const f = s.feels[0]; return /^Má|Má /.test(say.map((x) => x.yo).join(' ')) ? `Practise saying how you feel and answering it: ${two()}` : s.two ? `Practise saying how somebody feels, and hear how the sentence changes for another person: *${plain(f.me[0])}* (${low(f.me[1])}), *${plain(f.they[0])}* (${low(f.they[1])}).` : /^Inú/.test(one.yo) ? `Teach the children to say that they are happy, sad or angry. Yorùbá says this about *inú*, the inside of a person: ${two()}` : `Teach the children to say how they feel. In Yorùbá the feeling does something to the person: ${two()}`; },
    pairs: () => `Review ${some(s.words)}. The children match each picture with ${s.faces ? 'its first letter' : 'its words'}.`,
    scene: () => `Practise ${some(s.items, 8)} in a picture of the place where they belong.`,
    torch: () => `Check that the children know ${some(s.find)}. They look for the one you name.`,
    scrub: () => `Practise the instruction and the result: ${nice(say.slice(0, 2).map(ex))}`,
    put: () => `Practise saying where something is. For example, ${two()}`,
    seek: () => `Practise asking and saying where something is: ${ex(asks[0] ?? say[0])}`,
    river: () => `Practise remembering several words in order: ${some(s.items)}.`,
    shop: () => `Check that the children understand a shopping list. For example: ${ex(tell[1] ?? one)}`,
    size: () => `Practise describing size. For example, ${two()}`,
    likes: () => `The children say what they like and do not like, in answer to questions such as ${ex(asks[0] ?? say[0])}`,
    heard: () => `Check that the children hear the difference between “I like” and “I don’t like”. For example, ${nice([tell.find((x) => /^Mo /.test(x.yo)), tell.find((x) => /^Mi ò /.test(x.yo))].filter(Boolean).map(ex))}`,
    spell: () => (s.unit === 'word' && !like ? 'Practise the order of the numbers from one to ten.' : s.unit === 'word' ? `Practise the order of the words in a sentence. For example: ${like}` : `Practise reading. The children put the ${s.unit === 'piece' ? 'syllables' : 'letters'} of ${some(s.rounds)} in order.`),
    sky: () => `Practise the greetings for different times of the day${s.stops.every((x) => /^Ẹ /u.test(plain(x.yo))) ? ', as you say them to an older person or to several people' : ', as you say them to a friend'}: ${nice([...new Set(s.stops.map((x) => `*${plain(x.yo)}*`))].slice(0, 6))}`,
    abc: () => `Teach the letters from ${s.letters[0][0]} to ${s.letters.at(-1)[0]}, each with a word that contains it.`,
    beats: () => (s.rounds.some((r) => r.types) ? 'Show the three kinds of syllable: a vowel alone (F), a consonant with a vowel (KF), and *n* or *m* alone (N).' : `Practise dividing words into syllables: ${some(s.rounds)}. The children clap once for each syllable.`),
    moving: () => `Explain the difference between an action that is over and one that is happening now: ${two()}`,
    moment: () => `Check that the children hear whether an action is over or happening now. For example, ${nice([tell.find((x) => !/ ń /.test(x.yo)), tell.find((x) => / ń /.test(x.yo))].filter(Boolean).map(ex))}`,
    tree: () => 'Practise the words for family members, and say how the people are related.',
    missing: () => `Review ${some(s.rounds.flatMap((r) => r.show), 7)}. One picture is taken away and the children say which one.`,
    persons: () => `Teach ${s.mode === 'mine' ? 'how to say whose something is' : s.mode === 'obj' ? 'how to say who receives something' : s.set.some((p) => /1$/.test(p)) ? 'the respectful words for one older person' : 'how to say who is doing something'}, with the words for ${WHO(s.set, s.mode)}.${tell.length && !s.set.some((p) => /1$/.test(p)) ? ` For example, ${two()}` : ''}`,
    meant: () => `Check that the children understand ${s.mode === 'mine' ? 'whose something is' : s.mode === 'obj' ? 'who receives something' : 'who is doing something'} when they hear the words for ${WHO(s.calls.map((c) => c.p), s.mode)}.`,
    season: () => `Teach the name of ${s.seasons.length > 1 ? 'the seasons' : 'the season'} ${some(s.seasons)} and how to describe the weather. For example: ${ex(tell.find((x) => x.en) ?? one)}`,
    year: () => 'Teach the twelve months, with the weather and the farm work of each one.',
    birthday: () => `Each child says the month in which they were born, in answer to ${ex(asks[0] ?? say[0])}`,
    months: () => 'Check that the children recognize the names of the months.',
    cowries: () => `Practise counting ${s.from ? `from ${s.from} to ${s.to}` : s.to ? `to ${s.to}` : 'to ten'} with cowrie shells, and explain that they were once used as money.`.replace(s.from || s.start > 1 ? ', and explain that they were once used as money' : '\u0000', ''),
    lay: () => 'Check that the children understand the numbers. They lay down as many shells as you say.',
    sums: () => `Explain how the numbers from ${Math.min(...s.set)} to ${Math.max(...s.set)} are made ${Math.max(...s.set) > 30 ? 'from twenties' : 'by adding to one ten and taking away from the next'}.`,
    riddle: () => `The children listen to ${s.items.length} riddles and choose the answers: ${some(s.items.map((i) => i.right))}.`,
  };
  return G[s.kind] ? end(G[s.kind]().replace(/ +/g, ' ')).replace(/([.!?…])\*\.$/, '$1*') : null;
}
