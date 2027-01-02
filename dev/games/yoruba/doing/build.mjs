// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/doing-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/doing/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/doing/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';

const { SAY, cut, k, s, line, row, sent, prose, moments, joined, grows, plain, block, known, yo } = kit('doing-forms.md');
const COME = k('wa_come', 'come', 'wá'), GOAWAY = k('lo_go', 'go', 'lọ'), GO = k('lo_go', 'go', 'Lọ'), MU = k('mu_take', 'take', 'Mú'), GBE = k('gbe_put', 'lift', 'Gbé'), WATER = s('omi', 'water', { say: cut('3b3d3208', 2) }), BOOK = (en) => s('ìwé', en, { say: cut('8028d52a', 2) });
const again = 'Touch it to do it again', li = (l) => `<ul class="plain">${l.map((x) => `<li>${prose(x)}</li>`).join('')}</ul>`;
/** a real choice: large buttons directly under the picture, the Yorùbá word and under it what it means. list: [{ key, b, en }] */
const choice = (list, o) => `<div class="choice n${list.length}" role="group" aria-label="${o.label}">${list.map((m, i) => `<button type="button" aria-pressed="${!i && !o.add}" ${o.add ? 'data-add' : 'data-k'}="${m.key}"${o.of ? ` data-of="${o.of}"` : ''}><b lang="yo">${prose(`{${m.b}}`).replace(/<\/?span[^>]*>/g, '')}</b> <span>${m.en}</span></button>`).join('')}</div>`;
/** what happens for each choice, all of it readable without a press. The one in the picture is marked */
const results = (list) => `<ul class="results">${list.map((m, i) => `<li data-k="${m.key}"${i ? '' : ' class="on"'}><b>${yo(m.row.words.map((w) => w.yo).join(' '))}.</b> ${m.row.en}${m.p ? `<span>${prose(m.p)}</span>` : ''}</li>`).join('')}</ul>`;
const look = (scene, key, label, only) => `<div class="look" data-scene="${scene}" data-key="${key}"${only ? ` data-only="${only}"` : ''} role="group" aria-label="${label}"></div>`;
const act = (key, list, label, o) => `<div class="act" id="a-${key}">${look('act', key, label)}\n<div class="answer">${choice(list, { label: o.pick, add: o.add })}\n${results(o.all ?? list)}</div></div>`;
/** examples to compare: each has its own name, picture and words */
const each = (key, list, label) => `<div class="several" id="a-${key}">${list.map((m) => `<div class="moments act"><div class="answer"><h4>${m.t}</h4></div>${look('act', key, `${label}. ${m.t}`, m.key)}\n<div class="answer"><p class="nojs">${yo(m.row.words.map((w) => w.yo).join(' '))}. ${m.row.en}</p><p>${prose(m.p)}</p></div></div>`).join('\n')}</div>`;

