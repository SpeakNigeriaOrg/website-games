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
  { key: 'green', rows: [row('a green plantain', s('ọ̀gẹ̀dẹ̀', 'plantain'), DARK)], p: ['It is hard and starchy. You can boil it or cut it into thin chips.'] },
  { key: 'ripe', rows: [sent('1da626ce', 'This plantain is ripe.', ['plantain', '', 'this', 'has', 'turned red'])], p: ['{pọ́n} means to turn red, and it also means to get ripe. One word can mean both because yellow counts as {pupa}, and a plantain that turns yellow is getting ripe.'] },
  { key: 'soft', rows: [line('Ó ti pọ́n', 'It is ripe.', 'it', 'has', 'turned red')], p: ['Now the skin is going black, but inside the plantain is soft and very sweet. Many cooks wait for this.'] },
  { key: 'rotten', rows: [line('Ọ̀gẹ̀dẹ̀ ń bàjẹ́', 'The plantain is rotting.', 'plantain', '-ing', 'spoil')], p: ['This one has been left too long. {bàjẹ́} means to spoil.'] }
];
const M = {
  bag: [
    { t: 'This bag', pic: 'this', act: 'Point at the bag', undo: again, row: row('a red bag', BAG, RED), then: line('Àpò yìí pupa', 'This bag is red.', 'bag', k('yii_this', 'this', 'yìí'), 'is red'), p: ['{yìí} is “this”. There is no separate word for “is”, because {pupa} can mean “to be red” all by itself. {dúdú} and {funfun} work in the same way. <a href="../describing/">Small, big, hot and clean do too, on the page about describing things.</a>'] },
    { t: 'Very red', pic: 'bright', act: 'Brush off the dust', undo: again, row: line('Ó pupa fòò', 'It is bright red.', 'it', 'is red', 'very'), p: ['{fòò} makes the red stronger, and it is kept for red. White has a word of its own for that.'] }
  ],
  life: [
    { t: 'Eyes', pic: 'day', act: 'Pull the sun through the day', undo: again, row: line('Bí ojú kò pọ́nni bí osùn', 'If your eyes do not turn red as camwood,', 'if', k('oju_eye', 'eyes', 'ojú'), 'not', 'redden', 'like', 'camwood'), then: line('a kì í he ohun pupa bí idẹ', 'you will not pick up anything red as brass.', 'we', 'don’t', 'ever', 'pick up', 'thing', 'red', 'like', 'brass'), p: ['There are two reds here. One is in the eyes of somebody who has worked all day in the heat and the dust. The other is brass, which shines and is worth having. People who want the brass have to put up with the red eyes.'] },
    { t: 'Hair', pic: 'years', act: 'Let the years go by', undo: again, row: line('Irun dúdú ní ń ṣíwájú ewú', 'Black hair comes before grey.', k('irun_hair', 'hair', 'irun'), 'dark', 'it is', '-ing', 'go before', 'grey hair'), p: ['Everybody is young first and old afterwards. Yorùbá people wish grey hair on each other, because whoever has it has lived long: {Ẹ ó fọwọ́ pawú}, may your hand rub grey hair.'] }
  ],
  white: [
    { t: 'A stain', pic: 'stain', act: 'Touch the cloth with the red hand', undo: again, row: line('Aṣọ funfun òun àbàwọ́n kì í rẹ́', 'White cloth and stains are not friends.', CLOTH, 'white', 'and', 'stain', 'don’t', 'ever', 'get on'), p: ['One stain shows on white cloth, and everybody looks at it. People say this about a good name and bad company. Samuel Crowther wrote it down in 1852, and it was still being said when Oyekan Owomoyela made his collection.'] },
    { t: 'Where to sit', pic: 'oil', act: 'Walk over and sit down', undo: again, row: line('Aláṣọ àlà kì í jókòó sísọ̀ elépo', 'Somebody in white does not sit at the palm-oil stall.', 'wearer', 'white cloth', 'don’t', 'ever', 'sit down', 'at the stall', 'oil seller'), p: ['Palm oil is {epo pupa}, red oil, and it is hard to wash out. The man in dark clothes has been sitting there all morning, and nobody can see a mark on him. Whoever wears white has to think first. The proverb is used as a warning to stay away from danger.'] },
    { t: 'Spotless', pic: 'clean', act: 'Lift it out of the water', undo: again, row: line('Ó funfun láúláú', 'It is white as white can be.', 'it', 'is white', 'very'), p: ['{láúláú} does for white what {fòò} does for red.'] }
  ],
  pod: [{ pic: 'pod', act: 'Let the days go by', undo: again, row: line('dúdú bí kóró iṣin', 'dark as an ackee seed', DARK, 'like', 'seed', 'ackee'), p: ['Ackee is a fruit with a red pod. Inside it are black seeds, and they shine. So when somebody’s skin is called {dúdú bí kóró iṣin}, it is dark and it shines.'] }]
};
/** the two proverbs about one bowl: the first line of the boards is the same */
const TAN = ['not', 'ever', 'run out', 'in bowl', 'camwood'], bowl = (b, en, ...g) => { const a = line('Kì í tán nígbá osùn', '', ...TAN), c = line(b, '', ...g); return { en, cut: a.words.length, words: [...a.words, ...c.words] }; };
const BOWL = {
  start: { ...line('Kì í tán nígbá osùn', 'The camwood bowl is never quite empty.', ...TAN), cut: 5 },
  baby: bowl('ká má rìí fi pa ọmọ lára', 'It is never so empty that there is none for a baby.', 'so we', 'not', 'find', 'use', 'rub', 'baby', 'body'),
  cloth: bowl('kó má ba àlà jẹ́', 'It is never so empty that it cannot spoil white cloth.', 'so it', 'not', 'spoil', 'white cloth', '')
};
const BOWL_P = [
  { key: 'start', rows: [BOWL.start], p: ['It looks empty, but a little red powder always clings to the sides.'] },
  { key: 'baby', rows: [BOWL.baby], p: ['However little you have, it is enough to look after your own.'] },
  { key: 'cloth', rows: [BOWL.cloth], p: ['However little there is, it is enough to do harm. This is said about people who cannot leave others alone.'] }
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
const DIP = { white: row('white cloth', CLOTH, WHITE), dark: row('dark cloth', CLOTH, DARK) };
const WEAR = [
  { key: 'dudu', t: 'dúdú', rows: [row('a dark cloth', CLOTH, DARK)], p: ['Everybody has done what you asked. But they came in dark blue, black, dark green and purple, because all of those are {dúdú}.'] },
  { key: 'ewe', t: 'Green', rows: [line('aṣọ aláwọ̀ ewé', 'a green cloth', CLOTH, 'of the colour', k('ewe_leaf', 'leaf', 'ewé'))], p: ['Now they match. {aṣọ aláwọ̀ ewé} is a cloth that has the colour of leaves.'] },
  { key: 'orun', t: 'Sky blue', rows: [line('aṣọ aláwọ̀ ọ̀run', 'a sky-blue cloth', CLOTH, 'of the colour', 'sky')], p: ['{ọ̀run} is the sky, so this cloth has the colour of the sky.'] }
];
const SKIN = { start: { ...COLOUR, en: 'colour, skin colour' }, dudu: { ...DARK, en: 'dark-skinned' }, pupa: { ...RED, en: 'light-skinned' } };
const SPOIL = { pieces: [s('ba', ''), s('jẹ́', '')], shut: s('bàjẹ́', 'to spoil'), ala: { yo: s('àlà', 'white cloth').yo, all: s('ba àlà jẹ́', 'to spoil white cloth').yo, en: 'to spoil white cloth' }, awo: { yo: COLOUR.yo, all: s('ba àwọ̀ jẹ́', 'to spoil your skin').yo, en: 'to spoil your skin' } };

const HISTORY = {
  iponju: joined(s('ìpọ́njú', 'hardship'), [s('ì', ''), s('pọ́n', 'turn red'), k('oju_eye', 'eyes', 'ojú')], 'The “o” at the front of {ojú} drops out. {ì} makes a noun out of the rest.'),
  elefun: joined(s('ẹlẹ́fun', 'chalk seller'), [ONI, s('ẹfun', 'chalk')], 'Chalk begins with “ẹ”, so the seller begins with “ẹ” too.'),
  alaro: joined(s('aláró', 'indigo seller, dyer'), [ONI, s('aró', 'indigo dye')], 'Indigo begins with “a”, so the seller does as well.'),
  olosun: joined(s('olósùn', 'camwood seller'), [ONI, s('osùn', 'camwood')], 'Camwood begins with “o”.'),
  elepo: joined(s('elépo', 'palm-oil seller'), [ONI, s('epo', 'oil')], 'Oil begins with “e”. This is the seller whom nobody in white sits beside.'),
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
  { part: 1, h: 'Three words for every colour', p: ['Yorùbá has three basic colour words. Pull the cloth along the pots of dye to see how far each word goes.'] },
  { id: 'pots', at: [look('dye', 'A cloth on a line, and nine pots of dye'), tells('dye-tells', DYE_P)], after: ['So dark blue trousers are {dúdú}, and a green plantain is {dúdú} as well. Because each word covers many shades, you have to look at the thing to know what somebody means. It also helps to ask how it came by its colour. A plantain is {pupa} because it has ripened. A party dress is {pupa} because somebody dyed it, and a shirt may be {pupa} because of a stain. The word is the same each time, but it tells you three different things.'], q: 'The colours of each word are from Wiktionary, A. B. Ellis’s book of 1894 and the textbook Yorùbá Yé Mi.' },
  { id: 'is', h: 'The bag is red', before: ['When you know the three words, you can already make a whole sentence.'], at: [moments('bag', M.bag)], q: 'The sentence about the bag is from Wiktionary. {fòò} is from E. C. Rowlands, Teach Yourself Yoruba.' },

  { part: 2, h: 'Is the plantain ready?', p: ['Somebody has brought a green plantain home from the market. While it lies on the table its colour changes, and the colour tells the cook what it is good for.'] },
  { id: 'ripe', at: [look('ripen', 'A plantain on a kitchen table, a window and a frying pan'), tells('ripe-tells', RIPE)], after: ['When a cook says {Ó ti pọ́n}, the plantain has changed colour, and because it has changed colour it can be fried. Fried ripe plantain is {dòdò}.', 'There is a proverb about somebody who sees that a thing is going wrong and makes excuses for it, for example for a child who behaves badly:'] },
  { id: 'excuse', verse: ['Ọ̀gẹ̀dẹ̀ ń bàjẹ́, a ní ó ń pọ́n.', 'The plantain is rotting, and we say that it is ripening.'], q: 'The first plantain sentence is a recording of ours. The proverbs on this page are from Oyekan Owomoyela’s collection, and so is what we say about their use, unless we name somebody else. We write {ń} as a separate word, which he does not.' },

  { part: 3, h: 'What life does to eyes and hair', p: ['A plantain changes colour as the days go by, and so do people. Trouble turns their eyes red, and age turns their hair white.', 'Eyes can {pọ́n} too. They get red when you cry, when you are angry and when you have not slept. The Yorùbá word for hardship is made from that.'] },
  { id: 'hardship', at: [grows(HISTORY, 'iponju')], after: ['So the word {ìpọ́njú} names hardship by what you can see of it in somebody’s face. A proverb tells people who are going through it that something good can come afterwards.'] },
  { id: 'life', at: [moments('life', M.life)], q: '{ìpọ́njú} and the wish for grey hair are from Wiktionary. The explanation that grey hair means a long life is ours.' },

  { part: 4, h: 'One bowl of camwood', p: ['The camwood in that proverb is {osùn}, a red powder that is ground from the wood of a tree. It is kept in a calabash, and it is rubbed on a baby’s skin.', 'Here is a bowl that somebody has just used. There is a baby on one side of it and a white cloth on the other. Put some on each of them.'] },
  { id: 'bowl', at: [look('bowl', 'A bowl of camwood, a baby and a white cloth'), tells('bowl-tells', BOWL_P)], after: ['It is the same powder on the same finger. On the baby it is care, and on the cloth it is damage. So nobody can tell you what red “means” in Yorùbá before they know what it is on.'] },
  { id: 'spoil', h: 'The word opens', before: ['{bàjẹ́}, “to spoil”, was the word for the plantain that had been left too long. When you say what gets spoiled, the word opens and lets that thing in.'], at: [look('open', 'The word bàjẹ́ on two planks, and a white cloth', ' data-key="ala"')], after: ['Many Yorùbá verbs are made of two pieces that open in this way. <a href="../after-the-verb/">There is a page about them.</a>'] },

  { part: 5, h: 'Keeping white cloth white', p: ['{àlà} is white cloth, and it has to be looked after. Much of what people say about it is also meant for somebody’s good name.'] },
  { id: 'white', at: [moments('white', M.white)], after: ['Some people wear white for an {òrìṣà}, one of the gods of the Yorùbá religion. Those who worship {Ọbàtálá} believe that he forms each child’s body before it is born. They dress in white for him, and many of them do not touch palm oil at all.'], q: '{láúláú} is from Rowlands. What we say about {Ọbàtálá} is from ipilese.com. Sources do not agree about the palm oil, so we say “many”.' },

  { part: 6, h: 'Three birds at dawn', p: ['You have now met red camwood and white cloth. Camwood, white chalk and blue indigo are all sold in the market, and a proverb gives each of their sellers a bird of the same colour. It begins {Bí ojúmọ́ mọ́}, “when day breaks”. Then the birds fly out.'] },
  { id: 'birds', at: [look('birds', 'Three birds, and the houses of three sellers')], after: ['The proverb is about hard-working people. They do not wander about in the morning. They go straight to their work, as each bird goes straight to its house.'] },
  { id: 'sellers', h: 'Who sells what', before: ['The names of the sellers are made with {oní}, “one who has”. Put it in front of what somebody sells, and the two words grow together. The name then begins with the same sound as the thing that is sold.'], at: [grows(HISTORY, 'elefun', 'alaro', 'olosun', 'elepo')] },
  { id: 'song', h: 'A song for counting birds', before: ['Children have a song with the same dyes in it. One child sings a line, and all the others answer “Tolongo!”'], at: [look('song', 'Birds on a wire, and a song')], q: 'The song is from Yorùbá Wikipedia. As far as we know, {tolongo} is there for its sound.' },

  { part: 7, h: 'Into the dye pot', p: ['The blue turaco flies to the {aláró}. She is the one who takes white cloth and makes it dark on purpose.', 'Her dye comes from the leaves of the indigo plant. She pounds them, rolls them into balls and dries them. About a hundred and twenty balls go into one big clay pot, with water that has run through ashes. For four to seven days she stirs and checks. Then the cloth can go in.'] },
  { id: 'vat', at: [look('vat', 'A woman with a white cloth, and a pot of indigo'), '<div class="answer"><p class="says" id="vat-says" aria-live="polite">The cloth is white. Pull it down into the pot.</p></div>'], after: ['The cloth comes out yellowish green, and the air turns it blue. One dip makes it pale blue. To make it darker she puts it back in and lets it hang in the air again, until it is nearly black. That is how white cloth becomes {aṣọ dúdú}. In Samuel Crowther’s dictionary of 1852, {aṣọ dúdú} is “black cloth, blue cloth”. Each dip makes the same cloth a little darker, so there is no clear line between the two.'] },
  { id: 'river', h: 'When a pot fails', before: ['A whole pot of indigo can go wrong, and then the work of many days is lost. So the dyers asked for help. In the town of {Ẹdẹ}, an elderly woman dressed in white, her body painted with camwood, led the way to the river. A girl of about nine walked behind her with a white calabash.'], at: [look('river', 'An elderly woman in white and a girl with a white calabash at the river')], after: ['The woman splashed indigo into the water and called to {Ìyá Mapó}, the {òrìṣà} who looks after women’s trades: “Let my dye come out well. Mother, mother!”'] },
  { id: 'palace', h: 'The king and the dyers', before: ['{aṣọ dúdú} tells you that a cloth is dark. It does not tell you how it was made dark. In the town of {Abẹ́òkúta}, a king and 1,500 women quarrelled about exactly that.', 'Dyeing there was the work of women, and they sold their cloth as far away as Senegal. A pot of leaves and ashes takes days to get ready. In the 1920s the dyers began to use chemical dye and caustic soda from Europe, and with these they could make more cloth for less money.', 'Then buyers complained that the cloth was not as good as before. The {Aláké}, the king of the town, banned the new materials. He told the dyers that they were stubborn and lazy, “unlike our industrious mothers of old”.', 'The women said that the new dye was not the problem, and they went on using it. On 12 February 1936 the police began to arrest them and take their cloth away. The next day 1,500 dyers marched to the palace.'], at: [look('palace', 'Women gathering outside the gate of a palace')], after: ['The king ordered them to obey and to stop holding meetings. They held more meetings. They hired lawyers and letter-writers, who wrote to the newspapers and to every office of the British government. The women also surrounded the palace and kept the king inside. Until then the British officials had said that this was the king’s own affair. Now they had to step in.', 'We have not found out yet whether the ban was lifted. But it was not the last time that this king had women at his gate. In 1947 the quarrel was about a tax on women, and the women of the town did again what the dyers had done: they wrote petitions, and then they surrounded the palace. This time more than ten thousand came. In July 1948 the king left the town, and on the last day of that year he signed away his throne. He was allowed to come back two years later.'], q: 'How the dye is made, and the walk to the river: Jill Hamilton, who quotes Akinremi Odeyemi for the river. That one dip gives a pale blue is general knowledge about indigo. {Ìyá Mapó}: the Horniman Museum, after Ulli Beier and Susanne Wenger. The ban, the king’s words and the march of 1936: Bukola Oyeniyi’s study Dress and Identity in Yorubaland, 1880–1980. The siege, the lawyers and the king’s departure: a talk by the historian Judith Byfield about her book The Great Upheaval. The number of women in 1947 and the king’s return are from Wikipedia. That the women of 1947 did the same as the dyers is our own comparison.' },

  { part: 8, h: 'What shall we all wear?', p: ['For a wedding, a big birthday or a burial, a family often chooses one cloth, and everybody has something sewn from it. It is called {aṣọ ẹbí}, family cloth. Friends may buy it too. From across the hall you can see who belongs together.', 'But what do you tell them to buy? Try {dúdú} first.'] },
  { id: 'wear', at: [look('wear', 'A family of six, and a choice of cloth'), `<div class="answer"><div class="tabs" id="wear-tabs">${WEAR.map((m, i) => `<button type="button" aria-pressed="${!i}">${m.t === 'dúdú' ? '<span lang="yo">dúdú</span>' : m.t}</button>`).join('')}</div></div>`, tells('wear-tells', WEAR)], after: ['{dúdú} is exact enough when you talk about what comes out of a dye pot. A family that wants to match needs more than that. You name the exact colour with {oní}, which also made the names of the sellers. In front of {àwọ̀}, “colour”, it means “having the colour”.'] },
  { id: 'having', at: [grows(HISTORY, 'alawo')], after: ['After {aláwọ̀} comes something that everybody has seen, like a leaf or the sky. <a href="#names">The list of exact colours has more of them.</a>', 'If you are going to a burial, ask the family what they will wear. In some families the mourners wear black, and in others white. Among the Bùnú, in the north-east of the Yorùbá country, dark cloth was for brides, and red was for the burial of a chief.'], q: '{aṣọ ẹbí} is from Wiktionary. Burials: BBC Yorùbá. Bùnú: Elisha Renne’s book about their cloth, as described in reviews of it.' },

  { part: 9, h: 'The colour you were born with', p: ['{àwọ̀} means colour, and it also means the colour of your skin. Somebody with dark skin is {dúdú}, and somebody with light skin is {pupa}. In one Yorùbá family you can find both, and everything in between. Here is the family from the party, having their picture taken.'] },
  { id: 'family', at: [look('family', 'A family having their picture taken')], after: ['If somebody says that you are {pupa}, they do not mean that you are sunburnt or angry.'] },
  { id: 'shine', h: 'Words for dark skin', before: ['Yorùbá has beautiful words for dark skin. One of them comes from a fruit tree.'], at: [moments('pod', M.pod)], after: ['Another word is {àdúmáadán}, somebody dark and beautiful.', '<b>If you ever see an ackee:</b> the pod must turn red and open by itself before anybody picks it. Only the pale flesh is eaten, never the seeds or the pod. Unripe ackee is poisonous, and cooking does not make it safe.'], q: 'The words are from Wiktionary. What we say about eating ackee is from the US Food and Drug Administration and the University of British Columbia.' },
  { id: 'made', h: 'As you were made', before: ['There are songs that praise light skin as well, and they are good to hear if you are {pupa}. But some people who are {dúdú} have been told that light skin is better, and it has hurt them. Some people buy creams to make their skin lighter. Those creams can do serious harm to the skin and to the rest of the body.', 'In the 1970s {Àyìnlá Ọmọwúrà}, a singer from {Abẹ́òkúta}, sang about this. He told people to stay as God made them and not to spoil their skin. His word for “spoil” was the one that is used for the white cloth.'], at: [look('open', 'The word bàjẹ́ on two planks, white cloth and skin', ' data-key="awo"')], q: 'The song: two published transcriptions, without tone marks. The creams: the head of Nigeria’s food and drug agency, in BBC Yorùbá.' },
  { id: 'practice', h: 'Practice: six red things', before: ['All six of these are {pupa}. Read the board. Which one is it about?'], at: [look('cold', 'A phrase, and six red things to choose from'), '<div class="answer"><p class="says" id="cold-says" aria-live="polite"></p><button type="button" class="next" id="cold-next" hidden>Another one</button></div>'] },
  { id: 'unchecked', q: 'Some of the Yorùbá here has not been checked by a fluent speaker yet: {aṣọ pupa mi}, {ọkọ̀ búlúù}, {aṣọ aláwọ̀ ewé}, {aṣọ aláwọ̀ ọ̀run}, {ba àwọ̀ jẹ́} and the words of the song.' }
];
const EXACT = [['leaf', 'green', 'àwọ̀ ewé', 'leaf colour'], ['sky', 'blue', 'àwọ̀ ọ̀run', 'sky colour', 'búlúù'], ['dye', 'dark blue', 'àwọ̀ aró', 'indigo colour'], ['plum', 'yellow', 'àwọ̀ ìyeyè', 'the colour of a small yellow plum'], ['earth', 'brown', 'àwọ̀ ilẹ̀', 'earth colour'], ['ash', 'grey', 'àwọ̀ eérú', 'ash colour']];
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Exact colours</h2><p>${prose('Green, blue, yellow, brown and grey have names of their own. Most of them are {àwọ̀}, “colour”, followed by something that has that colour.')}</p></div>
<ul class="exact">
${EXACT.map(([key, en, yo, lit, or]) => { s(yo, en); return `<li><canvas data-chip="${key}" aria-hidden="true"></canvas><span><b>${en}</b> ${prose(`{${yo}}`)}${or ? prose(` or {${or}}`) : ''}<small>${lit}</small></span></li>`; }).join('\n')}
</ul>
<div class="answer"><p>${prose('People do not all use the same names for these. Everybody knows {pupa}, {dúdú} and {funfun}.')}</p><p class="quiet">From the table of colours in Wiktionary.</p></div>
</section>`;
const TOC = [['Three words for every colour.', 'Nine pots of dye, and a red bag.', 'Words'], ['Is the plantain ready?', 'One word for turning red and getting ripe.', 'Ripe'], ['What life does to eyes and hair.', 'The word for hardship, and a wish for a long life.', 'Life'], ['One bowl of camwood.', 'The same red powder on a baby and on a white cloth.', 'Bowl'], ['Keeping white cloth white.', 'Good company, bad company and palm oil.', 'White'], ['Three birds at dawn.', 'Who sells chalk, indigo, camwood and oil.', 'Birds'], ['Into the dye pot.', 'How white cloth is made dark, and how the dyers stood up to a king.', 'Dye'], ['What shall we all wear?', 'Family cloth, and how to ask for the right green.', 'Wear'], ['The colour you were born with.', 'Dark skin, light skin and an ackee seed.', 'Skin']];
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
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p class="aloud">${prose('[[aṣọ|kit:aso_cloth]] {pupa}')}, a red cloth</p>
<p class="aloud">${prose('[[aṣọ|kit:aso_cloth]] {pupa} [[mi|kit:mi_my]]')}, my red cloth</p>
<p>${prose('Say the thing first and its colour after it. Whose it is goes last: {mi} is “my”.')}</p>
</section>
<div class="look first-wall" data-scene="pick" role="group" aria-label="A cloth, a shirt, a bag and a car, and eight colours"></div>
<div class="answer"><p><a href="#names">Green, brown, grey and the other exact colours are in the list below.</a></p></div>
NAMES
<section class="part" id="idea">
<div class="answer opening"><h2>What colours tell people</h2>
<p>${prose('When you know these words, you can hear that a plantain is ready to fry, or that somebody is going through hard times. You will understand why a good name is compared with white cloth, and how a whole family arranges to match at a wedding. You will also be able to say what colour somebody’s skin is, in the everyday Yorùbá words.')}</p></div>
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
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, pick: PICK, pots: POTS, rows: ROWS, ripe: RIPE.map((r) => r.rows[0]), bowl: BOWL, birds: BIRDS, song: SONG, dip: DIP, wear: WEAR.map((w) => ({ key: w.key, row: w.rows[0] })), skin: SKIN, spoil: SPOIL, cold: COLD, coldOrder: ['plantain', 'bag', 'oil', 'cloth', 'camwood', 'bell'], coldAsk: 'Which one is it?', moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(bare)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/in-colour/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);
