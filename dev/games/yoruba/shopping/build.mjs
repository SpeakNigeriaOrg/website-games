// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/shopping-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/shopping/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/shopping/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, k, s, line, row, sent, slr, prose, moments, joined, grows, plain, block, known, tells } = kit('shopping-forms.md');
const I_WANT = { ...k('mo_fe_i_want', 'I want', 'mo fẹ́'), yo: 'Mo fẹ́' };
const THING = { aso: k('aso_cloth', 'cloth', 'aṣọ'), bata: k('bata_shoe', 'shoes', 'bàtà'), fila: k('fila_hat', 'a cap', 'fìlà'), sokoto: k('sokoto_pants', 'trousers', 'ṣòkòtò') };
// ---- the shop: you say what you want, and she puts it in front of you
const SHOP = { bata: row('I want shoes.', I_WANT, THING.bata), aso: row('I want cloth.', I_WANT, THING.aso), fila: row('I want a cap.', I_WANT, THING.fila), sokoto: row('I want trousers.', I_WANT, THING.sokoto) };
const SHOP_P = [
  { key: 'bata', rows: [SHOP.bata], p: ['{bàtà} is a shoe, or a pair of shoes. {mo fẹ́} is “I want”, and it is the usual way to ask for something in a shop.'] },
  { key: 'aso', rows: [SHOP.aso], p: ['{aṣọ} is cloth, and also clothes that are already sewn.'] },
  { key: 'fila', rows: [SHOP.fila], p: ['{fìlà} is a cap or a hat.'] },
  { key: 'sokoto', rows: [SHOP.sokoto], p: ['{ṣòkòtò} is a pair of trousers. As with shoes, Yorùbá needs no word for “a pair of”.'] }
];
// ---- the order: the thing, then its colour, then how many
const COLOUR = { pupa: s('pupa', 'red'), dudu: s('dúdú', 'black'), funfun: s('funfun', 'white') }, NUMBER = { 1: null, 2: s('méjì', 'two'), 3: s('mẹ́ta', 'three') }, CAP = { ...THING.fila, en: 'cap' };
const ORDER = { start: 'pupa-1', rows: Object.fromEntries(Object.entries(COLOUR).flatMap(([c, w]) => Object.entries(NUMBER).map(([n, m]) => [`${c}-${n}`, row(n === '1' ? `I want a ${w.en} cap.` : `I want ${m.en} ${w.en} caps.`, I_WANT, CAP, w, ...(m ? [m] : []))]))) };
// ---- on the body: three recorded sentences
const SUIT = { sokoto: slr('03034_01026748314', ['trousers', 'the', 'is good', 'on the body', 'his']), bata: slr('01208_00617512044', ['shoes', 'the', 'is beautiful', 'on the foot', 'his']), fila: slr('06136_01956912474', ['cap', 'the', 'is good', 'on the head', 'your']) };
const SUIT_P = [
  { key: 'sokoto', rows: [SUIT.sokoto], p: ['{dára} is “to be good”. {lára} is “on the body”. You use it for trousers, a shirt or a dress.'] },
  { key: 'bata', rows: [SUIT.bata], p: ['Shoes go on the feet, so the place is now {lẹ́sẹ̀}. The verb can change too: {rẹwà} is “to be beautiful”.'] },
  { key: 'fila', rows: [SUIT.fila], p: ['A cap goes on the head, so the place is {lórí}. This sentence is said to the boy himself. Its last word is {rẹ}, “your”. In the other two it was {rẹ̀}, “his” or “her”, with a low tone.'] }
];
// ---- the price. Each step is what one of the two says; the reader chooses how it goes on
const T1000 = 'thousand', N = 'naira';
const DEAL = {
  price: { who: 'she', row: line('Ẹgbẹ̀rún mẹ́wàá náírà ni', 'It is ten thousand naira.', T1000, 'ten', N, 'it is'), to: [['dear', '{Háà! Ó ti wọ́n jù.}', 'It is too expensive.'], ['ten', '{Ẹ gbà.}', 'Here is the money.']], p: ['You want this cap. You have asked {Eélòó ni fìlà yìí?} “How much is this cap?”, and this is her answer. {ẹgbẹ̀rún} is “thousand”, and the number of thousands comes after it.'] },
  dear: { who: 'you', row: line('Háà Ó ti wọ́n jù', 'Ah! It is too expensive.', 'ah', 'it', 'already', 'is expensive', 'too'), to: [['offer', 'Name a lower price', '']], p: ['{wọ́n} is “to be expensive”, and {jù} is “too much”. You have not said no to the cap. You have only said no to the price, so now she waits for your offer.'] },
  offer: { who: 'you', row: line('Ẹ jẹ́ kí n san ẹgbẹ̀rún márùn-ún náírà', 'Let me pay five thousand naira.', 'you', 'let', 'that', 'I', 'pay', T1000, 'five', N), to: [['no', 'Hear her answer', '']], p: ['{Ẹ jẹ́ kí n san} is “let me pay”. After it you can name any price.'] },
  no: { who: 'she', row: line('Rárá kò gbà', 'No, that is not enough.', k('rara_no', 'no', 'rárá'), 'it does not', 'accept'), to: [['last', 'Hear her next price', '']], p: ['Word for word she says that the cap does not accept this price. She still wants to sell it, so she will name a lower price of her own.'] },
  last: { who: 'she', row: line('Ẹgbẹ̀rún méje náírà ni jálẹ̀', 'Seven thousand naira is the last price.', T1000, 'seven', N, 'it is', 'finally'), to: [['seven', '{Ẹ gbà.}', 'Here is the money.'], ['walk', 'Walk away', '']], p: ['{jálẹ̀} tells you that this is her last price. You can pay it, or you can go.'] },
  walk: { who: 'she', row: line('Ẹ wá mú u ní ẹgbẹ̀rún mẹ́fà náírà', 'Come and take it for six thousand naira.', 'you', 'come', 'take', 'it', 'for', T1000, 'six', N), to: [['six', '{Ẹ gbà.}', 'Here is the money.']], p: ['She would rather sell it for less than not at all. So she calls after you: first {Ó dára o.} “All right.”, and then this. Sometimes the seller really cannot go lower, and then nobody calls.'] },
  ten: { who: 'you', pay: 10, row: line('Ẹ gbà', 'Take it.', 'you', 'take'), to: [['price', 'Begin again', '']] },
  seven: { who: 'you', pay: 7, row: line('Ẹ gbà', 'Take it.', 'you', 'take'), to: [['price', 'Begin again', '']] },
  six: { who: 'you', pay: 6, row: line('Ẹ gbà', 'Take it.', 'you', 'take'), to: [['price', 'Begin again', '']] }
};
// ---- four things, and four ways to be broken
const BROKEN = { lamp: slr('04310_00353481540', ['egg', 'lamp', 'the', 'already', 'is broken']), shoe: slr('04310_01797835069', ['shoe', 'your', 'already', 'came apart', 'at the back']), paper: line('Mo ya ìwé náà sí méjì', 'I tore the paper in two.', 'I', 'tore', 'paper', 'the', 'into', 'two'), car: slr('07508_00113880867', ['car', 'the', 'already', 'is broken down']) };
const BROKEN_P = [
  { key: 'shoe', rows: [BROKEN.shoe], p: ['{já} is for things that are fastened, sewn or stretched, such as a strap, a rope or a seam. They come apart.'] },
  { key: 'lamp', rows: [BROKEN.lamp], p: ['{fọ́} is for hard things that break into pieces, such as glass or a plate. The bulb of the lamp is called its egg, {ẹyin}.'] },
  { key: 'paper', rows: [BROKEN.paper], p: ['{ya} is for paper and cloth. They tear. The whole recorded sentence is [[Mo ya ìwé náà sí méjì nítorí inú bí mi gidigidi.|slr:07049_01352344402]] “I tore the paper in two because I was very angry.”'] },
  { key: 'car', rows: [BROKEN.car], p: ['{bàjẹ́} is for a thing that no longer works, such as a car, a phone or a watch. Nothing has to be in pieces.'] }
];
// ---- pictures
const again = 'Touch it to do it again';
const M = {
  this: [{ pic: 'this', act: 'Push the blue cloth away', undo: again, row: sent('8e31612c', 'I want this one, not that one.', ['I', 'want', 'this one', 'not', '', 'is', 'that one']), p: ['{èyí} is “this one”, the cloth close to you, and {ìyẹn} is “that one”. {kì í ṣe} is “it is not”. You can point while you say it, and you do not need the name of the thing.'] }],
  father: [{ pic: 'father', act: 'Put the cap on Father', undo: again, row: sent('69695a0a', 'I bought a cap for my father.', ['I', 'bought', 'cap', 'for', 'father', 'my']), p: ['{fún} is “for”, and the person comes after it.'] }],
  fits: [
    { t: 'The new shirt', pic: 'shirt', act: 'Pull the shirt on', undo: again, row: sent('059365ae', 'The new shirt fits me.', ['clothes', 'new', 'the', 'fit', 'me']), p: ['{wọ̀} is “to fit”. The thing comes first, and after the verb comes the person whom it fits.'] },
    { t: 'The old shoe', pic: 'shoe', act: 'Push the foot into the shoe', undo: again, row: sent('58d6752c', 'The shoe does not fit you any more.', ['shoe', 'the', 'already', 'is too small for', 'you']), p: ['A mother can say this to a child who has grown. The shoe did fit once, so {ti}, “already”, says that something has changed.'] },
    { t: 'The short trousers', pic: 'short', act: 'Pull the trousers down', undo: again, row: slr('02484_01144784609', ['trousers', 'Ọlánipẹ̀kún', 'not', 'reach ground']), p: ['{balẹ̀} is “to reach the ground”: {bà}, “to touch”, and {ilẹ̀}, “ground”. {ò} is the short form of {kò}, “not”. These trousers stop above his feet, so he needs a longer pair.'] }
  ],
  each: [{ pic: 'each', act: 'Pay for both bracelets', undo: again, row: line('Náírà méje méje ni', 'They are seven naira each.', N, 'seven', 'seven', 'it is'), then: line('Ẹ gbà náírà mẹ́rìnlá nìyí', 'Take it. Here are fourteen naira.', 'you', 'take', N, 'fourteen', 'here is'), p: ['The number is said twice, {méje méje}, because each bracelet costs seven. The customer takes two, so he pays fourteen, {mẹ́rìnlá}.'] }],
  enough: [{ pic: 'enough', act: 'Give her the money', undo: again, row: sent('e0e85159', 'The money that you gave me is enough.', ['money', 'that', 'you', 'gave', 'me', 'already', 'is enough']), p: ['The seller has counted it. {tó} is “to be enough”, and now the cap is yours.'] }],
  change: [{ pic: 'change', act: 'Bring the change to you', undo: again, row: line('Ẹ fún mi ní ṣéńjì', 'Give me my change, please.', 'you', 'give', 'me', '', 'change'), p: ['You have given her too much, and some of it has to come back. {ṣéńjì} comes from the English word “change”. {Ẹ fún mi ní} is “give me”, and the thing that you need comes after it.'] }],
  phone: [{ pic: 'phone', act: 'Send the money', undo: again, row: line('Mo máa fi owó ránṣẹ́', 'I will send the money.', 'I', 'will', 'take', k('owo_money', 'money', 'owó'), 'send'), p: ['{ránṣẹ́} is “to send a message”. With {fi owó} in front of it, the message is money. You can put another thing in the place of {owó}, and then you send that.'] }],
  back: [{ pic: 'back', act: 'Take the cloth back', undo: again, row: slr('09334_01107654466', ['we', 'want', 'go', 'give', 'clothes', 'the', 'back', 'to', 'house', 'tailor']), p: ['{dá … padà} is “to give back”. The thing stands in the gap between the two words, and the place comes at the end.'] }]
};
// ---- words that are made of older ones
const HISTORY = {
  lara: joined(s('lára', 'on the body'), [s('ní', 'at'), k('ara_body', 'body', 'ara')], 'The “í” of {ní} drops out, and its high tone moves to the next vowel. The “n” turns into “l”.'),
  lese: joined(s('lẹ́sẹ̀', 'on the foot'), [s('ní', 'at'), k('ese_leg', 'foot, leg', 'ẹsẹ̀')], 'The same happens with {ẹsẹ̀}, “foot”. So if you know the name of a part of the body, you can say that something looks good there.'),
  sanwo: joined(s('sanwó', 'to pay'), [s('san', 'to pay'), k('owo_money', 'money', 'owó')], '{san} needs the thing that you pay after it. Here it is {owó}, “money”, and its first vowel drops out.')
};
// ---- you are the customer. wish: what you want; picks: what you can say, the right one first (the page mixes them)
const q = (o) => ({ ...o, picks: o.picks.map(([yo, en]) => ({ yo: s(yo, '').yo, en })) });
const QUIZ = [
  q({ pic: 'wish', wish: ['aso', 'pupa', 1], ask: line('Kí ni ẹ fẹ́ rà lónìí', 'What do you want to buy today?', 'what', 'is it', 'you', 'want', 'buy', 'today'), you: 'You want the red cloth.', picks: [['Mo fẹ́ aṣọ pupa', 'I want red cloth.'], ['Mo fẹ́ aṣọ funfun', 'I want white cloth.'], ['Mo fẹ́ bàtà pupa', 'I want red shoes.']], yes: 'She takes the red cloth from the shelf.' }),
  q({ pic: 'wish', wish: ['fila', 'dudu', 3], ask: line('Irú wo lẹ fẹ́', 'What kind do you want?', 'kind', 'which', 'is it you', 'want'), you: 'You want three black caps.', picks: [['Mo fẹ́ fìlà dúdú mẹ́ta', 'I want three black caps.'], ['Mo fẹ́ fìlà dúdú méjì', 'I want two black caps.'], ['Mo fẹ́ fìlà pupa mẹ́ta', 'I want three red caps.']], yes: 'She puts three black caps in front of you.' }),
  q({ pic: 'big', ask: line('Ṣé ó tóbi', 'Is it big?', 'is it so', 'it', 'is big'), you: 'You try one on. Look at the picture.', picks: [['Ó tóbi jù', 'It is too big.'], ['Ó kéré jù', 'It is too small.'], ['Ó ti wọ́n jù', 'It is too expensive.']], yes: 'She looks for a smaller one.' }),
  q({ pic: 'suits', ask: line('Fìlà náà dára', 'The cap looks good ...', 'cap', 'the', 'is good'), you: 'This one suits you. Finish what she says: where does the cap look good?', picks: [['lórí', ''], ['lára', ''], ['lẹ́sẹ̀', '']], yes: 'A cap sits on the head: [[Fìlà náà dára lórí rẹ.|slr:06136_01956912474]]' }),
  q({ pic: 'price', ask: DEAL.price.row, you: 'You want to pay less.', picks: [['Ẹ jẹ́ kí n san ẹgbẹ̀rún márùn-ún náírà', 'Let me pay five thousand naira.'], ['Ẹ gbà', 'Take it.'], ['Ó kéré jù', 'It is too small.']], yes: 'You have offered half, and now she can name a price in between.' }),
  q({ pic: 'much', ask: line('Ẹ gbà', 'Take it.', 'you', 'take'), you: 'You have paid with a large note. What do you still need from her?', picks: [['Ẹ fún mi ní ṣéńjì', 'Give me my change, please.'], ['Ẹ jẹ́ kí n san', 'Let me pay.'], ['Mi ò fẹ́', 'I do not want it.']], yes: 'She counts the money and gives you the rest.' }),
  q({ pic: 'strap', ask: line('Bàtà ẹ ti', 'Your shoe has ...', 'shoe', 'your', 'already'), you: 'On the way home a friend looks at your old shoe. Finish what the friend says.', picks: [['já', ''], ['fọ́', ''], ['ya', '']], yes: 'The sole was sewn on, and it has come off: [[Bàtà ẹ ti já lẹ́yìn.|slr:04310_01797835069]]' })
].map((x) => ({ ...x, yes: prose(x.yes) }));
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
const SLR = 'Recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0). The translations are ours.', UGA = 'Yoruba Online of the University of Georgia', YYM = 'the textbook Yorùbá Yé Mi';
/** sentences to use, one below another: [in Yorùbá, or a sentence with its sound, in English] */
const say = (l) => `<div class="answer"><ul class="say">${l.map(([a, en]) => `<li>${prose(a)}<span>${en}</span></li>`).join('')}</ul></div>`;
const buttons = (id, n, l, label) => `<div class="choice n${n}" id="${id}" role="group" aria-label="${label}">${l.map(([key, a, b, on]) => `<button type="button" data-v="${key}" aria-pressed="${!!on}"><b${/[{]/.test(a) ? ' lang="yo"' : ''}>${a.replace(/[{}]/g, '')}</b><span>${b}</span></button>`).join('')}</div>`;
const PAGE = [
  { part: 1, addr: 'want', h: 'What do you want?', p: ['You walk into a shop where somebody is selling cloth, caps and shoes. First greet the seller: {Ẹ kú títà o} is the greeting for somebody who is selling. Then she asks you what you want.'] },
  { id: 'ask', at: [say([['{Kí lo fẹ́ rà?}', 'What do you want to buy?'], ['{Kí ni ẹ fẹ́ rà lónìí?}', 'What do you want to buy today?'], ['{Irú wo lẹ fẹ́?}', 'What kind do you want?'], ['[[Èwo ni o fẹ́?|ex:c22866b2]]', 'Which one do you want?']])], after: ['All four questions have {fẹ́}, “want”, near the end. So if you hear {fẹ́}, she is waiting for {mo fẹ́}, “I want”.', 'The first and the last question are for a friend or somebody younger. The other two have {ẹ}, the “you” for an older person. Sellers and customers often use {ẹ} with each other to be polite. {lo} is {ni} and {o} said together, and {lẹ} is {ni} and {ẹ}. <a href="../asking/">You can learn more about such questions in the lesson about questions.</a>'], q: `The questions with {ẹ}, and the greeting, are from ${UGA}.` },
  { id: 'colour', h: 'Say the colour and the number', before: ['There are many caps in the shop, so you say which ones you want. Choose a colour and a number, and she will put them in front of you.'], at: [look('order', 'role="group" aria-label="The seller, and the caps that you ask for"'), `<div class="answer">${buttons('order-colour', 3, Object.entries(COLOUR).map(([c, w]) => [c, `{${w.yo}}`, w.en, c === 'pupa']), 'Colour')}${buttons('order-number', 3, [['1', '{fìlà}', 'one cap', 1], ['2', '{méjì}', 'two'], ['3', '{mẹ́ta}', 'three']], 'How many')}</div>`], after: ['The thing comes first, then the colour, and then the number. In English it is the other way round: “two red caps”. You can ask for shoes or cloth in the same order. <a href="../in-colour/">More colours are in the lesson about colours</a>, and <a href="../counting/">more numbers are in the lesson about numbers</a>.', 'Without a colour, the number comes straight after the thing: [[Mo ra bàtà mẹ́ta lọ́jà Akẹ̀sán.|slr:00295_00613194089]] “I bought three pairs of shoes at Akẹ̀sán market.”'], q: SLR },
  { id: 'this', h: 'This one, not that one', before: ['She shows you two pieces of cloth. You do not know the word for the pattern, so you point:'], at: [moments('this', M.this)] },
  { id: 'whom', h: 'Who is it for?', before: ['If you are buying for somebody else, tell the seller. Then she can help you to find the right size.'], at: [moments('father', M.father)], after: ['In the shop, before you have bought it, you say {Mo fẹ́ ra … fún …}: {Mo fẹ́ ra ẹ̀gbà ọwọ́ fún ìyàwó mi.} “I want to buy a bracelet for my wife.” You can put any person after {fún}: [[Mo ra aṣọ tuntun fún ọmọ mi.|ex:f93c6f16]] “I bought new clothes for my child.”'], q: `The sentence about the bracelet is from ${UGA}.` },

  { part: 2, addr: 'fit', h: 'Does it suit you, and does it fit?', p: ['You try something on. Now the seller, or the friend who came with you, will say how it looks. Touch the trousers, the shoes and the cap.'] },
  { id: 'suit', at: [look('suit', 'role="group" aria-label="A boy who tries on trousers, shoes and a cap"'), tells('suit-tells', SUIT_P)], after: ['English says “It looks good on you” for everything that you wear. Yorùbá names the part of the body.'], q: SLR },
  { id: 'on', h: 'How “on the body” is made', before: ['{lára} and {lẹ́sẹ̀} both begin with {ní}, “at”, although you can no longer see it:'], at: [grows(HISTORY, 'lara', 'lese')], after: ['<a href="../at-home/#made">In the lesson about the house, {lórí} is made from {ní} and {orí}, “head”, in the same way.</a>'] },
  { id: 'fits', h: 'It fits, or it does not', before: ['A thing can look good and still be the wrong size. So before you pay, check whether it fits.'], at: [moments('fits', M.fits)], after: ['If the seller asks {Ṣé ó tóbi?} “Is it big?”, you can answer {Rárá, ó kéré.} “No, it is small.” Add {jù} for “too”: {Ó tóbi jù} is “It is too big”, and {Ó kéré jù} is “It is too small”. <a href="../describing/">In the lesson about describing you can pull a cap from too small to too big.</a>', 'When you have found the right size, you can say {Ó ṣe rẹ́gí lára mi.} “It fits me exactly.” You know {lára} from the trousers.'], q: `The last sentence is from ${UGA}. The sentence about Ọlánipẹ̀kún was recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0), and its translation is ours.` },

  { part: 3, addr: 'price', h: 'How much is it?', p: ['The cap fits, and nothing in the shop has a price on it. So you ask, and then the two of you bargain. You want to pay as little as you can. The seller wants to earn something, and she also wants you to come back another day. Choose what you do, and see what the cap costs you in the end.'] },
  { id: 'deal', at: [look('deal', 'role="group" aria-label="You and the seller with a cap between you, and above you a line of prices"'), `<div class="answer">${buttons('deal-picks', 2, [['dear', '{Háà! Ó ti wọ́n jù.}', 'It is too expensive.'], ['ten', '{Ẹ gbà.}', 'Here is the money.']], 'What you do')}</div>`, tells('deal-tells', [...Object.entries(DEAL).filter(([, d]) => !d.pay).map(([key, d]) => ({ key, t: d.who === 'she' ? 'She says' : 'You say', rows: [d.row], p: d.p })), { key: 'pay', t: 'You say', rows: [DEAL.ten.row], p: ['You hand over the money with these words. If you did so at her first price, the cap cost you ten thousand naira. If you paid her last price, it cost seven thousand. If you walked away and she called you back, it cost six thousand.'] }])], after: ['You can use the question for other things: [[Èló ni wọ́n ń ta ìwé náà?|slr:01208_01727127192]] “How much are they selling the book for?” {eélòó} and {èló} are the same word, and you will hear both.', 'Prices are often said in English too. <a href="../counting/#part-2">The lesson about numbers has more about that, and another way to offer a price.</a> <a href="../eating/#price">In the lesson about food, a man walks away from a stall of peppers.</a>'], q: `The steps are from conversations in ${YYM} and ${UGA}. We chose the prices. The question about the book was recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0), and its translation is ours.` },
  { id: 'why', h: 'Give a reason', before: ['If she does not come down, tell her plainly that you would like a little off. She may answer with a reason of her own, or with a friendly word:'], at: [say([['{Mo fẹ́ kí ẹ dín mi ní nǹkan kan.}', 'You say: I want you to take something off for me.'], ['{Kò sí èrè púpọ̀ fún àwa tí à ń ta àtàpọ̀.}', 'She says: There is not much profit for us who sell wholesale.'], ['{Oníbàárà mi dáradára lẹ jẹ́.}', 'She says: You are a good customer of mine.']])], after: ['{dín} is “to reduce”. {oníbàárà} is a customer. A seller who calls you that is likely to lower the price a little, because she expects to see you again.'], q: `The three sentences are from ${UGA}.` },
  { id: 'each', h: 'A number said twice', before: ['You are buying two bracelets of the same kind. If you hear the number twice, it is the price of one, and not of both:'], at: [moments('each', M.each)], after: ['So listen carefully before you count out your money. {Náírà mẹ́jọ mẹ́jọ ni} would be “eight naira each”. “Each one” can also be said with {kọ̀ọ̀kan} after the thing.'], q: `The conversation is from ${UGA}. It is some years old, and a bracelet costs much more now.` },
  { id: 'fixed', h: 'When you cannot bargain', before: ['In some shops every price is written down. Then you may hear this:'], at: [say([['{A kì í ná ọjà ní ṣọ́ọ̀bù yí.}', 'We do not bargain in this shop.']])], after: ['{ná} is “to bargain”. Afterwards your friends may ask you about a thing that you bought in the market, and there you can use the same verb: {Ṣé ó wọ́n tàbí o rí i lọ́pọ̀?} “Was it expensive, or did you get it cheap?” {Ó wọ́n díẹ̀ ṣùgbọ́n mo ná a dáradára.} “It was a little expensive, but I bargained well.”'], q: `The sentences are from ${UGA}.` },

  { part: 4, addr: 'pay', h: 'Paying, and getting your change', p: ['You have agreed on a price. Now you give her the money, and she counts it.'] },
  { id: 'enough', at: [moments('enough', M.enough)], after: ['When the whole sum is there, people also say that the money is {pé}, “complete”: [[Owó tó san ti pé.|slr:06136_00566491540]] “The money that she paid is complete.”', 'If you do not have enough, say so before you pay: [[Mi ò ní tó iye owó yìí.|slr:02121_00595505462]] “I do not have that much money.” It has the same {tó}.'], q: SLR },
  { id: 'pays', at: [grows(HISTORY, 'sanwo')], after: ['You can hear it here: [[A ti sanwó tí wọ́n ní ká san.|slr:01208_01487943501]] “We have paid the money that they told us to pay.” At the end the verb stands alone, {san}, because the money has been named already.'], q: SLR },
  { id: 'change', h: 'Your change', before: ['You paid with a large note. Do not walk off without the rest:'], at: [moments('change', M.change)], after: ['The money that is left over is {owó tó kù}. You can hear it in this sentence about giving it back: [[Kò ní mú ọgbọ́n wá tí a ò bá dá owó tó kù padà.|slr:08784_00327138730]] “It would not be wise not to give back the money that is left.”'], q: SLR },
  { id: 'phone', h: 'Sending the money by phone', before: ['You have no cash with you, or the sum is large. Then you can send the money from your bank to hers. Ask her first which bank she uses: [[Báǹkì wo lò ń lò ná?|slr:08784_00479110965]] “Which bank do you use?”'], at: [moments('phone', M.phone)], after: ['You may hear the same words when a family or a group collects money: [[Ṣé o ti gbọ́ nípa owó tí wọ́n ní ká fi ránṣẹ́?|slr:02121_01404748562]] “Have you heard about the money that they asked us to send?”', '<a href="../doing/#part-2">{fi} also comes before a tool that you use, as in the lesson about bringing and giving.</a>'], q: `“I will send the money” is from a Nigerian film. ${SLR}` },
  { id: 'bye', h: 'Saying goodbye', before: ['The seller hopes that you will come back, and you can wish her good business:'], at: [say([['{Ẹ padà wá o.}', 'She says: Do come back.'], ['{Mo gbọ́ o.}', 'You say: I will. (Word for word: I have heard.)'], ['{Ajé á wọ igbá o.}', 'You say: May money come into your bowl.'], ['{Àṣẹ o.}', 'She says: Amen.']])], after: ['{ajé} is money that comes from trade, and {igbá} is a calabash bowl. The wish is for somebody who sells, so you would not say it to a friend who lent you something.'], q: `The first two are from ${YYM}, and the other two are from ${UGA}.` },

  { part: 5, addr: 'good', h: 'Is it good?', p: ['Before you pay for shoes or a phone, you want to know what you are getting. Many things in the market have been used before, and some are not what their label says.'] },
  { id: 'new', at: [say([['{Ṣé àlòkù ni àbí tuntun?}', 'Is it second-hand or new?'], ['{Ṣé ojúlówó ni àbí ayédèrú?}', 'Is it genuine or fake?']])], after: ['{àbí} is “or”. You put the two possibilities on either side of it, and the seller has to choose one.', 'If the thing is poor, you can say that it is not good enough: [[Alhaji, èyí ò dára tó, ó kù díẹ̀ káà tó.|slr:07049_01623034007]] “Alhaji, this is not good enough. It falls a little short.” “Alhaji” is a title for a Muslim man who has been to Mecca. You know {dára} from the cap that looked good, and {tó} from the money that was enough.'], q: `The first question is from Wiktionary, and we made the second one like it. ${SLR}` },
  { id: 'broken', h: 'What is wrong with it?', before: ['At home, or still in the shop, you find that something is broken. English uses “broken” for nearly everything. In Yorùbá the verb depends on how the thing breaks. Touch each thing.'], at: [look('broken', 'role="group" aria-label="A shoe, a lamp, a sheet of paper and a car"'), tells('broken-tells', BROKEN_P)], after: ['{ti} stands before the verb each time something has already happened. So you can say {ti já}, {ti fọ́} or {ti bàjẹ́} after the name of the thing. <a href="../at-home/#broken">The lesson about the house has more things that break there.</a>'], q: SLR },
  { id: 'back', h: 'Taking it back', before: ['You want the seller or the tailor to put it right, so you take the thing back:'], at: [moments('back', M.back)], after: ['You do the same with money that you owe. A thing that you give back goes into the gap: {dá aṣọ náà padà} for the clothes, {dá owó padà} for the money.', 'If you want another one instead, the verb is {pààrọ̀}, “to exchange”: [[Àwọn Túnjí ti pààrọ̀ ẹ̀rọ amóhùnmáwòrán wọn.|slr:02121_01436186058]] “Túnjí’s family have changed their television.”'], q: SLR },

  { part: 6, addr: 'no', h: 'Saying no', p: ['You do not have to buy anything. A seller may call out to you or hold up one thing after another, and then you want to say no without being rude.'] },
  { id: 'refuse', at: [say([['[[Rárá|kit:rara_no]], {ẹ ṣeun.}', 'No, thank you.'], ['{Ó ti wọ́n jù.}', 'It is too expensive.'], ['{Ó tóbi jù.}', 'It is too big.'], ['{Mi ò fẹ́.}', 'I do not want it.']])], after: ['The last one is blunt. {Mi ò fẹ́} is right when you have already said no and somebody does not stop. To a seller who is only doing her work, it is kinder to thank her or to give a reason. A reason also tells her what else she could show you. If you say that a cap is too big, she may bring a smaller one.'] },

  { part: 7, addr: 'customer', h: 'You are the customer', p: ['Practise a whole visit to the shop. Each time, read what is said to you and look at the picture. Then choose your answer.'] },
  { id: 'quiz', at: [look('quiz', 'role="group" aria-label="The seller, and what you want"'), '<div class="answer"><p class="says" id="quiz-says" aria-live="polite"></p><div class="choice n1" id="quiz-picks" role="group" aria-label="What you can say"><button type="button"></button><button type="button"></button><button type="button"></button></div><button type="button" class="next" id="quiz-next" hidden>Next</button></div>'] }
];
const ADDR = PAGE.filter((d) => d.part).map((d) => d.addr), made = (d) => (d.addr ? block(d).replace(`id="part-${d.part}"`, `id="${d.addr}"`) : block(d));
const HEAR = (id, yo, en) => { const w = id ? k(id, en, yo) : s(yo, en); return `<li>${prose(w.say ? `[[${yo}|kit:${id}]]` : `{${yo}}`)} <span>${en}</span></li>`; }, list = (h, l) => `<div><h3>${h}</h3><ul>${l.map((x) => HEAR(...x)).join('')}</ul></div>`;
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Words for the shop</h2><p>People often type these words without the marks: aso, bata, fila, sokoto, owo.</p></div>
<div class="names">
${list('Things to buy', [['aso_cloth', 'aṣọ', 'cloth, clothes'], ['bata_shoe', 'bàtà', 'shoe'], ['fila_hat', 'fìlà', 'cap, hat'], ['sokoto_pants', 'ṣòkòtò', 'trousers'], [null, 'ẹ̀gbà ọwọ́', 'bracelet'], ['aago_clock', 'aago', 'watch, clock']])}
${list('Money', [['owo_money', 'owó', 'money'], [null, 'eélòó', 'how much'], [null, 'ẹgbẹ̀rún', 'thousand'], [null, 'ṣéńjì', 'change'], [null, 'sanwó', 'to pay'], ['na_spend', 'ná', 'to spend, to bargain']])}
${list('In the shop', [['ra_buy', 'rà', 'to buy'], ['fe_want', 'fẹ́', 'to want'], ['wo_wear', 'wọ̀', 'to wear, to fit'], ['to_enough', 'tó', 'to be enough'], [null, 'tuntun', 'new'], [null, 'àlòkù', 'second-hand']])}
</div>
</section>`;
const TOC = [['What do you want?', 'The seller’s questions, the colour, the number, and who it is for.', 'Want'], ['Does it suit you, and does it fit?', 'On the body, on the feet, on the head; too big and too small.', 'Fit'], ['How much is it?', 'Ask, offer less, walk away, and see what you pay.', 'Price'], ['Paying, and getting your change.', 'Enough money, change, and sending money by phone.', 'Pay'], ['Is it good?', 'New or second-hand, four ways to be broken, and taking it back.', 'Good?'], ['Saying no.', 'Politely, and when you have to be blunt.', 'No'], ['You are the customer.', 'Practice: a whole visit to the shop.', 'Practise']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'shopping/', title = 'Shopping in Yorùbá';
const desc = 'What to say in a cloth and shoe shop in Yorùbá: what you want, whether it fits, how much it costs, how to bargain and pay, and how to take a thing back.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['mo fẹ́', 'aṣọ', 'bàtà', 'eélòó', 'ó ti wọ́n jù'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Shopping', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: what to say when you buy clothes and shoes</title>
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
<link rel="stylesheet" href="../looks/wide.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>You are in a shop, and the seller asks: ${prose('{Kí lo fẹ́ rà?}')} “What do you want to buy?”</p>
<p>Touch what you want, and answer her.</p>
</section>
<div class="first-wall" id="shop">${look('shop', 'role="group" aria-label="A shop with shoes, cloth, a cap and trousers, and the seller behind her table"')}
${tells('shop-tells', SHOP_P)}</div>
<section class="part" id="idea">
<div class="answer opening"><h2>What you need to say in a shop</h2>
<p>${prose('You have just used the most important words in the shop: {mo fẹ́}, “I want”, and after them the thing. If you do not know what a thing is called, point to it and say {èyí}, “this one”.')}</p>
<p>After that there are two people who each want something. You want a thing that suits you, fits you and does not cost too much. The seller wants to earn some money and to see you again. So the talk goes back and forth until both of you agree.</p></div>
</section>
NAMES
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#${ADDR[i]}">${a}</a> ${prose(b)}</li>`).join('\n')}
</ol></div>
${PAGE.map(made).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? ADDR[i - 1] : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../in-colour/">Colours in Yorùbá</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../describing/">Describing things in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const open = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, shop: SHOP, order: ORDER, suit: SUIT, deal: Object.fromEntries(Object.entries(DEAL).map(([key, d]) => [key, { ...open(d), to: d.to.map(([t, a, b]) => [t, prose(a), b]) }])), broken: BROKEN, quiz: QUIZ, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(open)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/shopping/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);