// ---- the first picture, and the pictures in which one word is changed
const CUP = [
  { key: 'me', b: 'wá fún mi', en: 'come, to me', row: sent('c5bd4df9', 'Bring me some water.', ['take', 'water', 'come', 'to', 'me']), p: '{wá} is “come” and {fún mi} is “to me”. He brings the water and puts it in your hand.' },
  { key: 'wa', b: 'wá', en: 'come', row: row('Bring some water.', MU, WATER, COME), p: 'He brings the water, but you have not said who it is for. So he puts it on the table.' },
  { key: 'lo', b: 'lọ', en: 'go', row: row('Take the water away.', MU, WATER, GOAWAY), p: '{lọ} is “go”. Now he takes the water away from you.' }
];
const HANDS = [
  { key: 'shoes', b: 'mú', en: 'the shoes', row: row('Bring the shoes.', MU, k('bata_shoe', 'shoes', 'bàtà'), COME), p: '{mú} is to take hold of something: shoes, a cup, somebody’s hand.' },
  { key: 'chair', b: 'gbé', en: 'the chair', row: row('Bring the chair.', GBE, k('aga_chair', 'chair', 'àga'), COME), p: '{gbé} is to lift something and carry it.' },
  { key: 'book', b: 'gbé', en: 'one book', row: row('Bring the book.', GBE, BOOK('book'), COME), p: 'He lifts one book and leaves the others. For a single book you will hear {mú} as well.' },
  { key: 'books', b: 'kó', en: 'the books', row: row('Bring the books.', s('Kó', 'gather up'), BOOK('books'), COME), p: '{kó} is to gather several things up. {ìwé} has not changed, so it is the verb that tells him to bring them all.' }
];
const WIPE = [
  { key: 'bare', t: 'No cloth', row: line('Nu omi náà nù', 'Wipe up the water.', 'wipe', 'water', 'the', 'away'), p: 'You have not told him what to wipe with. He uses his hands, and the water only moves about.' },
  { key: 'first', t: 'The cloth first', row: line('Fi aṣọ nu omi náà nù', 'Wipe up the water with a cloth.', k('fi_to_use_something_to_do_something_else', 'use', 'Fi'), k('aso_cloth', 'cloth', 'aṣọ'), 'wipe', 'water', 'the', 'away'), p: '{fi} puts a tool into his hand. He takes the cloth, and then he wipes. Now the floor is dry.' },
  { key: 'last', t: 'The cloth last', row: line('Nu omi náà nù fi aṣọ', 'Nobody says it in this order.', 'wipe', 'water', 'the', 'away', 'use', 'cloth'), p: 'He wipes with his hands first. Then he takes the cloth and waits, because {fi} needs another verb after it: use the cloth to do what?' }
];
const MSG = [
  { key: 'none', row: line('Jíṣẹ́', 'Take a message.', 'deliver'), p: 'Whose message is it, and who should hear it? He does not know where to go.' },
  { key: 'ba', row: line('Bá mi jíṣẹ́', 'Take a message for me.', k('ba_conditional', 'for', 'Bá'), k('mi_my', 'me', 'mi'), 'deliver'), p: 'He knows that it is from her, but not who it is for. So he tells the first one he meets.' },
  { key: 'fun', row: line('Jíṣẹ́ fún màmá rẹ', 'Take a message to your mother.', 'deliver', k('fun_give', 'to', 'fún'), k('mama_mother', 'mother', 'màmá'), 'your'), p: 'His mother hears the greeting. But who sent it?' },
  { key: 'both', row: line('Bá mi jíṣẹ́ fún màmá rẹ', 'Take a message to your mother for me.', k('ba_conditional', 'for', 'Bá'), k('mi_my', 'me', 'mi'), 'deliver', k('fun_give', 'to', 'fún'), k('mama_mother', 'mother', 'màmá'), 'your'), p: 'Now he knows whose message he carries and who will hear it. He sets off for home.' }
];
MSG.forEach((m) => { for (const w of m.row.words) if (/^bá$/i.test(w.yo)) delete w.say; }); // the recording in the kit is another word, the bá of “if”
const GRAN = [
  { key: 'pon', t: 'What they asked', row: line('gba ọmọ pọ̀n', 'Take a child on your back.', 'take', 'child', 'on back'), p: '{pọ̀n} is to carry a child on your back.' },
  { key: 'je', t: 'What she heard', row: line('pa ọmọ jẹ', 'Kill a child and eat it.', k('pa_kill', 'kill', 'pa'), 'child', k('je_eat', 'eat', 'jẹ')), p: 'She points at her gums. Everybody laughs, and the child laughs most.' }
];

