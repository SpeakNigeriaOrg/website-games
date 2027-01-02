// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/colours-forms.md, which says where each
// form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/in-colour/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/in-colour/build.mjs --check    changes nothing; fails if anything is out of date
import { kit, write } from '../looks/page_kit.mjs';
const { SAY, cut, k, s, sent, line, row, prose, moments, joined, grows, plain, block, known, tells } = kit('colours-forms.md');
const again = 'Touch it to do it again', CLOTH = k('aso_cloth', 'cloth', 'aṣọ'), CAR = k('oko_vehicle', 'car', 'ọkọ̀'), MY = k('mi_my', 'my', 'mi'), DARK = s('dúdú', 'dark', { say: cut('55280e75', 4) }), RED = s('pupa', 'red'), WHITE = s('funfun', 'white'), BLUE = s('búlúù', 'blue');
const SHIRT = s('ṣẹ́ẹ̀tì', 'shirt'), BAG = s('àpò', 'bag'), COLOUR = s('àwọ̀', 'colour'), ONI = s('oní', 'one who has');

// ---- the first picture: a thing, a colour, and whose it is
const PICK = { things: [['cloth', CLOTH], ['shirt', SHIRT], ['bag', BAG], ['car', CAR]], my: MY, colours: [['red', RED], ['orange', RED, 'Orange counts as pupa.'], ['yellow', RED, 'Yellow counts as pupa.'], ['white', WHITE], ['cream', WHITE, 'Cream counts as funfun.'], ['black', DARK], ['dark green', DARK, 'Dark green counts as dúdú.'], ['blue', BLUE, 'If the blue is dark, you can also say dúdú.']] };

