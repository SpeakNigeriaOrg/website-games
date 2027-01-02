// The market, clothes and money: seventeen parts in five groups, one activity for a class in each group, and a list of all the words. node tools/topics/world.mjs checks this file and turns it into market.json, which world.js shows.
// The order: get there and say what you want, then the price and the money on the spot, then clothes, then money between people, then errands and presents. Food from the market has a part of its own in food.js.
// In the texts [Yorùbá|English] shows both, and *Yorùbá* stands alone because its English is beside it. Each form stands in the classes or the recordings, or its source is named.
// Left out until a speaker has given them: I am only looking, I have no change, a receipt please, has the money arrived (plan/prototypes/shopping-forms.md).
const K = 'Wiktionary', U = 'Yoruba Online, University of Georgia, unit 5', Y = 'Yorùbá Yé Mi, chapter 6', P = 'our lesson on shopping', N = 'MENYO-20k', I = 'Injongo, requests written by Yorùbá speakers', B = 'Yoruba Basic Course, unit 42', M = 'put together from recorded sentences', O = 'Owomoyela, Yoruba Proverbs', R = 'OpenSLR 86, in a recorded sentence';
const S = {
  wikt: ['Wiktionary', 'https://en.wiktionary.org/wiki/Category:Yoruba_lemmas'],
  uga: ['Yoruba Online, University of Georgia, unit 5'],
  yym: ['Yorùbá Yé Mi, University of Texas, chapter 6'],
  ybc: ['Yoruba Basic Course, Foreign Service Institute'],
  men: ['MENYO-20k, translations by Yorùbá speakers', 'https://github.com/uds-lsv/menyo-20k_MT'],
  inj: ['Injongo, requests written by Yorùbá speakers', 'https://huggingface.co/datasets/masakhane/InjongoIntent'],
  owo: ['Oyekan Owomoyela, Yoruba Proverbs'],
  slr: ['OpenSLR 86, sentences read aloud by Yorùbá speakers (CC BY-SA 4.0). The English is ours', 'https://www.openslr.org/86/'],
};
const L = 'yoruba/shopping/';
export default {
  name: 'The market, clothes and money', kind: 'market',
  lead: ['You want a cap. The seller names a price, and you think it is too high. This page takes you through the whole thing: to say what you want, to bargain, to pay, and to try the cap on. Then come clothes, and money between friends and relatives.', 'If you have never bought anything in Yorùbá, start with two sentences. *Mo fẹ́ èyí*, “I want this one”, works for everything that you can point at. Then you need to know what it costs.'],
  start: [
    ['Kí lo fẹ́ rà?', 'What do you want to buy?'],
    ['x:8e31612c', 'I want this one, not that one.'],
  ],
  groups: [
    { h: 'What do you want?', p: 'Go there, find the right stall, and say what you are looking for.', parts: ['going', 'sellers', 'want', 'which'], teach: { h: 'A stall on the table', p: 'About 15 minutes. You need caps, shoes, socks and other clothes.', body: [
      { steps: ['Lay the clothes on a table. Stand behind it and ask *Kí lo fẹ́ rà?*, “What do you want to buy?”', 'The children answer *Mo fẹ́*, “I want”, and the thing: [fìlà|cap], [bàtà|shoes], [aṣọ|clothes].', 'Hold up two of them and ask *Èwo ni o fẹ́?*, “Which one do you want?” The child points and says *Mo fẹ́ èyí, kì í ṣe ìyẹn*, “I want this one, not that one”.', 'A child takes over the stall. Whoever has bought something puts it on.'] },
    ] } },
    { h: 'What does it cost?', p: 'The price, the bargaining, the payment, and what to do when something is wrong with it.', parts: ['price', 'bargain', 'pay', 'good'], teach: { h: 'No, that is not enough', p: 'About 15 minutes. Write five prices on cards.', body: [
      { steps: ['Give each of five children a card and one thing to sell. The others are buyers.', 'The buyer asks *Eélòó ni èyí?*, “How much is this?” The seller reads out the price.', 'The buyer calls *Ó ti wọ́n jù!*, “It is too expensive!”, and names less. The seller says *Rárá, kò gbà*, “No, that is not enough”.', 'They go on until the seller says *Ó dára o. Ẹ wá mú u*, “All right. Come and take it”. Then they change places.'] },
    ] } },
    { h: 'Clothes', p: 'What people wear, whether it fits, and how it stays clean.', parts: ['clothes', 'tryon', 'festive', 'care'], teach: { h: 'Whose cap is this?', p: 'About 10 minutes.', body: [
      { steps: ['Everybody puts one thing that they are wearing in the middle: a shoe, a cap, a jacket.', 'Pick up a cap and ask *Fìlà ta ni èyí?*, “Whose cap is this?”', 'The owner says *Mo fẹ́ fìlà mi*, “I want my cap”, and gets it back. Ask for shoes with *bàtà*.', 'Now put the wrong thing on somebody. The class calls *Rárá!*, “No!”, and says whose it is.'] },
    ] } },
    { h: 'Money', p: 'To have it, to spend it, to send it, and to owe it.', parts: ['money', 'sendmoney', 'owe'], teach: { h: 'What is the money for?', p: 'About 10 minutes. You need some paper money.', body: [
      { steps: ['Give each child a little paper money and say *Mo ní owó*, “I have money”. They say it too.', 'Name something: [àpò tuntun|a new bag], [bàtà|shoes], [ẹyin|eggs]. Whoever would pay for it puts some money down.', 'Count what is left: *Mò ń ka owó*, “I am counting money”.', 'Whoever has nothing left asks a neighbour *Ṣé o lè yá mi lówó?*, “Can you lend me money?”'] },
    ] } },
    { h: 'For somebody else', p: 'Somebody sends you to buy something, or you bring a present home.', parts: ['errand', 'present'], teach: { h: 'Go and buy eggs', p: 'About 10 minutes, with things laid out at the other end of the room.', body: [
      { steps: ['Say *Lọ ra ẹyin wá*, “Go and buy eggs”. A child walks to the other end and brings them.', 'Ask for two things: *Lọ ra ẹ̀pà àti gúgúrú wá*, “Go and buy groundnuts and popcorn”.', 'The child comes back. The class asks *Kí lo rà?*, “What did you buy?”', 'The one who went now sends the next one.'] },
    ] } },
  ],
  parts: [
    { id: 'going', name: 'Going to the market', line: 'When it is held, who is there, and what to call as you arrive', pic: 'market', lead: ['In many Yorùbá towns the big market is not there every day. It comes back every fifth day, and people know the day by heart.'],
      blocks: [
        { h: 'On the way', body: [
          { lines: [['x:879fc3b6', 'I want to go to the market.'], ['Ọjà ni mò ń lọ báyìí o.', 'I am going to the market right now.'], ['x:463df2e7', 'I will go to the market tomorrow.'], ['Mi ò ní lọ sí ọjà ní ọ̀la.', 'I will not go to the market tomorrow.'], ['Mò ń bọ̀ láti ọjà.', 'I am coming back from the market.'], ['x:4c9f0815', 'I saw my friend at the market.']] },
        ] },
        { h: 'Market day', body: [
          { lines: [['Ọjà Ọba jẹ́ èyí tí à ń ná ní ọrọọrún.', 'Ọjà Ọba is a market that is held every fifth day.', { note: 'Its name means “the king’s market”.' }], ['Ọjà ńlá ni Àkẹ̀sán jẹ́.', 'Àkẹ̀sán is a big market.'], ['Àwọn ọlọ́jà ò tíì dé.', 'The sellers have not come yet.'], ['Ta ló wà nínú ọjà náà?', 'Who is in the market?']] },
          'Yorùbá counts today as the first day. A market on Monday is therefore held again on Friday, and after that on Tuesday.',
        ] },
        { h: 'You arrive', pic: 'one-wave-child', body: [
          { lines: [['Ẹ kú ọjà o!', 'A greeting to everybody at the market', { src: U }], ['Ẹ kú títà o!', 'A greeting to somebody who is selling', { src: U }]] },
          { words: ['w:oja', ['ọlọ́jà', 'market seller', { src: R }], ['ìsọ̀', 'market stall', { src: K }], ['ṣọ́ọ̀bù', 'shop', { src: K }]] },
        ] },
      ],
      home: 'When you leave for the supermarket, call through the house *Mò ń lọ sí ọjà. Ó dàbọ̀!*, “I am going to the market. Goodbye!”',
      alone: 'Say where you are going today. Begin with *Mò ń lọ sí*, “I am going to”.',
      play: [['whois', 'Put everybody in line at the stall. Each of them says who stands in front and who behind.', { case: 4, one: 1, first: 1 }]],
      read: [[L, 'Shopping', 'The whole conversation, one step after another'], ['topics/?t=food&p=market', 'Food from the market', 'Pepper, maize, and a price for them']], from: [S.slr, S.uga, S.wikt] },
    { id: 'sellers', name: 'Who sells what', line: 'Peppers, clothes, medicine, and a call in the street', pic: 'one-call-child', lead: ['To sell is *tà*, and to buy is *rà*. They rhyme, and both of them have a low tone. So listen to the first letter.'],
      blocks: [
        { h: 'They call you', body: [
          { lines: [['Aláta rodo ti dé o, ṣé ẹ fẹ́ rà àbí ẹ ò rà?', 'The woman with the hot peppers is here! Are you buying or not?'], ['Ó ń polówó ọjà.', 'She is calling out what she has to sell.'], ['Àbẹ̀kẹ́ ti kiri àgbàdo lọ.', 'Àbẹ̀kẹ́ has gone round selling maize.']] },
          '[ata|pepper] is in *aláta*, the one who has pepper. Many sellers are named like this, after what they sell.',
        ] },
        { h: 'What they sell', body: [
          { lines: [['Àlùbọ́sà ni ó ń tà.', 'She sells onions.'], ['Ògì ni màmá Pamílẹ́rin ń tà.', 'Pamílẹ́rin’s mother sells pap.'], ['Aṣọ títà ni iṣẹ́ ìyá Bùkọ́lá.', 'Bùkọ́lá’s mother sells clothes for a living.'], ['x:1e044f2d', 'He or she is selling pens at the market.'], ['Oògùn ni wọ́n tà lọ́jà.', 'They sold medicine at the market.']] },
          { words: [['k:ra_buy', 'to buy'], ['tà', 'to sell', { src: K }], ['oníbàárà', 'customer', { src: U }]] },
        ] },
        { h: 'Closed', body: [
          { lines: [['Wọ́n ti ti ilé ìtajà yín pa.', 'They have closed your shop.'], ['Búrẹ́dì ni wọ́n tà ní iwájú ṣọ́ọ̀ṣì yìí tẹ́lẹ̀.', 'They used to sell bread in front of this church.']] },
        ] },
      ],
      home: 'Your child walks through the house with a bowl and sells something. Everybody has to hear the call before they see the bowl.',
      alone: 'Say *tà*, “sell”, and *rà*, “buy”, in turn until you hear the difference in your own mouth.',
      play: [['callers', 'People call over the wall for what they need. Listen, and bring it into the yard.', { day: 1 }]],
      read: [[L + '#customer', 'You are the seller', 'Serve somebody who wants something from you']], from: [S.slr, S.uga, S.wikt] },
    { id: 'want', name: 'I want to buy…', line: 'The thing, its colour, and how many', pic: 'one-buy-child', lead: ['Say *Mo fẹ́*, “I want”, and then the thing. The colour comes after the thing, and the number comes last: *Mo fẹ́ fìlà pupa méjì*, “I want two red caps”.'],
      blocks: [
        { h: 'They ask, you answer', body: [
          { lines: [['Kí lo fẹ́ rà?', 'What do you want to buy?'], ['Kí ni ẹ fẹ́ rà lónìí?', 'What do you want to buy today?', { src: U, note: 'To an older person.' }], ['x:b6e6ad15', 'I want to buy something new.'], ['Mo fẹ́ ra aṣọ pupa.', 'I want to buy red clothes.'], ['Mo fẹ́ ra bàtà dúdú àti fìlà dúdú.', 'I want to buy black shoes and a black cap.'], ['Mo fẹ́ ra ọṣẹ.', 'I want to buy soap.'], ['Mo fẹ́ ra oògùn.', 'I want to buy medicine.']] },
        ] },
        { h: 'How many?', body: [
          { lines: [['Mo fẹ́ méjì.', 'I want two.'], ['x:58661ebd', 'I bought six eggs at the market.'], ['Mo ra bàtà mẹ́ta lọ́jà Akẹ̀sán.', 'I bought three pairs of shoes at Akẹ̀sán market.'], ['Mo ra ìwé mẹ́ta níbẹ̀.', 'I bought three books there.']] },
          { words: ['w:fila_pupa', 'w:fila_dudu', 'w:fila_funfun', 'w:bata_pupa', 'w:bata_dudu', 'w:bata_funfun'] },
        ] },
      ],
      home: 'Before the food goes on the table, each of you orders something: *Mo fẹ́ méjì*, “I want two”.',
      alone: 'Look at three things that you own and order them again, with colour and number.',
      play: [['okada', 'A passenger says what they want to buy. Ride through the traffic, and stop at the shop that sells it.', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'ose_soap', 'buredi_bread', 'isu_yam'] }], ['rush', 'Now it is you who sells: customers say what they want to eat, and they won’t wait for ever.', {}]],
      read: [[L + '#want', 'Say the colour and the number', 'Put a request together, word by word'], ['yoruba/in-colour/', 'Colours in Yorùbá', 'Why three words do for so many colours']], from: [S.slr, S.uga] },
    { id: 'which', name: 'This one, not that one', line: 'To choose, and to say what kind', pic: 'one-touch-child', lead: ['At a full stall you point. [èyí|this one] is close to you, and [ìyẹn|that one] is further away.'],
      blocks: [
        { h: 'You choose', body: [
          { lines: [['x:c22866b2', 'Which one do you want?'], ['Èwo ni ẹ fẹ́?', 'Which one do you want?', { src: U, note: 'To an older person.' }], ['x:8e31612c', 'I want this one, not that one.'], ['Aṣọ wo lo fẹ́?', 'Which clothes do you want?'], ['Irú wo lẹ fẹ́?', 'What kind do you want?', { src: U, note: 'To an older person.' }]] },
        ] },
        { h: 'What you like', body: [
          { lines: [['Fún mi ní aṣọ yìí, mo nífẹ̀ẹ́ rẹ̀.', 'Give me these clothes. I like them.'], ['Ṣé o fẹ́ràn aṣọ pupa?', 'Do you like red clothes?'], ['x:eed8cbc7', 'These clothes have a black stripe.'], ['x:831653a3', 'I bought striped cloth at the market.'], ['x:c9d3a403', 'The handbag is very beautiful.']] },
        ] },
        { h: 'Big or small?', body: [
          { lines: [['Ó tóbi jù.', 'It is too big.', { src: P }], ['Ó kéré jù.', 'It is too small.', { src: P }]] },
          { words: [['w:tobi', 'big'], ['w:kere', 'small'], ['irú', 'kind, sort', { src: U }]] },
        ] },
      ],
      home: 'Hold up two shirts in the morning: *Èwo ni o fẹ́?*, “Which one do you want?” Your child may only answer with *èyí*, “this one”, or *ìyẹn*, “that one”.',
      alone: 'Stand in front of your clothes, point, and say *Mo fẹ́ èyí, kì í ṣe ìyẹn*, “I want this one, not that one”.',
      play: [['whois', 'Everybody wants something else. Read what they say, and give each of them the right thing.', { case: 6, one: 1, first: 1 }]],
      read: [[L + '#want', 'This one, not that one', 'To point, and to say who it is for'], ['yoruba/describing/', 'Describing things', 'Big, small, long, new, and more']], from: [S.slr, S.uga] },
    { id: 'price', name: 'How much is it?', line: 'To ask, to understand the number, and “too expensive”', pic: 'one-puzzled-child', lead: ['“How much” is *eélòó*, and you also hear the shorter *èló*. Today most prices in Nigeria are in hundreds and thousands of naira, so those are the numbers to learn.'],
      blocks: [
        { h: 'You ask', body: [
          { lines: [['Eélòó ni fìlà yìí?', 'How much is this cap?', { src: Y }], ['Èló ni wọ́n ń ta ìwé náà?', 'How much are they selling the book for?'], ['Náírà mẹ́jọ mẹ́jọ ni.', 'They are eight naira each.', { src: U, note: 'The number is said twice, and that means “each”. Real prices are much higher.' }]] },
        ] },
        { h: 'The big numbers', body: [
          { words: ['w:n100', 'w:n200', 'w:n500', 'w:n1000', ['ẹgbẹ̀rún márùn-ún', 'five thousand', { src: N }], ['ẹgbẹ̀rún mẹ́wàá', 'ten thousand', { src: R }]] },
          '[náírà|naira] is the money of Nigeria. *Ẹgbẹ̀rún mẹ́wàá náírà* is “ten thousand naira”.',
        ] },
        { h: 'Expensive', body: [
          { lines: [['Ó ti wọ́n jù!', 'It is too expensive!', { src: P }], ['Bàtà tuntun náà wọ́n jojo.', 'The new shoes are very expensive.'], ['Àgbò tí a rà fún ọdún wọ́n gan ni.', 'The ram that we bought for the festival was really expensive.'], ['Ṣé ó wọ́n tàbí o rí i lọ́pọ̀?', 'Was it expensive, or did you get it cheap?', { src: U }], ['Mi ò ní tó iye owó yìí.', 'I don’t have as much money as this.']] },
          { words: [['wọ́n', 'to be expensive', { src: K }], ['iye owó', 'price', { src: U }]] },
        ] },
      ],
      home: 'In the shop, hold something up and ask *Eélòó ni èyí?*, “How much is this?” Your child finds the price tag and reads it out, in English if need be.',
      alone: 'Each time that you see a high price, say *Ó ti wọ́n jù!*, “It is too expensive!”',
      play: [['ayo', 'The old seed game for two. The seeds are counted aloud in Yorùbá.', {}]],
      read: [[L + '#price', 'The price', 'Name less, give a reason, and agree'], ['yoruba/counting/', 'Counting in Yorùbá', 'How the numbers are built, up to the thousands']], from: [S.slr, S.uga, S.yym, S.men, S.wikt] },
    { id: 'bargain', name: 'To bargain', line: 'What you say, what she says, and how it ends', pic: 'one-talk-child', lead: ['To bargain is *ná*. At many stalls the first price is only the beginning. The word to listen for is *gbà*, “accept”.'],
      blocks: [
        { h: 'The seller and you', body: [
          { lines: [['Eélòó ni fìlà yìí?', 'How much is this cap?', { src: Y }], ['Ó ti wọ́n jù!', 'It is too expensive!', { src: P }], ['Mo fẹ́ kí ẹ dín mi ní nǹkan kan.', 'I would like you to take something off the price for me.', { src: U }], ['Rárá, kò gbà.', 'No, that is not enough.', { src: Y }], ['Kò sí èrè púpọ̀ fún àwa tí à ń ta àtàpọ̀.', 'There is not much profit for those of us who sell wholesale.', { src: U }], ['Ó dára o. Ẹ wá mú u.', 'All right. Come and take it.', { src: Y }]] },
        ] },
        { h: 'Afterwards', body: [
          { lines: [['Ó wọ́n díẹ̀, ṣùgbọ́n mo ná a dáradára.', 'It was a little expensive, but I bargained well.', { src: U }], ['Oníbàárà mi dáradára lẹ jẹ́.', 'You are a good customer of mine.', { src: U }], ['Ẹni tí a bá ń bá nájà là ń wò, a kì í wo ariwo ọjà.', 'We look at the person we are bargaining with. We don’t look at the noise of the market.', { src: O }]] },
        ] },
        { h: 'Where you can’t', body: [
          { lines: [['A kì í ná ọjà ní ṣọ́ọ̀bù yí.', 'We don’t bargain in this shop.', { src: U }]] },
          { words: [['ná', 'to spend, to bargain', { src: K }], ['èrè', 'profit', { src: K }], ['ẹ̀dínwó', 'discount', { src: K }], ['dúnàádúrà', 'to negotiate', { src: K }]] },
        ] },
      ],
      home: 'Your child wants one more biscuit, and you are the seller. They have to offer something for it, such as putting the shoes away. You may say *Rárá, kò gbà*, “No, that is not enough”.',
      alone: 'Read both voices aloud, the buyer a little annoyed and the seller very calm.',
      read: [[L + '#price', 'The price', 'A bargain over a cap, step by step'], [L + '#no', 'To say no', 'When you don’t want it after all']], from: [S.uga, S.yym, S.owo, S.wikt] },
    { id: 'pay', name: 'To pay', line: 'Is it enough, and where is my change?', pic: 'sackful', lead: ['To pay is *sanwó*. In it are [san|pay] and [owó|money].'],
      blocks: [
        { h: 'The money changes hands', body: [
          { lines: [['x:e0e85159', 'The money you gave me is enough.'], ['Owó tó san ti pé.', 'The money that he paid is all there.'], ['A ti sanwó tí wọ́n ní ká san.', 'We have paid the money that they told us to pay.'], ['Kò ní mú ọgbọ́n wá tí a ò bá dá owó tó kù padà.', 'It would not be wise if we didn’t give back the money that is left over.']] },
        ] },
        { h: 'Change', body: [
          { lines: [['Ẹ fún mi ní ṣéńjì.', 'Give me my change, please.', { src: B, note: 'With [Ẹ|you, with respect] it is polite.' }]] },
          { words: [['ṣéńjì', 'change', { src: K }], ['rìsíìtì', 'receipt', { src: K }], ['k:owo_money', 'money']] },
        ] },
        { h: 'Goodbye', pic: 'one-wave-mum', body: [
          { lines: [['Ẹ padà wá o.', 'Do come back.', { src: Y }], ['Mo gbọ́ o.', 'I will.', { src: Y, note: 'Word for word: “I have heard”.' }], ['Ajé á wọ igbá o.', 'May money come into your bowl.', { src: U, note: 'The buyer wishes this for the seller, and the seller answers [Àṣẹ o|Amen].' }]] },
        ] },
      ],
      home: 'When you pay somewhere, give your child the coins. They count them, and say *ti pé*, “it is all there”, or ask for more.',
      alone: 'At the next till, say quietly *Mo ti sanwó*, “I have paid”.',
      read: [[L + '#pay', 'To pay', 'Your change, and a wish for the seller']], from: [S.slr, S.uga, S.yym, S.ybc, S.wikt] },
    { id: 'good', name: 'Is it any good?', line: 'New, second-hand, fake, and what to take back', pic: 'shoes', lead: ['Ask before you pay. And when the shoe comes apart at home, you need the sentences at the end.'],
      blocks: [
        { h: 'Before', body: [
          { lines: [['Ṣé àlòkù ni àbí tuntun?', 'Is it second-hand or new?', { src: K }], ['Ṣé ojúlówó ni àbí ayédèrú?', 'Is it genuine or a fake?', { src: P }], ['Ìrèké yí ò fi bẹ́ẹ̀ dùn bíi ti ọjà.', 'This sugar cane is not as sweet as the one from the market.']] },
          { words: [['àlòkù', 'second-hand', { src: K }], ['ojúlówó', 'genuine', { src: K }], ['ayédèrú', 'fake', { src: K }], 'w:asotuntun'] },
          'In *àlòkù* you can hear [lò|use] and [kù|be left over]. Somebody has used it, and there is something left for you.',
        ] },
        { h: 'Afterwards', body: [
          { lines: [['Bàtà ẹ ti já lẹ́yìn.', 'Your shoe has come apart at the back.'], ['A fẹ́ lọ dá aṣọ náà padà sí ilé aránṣọ.', 'We want to take the clothes back to the tailor’s.'], ['Àwọn Túnjí ti pààrọ̀ ẹ̀rọ amóhùnmáwòrán wọn.', 'Túnjí’s family have changed their television.']] },
          '[dá … padà|take back] goes round the thing: *dá aṣọ náà padà* is “take the clothes back”.',
        ] },
      ],
      home: 'Look for something in the house that was *àlòkù*, “second-hand”, when you got it. Who used it before you?',
      alone: 'Go through what you are wearing and say of each thing *tuntun*, “new”, or *àlòkù*, “second-hand”.',
      read: [[L + '#good', 'Is it good?', 'What is wrong with it, and how to take it back'], ['yoruba/at-home/#broken', 'Something is broken', 'Who mends it']], from: [S.slr, S.wikt] },
    { id: 'clothes', name: 'Clothes', line: 'Trousers, shoes, socks, rings, and what you put on today', pic: 'clothes', lead: ['*Aṣọ* is cloth, and it is also everything that is sewn from it. To put something on is *wọ̀*.'],
      blocks: [
        { h: 'What people wear', body: [
          { words: ['w:aso', 'w:sokoto', 'w:bata', 'w:fila', ['ẹ̀wù', 'shirt, dress, garment', { src: K }], ['ìbọ̀sẹ̀', 'sock', { src: K }], ['k:ileke_beads', 'beads'], ['òrùka', 'ring', { src: K }], ['yẹtí', 'earring', { src: K }], ['ẹ̀gbà ọwọ́', 'bracelet', { src: U }], 'w:wura', ['àpò', 'bag, pocket', { src: K, pic: 'schoolbag' }]] },
        ] },
        { h: 'Getting dressed', pic: 'one-dress-child', body: [
          { lines: [['Kí lo fẹ́ wọ̀?', 'What do you want to wear?'], ['Ọmọ ń wọ aṣọ.', 'The child is putting on clothes.'], ['Mo wọ aṣọ pupa.', 'I put on red clothes.'], ['Òtútù ń mú mi. Mo fẹ́ wọ ṣòkòtò.', 'I am cold. I want to put on trousers.'], ['Dáníẹ̀lì wọ bàtà dùbúlẹ̀.', 'Daniel lay down with his shoes on.']] },
          'For a cap there is another verb: you [dé|put on, cover] a cap, because it covers your head.',
        ] },
        { h: 'Where is it?', body: [
          { lines: [['Bàtà mi dà? Níbo lo kó wọn sí?', 'Where are my shoes? Where did you put them?'], ['Fìlà ta ni èyí?', 'Whose cap is this?'], ['x:52170e02', 'Bring your shoes.']] },
        ] },
      ],
      home: 'In the morning ask *Kí lo fẹ́ wọ̀?*, “What do you want to wear?” Your child gets only what they can name in Yorùbá.',
      alone: 'Name what you take off tonight, one thing after another, from the head to the feet.',
      play: [['race', 'A voice names something to wear. Ride up behind the lorry that carries it, as fast as you dare.', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'ileke_beads', 'owo_money'] }], ['sort', 'A closed box says what is inside. Is it something to wear or something to eat?', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'buredi_bread', 'osan_orange'] }]],
      read: [[L + '#names', 'Words for the shop', 'To look up'], ['yoruba/describing/#lost', 'Something is lost', 'To say what your cap looks like']], from: [S.slr, S.uga, S.wikt] },
    { id: 'tryon', name: 'Does it fit?', line: 'It suits you, it is too tight, the trousers are too short', pic: 'one-look-child', lead: ['In Yorùbá you say where on the body something looks good: a shirt on the body, shoes at the feet, a cap on the head.'],
      blocks: [
        { h: 'It looks good', body: [
          { lines: [['Ṣòkòtò náà dára lára rẹ̀.', 'The trousers look good on him.', { note: '[lára|on the body]' }], ['Bàtà náà rẹwà lẹ́sẹ̀ rẹ̀.', 'The shoes are beautiful on her feet.', { note: '[lẹ́sẹ̀|on the feet]' }], ['Fìlà náà dára lórí rẹ̀.', 'The cap looks good on him.', { note: '[lórí|on the head]' }], ['x:294fcdac', 'The clothes are beautiful.'], ['Aṣọ tí ìyàwó rẹ wọ̀ gbayì, ó gbẹ̀yẹ.', 'The clothes your wife wore were splendid.']] },
        ] },
        { h: 'Does it fit?', body: [
          { lines: [['x:059365ae', 'The new clothes fit me.'], ['x:58d6752c', 'The shoe doesn’t fit you any more.'], ['Ṣòkòtò Ọlánipẹ̀kún ò balẹ̀.', 'Ọlánipẹ̀kún’s trousers are too short.', { note: 'They don’t reach the ground.' }]] },
        ] },
      ],
      home: 'Put on each other’s clothes and look in the mirror. Be honest: *Ó dára lára rẹ*, “It looks good on you”, or *Ó tóbi jù*, “It is too big”.',
      alone: 'Pay yourself a compliment in the mirror: *Aṣọ mi rẹwà púpọ̀*, “My clothes are very beautiful”.',
      play: [['breeze', 'Somebody calls something about clothes across the yard, and the wind takes one word.', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'oja_market', 'owo_money'] }]],
      read: [[L + '#fit', 'Does it suit you?', 'How “on the body” is made']], from: [S.slr] },
    { id: 'festive', name: 'Dressed up', line: 'Headwrap, agbádá, and cloth from the loom', pic: 'chiefcap', lead: ['For a wedding or a naming, Yorùbá people dress up. Guests see at once who has taken trouble.'],
      blocks: [
        { h: 'What they wear', body: [
          { words: [['gèlè', 'a woman’s headwrap', { src: K }], ['bùbá', 'loose blouse or shirt', { src: K }], ['ìró', 'cloth tied round the waist', { src: K }], ['ìborùn', 'shawl', { src: K }], ['agbádá', 'a man’s wide robe', { src: K }], ['w:fila', 'cap', { pic: 'chiefcap' }]] },
          { lines: [['Gèlè náà gbé ẹwà rẹ̀ jáde.', 'The headwrap brings out her beauty.'], ['Iṣẹ́ gèlè wíwé ni à ń ṣe.', 'Tying headwraps is our work.'], ['Ṣòkòtò funfun la wọ̀ lọ sí ilé ìjọsìn náà.', 'We wore white trousers to the service.']] },
        ] },
        { h: 'The cloth', body: [
          { lines: [['Mo ní àǹfààní láti dé ibi tí wọ́n ti ń hun aṣọ.', 'I had the chance to go where they weave cloth.'], ['Àwọn aṣọ híhun náà rẹwà púpọ̀.', 'The woven clothes are very beautiful.'], ['Aṣọ àdìrẹ pọ̀ ní ìlú Abẹ́òkúta.', 'There is a lot of àdìrẹ in the town of Abẹ́òkúta.'], ['Ìsàlẹ̀ àpótí ni màmá máa ń kó àwọn aṣọ olówó iyebíye wọn sí.', 'Mother keeps her most expensive clothes at the bottom of the box.']] },
          { words: [['aṣọ òkè', 'cloth woven by hand, for great days', { src: K }], ['àdìrẹ', 'cloth dyed with patterns', { src: R }]] },
          '*Àdìrẹ* is usually dyed blue with indigo. The pattern stays light because it was tied, or painted with paste, before the cloth went into the dye.',
        ] },
      ],
      home: 'Tie a *gèlè*, “headwrap”, out of a large scarf. Whoever wears it is the guest of honour at supper.',
      alone: 'Look at a photo of a Yorùbá wedding and name what people are wearing.',
      read: [['yoruba/in-colour/', 'Colours in Yorùbá', 'Red, black and white, and what belongs to each'], ['topics/?t=feelings&p=goodnews', 'Good news and surprises', 'What to say at a wedding or a birthday']], from: [S.slr, S.wikt] },
    { id: 'care', name: 'Washing, mending, sewing', line: 'What happens when it is dirty or torn', pic: 'one-wash-child', lead: ['To wash clothes is *fọ aṣọ*. Many people say it in one word: *fọṣọ*.'],
      blocks: [
        { h: 'Dirty and clean', body: [
          { lines: [['x:dc7d1ecc', 'The clothes are dirty.'], ['Ẹ jẹ́ ká lọ fọṣọ wa kó bàa lè mọ́.', 'Let’s go and wash our clothes so that they will be clean.'], ['x:7ea40986', 'The children are washing their clothes.'], ['Aṣọ funfun méje ni ó sá sí ìta.', 'She hung seven white things out to dry.'], ['Gbogbo aṣọ kọ́ la ń sá lóòrùn.', 'Not all clothes are dried in the sun.'], ['x:3cae053c', 'Fold the clothes.']] },
        ] },
        { h: 'At the tailor’s', body: [
          { lines: [['A fẹ́ lọ dá aṣọ náà padà sí ilé aránṣọ.', 'We want to take the clothes back to the tailor’s.']] },
          { words: [['aránṣọ', 'tailor', { src: K }], ['rán', 'to sew', { src: K }]] },
          'The tailor’s name says what he does: [rán|sew] and [aṣọ|cloth] are both in *aránṣọ*.',
        ] },
      ],
      home: 'Fold the washing together. Each thing gets its Yorùbá name before it goes on the pile.',
      alone: 'Check what you wore yesterday: *Ó dọ̀tí*, “It is dirty”, or *Ó mọ́*, “It is clean”?',
      play: [['climb', 'The goat climbs by the letters. Hear the word, and go up the path that spells it.', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'ose_soap', 'owo_money'] }]],
      read: [['topics/?t=house&p=laundry', 'The washing', 'The rest of the work in the house']], from: [S.slr, S.wikt] },
    { id: 'money', name: 'To have money, and to spend it', line: 'Cowries, pay, and a whole month’s money in one day', pic: 'sackful', lead: ['*Owó* is money. Long ago it was a shell: people paid with cowries, and a cowrie is still called *owó ẹyọ*.'],
      blocks: [
        { h: 'To have', body: [
          { lines: [['x:7f514515', 'I have money.'], ['x:dcf046f9', 'Father gave me money.'], ['Mò ń ka owó.', 'I am counting money.'], ['Owó náà ká gbogbo ohun ta fẹ́ ṣe.', 'The money is enough for everything that we want to do.'], ['Mò ń jáde lọ sí ibi iṣẹ́ láti lọ gba owó oṣù.', 'I am going out to work to collect my pay.']] },
        ] },
        { h: 'To spend', body: [
          { lines: [['x:2955f874', 'Don’t spend your money on things that are not important.'], ['Bíọ́dún kìí ṣọ́ owó ná rárá, ó lè ná gbogbo owó oṣù rẹ̀ tán ní ọjọ́ kan.', 'Bíọ́dún is never careful with money. He can spend a whole month’s pay in one day.'], ['Bàbá àti ìyá mi ló fún mi lówó tí mo ná.', 'It was my father and mother who gave me the money that I spent.'], ['x:78aee224', 'We should spend our money on worthwhile things.'], ['Owó ẹyọ là ń ná láyé àtijọ́.', 'In the old days people paid with cowries.']] },
          '[owó|money] plus another word says what the money is for: [owó oṣù|a month’s pay], [owó ilé|rent], [owó ọkọ̀|the fare].',
        ] },
      ],
      home: 'Give your child a small amount at the market. Before they spend it, ask whether it is for something important: *Ṣé ó ṣe pàtàkì?*',
      alone: 'Count the coins in your pocket in Yorùbá. Then say *Mo ní owó*, “I have money”.',
      play: [['race', 'Money, market, clothes: a voice says one of them. Hit the right lorry.', { words: ['oja_market', 'owo_money', 'aso_cloth', 'bata_shoe', 'moto_automobile'] }]],
      read: [['yoruba/counting/', 'Counting in Yorùbá', 'The cowries behind the large numbers']], from: [S.slr, S.wikt] },
    { id: 'sendmoney', name: 'Banks, transfers and phone credit', line: 'Money that nobody carries', pic: 'phone', lead: ['Much of the money between Nigeria and families abroad goes by phone. To send is *fi … ránṣẹ́*, and the money stands in the middle.'],
      blocks: [
        { h: 'To send', body: [
          { lines: [['Báǹkì wo lò ń lò ná?', 'Which bank do you use?'], ['Mo máa fi owó ránṣẹ́.', 'I will send money.', { src: N }], ['Ṣé o ti gbọ́ nípa owó tí wọ́n ní ká fi ránṣẹ́?', 'Have you heard about the money that they told us to send?']] },
        ] },
        { h: 'The phone', body: [
          { lines: [['Lọ bá mi ra owó sí orí ẹ̀rọ ìbánisọ̀rọ̀ mi.', 'Go and buy credit for my phone.', { note: 'Word for word: money onto my phone.' }]] },
          { words: [['báǹkì', 'bank', { src: R }], ['ẹ̀rọ ìbánisọ̀rọ̀', 'phone', { src: R, pic: 'phone' }]] },
        ] },
        { h: 'Be careful', body: [
          'If a message asks for money in a relative’s name, phone that relative before you send anything. Ask something that only they can answer.',
        ] },
      ],
      home: 'When you send money to somebody at home, let your child say the sentence on the phone: *Mo máa fi owó ránṣẹ́*, “I will send money”.',
      alone: 'Learn *fi owó ránṣẹ́*, “send money”. Then put other things in the middle: [fi aṣọ ránṣẹ́|send clothes].',
      read: [[L + '#pay', 'Sending the money by phone', 'How the sentence is put together']], from: [S.slr, S.men] },
    { id: 'owe', name: 'To lend and to owe', line: 'Between friends, and difficult to say', pic: 'one-hand-friend', lead: ['To owe somebody money is to eat a debt: *jẹ gbèsè*. The word is the same as in [jẹ|eat].'],
      blocks: [
        { h: 'To ask', body: [
          { lines: [['Ṣé o lè yá mi lówó títí di ìparí oṣù?', 'Can you lend me money until the end of the month?'], ['Mi ò lè bá ẹ ṣé, má bínú.', 'I am sorry, I can’t do it for you.']] },
        ] },
        { h: 'To owe', body: [
          { lines: [['Túndé jẹ mí ní ẹgbẹ̀rún mẹ́wàá náírà.', 'Túndé owes me ten thousand naira.'], ['Ó ti jẹ gbèsè púpọ̀.', 'He has run up a lot of debt.'], ['Èló ni mo san owó aṣọ náà kù?', 'How much do I still have to pay for the clothes?', { src: I }]] },
          { words: [['gbèsè', 'debt', { src: K }], ['yá', 'to lend, to borrow', { src: K }]] },
        ] },
      ],
      home: 'Lend your child a coin until tomorrow. Tomorrow you say *O jẹ mí ní owó*, “You owe me money”, and hold out your hand.',
      alone: 'Practise the refusal until it sounds friendly: *Mi ò lè bá ẹ ṣé, má bínú*, “I am sorry, I can’t do it for you”.',
      read: [['topics/?t=house&p=lend', 'To borrow and to lend', 'Pens, cups, and how to get them back']], from: [S.slr, S.inj, S.wikt] },
    { id: 'errand', name: 'Go and buy…', line: 'An errand, and what to bring back', pic: 'basket', lead: ['To send somebody shopping you need two small words round the thing: *Lọ ra … wá*, “go and buy … and come”.'],
      blocks: [
        { h: 'You send somebody', body: [
          { lines: [['Lọ ra ẹ̀pà àti gúgúrú wá.', 'Go and buy groundnuts and popcorn.'], ['Ra àgbálùmọ̀ fún mi tí o bá ń bọ̀.', 'Buy me àgbálùmọ̀, star apple, on your way.'], ['Gba owó yìí kí o fi jẹun àárọ̀.', 'Take this money and buy breakfast with it.']] },
        ] },
        { h: 'Somebody has gone', body: [
          { lines: [['Màmá rán mi kí n lọ ra ẹja díndín wá ní ìsọdá.', 'Mother sent me to buy fried fish across the road.'], ['Akin ti lọ ra súyà wá.', 'Akin has gone to buy súyà.', { note: 'Spicy meat, grilled on sticks over a fire.' }], ['Fálétí ti lọ ra àwọn ṣòkòtò ní ọjà Èjìgbò.', 'Fálétí has gone to buy trousers at Èjìgbò market.'], ['Ọṣẹ ni mo lọ rà.', 'I went to buy soap.'], ['x:35310747', 'My mother bought meat at the market.']] },
        ] },
        { h: 'Carrying it home', body: [
          { lines: [['x:463564ef', 'The porter carried the load to the market.'], ['x:87762c96', 'The driver is taking goods to the market.']] },
          { words: [['agbọ̀n', 'basket', { src: K, pic: 'basket' }], ['ẹrù', 'load', { src: K }]] },
        ] },
      ],
      home: 'Send your child to another room with *Lọ ra … wá*, and name something that is there. They bring it, and you pay with a button.',
      alone: 'Write your next shopping list in Yorùbá, as far as you can.',
      play: [['errand', 'Grandma needs something from the other side of the yard. Remember it on the way.', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat'] }], ['okada', 'Passengers send you from shop to shop, for clothes and for food.', { words: ['aso_cloth', 'bata_shoe', 'fila_hat', 'alubosa_onion', 'buredi_bread', 'isu_yam'] }]],
      read: [['topics/?t=house&p=errand', 'Errands in the house', 'To fetch something, and to send somebody']], from: [S.slr, S.wikt] },
    { id: 'present', name: 'Something for you', line: 'What people bought, and for whom', pic: 'one-give-mum', lead: ['Whoever comes from the market or from abroad is asked what is in the bag. “For” is *fún*.'],
      blocks: [
        { h: 'For somebody', body: [
          { lines: [['x:69695a0a', 'I bought a cap for my father.'], ['x:f93c6f16', 'I bought new clothes for my child.'], ['x:a7b2c7f0', 'Mother bought a new comb for me.'], ['Mo fẹ́ ra ẹ̀gbà ọwọ́ fún ìyàwó mi.', 'I want to buy a bracelet for my wife.', { src: U }], ['Ṣé o fẹ́ràn aṣọ tí ẹ̀gbọ́n rẹ fi ránṣẹ́ láti òkè òkun?', 'Do you like the clothes that your older sister sent from overseas?', { note: '*Ẹ̀gbọ́n* can also be an older brother.' }]] },
        ] },
        { h: 'Look what I have', pic: 'newclothes', body: [
          { lines: [['x:821658f5', 'I bought new shoes.'], ['x:1df24928', 'I bought new trousers.'], ['x:6370fa6d', 'I bought a new bag at the market.'], ['x:9a166022', 'My father bought a new motorcycle last week.'], ['x:c2e96ee8', 'I am the one who bought those new clothes.'], ['x:fd3c0c84', 'That car is mine.']] },
        ] },
      ],
      home: 'When you come home with bags, sit down together. For each thing your child asks who it is for, and you answer with *fún*, “for”.',
      alone: 'Say what you bought last, and for whom: *Mo ra … fún …*',
      play: [['breeze', 'A sentence comes across the yard with one word missing. What did they buy?', { words: ['oja_market', 'aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'ileke_beads'] }]],
      read: [[L + '#want', 'Who is it for?', 'To add the person to your request'], ['yoruba/thank-you/', 'Thank you', 'What to say when the bag is for you']], from: [S.slr, S.uga] },
  ],
  sources: { 'Eélòó ni èyí?': M, 'Mo fẹ́ fìlà mi': M, 'Lọ ra ẹyin wá': M, 'Kí lo rà?': M, 'Mo fẹ́ fìlà pupa méjì': P, 'Àṣẹ o': U, 'Mo ti sanwó': M, 'dá … padà': R, 'Ó dára lára rẹ': M, 'Ó mọ́': P, 'owó ilé': N, 'owó ọkọ̀': U, 'Ṣé ó ṣe pàtàkì?': M, 'fi aṣọ ránṣẹ́': R, 'O jẹ mí ní owó': M, 'Lọ ra … wá': R, 'Mo ra … fún …': M },
};