// ---- sending him out: the verb decides where he goes, and the thing decides what he finds there
const VERB = { ja: { ...k('ja_to_pluck_off', 'pick', 'já') }, ra: s('ra', 'buy'), gba: s('gba', 'receive'), gbe: k('gbe_put', 'lift', 'gbé') };
const THING = { ewe: k('ewe_leaf', 'leaves', 'ewé'), eyin: s('ẹyin', 'eggs'), koko: k('kokoro_key', 'key', 'kọ́kọ́rọ́'), eni: s('ẹní', 'mat') }, THE = { ewe: 'some leaves', eyin: 'some eggs', koko: 'the key', eni: 'a mat' };
const SEND = { ja: 'Go and pick', ra: 'Go and buy', gba: 'Go and get', gbe: 'Go and bring' }, FROM = { gba: ' from somebody' };
const errand = (v, t) => { const r = row(`${SEND[v]} ${t === 'eni' && v === 'gbe' ? 'the mat' : t === 'koko' && v === 'ra' ? 'a key' : THE[t]}${FROM[v] ?? ''}.`, GO, VERB[v], THING[t], COME); s(r.words.map((w) => w.yo).join(' '), ''); return r; };
const ERRANDS = Object.fromEntries([['ja', 'ewe'], ['ra', 'ewe'], ['gba', 'ewe'], ['ja', 'eyin'], ['ra', 'eyin'], ['gba', 'eyin'], ['ja', 'koko'], ['ra', 'koko'], ['gba', 'koko'], ['gbe', 'eni'], ['ja', 'eni'], ['ra', 'eni'], ['gba', 'eni']].map(([v, t]) => [v + '-' + t, errand(v, t)]));
const ENDING = {
  'ja-ewe': 'He picks the leaves in the garden.', 'ra-ewe': 'He buys a bunch at the market, and some of the money is gone.', 'gba-ewe': 'The neighbour gives him a bunch of hers.',
  'ja-eyin': 'He looks up into the tree for a long time. Only the bird looks back.', 'ra-eyin': 'He brings six eggs, and some of the money is gone.', 'gba-eyin': 'The neighbour’s hen has laid, and she gives him two eggs.',
  'ja-koko': 'He shakes the tree, but no key falls down.', 'ra-koko': 'Nobody at the market sells the key to your garden. He brings the money back.', 'gba-koko': 'The neighbour was keeping the key. She puts it in his hand.'
};
const VERBS = [{ key: 'ja', b: 'já', en: 'pick' }, { key: 'ra', b: 'ra', en: 'buy' }, { key: 'gba', b: 'gba', en: 'receive' }], THINGS = [{ key: 'ewe', b: 'ewé', en: 'leaves' }, { key: 'eyin', b: 'ẹyin', en: 'eggs' }, { key: 'koko', b: 'kọ́kọ́rọ́', en: 'the key' }];
const sendOut = `<div class="act" id="a-send">${look('map', 'send', 'A garden, a market and the neighbour’s house. The boy goes where the verb sends him')}
<div class="answer">${choice(VERBS, { label: 'How he gets it', of: 'verb' })}${choice(THINGS, { label: 'What he gets', of: 'thing' })}
${results(Object.entries(ENDING).map(([key, p]) => ({ key, row: ERRANDS[key], p })))}</div></div>`;
const AROW = (v, en) => row(en, GO, VERB[v], s('àródan', 'àródan'), COME), ARODAN = { gba: AROW('gba', 'Go and collect àródan.'), ra: AROW('ra', 'Go and buy àródan.'), ja: AROW('ja', 'Go and pick àródan.') }; for (const r of Object.values(ARODAN)) s(r.words.map((w) => w.yo).join(' '), '');
const arodan = `<div class="act" id="a-street">${look('street', 'street', 'Grandma at home, and three houses in the street')}
<div class="answer"><p class="goes"><button type="button" class="next" data-go="on">Send him</button> <button type="button" class="next" data-go="home" hidden>Let him come home</button></p>${choice([VERBS[2], VERBS[1], VERBS[0]], { label: 'The verb that grandma uses' })}
<p class="says" aria-live="polite"></p></div></div>`;
const home = `<div class="act" id="a-home">${look('home', 'home', 'Múyìíwá comes home to his mother')}
<div class="answer"><p class="goes"><button type="button" class="next" data-go="give">Give her the leaves and the key</button></p><p class="says" aria-live="polite"></p></div></div>`;
const message = act('msg', [{ key: 'ba', b: 'bá mi', en: 'for me' }, { key: 'fun', b: 'fún màmá rẹ', en: 'to your mother' }], 'The neighbour at the market, a goat, and his mother at home', { pick: 'The two people in the sentence', add: 1, all: MSG });
const ORDERS = [['ja', 'ewe'], ['ra', 'eyin'], ['gba', 'koko'], ['gbe', 'eni'], ['gba', 'eyin'], ['ra', 'ewe']];
const orders = `<div class="act" id="a-orders">${look('map', 'orders', 'An errand without English, and four places to go')}
<div class="answer"><p class="says" aria-live="polite">Touch the place where he has to go.</p><p class="goes"><button type="button" class="next" data-go="next" hidden>Next</button></p></div></div>`;
const own = `<div class="act" id="a-write">${look('map', 'write', 'The boy goes where your errand sends him')}
<div class="answer">${choice([...VERBS, { key: 'gbe', b: 'gbé', en: 'lift' }], { label: 'The verb', of: 'verb' })}${choice([...THINGS, { key: 'eni', b: 'ẹní', en: 'the mat' }], { label: 'The thing', of: 'thing' })}${choice([{ key: 'mi', b: 'fún mi', en: 'to me' }, { key: 'mama', b: 'fún màmá', en: 'to Mum' }], { label: 'Who it is for', of: 'who' })}
<p class="says" aria-live="polite"></p></div></div>`;
const WHOFOR = { mi: [k('fun_give', 'to', 'fún'), k('mi_my', 'me', 'mi')], mama: [k('fun_give', 'to', 'fún'), k('mama_mother', 'Mum', 'màmá')] };