// ---- one cloth, nine pots of dye, three words
const WORD = { funfun: WHITE, pupa: RED, dudu: DARK }, POTS = [['white', 'funfun'], ['cream', 'funfun'], ['yellow', 'pupa'], ['orange', 'pupa'], ['red', 'pupa'], ['purple', 'dudu'], ['dark blue', 'dudu'], ['black', 'dudu'], ['dark green', 'dudu']];
const ROWS = Object.fromEntries(Object.entries(WORD).map(([key, w]) => [key, row('', CLOTH, w)]));
const DYE_P = [
  { key: 'funfun', rows: [ROWS.funfun], p: ['{funfun} is white and cream.'] },
  { key: 'pupa', rows: [ROWS.pupa], p: ['{pupa} is red, orange and yellow.'] },
  { key: 'dudu', rows: [ROWS.dudu], p: ['{dúdú} is black, dark blue, dark green and purple.'] }
];
// ---- the plantain on the kitchen table
const RIPE = [
  { key: 'green', rows: [row('a green plantain', s('ọ̀gẹ̀dẹ̀', 'plantain'), DARK)], p: ['While it is {dúdú}, it is hard and starchy. So you boil it, or cut it into thin chips.'] },
  { key: 'ripe', rows: [sent('1da626ce', 'This plantain is ripe.', ['plantain', '', 'this', 'has', 'turned red'])], p: ['It has turned yellow, and yellow counts as {pupa}. That is why one word, {pọ́n}, can mean both “to turn red” and “to get ripe”.'] },
  { key: 'soft', rows: [line('Ó ti pọ́n', 'It is ripe.', 'it', 'has', 'turned red')], p: ['The skin is going black now, but the cook still says that it is ripe, because inside it is soft and very sweet. Many cooks wait for this.'] },
  { key: 'rotten', rows: [line('Ọ̀gẹ̀dẹ̀ ń bàjẹ́', 'The plantain is rotting.', 'plantain', '-ing', 'spoil')], p: ['This one has been left too long, so {pọ́n} is no longer true. Now the word is {bàjẹ́}, “to spoil”.'] }
];
const M = {
  bag: [
    { t: 'This bag', pic: 'this', act: 'Point at the bag', undo: again, row: row('a red bag', BAG, RED), then: line('Àpò yìí pupa', 'This bag is red.', 'bag', k('yii_this', 'this', 'yìí'), 'is red'), p: ['{yìí} is “this”. You may look for a word for “is”, but there is none, because {pupa} can mean “to be red” all by itself. {dúdú} and {funfun} work in the same way. <a href="../describing/">So do small, big, hot and clean, in the lesson about describing things.</a>'] },
    { t: 'Very red', pic: 'bright', act: 'Brush off the dust', undo: again, row: line('Ó pupa fòò', 'It is bright red.', 'it', 'is red', 'very'), p: ['Once the dust is off, you can see how red it really is. {fòò} makes the red stronger. It is used only for red. White has a word of its own for that.'] }
  ],
  life: [
    { t: 'Eyes', pic: 'day', act: 'Pull the sun through the day', undo: again, row: line('Bí ojú kò pọ́nni bí osùn', 'If your eyes do not turn red as camwood,', 'if', k('oju_eye', 'eyes', 'ojú'), 'not', 'redden', 'like', 'camwood'), then: line('a kì í he ohun pupa bí idẹ', 'you will not pick up anything red as brass.', 'we', 'don’t', 'ever', 'pick up', 'thing', 'red', 'like', 'brass'), p: ['There are two reds in this proverb. One is in the eyes of somebody who has worked all day in the heat and the dust. The other is brass, which shines and is worth having. The proverb joins them: whoever wants the brass has to put up with the red eyes.'] },
    { t: 'Hair', pic: 'years', act: 'Let the years go by', undo: again, row: line('Irun dúdú ní ń ṣíwájú ewú', 'Black hair comes before grey.', k('irun_hair', 'hair', 'irun'), 'dark', 'it is', '-ing', 'go before', 'grey hair'), p: ['Everybody is young first and old afterwards, so black hair comes first. But not everybody lives long enough to get grey hair. That is why Yorùbá people wish it on each other: {Ẹ ó fọwọ́ pawú}, “may your hand rub grey hair”. <a href="../when/#comfort">Other good wishes are also said as something that will happen.</a>'] }
  ],
  white: [
    { t: 'A stain', pic: 'stain', act: 'Touch the cloth with the red hand', undo: again, row: line('Aṣọ funfun òun àbàwọ́n kì í rẹ́', 'White cloth and stains are not friends.', CLOTH, 'white', 'and', 'stain', 'don’t', 'ever', 'get on'), p: ['On white cloth one stain is enough, and everybody looks at it. People say this about a good name and bad company. They have said it for a long time: Samuel Crowther wrote it down in 1852, and it was still being said when Oyekan Owomoyela made his collection.'] },
    { t: 'Where to sit', pic: 'oil', act: 'Walk over and sit down', undo: again, row: line('Aláṣọ àlà kì í jókòó sísọ̀ elépo', 'Somebody in white does not sit at the palm-oil stall.', 'wearer', 'white cloth', 'don’t', 'ever', 'sit down', 'at the stall', 'oil seller'), p: ['Palm oil is {epo pupa}, “red oil”, and it is hard to wash out. The man in dark clothes has been sitting there all morning, but nobody can see a mark on him. You would see it at once on somebody in white, so they have to think first. The proverb is used as a warning to stay away from danger.'] },
    { t: 'Spotless', pic: 'clean', act: 'Lift it out of the water', undo: again, row: line('Ó funfun láúláú', 'It is white as white can be.', 'it', 'is white', 'very'), p: ['This is the cloth of somebody who has looked after it. {láúláú} does for white what {fòò} does for red.'] }
  ],
  sheet: [{ pic: 'sheet', act: 'Unfold the sheet', undo: again, row: line('Ó yẹ ẹni gbogbo kó dínwó aró', 'Everybody may ask for cheaper dyeing,', 'it', 'suits', 'person', 'every', 'that they', 'lower the price', 'indigo'), then: line('kò yẹ atọ̀ọ́lé', 'but not somebody who wets the bed.', 'not', 'suits', 'bed-wetter'), p: ['This customer wants a dark sheet for a reason. On white cloth every spot shows, but on {dúdú} cloth nobody can see one. So they have to pay whatever the {aláró} asks. People say the proverb about somebody who needs a thing too badly to be choosy.'] }],
  pod: [{ pic: 'pod', act: 'Let the days go by', undo: again, row: line('dúdú bí kóró iṣin', 'dark as an ackee seed', DARK, 'like', 'seed', 'ackee'), p: ['Ackee is a fruit with a red pod, and inside it are shiny black seeds. So when somebody’s skin is called {dúdú bí kóró iṣin}, it is dark and it shines. {bí} is “like”. <a href="../describing/#same">You can compare things with honey in the same way.</a>'] }]
};
/** the two proverbs about one bowl: the first line of the boards is the same */
const TAN = ['not', 'ever', 'run out', 'in bowl', 'camwood'], bowl = (b, en, ...g) => { const a = line('Kì í tán nígbá osùn', '', ...TAN), c = line(b, '', ...g); return { en, cut: a.words.length, words: [...a.words, ...c.words] }; };
const BOWL = {
  start: { ...line('Kì í tán nígbá osùn', 'The camwood bowl is never quite empty.', ...TAN), cut: 5 },
  baby: bowl('ká má rìí fi pa ọmọ lára', 'It is never so empty that there is none for a baby.', 'so we', 'not', 'find', 'use', 'rub', 'baby', 'body'),
  cloth: bowl('kó má ba àlà jẹ́', 'It is never so empty that it cannot spoil white cloth.', 'so it', 'not', 'spoil', 'white cloth', '')
};
const BOWL_P = [
  { key: 'start', rows: [BOWL.start], p: ['It looks empty, but a little red powder always clings to the sides. That little can do two things.'] },
  { key: 'baby', rows: [BOWL.baby], p: ['The baby is rubbed with it to look after the skin. So people say this to mean that however little you have, it is enough for your own.'] },
  { key: 'cloth', rows: [BOWL.cloth], p: ['White cloth shows every trace, so here the same little is enough to do harm. This is said about people who cannot leave others alone.'] }
];
const BIRDS = [
  { key: 'egret', home: 'chalk', row: line('lékèélékèé a yalé ẹlẹ́fun', 'The egret goes to the chalk seller.', 'egret', '', 'calls at', 'chalk seller') },
  { key: 'agbe', home: 'indigo', row: line('agbe a yalé aláró', 'The blue turaco goes to the indigo seller.', 'turaco', '', 'calls at', 'indigo seller') },
  { key: 'aluko', home: 'camwood', row: line('àlùkò a yalé olósùn', 'The red-winged turaco goes to the camwood seller.', 'turaco', '', 'calls at', 'camwood seller') }
];
const SONG = [
  line('Ẹyẹ mélòó tolongo wáyé', 'How many birds came?', k('eye_bird', 'bird', 'ẹyẹ'), 'how many', '', 'came'),
  line('Ọ̀kan dúdú aró', 'One was dark as indigo.', 'one', 'dark', 'indigo'),
  line('Ọ̀kan rẹ̀rẹ̀ osùn', 'One was bright as camwood.', 'one', 'bright', 'camwood')
];
const DIP = { white: row('white cloth', CLOTH, WHITE), dark: row('dark cloth', CLOTH, DARK), more: line('Ó ti dúdú sí i', 'It has got darker.', 'it', 'has', 'got dark', 'to', 'it') };
const WEAR = [
  { key: 'dudu', t: 'dúdú', rows: [row('a dark cloth', CLOTH, DARK)], p: ['Everybody has done what you asked. But all of these are {dúdú}, so they came in dark blue, black, dark green and purple.'] },
  { key: 'ewe', t: 'Green', rows: [line('aṣọ aláwọ̀ ewé', 'a green cloth', CLOTH, 'of the colour', k('ewe_leaf', 'leaf', 'ewé'))], p: ['Now they match, because everybody knows what leaves look like: {aṣọ aláwọ̀ ewé} is a cloth that has the colour of leaves.'] },
  { key: 'orun', t: 'Sky blue', rows: [line('aṣọ aláwọ̀ ọ̀run', 'a sky-blue cloth', CLOTH, 'of the colour', 'sky')], p: ['This works for other colours, too. {ọ̀run} is the sky, so this cloth has the colour of the sky.'] }
];
const SKIN = { start: { ...COLOUR, en: 'colour, skin colour' }, dudu: { ...DARK, en: 'dark-skinned' }, pupa: { ...RED, en: 'light-skinned' } };
const SPOIL = { pieces: [s('ba', ''), s('jẹ́', '')], shut: s('bàjẹ́', 'to spoil'), ala: { yo: s('àlà', 'white cloth').yo, all: s('ba àlà jẹ́', 'to spoil white cloth').yo, en: 'to spoil white cloth' }, awo: { yo: COLOUR.yo, all: s('ba àwọ̀ jẹ́', 'to spoil your skin').yo, en: 'to spoil your skin' } };