// ---- pictures in which the reader pulls something
const M = {
  carry: [{ pic: 'rise', act: 'Lift the water onto his head', undo: again, row: line('Ọmọ náà gbé omi rù', 'The child carried water on his head.', 'child', 'the', GBE, WATER, k('ru_carry', 'on head', 'rù')), p: ['{gbé} gets the water off the ground. {rù} says where it travels: on his head. His mother did the same with the baby. {gbé ọmọ pọ̀n} is to lift a child and carry it on your back.'] }],
  gone: [{ pic: 'gone', act: 'Open the door', undo: again, row: sent('625663d8', 'I did not find her at home.', ['I', 'not', 'meet', 'her', 'at home']), p: ['{bá} is to meet somebody. {wọn} is usually “them”. He uses it for <a href="../family-words/#part-3">one woman here because she is older than he is</a>.'] }],
  drink: [{ pic: 'drink', act: 'Give him the cup', undo: again, row: line('Fún mi ní omi mu', 'Give me some water to drink.', k('fun_give', 'give', 'Fún'), k('mi_my', 'me', 'mi'), '', 'water', k('mu_to_drink', 'drink', 'mu')), p: ['{fún} is “give”. His mother gives, and he drinks. The sentence does not say who does the last thing, but you can tell, because he is the one who gets the water. <a href="../after-the-verb/#second">The water has {ní} in front of it because the person comes first.</a>'] }]
};
const HISTORY = {
  jise: joined(s('jíṣẹ́', 'run an errand'), [s('jẹ́', 'answer'), s('iṣẹ́', 'message, work')], '{jẹ́} gives up its vowel to {iṣẹ́}, but its high tone stays.'),
  muyiiwa: joined(s('Múyìíwá', 'bring this one'), [k('mu_take', 'take', 'mú'), k('eyi_this_thing_person', 'this one', 'èyí'), COME], 'The long name is {Olúmúyìíwá}, “God brought this one”.')
};
const PAGE = [
  { part: 1, h: 'The first verb is for the hands', p: ['One cup of water is not enough. Mother is making soup, and the big water pot is still outside. She has the baby on her back, so she calls Múyìíwá. First he has to clear the way.', 'Every order here ends with {wá}, because he brings the things to you. The first verb tells him what to do with his hands.'] },
  { id: 'hands', at: [act('hands', HANDS, 'The boy, a pair of shoes, a chair and some books', { pick: 'What he should bring' })] },
  { id: 'head', h: 'On the head, on the back', before: ['Now he can get to the water. The pot is too heavy to carry in front of him.'], at: [moments('carry', M.carry)], q: 'Which verb goes with which load is from E. C. Rowlands’ textbook and from Wiktionary.' },

  { part: 2, h: 'What happens first is said first', p: ['At the door he stumbles. [[Ọmọ náà ta omi sí ilẹ̀.|ex:85967268]] The child spilled water on the floor. His mother tells him to wipe it up. What does he wipe it with?'] },
  { id: 'use', at: [each('wipe', WIPE, 'Water on the floor, the boy, and a cloth')] },
  { id: 'order', before: ['English says “with a cloth” at the end. Yorùbá puts the cloth in front, because he needs it in his hand before he can wipe.', 'This is the rule for the whole row of verbs: you may leave a step out, but you never say a later step before an earlier one. To bring something, he takes it and then he comes: {mú … wá}. To take it away, he takes it and then he goes: {mú … lọ}.', 'Where another order is possible, it asks for something else. In {Wá gbé àpò yìí sí yàrá ìyá ẹ}, {wá} stands at the beginning. So he comes to you first, with empty hands. Then he lifts the bag and carries it to his mother’s room.'], after: ['{fi} works for every tool: [[Mo fi òòyà ya irun mi.|ex:9e5a34da]] I combed my hair with a comb. When the floor is dry, he says: {Mo ti nù ú}. I have wiped it up. <a href="../when/#done">With {ti} he tells her that she can stop waiting.</a>', '<a href="../cooking/#part-4">When you make soup with leaves, you say the leaves first and the cooking second.</a>'], q: 'The bag is from Wiktionary. That it is the order of events which decides is from the grammars. What we say about the hand is our own explanation.' },

  { part: 3, h: 'The verb in the middle sends him to a place', p: ['There is water again, but the soup needs leaves, and the eggs are finished too. Mother cannot leave the fire, so she sends Múyìíwá. An errand begins with {lọ}, go, and ends with {wá}, come: he goes, and he comes back with it.', 'In English you can say “go and get some leaves”. Then he has to ask you where. In Yorùbá the verb in the middle tells him.'] },
  { id: 'send', at: [sendOut], after: ['There is often more than one right answer. Leaves can be picked, bought or given to you. Each verb sends him to another place, and only {ra} costs you money.', 'When nothing follows them, “buy” is {rà} and “receive” is {gbà}, with a low voice. In front of the thing that you buy or receive, they rise to {ra} and {gba}. {já} is high, and it stays high. <a href="../cooking/#part-2">You can hear more verbs rise on the page about cooking.</a>'], q: '{já} with fruit, leaves and flowers, and {gba} with a key that somebody else has, are in recorded sentences of the OpenSLR collection (Google, CC BY-SA 4.0). The nine errands are ours.' },

  { part: 4, h: 'Whose errand is it, and who is it for?', p: ['Mother wants the leaves from her own garden. Today the gate is locked, and a neighbour is keeping the key. {Lọ gba kọ́kọ́rọ́ wá}: he goes to her door.'] },
  { id: 'with', at: [moments('gone', M.gone)], after: ['He finds her at the market. She gives him the key, and she has a message for his mother: [[Ó dàbọ̀, ẹ kí gbogbo àwọn ará ilé fún mi.|ex:73b87b1d]] Goodbye, greet everyone at home for me. She says {ẹ} because another child is standing there with him.'] },
  { id: 'message', h: 'Do it for me', before: ['{bá} was “to meet”. When a job follows, {bá mi} asks somebody to join you in it: {Fọlá, wá bá mi ká aṣọ}, Fola, come and fold the cloth with me. Often the other person does the whole job for you, and then {bá mi} is “on my behalf”.', 'So the neighbour can send him with {Bá mi jíṣẹ́ fún màmá rẹ}. {jíṣẹ́} is to run an errand, and here the errand is a message. <a href="../counting/#part-4">A prince once sent his brother a message of six shells, without any words.</a> {fún} is “give”, and behind another verb it says who gets something. Leave one of the two people out and see what he does.'], at: [message], after: ['In English both can be “for”: do this for me, this is for her. In Yorùbá you hear which is which.'], q: 'That {bá} is “to meet” and also “with” and “on behalf of” is from Rowlands. The cloth is from Wiktionary. The neighbour’s sentence is ours, made like two sentences in the OpenSLR collection.' },

  { part: 5, h: 'An errand ends with an answer', p: ['He unlocks the garden, picks the leaves and runs home. [[Ó dìmọ́ màmá rẹ̀ nígbà tí ó dé ilé.|ex:16aa1e2b]] He hugged his mother when he arrived home.'] },
  { id: 'answer', at: [home], after: ['The greeting weighs nothing, so it is easy to forget. If he forgets it, nobody at home will know that it was ever sent.'] },
  { id: 'jise', before: ['The word for running an errand tells you when it is over.'], at: [grows(HISTORY, 'jise')], after: ['One person sends the errand, and the other answers for it. So it is not finished when he is back in the house. It is finished when he has said what he was told to say. A proverb says which half is harder: {Kí á ránni níṣẹ́ ò tó ká mọ̀ ọ́ jẹ́}. To be sent on an errand is nothing. What counts is knowing how to carry it out.'], q: 'Samuel Crowther explained {jíṣẹ́} like this in his vocabulary of 1852. The proverb is from Oyekan Owomoyela’s collection. When an errand is finished is our reading of the two.' },

  { part: 6, h: 'Listen for the last verb', p: ['The soup is ready, and it is hot. Múyìíwá has walked a long way, so now he is the one who asks for water.'] },
  { id: 'drink', at: [moments('drink', M.drink)] },
  { id: 'gran', h: 'The old woman who answered too soon', before: ['{Wọ́n ní kárúgbó gba ọmọ pọ̀n, ó ní ṣe bí wọ́n mọ̀ pé òun ò léhín; wọ́n ní kó pa ọmọ jẹ ni?}', 'They asked an old woman to take a child on her back. She said, “But they know that I have no teeth!” Had they told her to kill the child and eat it?'], at: [each('gran', GRAN, 'An old woman and a laughing child')], after: ['Both times the child is named in the middle. You have to wait for the last verb to know whether somebody wants the child carried or eaten. People say this when somebody’s answer has nothing to do with the question.'], q: 'The proverb and its use are from Owomoyela’s collection. That she did not wait for the last verb is our reading.' },

  { part: 7, h: 'Go and collect àródan', p: ['The next day Múyìíwá will not sit still. He asks a question every minute, and grandma would like some peace. So she sends him on one more errand. He has never heard of àródan, but he goes.'] },
  { id: 'arodan', at: [arodan], after: ['There is no such thing as àródan. Many people who grew up in Yorùbá homes remember being sent for it. The neighbour needs no explanation. She lets the child wait, or sends the child on to the next house, and at home it is quiet for an afternoon. One writer was caught again and again by older brothers and sisters, and nobody would explain what àródan was. You find out when you are older, and then you can send somebody yourself.', 'Grandma chose her verb well. {ra} would make him ask for money, and {já} would send him to look for a tree. {gba} sends him to a person, and a person can play along.'], q: 'The account is “What is Arodan?” on yorubaness.com.ng, 2023. Other people tell about the waiting. What we say about the verb is our own explanation.' },
  { id: 'name', h: 'What Múyìíwá means', before: ['His parents gave him a name that is a whole sentence. <a href="../joining/#part-7">Many Yorùbá names are, and you can learn to read them.</a> Inside it are the two verbs that you used for the water: {mú … wá}.'], at: [grows(HISTORY, 'muyiiwa')], q: 'The name is explained on YorubaName.' },
  { id: 'orders', h: 'Practice: where does he have to go?', before: ['There is no English now. Read the verb and touch the right place. {ẹní} is a mat, and it is in the house.'], at: [orders] },
  { id: 'write', h: 'Practice: send him yourself', before: ['Choose the verb, the thing and the person it is for.'], at: [own] }
];
const SIX = [['Bring me some water.', 'Mú omi wá fún mi.', 'c5bd4df9'], ['Bring your shoes.', 'Mú bàtà rẹ wá.', '52170e02'], ['Please pull it over here.', 'Jọ̀wọ́, fà á wá síbí.', 'b7fcb153'], ['Please give me some water.', 'Jọ̀wọ́, fún mi ní omi.', null], ['Please help me.', 'Jọ̀wọ́, ràn mí lọ́wọ́.', 'c7257e12'], ['Hurry up, come here.', 'Yára wá síbí.', 'dba39001']];
const HEAR = (id, yo, en) => { const w = k(id, en, yo); return `<li>${prose(w.say ? `[[${yo}|kit:${id}]]` : `{${yo}}`)} <span>${en}</span></li>`; }, list = (h, l) => `<div><h3>${h}</h3><ul>${l.map((x) => HEAR(...x)).join('')}</ul></div>`;
const names = `<section class="part" id="names"><details><summary>More verbs to say and do</summary>
<div class="names">
${list('Coming and going', [['wa_come', 'wá', 'to come'], ['lo_go', 'lọ', 'to go'], ['rin_to_walk', 'rìn', 'to walk'], ['sare_run', 'sáré', 'to run'], ['fo_jump', 'fò', 'to jump, to fly'], ['yara_hurry', 'yára', 'to hurry'], ['ra_crawl', 'rá', 'to crawl'], ['subu_to_fall', 'ṣubú', 'to fall'], ['jokoo_sit', 'jókòó', 'to sit down'], ['dide_stand', 'dìde', 'to stand up']])}
${list('With your hands', [['mu_take', 'mú', 'to take, to hold'], ['gbe_put', 'gbé', 'to lift, to carry'], ['fa_to_pull', 'fà', 'to pull'], ['ti_push', 'tì', 'to push'], ['so_throw', 'sọ', 'to throw'], ['ge_cut', 'gé', 'to cut'], ['fo_wash', 'fọ̀', 'to wash a thing'], ['we_to_bathe', 'wẹ̀', 'to bathe'], ['si_open', 'ṣí', 'to open'], ['ko_write', 'kọ', 'to write'], ['patewo_clap', 'pàtẹ́wọ́', 'to clap']])}
${list('And the rest of the day', [['jeun_eat', 'jẹun', 'to eat'], ['mu_to_drink', 'mu', 'to drink'], ['so_say', 'sọ', 'to say'], ['ri_see', 'rí', 'to see'], ['wo_to_look', 'wò', 'to look'], ['korin_sing', 'kọrin', 'to sing'], ['jo_dance', 'jó', 'to dance'], ['ka_read', 'kà', 'to read, to count'], ['ra_buy', 'rà', 'to buy'], ['fun_give', 'fún', 'to give'], ['sun_to_sleep', 'sùn', 'to sleep']])}
</div>
<div class="answer"><p><a href="../actions/">Touch a verb and a boy does it.</a></p></div>
</details></section>`;
const TOC = [['The first verb is for the hands:', 'shoes, a chair, books and a pot of water.', 'Lift'], ['What happens first is said first:', 'water on the floor, and a cloth.', 'Wipe'], ['The verb in the middle sends him to a place:', 'pick it, buy it, or get it from somebody.', 'Send'], ['Whose errand is it, and who is it for?', 'A locked garden and a message.', 'For'], ['An errand ends with an answer:', 'he comes home.', 'Tell'], ['Listen for the last verb:', 'a drink, and an old woman without teeth.', 'Last'], ['Go and collect àródan:', 'an errand that people remember all their lives. Then practice.', 'Play']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'doing/', title = 'Bring, take and give in Yorùbá';
const desc = 'Bring me some water is Mú omi wá fún mi in Yorùbá: take water, come, to me. Change one verb and a boy does something else. Send him for leaves, eggs and a key.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['mú wá', 'mú lọ', 'gbé', 'kó', 'fún', 'fi', 'bá', 'jíṣẹ́'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Bring, take and give', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: Mú omi wá fún mi</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<link rel="icon" href="data:,">
<link rel="preload" href="../../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${['../brother-sister/', '../thank-you-2/'].map((d) => `<link rel="stylesheet" href="${d}page.css">`).join('\n')}
<link rel="stylesheet" href="../looks/looks.css">
<link rel="stylesheet" href="../body/page.css">
<link rel="stylesheet" href="../feelings/page.css">
<link rel="stylesheet" href="../greetings/page.css">
<link rel="stylesheet" href="../looks/opening.css">
<link rel="stylesheet" href="page.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p class="aloud">${prose('[[Mú omi wá fún mi.|ex:c5bd4df9]]')} <span>Bring me some water.</span></p>
<p>Múyìíwá does exactly what you say. Change the end of the sentence and watch him.</p>
</section>
<div class="first-wall">${act('cup', CUP, 'The boy, a cup of water and your hand', { pick: 'The end of the sentence' })}</div>
<section class="part" id="why">
<div class="answer opening"><h2>One verb for each step</h2>
<p>English puts a whole job into one verb: “bring”. Yorùbá gives each step its own verb: {mú}, take it, and {wá}, come. With a short row of such verbs you can send somebody for almost anything, and say how to get it, which way to go and who it is for.</p>
<p>It helps you even more when somebody sends you. Each verb is something to do, in the order in which you do it. When you catch the verbs, you know where to go and what to do there.</p></div>
<div class="answer"><h3>Six things to say today</h3>
<ul class="six">${SIX.map(([en, t, id]) => `<li>${prose(id ? `[[${t}|ex:${id}]]` : `{${t}}`)}<span>${en}</span></li>`).join('')}</ul>
<p>Say these to a child or a friend. For an older person, begin with {Ẹ}: {Ẹ mú omi wá fún mi}. <a href="../greetings/#part-1">You greet older people with {ẹ} too.</a> Put {ẹ jọ̀wọ́} in front for “please”.</p></div>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${prose(a)}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
NAMES
<div class="answer"><p class="quiet">Recorded sentences can be touched and heard. Nobody fluent has checked the sentences that we made ourselves, and they are still to be recorded.</p></div>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../cooking/">Cooking in Yorùbá</a> <a href="../joining/">How Yorùbá words grow together</a> <a href="../after-the-verb/">Yorùbá verbs made of two words</a> <a href="../thank-you-2/">Thank you in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names).replace(/(<section class="part" id="why">[\s\S]*?<\/section>)/, (t) => prose(t));
const bare = ({ p, t, b, ...o }) => o, rows = (l) => Object.fromEntries(l.map((m) => [m.key, m.row]));
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, acts: { cup: rows(CUP), hands: rows(HANDS), wipe: rows(WIPE), msg: rows(MSG), gran: rows(GRAN) }, errands: ERRANDS, orders: ORDERS, who: WHOFOR, arodan: ARODAN,
    home: { came: line('Ó ti padà dé', 'He has come back.', 'he', 'has', 'return', 'arrive'), done: sent('828325d1', 'He is a good child.', ['he', 'is', 'child', 'good']) },
    moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/doing/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);