const HISTORY = {
  iponju: joined(s('ìpọ́njú', 'hardship'), [s('ì', ''), s('pọ́n', 'turn red'), k('oju_eye', 'eyes', 'ojú')], 'The “o” at the front of {ojú} drops out. {ì} makes a noun out of the rest.'),
  elefun: joined(s('ẹlẹ́fun', 'chalk seller'), [ONI, s('ẹfun', 'chalk')], 'Chalk begins with “ẹ”, so the seller begins with “ẹ” too.'),
  alaro: joined(s('aláró', 'indigo seller, dyer'), [ONI, s('aró', 'indigo dye')], 'Indigo begins with “a”, so the seller does as well.'),
  olosun: joined(s('olósùn', 'camwood seller'), [ONI, s('osùn', 'camwood')], 'Camwood begins with “o”.'),
  elepo: joined(s('elépo', 'palm-oil seller'), [ONI, s('epo', 'oil')], 'Oil begins with “e”. This is the seller whom nobody in white sits beside.'),
  adire: joined(s('àdìrẹ', 'tied and dyed cloth'), [s('à', ''), s('dì', 'tie'), s('rẹ', 'dye')], '{à} in front makes the two verbs into the name of a thing.'),
  laro: joined(s('laró', 'owns indigo'), [s('ni', 'own'), s('aró', 'indigo dye')], 'This {ni} is “to own”. Its “i” drops out, and its “n” becomes “l”.'),
  alawo: joined(s('aláwọ̀', 'having the colour'), [{ ...ONI, en: 'having' }, COLOUR], '{àwọ̀} begins with an “a”, so its name begins like the one for the indigo seller, {aláró}.')
};
const cold = (yo, en, how) => ({ ...s(yo, en), of: [], how }), COLD = {
  plantain: cold('Ó ti pọ́n', 'It is ripe', 'It got its colour by ripening.'),
  oil: cold('epo pupa', 'palm oil', 'It is red because the palm fruit is red.'),
  camwood: cold('osùn', 'camwood', 'It is ground from red wood.'),
  bell: cold('pupa bí idẹ', 'red as brass', 'The metal has this colour by itself.'),
  cloth: cold('aṣọ pupa mi', 'my red cloth', 'It is yours, so it is in your hand. It came out of a dye pot.'),
  bag: cold('Àpò yìí pupa', 'This bag is red', 'Somebody dyed the leather.')
};
const look = (scene, label, extra = '') => `<div class="look" data-scene="${scene}" role="group" aria-label="${label}"${extra}></div>`;
const PAGE = [
  { part: 1, h: 'Three words for every colour', p: ['English has about eleven everyday colour words. Yorùbá has three, so each of them covers more. Pull the cloth along the pots of dye to see how far each word goes.'] },
  { id: 'pots', at: [look('dye', 'A cloth on a line, and nine pots of dye'), tells('dye-tells', DYE_P)], after: ['So dark blue trousers are {dúdú}, and a green plantain is {dúdú} as well. The word alone does not tell you the shade. For that you have to look at the thing.', 'It also helps to ask how the thing came by its colour. A plantain is {pupa} because it has ripened, a party dress because somebody dyed it, and a shirt perhaps because of a stain. The word is the same each time, but for the plantain it is good news, and for the shirt it is not.'], q: 'The colours of each word are from Wiktionary, A. B. Ellis’s book of 1894 and the textbook Yorùbá Yé Mi.' },
  { id: 'is', h: 'The bag is red', before: ['So far the colour stood behind a thing, as in “a red bag”. The same three words can also make a whole sentence.'], at: [moments('bag', M.bag)], q: 'The sentence about the bag is from Wiktionary. {fòò} is from E. C. Rowlands, Teach Yourself Yoruba.' },

  { part: 2, h: 'Is the plantain ready?', p: ['Because {pupa} can be something that a thing is, it can also be something that it becomes. Somebody has brought a green plantain home from the market. While it lies on the table its colour changes, and the colour tells the cook what it is good for.'] },
  { id: 'ripe', at: [look('ripen', 'A plantain on a kitchen table, a window and a frying pan'), tells('ripe-tells', RIPE)], after: ['So when a cook says {Ó ti pọ́n}, the plantain has changed colour and is ready to be fried. Fried ripe plantain is {dòdò}. <a href="../cooking/#part-3">Frying in oil has a verb of its own.</a>', 'The last picture is in a proverb. People say it about somebody who sees that a thing is going wrong and makes excuses for it, for example for a child who behaves badly:'] },
  { id: 'excuse', verse: ['Ọ̀gẹ̀dẹ̀ ń bàjẹ́, a ní ó ń pọ́n.', 'The plantain is rotting, and we say that it is ripening.'], q: 'The first plantain sentence is a recording of ours. The proverbs on this page are from Oyekan Owomoyela’s collection, and so is what we say about their use, unless we name somebody else. We write {ń} as a separate word, which he does not.' },

  { part: 3, h: 'What life does to eyes and hair', p: ['Time changes the colour of people as well. Trouble turns their eyes red, and age turns their hair white.', 'For the eyes you use the same verb as for the plantain, {pọ́n}. They turn red when you cry, when you are angry and when you have not slept. The Yorùbá word for hardship is made from that.'] },
  { id: 'hardship', at: [grows(HISTORY, 'iponju')], after: ['So {ìpọ́njú} names hardship by <a href="../body/#part-4">what you can see of it in somebody’s face</a>. Two proverbs are about these changes. The first is about red eyes, and it gives hope to people who work hard. The second is about hair that turns white.'] },
  { id: 'life', at: [moments('life', M.life)], q: '{ìpọ́njú} and the wish for grey hair are from Wiktionary. The explanation that grey hair means a long life is ours.' },

  { part: 4, h: 'One bowl of camwood', p: ['The red eyes in the proverb were compared with camwood, {osùn}. It is a red powder that is ground from the wood of a tree. People keep it in a calabash and rub it on a baby’s skin. But it stains, so it can be a good red or a bad one.', 'Somebody has just used this bowl. There is a baby on one side of it and a white cloth on the other. Put some on each of them.'] },
  { id: 'bowl', at: [look('bowl', 'A bowl of camwood, a baby and a white cloth'), tells('bowl-tells', BOWL_P)], after: ['It was the same powder on the same finger. On the baby it is care, but on the cloth it is damage. So nobody can tell you what red “means” in Yorùbá before they know what it is on.'] },
  { id: 'spoil', h: 'How to say what was spoiled', before: ['The word for the damage is one that you know from the plantain, {bàjẹ́}, “to spoil”. But now you also want to say what was spoiled. For that the word opens, and the cloth goes in between:'], at: [look('open', 'The word bàjẹ́ on two planks, and a white cloth', ' data-key="ala"')], after: ['Many Yorùbá verbs are made of two pieces that open in this way. <a href="../feelings/#part-3">With the same verb you can say that you spoil somebody’s inside: you make them sad.</a>'] },

  { part: 5, h: 'Keeping white cloth white', p: ['White cloth, {àlà}, is the easiest to spoil, so it has to be looked after more than any other. The same is true of somebody’s good name. That is why much of what people say about white cloth is also meant for people.'] },
  { id: 'white', at: [moments('white', M.white)], after: ['Because it has to be kept so clean, {àlà} also means purity. It is the cloth of {Ọbàtálá}, an {òrìṣà}, one of the gods of the Yorùbá religion. Those who worship him dress in white, and many of them do not touch palm oil at all.'], q: '{láúláú} is from Rowlands, and the second meaning of {àlà} from Wiktionary. What we say about {Ọbàtálá} is from ipilese.com. Sources do not agree about the palm oil, so we say “many”.' },

  { part: 6, h: 'Three birds at dawn', p: ['Camwood, white chalk and blue indigo are all sold in the market, and each has its own seller. A proverb gives each seller a bird of the same colour. It begins {Bí ojúmọ́ mọ́}, “when day breaks”, because that is when the birds fly out.'] },
  { id: 'birds', at: [look('birds', 'Three birds, and the houses of three sellers')], after: ['In the proverb, each bird flies straight to its own house. People who work hard are like that: they do not wander about in the morning, but go straight to their work.'] },
  { id: 'sellers', h: 'Who sells what', before: ['Each house in the proverb belongs to a seller, and the seller’s name tells you what is sold there. It is made with {oní}, “one who has”. When you put {oní} in front of the chalk or the indigo, the two words grow together. <a href="../joining/#part-5">House owners and police officers are named in the same way.</a> Look at how each name begins:'], at: [grows(HISTORY, 'elefun', 'alaro', 'olosun', 'elepo')] },
  { id: 'song', h: 'A song for counting birds', before: ['Children sing about birds with these colours too. One child sings a line, and all the others answer “Tolongo!”'], at: [look('song', 'Birds on a wire, and a song')], after: ['The song does not only say {dúdú}, because that could be black, purple or dark green. It says {dúdú aró}, “dark like indigo”, so you know which dark is meant.'], q: 'The song is from Yorùbá Wikipedia. As far as we know, {tolongo} is there for its sound.' },

  { part: 7, h: 'Into the dye pot', p: ['Of the three dyes, indigo takes the most work. The {aláró} makes it from the leaves of the indigo plant. First she pounds and dries them. Then they stand in a big clay pot for four to seven days, in water that has run through ashes. Only then can the cloth go in.'] },
  { id: 'vat', at: [look('vat', 'A woman with a white cloth, and a pot of indigo'), '<div class="answer"><p class="says" id="vat-says" aria-live="polite">The cloth is white. Pull it down into the pot.</p></div>'], after: ['The cloth comes out of the pot wet, and the air turns it blue. Each dip makes it darker. So after every dip you can say {Ó ti dúdú sí i}, “It has got darker”. <a href="../when/#done">{ti} says that it has already happened.</a>', 'The “more” in that sentence is {sí i}. Word for word it is “to it”, as if something were added. <a href="../cooking/#fix">You can also say it when something really is added: if pounded yam is too hard, you add some water, {fi omi díẹ̀ sí i}.</a> With {sí i} you compare the cloth with what it was before. <a href="../describing/#part-4">To compare it with another cloth, you need {ju}.</a>'] },
  { id: 'tied', h: 'Tied and dyed', before: ['The dyer can also keep some of the cloth white. She ties it tightly before she dips it. The dye cannot reach the tied places, so they stay white and make a pattern. This cloth is called {àdìrẹ}, and the name says what was done to it: {dì} is “to tie”, and {rẹ} is “to dye” or “to soak”.'], at: [grows(HISTORY, 'adire')] },
  { id: 'bargain', h: 'Who cannot bargain with the dyer?', before: ['When the cloth is ready, the customer asks for a lower price. That is {dínwó}, from {dín}, “to make less”, and {owó}, “money”. <a href="../counting/#teens">You know {dín} if you have learned the numbers from sixteen to nineteen.</a> Everybody bargains like this, but a proverb names one customer who cannot:'], at: [moments('sheet', M.sheet)] },
  { id: 'owner', h: 'Whose is the indigo?', before: ['The customer needs the dyer because the indigo is hers. Another saying is about owning indigo too, but there it belongs to one of the birds:'], verse: ['Agbe ló laró, àlùkò ló losùn.', 'The blue turaco owns indigo, and the red-winged turaco owns camwood.'], at: [grows(HISTORY, 'laro')], after: ['<a href="../first/#joins">{ló} puts the turaco first</a>: it is the turaco, and no other bird, that owns indigo. Among people, indigo belongs to the {aláró}, whose name is “one who has indigo”. But once a king told the {aláró} of his town what they could put into their pots.'] },
  { id: 'palace', h: 'The king and the dyers', before: ['The women who dyed cloth in {Abẹ́òkúta} sold it as far away as Senegal. In the 1920s they began to use chemical dye and caustic soda from Europe, because with these they could make more cloth for less money. But then buyers complained that the cloth was not as good. A proverb says the same about another imitation: {Lábúlábú fara wé aró, kò lè ṣe bí aró}. Ash water makes itself look like indigo, but it cannot do what indigo does.', 'Because of the complaints, the {Aláké}, the king of the town, banned the new materials. The {aláró} went on using them. So on 12 February 1936 the police began to arrest them and take their cloth away. The next day 1,500 dyers marched to the palace.'], at: [look('palace', 'Women gathering outside the gate of a palace')], after: ['The king ordered them to stop holding meetings, but they held more. They hired lawyers and letter-writers, who wrote to the newspapers and to every office of the British government. Then they surrounded the palace and kept the king inside. Until then the British officials had called it his own affair. Now they had to step in.', 'We have not found out yet whether the ban was lifted. But it was not the last time that women stood in front of this palace. In 1947 more than ten thousand of them surrounded it because of a tax on women. In July 1948 the king left the town, and on the last day of that year he signed away his throne. He was allowed back two years later.', 'The quarrel was about who decides what goes into the pot. With the saying about the turaco you can give the dyers’ answer. Put the dyer in the bird’s place: {Aláró ló laró}. It is the dyer who owns the indigo.'], q: 'How the dye is made: Jill Hamilton. The name {àdìrẹ}: the Victoria and Albert Museum. {ni}, “to own”: Oladiipo Ajiboye, 2020. The ban and the march of 1936: Bukola Oyeniyi’s study Dress and Identity in Yorubaland, 1880–1980. The siege, the lawyers and the king’s departure: a talk by the historian Judith Byfield about her book The Great Upheaval. The number of women in 1947 and the king’s return: Wikipedia. We made {Aláró ló laró} ourselves, and using the ash-water proverb here is our idea.' },

  { part: 8, h: 'What shall we all wear?', p: ['Most people do not dye their cloth themselves. They buy it, and for a wedding, a big birthday or a burial a whole family often buys the same one. Everybody has something sewn from it. It is called {aṣọ ẹbí}, “family cloth”. Friends may buy it too. So from across the hall you can see who belongs together.', 'For that, everybody has to buy the same colour. Try telling them {dúdú} first.'] },
  { id: 'wear', at: [look('wear', 'A family of six, and three kinds of cloth on a line to choose from'), tells('wear-tells', WEAR)], after: ['When the cloth came out of the dye pot, {dúdú} was exact enough, because everybody could see it. A family that wants to match needs an exact name. You make it with {oní}, which also made the names of the sellers. In front of {àwọ̀}, “colour”, it means “having the colour”.'] },
  { id: 'having', at: [grows(HISTORY, 'alawo')], after: ['After {aláwọ̀} you put something that everybody has seen, like a leaf or the sky. <a href="#names">You can take it from the list of exact colours.</a>'], q: '{aṣọ ẹbí} is from Wiktionary.' },

  { part: 9, h: 'The colour you were born with', p: ['{àwọ̀} is the colour of a cloth, and also the colour of your skin. For skin the three words are enough again. Somebody with dark skin is {dúdú}, and somebody with light skin is {pupa}. In one Yorùbá family you can find both, and everything in between. Here is the family from the party, having their picture taken.'] },
  { id: 'family', at: [look('family', 'A family having their picture taken')], after: ['In English, somebody who is “red” is sunburnt or angry. If somebody says in Yorùbá that you are {pupa}, they mean neither. It is only the colour that you were born with.'] },
  { id: 'shine', h: 'Words for dark skin', before: ['For dark skin, Yorùbá also has words that say how beautiful it is. One of them comes from a fruit tree.'], at: [moments('pod', M.pod)], after: ['Another word is {àdúmáadán}, somebody dark and beautiful.', '<b>If you ever see an ackee, be careful:</b> unripe ackee is poisonous, and cooking does not make it safe. So nobody picks it before the pod has turned red and opened by itself. Even then only the pale flesh is eaten, never the seeds or the pod.'], q: 'The words are from Wiktionary. What we say about eating ackee is from the US Food and Drug Administration and the University of British Columbia.' },
  { id: 'made', h: 'As you were made', before: ['There are songs that praise light skin as well, and they are good to hear if you are {pupa}. But some people who are {dúdú} have been told that light skin is better, and it has hurt them. That is one reason why some people buy creams to make their skin lighter. Those creams can do serious harm to the skin and to the rest of the body.', 'In the 1970s {Àyìnlá Ọmọwúrà}, a singer from {Abẹ́òkúta}, sang against this. He told people to stay as God made them and not to spoil their skin. For “spoil” he used the word that you know from the white cloth. Now the colour goes in between:'], at: [look('open', 'The word bàjẹ́ on two planks, white cloth and skin', ' data-key="awo"')], q: 'The song: two published transcriptions, without tone marks. The creams: the head of Nigeria’s food and drug agency, in BBC Yorùbá.' },
  { id: 'practice', h: 'Practice: six red things', before: ['All six of these are {pupa}, but each came by its colour in another way. Read the board, and find the one it is about.'], at: [look('cold', 'A phrase, and six red things to choose from'), '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another one</button></div>'] },
  { id: 'unchecked', q: 'Some of the Yorùbá here has not been checked by a fluent speaker yet: {aṣọ pupa mi}, {ọkọ̀ búlúù}, {aṣọ aláwọ̀ ewé}, {aṣọ aláwọ̀ ọ̀run}, {ba àwọ̀ jẹ́}, {Ó ti dúdú sí i}, {Aláró ló laró} and the words of the song.' }
];
const EXACT = [['leaf', 'green', 'àwọ̀ ewé', 'leaf colour'], ['sky', 'blue', 'àwọ̀ ọ̀run', 'sky colour', 'búlúù'], ['dye', 'dark blue', 'àwọ̀ aró', 'indigo colour'], ['plum', 'yellow', 'àwọ̀ ìyeyè', 'the colour of a small yellow plum'], ['earth', 'brown', 'àwọ̀ ilẹ̀', 'earth colour'], ['ash', 'grey', 'àwọ̀ eérú', 'ash colour']];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Exact colours</h2><p>${prose('For green, blue, yellow, brown and grey you name something that has the colour. So most of these names are {àwọ̀}, “colour”, followed by a leaf, the sky, the earth or ashes.')}</p></div>
<ul class="exact">
${EXACT.map(([key, en, yo, lit, or]) => { s(yo, en); return `<li><canvas data-chip="${key}" aria-hidden="true"></canvas><span><b>${en}</b> ${prose(`{${yo}}`)}${or ? prose(` or {${or}}`) : ''}<small>${lit}</small></span></li>`; }).join('\n')}
</ul>
<div class="answer"><p>${prose('People do not all use the same names for these. But three colour words are the same for everybody: {pupa}, {dúdú} and {funfun}. Most of this lesson is about them.')}</p><p class="quiet">From the table of colours in Wiktionary.</p></div>
</section>`;
const TOC = [['Three words for every colour.', 'Nine pots of dye, and a red bag.', 'Words'], ['Is the plantain ready?', 'One word for turning red and getting ripe.', 'Ripe'], ['What life does to eyes and hair.', 'The word for hardship, and a wish for a long life.', 'Life'], ['One bowl of camwood.', 'The same red powder on a baby and on a white cloth.', 'Bowl'], ['Keeping white cloth white.', 'Good company, bad company and palm oil.', 'White'], ['Three birds at dawn.', 'Who sells chalk, indigo, camwood and oil.', 'Birds'], ['Into the dye pot.', 'How to say that something has got darker, and who owns the indigo.', 'Dye'], ['What shall we all wear?', 'Family cloth, and how to ask for the right green.', 'Wear'], ['The colour you were born with.', 'Dark skin, light skin and an ackee seed.', 'Skin']];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'in-colour/', title = 'Colours in Yorùbá';
const desc = 'A red cloth is aṣọ pupa in Yorùbá, and my red cloth is aṣọ pupa mi. Pupa is also yellow, and dúdú is also dark blue. Dye a cloth, ripen a plantain and dress a family.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['pupa', 'dúdú', 'funfun', 'àwọ̀', 'pọ́n', 'bàjẹ́'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Colours', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: pupa, dúdú, funfun</title>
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
<p class="aloud">${prose('[[aṣọ|kit:aso_cloth]] {pupa}')}, a red cloth</p>
<p class="aloud">${prose('[[aṣọ|kit:aso_cloth]] {pupa} [[mi|kit:mi_my]]')}, my red cloth</p>
<p>${prose('You say the thing first and then its colour, the other way round from English. If you also want to say whose it is, that goes last: {mi} is “my”.')}</p>
</section>
<div class="look first-wall" data-scene="pick" role="group" aria-label="A cloth, a shirt, a bag and a car, and eight colours"></div>
<div class="answer"><p><a href="#names">Green, brown, grey and the other exact colours are in the list below.</a></p></div>
NAMES
<section class="part" id="idea">
<div class="answer opening"><h2>What colours tell people</h2>
<p>${prose('These three words are about more than how things look. A cook uses them to say that a plantain is ready to fry. The word for hardship has a red eye in it, and a good name is compared with white cloth. You also need them to say what colour somebody’s skin is. So when you know where a colour comes from, you understand what people mean by it.')}</p></div>
</section>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...TOC.map((t) => t[2])].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../describing/">Describing things in Yorùbá</a> <a href="../joining/">How Yorùbá words grow together</a> <a href="../cooking/">Cooking in Yorùbá</a> <a href="../body/">The body in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../colours/">Paint a zebra</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`.replace('NAMES', () => names);
const bare = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, pick: PICK, pots: POTS, rows: ROWS, ripe: RIPE.map((r) => r.rows[0]), bowl: BOWL, birds: BIRDS, song: SONG, dip: DIP, wear: WEAR.map((w) => ({ key: w.key, t: w.t, row: w.rows[0] })), skin: SKIN, spoil: SPOIL, cold: COLD, coldOrder: ['plantain', 'bag', 'oil', 'cloth', 'camwood', 'bell'], coldAsk: 'Which one is it?', moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/in-colour/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);
