// Places and getting around: seventeen parts in five groups, one activity for a class in each group, and a list of all the words. node tools/topics/world.mjs checks this file and turns it into where.json, which world.js shows.
// The order: where things are in a room, then the town, then asking the way, then buses and cars, and last towns and long journeys.
// In the texts [Yorùbá|English] shows both, and *Yorùbá* stands alone because its English is beside it. Each form stands in the classes or the recordings, or its source is named.
// Left out until a speaker has given them: go straight on, is it far, I am nearly there, stop here please, the last bus.
const K = 'Wiktionary', U = 'Yoruba Online, University of Georgia, unit 12', Y = 'Yorùbá Yé Mi', P = 'our lesson on making plans', N = 'MENYO-20k', B = 'Yoruba Basic Course, units 28 to 35', M = 'put together from recorded sentences', R = 'OpenSLR 86, in a recorded sentence', F = 'our lesson on meeting people';
const S = {
  wikt: ['Wiktionary', 'https://en.wiktionary.org/wiki/Category:Yoruba_lemmas'],
  uga: ['Yoruba Online, University of Georgia, unit 12'],
  yym: ['Yorùbá Yé Mi, University of Texas'],
  ybc: ['Yoruba Basic Course, Foreign Service Institute, units 28 to 35'],
  men: ['MENYO-20k, translations by Yorùbá speakers', 'https://github.com/uds-lsv/menyo-20k_MT'],
  slr: ['OpenSLR 86, sentences read aloud by Yorùbá speakers (CC BY-SA 4.0). The English is ours', 'https://www.openslr.org/86/'],
};
const L = 'yoruba/plans/', H = 'yoruba/at-home/';
export default {
  name: 'Places and getting around', kind: 'place',
  lead: ['The shoes are under the bed, the friend lives in another part of town, and the bus is stuck in traffic. This page begins in your own room and ends on a long journey.', 'You need one small word again and again. [wà|to be in a place] tells people where somebody or something is: *Ó wà lábẹ́ àga*, “It is under the chair”.'],
  start: [
    ['Ibo ni Sànúsí wà?', 'Where is Sànúsí?'],
    ['Ọ̀nà ibo ni Admiralty wà?', 'Which way is Admiralty?', { note: 'Admiralty Way is a street in Lagos.' }],
  ],
  groups: [
    { h: 'Things in their places', p: 'On, under, in, behind, beside. With these you can find nearly everything in a house.', parts: ['onunder', 'inbehind', 'beside', 'missing'], teach: { h: 'Where is the spoon?', p: 'About 10 minutes. You need a spoon, a table and a chair.', body: [
      { steps: ['Put the spoon on the table and say *Ṣíbí wà lórí tábìlì*, “The spoon is on the table”. Put it under the table: *Ṣíbí wà lábẹ́ tábìlì*.', 'One child shuts both eyes. Another puts the spoon on the table or under it.', 'The class asks *Níbo ni ṣíbí wà?*, “Where is the spoon?” The child guesses with a whole sentence.', 'Whoever guesses right hides it next. Later take other places too, such as [lẹ́yìn ilẹ̀kùn|behind the door].'] },
    ] } },
    { h: 'In the town', p: 'School, hospital, market and garden, and where to meet.', parts: ['town', 'meet', 'outdoors'], teach: { h: 'The room is a town', p: 'About 15 minutes. Write the names of places on large sheets of paper.', body: [
      { steps: ['Put up the sheets in the corners of the room: [ọjà|market], [ilé ìwé|school], [ilé ìwòsàn|hospital], [ilé|home].', 'Say *Mò ń lọ sí ọjà*, “I am going to the market”, and walk there. The class walks with you.', 'Now a child says where the class is going, and everybody goes.', 'Stop somebody on the way and ask *Níbo lo ti wá?*, “Where do you come from?” They name the place that they have just left.'] },
    ] } },
    { h: 'Find the way', p: 'To ask which way to go, to understand left and right, and what to do when somebody is lost.', parts: ['way', 'turn', 'lost'], teach: { h: 'Lead a friend through the room', p: 'About 10 minutes. Put chairs in the way.', body: [
      { steps: ['Everybody holds up the left hand and says *òsì*, “left”. Then the right hand: *ọ̀tún*, “right”.', 'Say *Yí sí apá òsì*, “Turn to the left”. Everybody turns. Go on with *ọ̀tún*.', 'One child covers their eyes with a scarf. A friend leads them between the chairs with these words only.', 'If the friend goes wrong, they begin again at the door.'] },
    ] } },
    { h: 'On the road', p: 'Buses, drivers, traffic, and a burst tyre.', parts: ['bus', 'car', 'traffic', 'breakdown'], teach: { h: 'Where is this bus going?', p: 'About 10 minutes. Put six chairs in two rows.', body: [
      { steps: ['The chairs are a bus, and one child is the driver, [awakọ̀|driver].', 'A passenger comes and asks *Ibo ni ọkọ̀ yí ń lọ?*, “Where is this bus going?” The driver names a town.', 'Whoever wants to go there gets in. The bus leaves when the last chair is taken.', 'On the way somebody calls *Ẹ rọra sáré lójú ọ̀nà*, “Drive carefully on the road”. The driver slows down.'] },
    ] } },
    { h: 'Towns and journeys', p: 'Where you come from, where you have been, and what to wish people before they leave.', parts: ['towns', 'journey', 'arrive'], teach: { h: 'Have you ever been there?', p: 'About 10 minutes. You need a map.', body: [
      { steps: ['Point to a town and say its name. Ask *Ǹjẹ́ ìwọ ti dé Ìbàdàn rí?*, “Have you ever been to Ìbàdàn?”', 'Whoever has been there stands up. The others say *Mi ò tíì dé Ìbàdàn rí*, “I have never been to Ìbàdàn”.', 'Ask the ones who are standing what they saw there. They may tell it in English.', 'Each child chooses a town and says *Mo fẹ́ lọ sí*, “I want to go to”, and its name.'] },
    ] } },
  ],
  parts: [
    { id: 'onunder', name: 'On and under', line: 'The key on the table and the shoes under the bed', pic: 'pos-on', lead: ['Say the thing first, then *wà*, then the place. [lórí|on] is made of [orí|head]: what lies on a table is on its head.'],
      blocks: [
        { h: 'On', body: [
          { lines: [['x:09b8d3c4', 'My house key is on the table.'], ['Ìdun wà lórí ibùsùn Gbénga.', 'There are bedbugs on Gbénga’s bed.'], ['Ẹyẹ méjì ló wà lórí igi ọ̀pẹ.', 'There are two birds in the palm tree.', { note: 'In Yorùbá they are on the tree.' }]] },
        ] },
        { h: 'Under', pic: 'pos-under', body: [
          { lines: [['x:48164e64', 'The ball is under the chair.'], ['x:95c7c037', 'My shoes are under the bed.'], ['x:100e892b', 'The dog is lying under the table.'], ['Ológbò wà lábẹ́ igi.', 'The cat is under the tree.'], ['Gbé kọ́ọ́pù tí ó wà ní abẹ́ ibùsùn ẹ̀gbọ́n rẹ wá.', 'Bring the cup that is under your older brother’s bed.']] },
          { words: [['k:lori_atop', 'on', { pic: 'pos-on' }], ['w:labe', 'under', { pic: 'pos-under' }]] },
        ] },
        { h: 'To put it there', body: [
          { lines: [['x:28db1796', 'He put his shoes under the bed.'], ['x:b07dd0d0', 'Father placed the pillow on the bed.']] },
          'When the thing moves there, the word begins with *s*. *Lábẹ́*, “under”, becomes *sábẹ́*, and *lórí*, “on”, becomes *sórí*.',
        ] },
      ],
      home: 'Hide a sock. Your child asks where it is, and you answer with one word: *lórí*, “on”, or *lábẹ́*, “under”.',
      alone: 'Say where your keys, your phone and your shoes are at this moment.',
      play: [['hide', 'Put the puppy on things, under them and in them, and then find out where it is hiding.', {}], ['whois', 'The animals got out, and somebody sends you messages about them. Put each animal where the message says.', { case: 2, one: 1, first: 1 }]],
      read: [[H + '#part-5', 'Where is the book?', 'Hear from one letter whether it is there already']], from: [S.slr] },
    { id: 'inbehind', name: 'In, in front and behind', line: 'What is in the bag, and who is behind the door', pic: 'pos-in', lead: ['[nínú|in] has the inside in it: [inú|the inside, the belly]. In the same way [níwájú|in front of] and [lẹ́yìn|behind] come from the face side and the back of a body.'],
      blocks: [
        { h: 'In', body: [
          { lines: [['Kí ló wà nínú àpò ìwé?', 'What is in the school bag?'], ['Ìwé wà nínú àpò ìwé.', 'There is a book in the school bag.'], ['x:b7eadad9', 'The teacher is in the classroom.'], ['Àwọn mélòó ló wà nínú yàrá yìí?', 'How many people are in this room?'], ['Ọ̀mọ̀wé Ọládèjì wà nínú ọ́fìsì rẹ̀.', 'Dr Ọládèjì is in his office.']] },
        ] },
        { h: 'In front', pic: 'pos-front', body: [
          { lines: [['Ọmọ wà níwájú bàbá.', 'The child is in front of Father.'], ['x:6a065ec5', 'The car is standing in front of the house.'], ['x:147e0abb', 'I recited a poem in front of the students.']] },
        ] },
        { h: 'Behind', pic: 'pos-behind', body: [
          { lines: [['Ọmọ wà lẹ́yìn bàbá.', 'The child is behind Father.'], ['x:0697afee', 'The broom is behind the door.'], ['Omi adágún kan wà ní ẹ̀yìn ilé-ìwé mi.', 'There is a pond behind my school.'], ['Mo rí pẹ́pẹ́yẹ tí ọmọ mẹ́sàn-án wà lẹ́yìn rẹ̀.', 'I saw a duck with nine ducklings behind it.']] },
          { words: [['k:ninu_inside', 'in', { pic: 'pos-in' }], ['w:niwaju', 'in front of', { pic: 'pos-front' }], ['w:leyin', 'behind', { pic: 'pos-behind' }]] },
        ] },
      ],
      home: 'In a queue, ask your child who is in front of you and who is behind you: *níwájú*, “in front of”, *lẹ́yìn*, “behind”.',
      alone: 'Look into your bag and say what is in it: *… wà nínú àpò ìwé*, “there is … in the school bag”.',
      play: [['whois', 'Five in a line at the stall. Who is in front, and who is behind?', { case: 4, one: 1, first: 1 }], ['signs', 'A cat is in your way, and it goes wherever your sentence says.', { yard: 4, one: 1 }]],
      read: [['yoruba/body/', 'The body', 'Head, back and belly, and the places that are named after them']], from: [S.slr] },
    { id: 'beside', name: 'Beside, in the middle, up and down', line: 'The cup beside the plate, and the birds high up', pic: 'pos-at', lead: ['[lẹ́gbẹ̀ẹ́|beside] comes from [ẹ̀gbẹ́|side]. So the last word of the sentence is the thing that it stands next to.'],
      blocks: [
        { h: 'Beside', body: [
          { lines: [['x:51f55bc5', 'The cup is beside the plate.'], ['x:69a3d85e', 'The donkey is standing beside a tree.'], ['x:827179b4', 'I saw a frog beside the river.'], ['Ilé epo náà tóbi, ẹ̀bá ọ̀nà ló wà.', 'The petrol station is big. It is by the road.']] },
        ] },
        { h: 'In the middle', body: [
          { lines: [['Wọ́n gbin òdòdó sí àárín ọgbà ilé náà.', 'They planted flowers in the middle of the garden.'], ['Gbogbo àwọn ènìyàn náà ti lọ sí àárín ìlú.', 'All the people have gone to the middle of the town.']] },
          { words: [['ẹ̀gbẹ́', 'side', { src: K }], ['àárín', 'middle', { src: K }]] },
        ] },
        { h: 'Up and down', pic: 'ladder', body: [
          { lines: [['Òkè ni ẹyẹ ti máa ń fò.', 'Birds fly high up.'], ['x:7767624c', 'The child went upstairs to his room.'], ['Pa fèrèsé dé kí o bá mi ní ìsàlẹ̀.', 'Close the window and meet me downstairs.'], ['x:c909cec1', 'The children are playing under the stairs.']] },
          { words: [['òkè', 'the top; a hill', { src: K }], ['ìsàlẹ̀', 'the bottom', { src: K }]] },
        ] },
      ],
      home: 'Lay the table with your child. You say what goes beside what: *lẹ́gbẹ̀ẹ́ àwo*, “beside the plate”.',
      alone: 'Who sits beside you at work or at school? Say it with *lẹ́gbẹ̀ẹ́ mi*, “beside me”.',
      play: [['space-play', 'Move things about in the playroom, and hear in Yorùbá what you did.', {}], ['space-where', 'Touch things in the bedroom to hear where they are, and then put them where the brother says.', {}]],
      read: [[H + '#part-4', 'At home', 'More things in their places']], from: [S.slr, S.wikt] },
    { id: 'missing', name: 'Where is it?', line: 'To ask for somebody or something', pic: 'one-look-child', lead: ['There are two words for “where”, *níbo* and *ibo*. If you are looking for something of yours, there is a third and shorter way: the thing, and then *dà*.'],
      blocks: [
        { h: 'Who or what are you looking for?', body: [
          { lines: [['Ibo ni Sànúsí wà?', 'Where is Sànúsí?'], ['Níbo ni ìwé wà?', 'Where is the book?'], ['Ajá mi dà?', 'Where is my dog?'], ['Ibo lẹ fi ọ̀bẹ sí?', 'Where did you put the knife?'], ['Ibo ni wọ́n gbé àpótí náà sí?', 'Where did they put the box?']] },
        ] },
        { h: 'The answer', pic: 'one-touch-child', body: [
          { lines: [['Ó wà lábẹ́ àga.', 'It is under the chair.'], ['Ìwé rẹ rèé!', 'Here is your book!'], ['x:cd8ecac7', 'I saw him over there.'], ['x:c13ce8d1', 'She pointed to that house.', { note: '*Ó* can also be “he”.' }], ['Agége ni ilé àwọn Ọlámilékan wà.', 'Ọlámilékan’s house is in Agége.']] },
        ] },
        { h: 'Here and there', body: [
          { lines: [['Wá síbí.', 'Come here.'], ['Ta ló fi ọṣẹ sí ibí?', 'Who put soap here?'], ['x:c6a3c779', 'I have been there before.'], ['Ibo ni kí n fi fìlà yìí sí?', 'Where should I put this cap?']] },
          { words: [['ibí', 'here', { src: K }], ['k:nibe_there', 'there'], ['k:ibi_place', 'place']] },
        ] },
      ],
      home: 'Before you leave the house, call for the things you need: *Bàtà mi dà?*, “Where are my shoes?” Whoever finds them calls back where they are.',
      alone: 'Ask for three things in your flat, and answer yourself.',
      play: [['breeze', 'Somebody calls across the yard where a thing or an animal is, and the wind takes one word away. Catch it.', { set: 'where-is-it' }]],
      read: [['yoruba/asking/', 'Asking questions', 'Who, what and where, and where they stand'], ['topics/?t=house&p=find', 'Lost in the house', 'Cups, shoes and a serving spoon']], from: [S.slr, S.wikt] },
    { id: 'town', name: 'Going somewhere in town', line: 'To school, to hospital, to the market, and back', pic: 'school', lead: ['Two small sentences are enough for nearly every errand: *Mò ń lọ sí*, “I am going to”, and *Mò ń bọ̀ láti*, “I am coming from”.'],
      blocks: [
        { h: 'There and back', body: [
          { lines: [['Mò ń lọ sí ilé ìwé.', 'I am going to school.'], ['Mò ń bọ̀ láti ilé ìwé.', 'I am coming from school.'], ['Mò ń lọ sí ilé Ìyá Ṣọlá.', 'I am going to Ṣọlá’s mother’s house.'], ['x:0005b2fd', 'I went to the hospital to get medicine.'], ['x:2a12f378', 'She did not go to school today.', { note: 'It can also be “he”.' }]] },
        ] },
        { h: 'Houses for everything', pic: 'house', body: [
          'Many buildings are called [ilé|house], and the next word says what happens in them. *Ilé ìwé* is a house for books, and *ilé ìtajà* is a house for selling.',
          { words: ['w:ileiwe', ['ilé ìwòsàn', 'hospital', { src: R }], ['ilé epo', 'petrol station', { src: R }], ['ilé ìtura', 'hotel', { src: R }], ['ilé ìtajà', 'shop', { src: R }], ['ilé ẹjọ́', 'court', { src: R }], ['ilé ìfowópamọ́', 'bank', { src: R }], 'w:oja'] },
          { lines: [['Báǹkì wo lò ń lò ná?', 'Which bank do you use?'], ['Babájídé ni adájọ́ ilé ẹjọ́ gíga tuntun tó wà ní Ìkòyí.', 'Babájídé is the judge at the new high court in Ìkòyí.'], ['Àwọn ilé alájà ńlá ńlá ló wà ní ọ̀nà ibiṣẹ́ bàbá mi.', 'There are very tall buildings on the way to my father’s work.']] },
        ] },
        { h: 'Your part of town', body: [
          { lines: [['Àdúgbò náà máa ń dákẹ́ rọ́rọ́.', 'The neighbourhood is always very quiet.'], ['Ṣé o ti rí ilé kòkó ní Ìbàdàn rí?', 'Have you ever seen Cocoa House in Ìbàdàn?', { note: 'It was the first skyscraper in West Africa.' }]] },
          { words: [['àdúgbò', 'neighbourhood', { src: K }], ['ìlú', 'town, city', { src: K }], ['abúlé', 'village', { src: K }]] },
        ] },
      ],
      home: 'On the way out your child asks where you are going, and you answer with *Mò ń lọ sí*, “I am going to”. On the way home you say *Mò ń bọ̀ láti*, “I am coming from”.',
      alone: 'Say where you have been this week, one place for each day.',
      play: [['okada', 'Passengers say what they want to buy. Ride through the town, and stop at the right shop.', { words: ['aso_cloth', 'bata_shoe', 'fila_hat', 'alubosa_onion', 'buredi_bread', 'isu_yam'] }]],
      read: [['topics/?t=market&p=going', 'Going to the market', 'And when it is held'], ['topics/?t=family&p=goodbye', 'At the door', 'Is she at home?']], from: [S.slr, S.wikt] },
    { id: 'meet', name: 'Where shall we meet?', line: 'At the gate, at the crossroads, or by the road', pic: 'one-wave-child', lead: ['“Let us meet” is *Ẹ jẹ́ ká pàdé*. After it you only have to name the place.'],
      blocks: [
        { h: 'You agree on a place', body: [
          { lines: [['x:062106bc', 'Let us meet outside the school.'], ['Ti ilẹ̀kùn kí o bá mi ní ojú ọ̀nà.', 'Shut the door and meet me on the road.'], ['Màá máa dúró dè ẹ́ ní ẹ̀bá ọ̀nà.', 'I will be waiting for you by the road.'], ['Sùúrùlérè ni ibi tí a ó ti ṣe ìpàdé ọ̀sẹ̀ tó ń bọ̀.', 'Sùúrùlérè is where we will hold next week’s meeting.'], ['Wákàtí kan ni mo fún ẹ láti dé ibí.', 'I give you one hour to get here.']] },
        ] },
        { h: 'To go out', body: [
          { lines: [['Ilé ti sú mi, ibo ni a lè lọ?', 'I am tired of being at home. Where can we go?'], ['A fẹ́ lọ wo eré ìtàgé ní Oríta Mẹ́rin.', 'We want to go and watch a play at Oríta Mẹ́rin.', { note: 'The name means “the place where four roads meet”.' }], ['Jẹ́ ká jọ lọ jẹun níta.', 'Let’s go and eat out together.'], ['Òde ò wù mí lọ.', 'I don’t feel like going out.']] },
        ] },
        { h: 'You met somebody', body: [
          { lines: [['Géètì ilé-ìwé ni mo ti pàdé Ìsìlàmíyà ní àná.', 'I met Ìsìlàmíyà at the school gate yesterday.'], ['x:4c9f0815', 'I saw my friend at the market.'], ['A ó pàdé nílé ẹjọ́ tàbí àgọ́ ọlọ́pàá.', 'We will meet in court or at the police station!', { note: 'An angry person says this.' }]] },
        ] },
      ],
      home: 'In a shop, agree on a place in case you lose each other, and let your child name it in Yorùbá: *ní ojú ọ̀nà*, “on the road”, or *níta*, “outside”.',
      alone: 'Write a friend a message with a place in it: *Màá máa dúró dè ẹ́ ní*, “I will be waiting for you at”.',
      read: [[L + '#when', 'Making plans', 'The day, the hour and the place']], from: [S.slr] },
    { id: 'outdoors', name: 'Garden, river and hills', line: 'Places without a roof', pic: 'place-hills', lead: ['*Níta* is “outside”. When somebody goes out there or puts something there, it becomes *síta*.'],
      blocks: [
        { h: 'Outside the house', body: [
          { lines: [['x:06bdee79', 'The children are playing outside.'], ['x:2a73cd08', 'Don’t leave your shoes outside.'], ['Ta ló wà nínú ọgbà náà?', 'Who is in the garden?'], ['Àdògán náà wà ní ẹ̀yìnkùlé.', 'The stove is in the back yard.']] },
          { words: [['k:nita_outside', 'outside'], ['ọgbà', 'garden, yard', { src: R }], ['ẹ̀yìnkùlé', 'back yard', { src: R }]] },
        ] },
        { h: 'River and forest', pic: 'place-water', body: [
          { lines: [['Ní ìrìn-àjò tí mo lọ, mo rí odò kan tí à ń pè ní odò aláró.', 'On my journey I saw a river that is called the indigo river.'], ['Àwọn pẹ́pẹ́yẹ ń wẹ̀ nínú odò.', 'The ducks are bathing in the river.'], ['Ìyá ti lọ sódò, bàbá ti lọ sóko.', 'Mother has gone to the river. Father has gone to the farm.'], ['Àwọn ajá igbó wà nínú igbó kìjikìji náà.', 'There are wild dogs in that thick forest.']] },
          { words: [['odò', 'river', { src: K }], ['òkun', 'sea', { src: K }], ['igbó', 'forest, bush', { src: R }], ['oko', 'farm', { src: R }]] },
        ] },
        { h: 'Hills', body: [
          { lines: [['x:1b3efc73', 'I saw a big hill on our way.'], ['Mo ti gun òkè Afárá rí.', 'I have climbed Afárá hill before.'], ['Òkè gíga pọ̀ ní àdúgbò yín.', 'There are many high hills where you live.']] },
        ] },
      ],
      home: 'On a walk your child calls out what you can see: *odò*, “river”, *òkè*, “hill”, or *igi*, “tree”.',
      alone: 'Describe the view from your window: what is in front, and what is behind it?',
      play: [['sandbox', 'A yard to play in. Touch things, move them about, and hear what happens.', {}]],
      read: [['topics/?t=outside', 'Outside', 'Sun, moon, rain and trees']], from: [S.slr, S.wikt] },
    { id: 'way', name: 'Which way is it?', line: 'To ask for a place, and to be told how to get there', pic: 'oneroad', lead: ['[ọ̀nà|road, way] is the word to listen for. Put the place into one of these two questions, and you can ask for anywhere.'],
      blocks: [
        { h: 'You ask', body: [
          { lines: [['Ọ̀nà ibo ni Admiralty wà?', 'Which way is Admiralty?'], ['Ọ̀nà ibo ni mo lè gbà dé Sáfẹ́jọ́?', 'Which way can I take to Sáfẹ́jọ́?'], ['Jọ̀wọ́ júwe ọ̀nà fún mi.', 'Please tell me the way.', { src: B, note: 'To a friend. To an older person: *Ẹ jọ̀wọ́, ẹ júwe ọ̀nà fún mi.*' }]] },
          'Instead of *Admiralty* you can say [ilé ìwòsàn|hospital] or [ọjà|market].',
        ] },
        { h: 'They tell you', pic: 'one-talk-child', body: [
          { lines: [['Yà sí apá ọ̀tún tí o bá dé Òpópónà Ìṣẹ́ri.', 'Turn right when you get to Ìṣẹ́ri Street.'], ['Ẹ kọjá ilé wa.', 'Go past our house.', { src: B }], ['Kájọlà ni ibùsọ̀ táa ma kọ́kọ́ kàn ka tó dé Káṣọpẹ́.', 'Kájọlà is the stop that we come to first, before Káṣọpẹ́.'], ['Ilé epo náà tóbi, ẹ̀bá ọ̀nà ló wà.', 'The petrol station is big. It is by the road.']] },
        ] },
        { h: 'The way you went', body: [
          { lines: [['Ọbaléndé ni mo gbà lọ sí Àjáh.', 'I went to Àjáh by way of Ọbaléndé.'], ['Mo gba iwájú fásitì Ìbàdàn kọjá lónìí.', 'I went past the front of the University of Ìbàdàn today.'], ['Ibi tí mo fẹ́ yà sí pọ̀ gan.', 'There are a lot of places where I want to stop on the way.']] },
          '*Gbà* is “to take” or “to receive”. With a road or a place it says which way you go.',
        ] },
      ],
      home: 'On a way that your child knows, you pretend to be a stranger: *Ọ̀nà ibo ni … wà?*, “Which way is …?” They lead you there.',
      alone: 'Ask for three places near you, and think of the answer you would get.',
      read: [['topics/?t=family&p=understand', 'I don’t understand', 'For when they explain the way too fast']], from: [S.slr, S.ybc] },
    { id: 'turn', name: 'Left and right', line: 'To turn, to pass, and to cross', pic: 'one-hand-child', lead: ['[òsì|left] and [ọ̀tún|right] can stand alone. You also hear them with an arm or a hand: [apá òsì|the left side], [ọwọ́ ọ̀tún|the right hand, the right side].'],
      blocks: [
        { h: 'Turn', body: [
          { lines: [['x:277d2fbe', 'Please turn to the left.'], ['Yà sí apá ọ̀tún tí o bá dé Òpópónà Ìṣẹ́ri.', 'Turn right when you get to Ìṣẹ́ri Street.'], ['Ẹ yà sí ọ̀tún ní Kájọlà.', 'Turn right at Kájọlà.', { src: B, note: 'To an older person.' }], ['Ẹ má yà rárá mọ́.', 'Don’t turn any more.', { src: B }]] },
          'So you can say *yà sí* or *yí sí*. Both mean “turn to”.',
        ] },
        { h: 'The street', pic: 'oneroad', body: [
          { lines: [['Títì ọwọ́ òsì ni.', 'It is the street on the left.', { src: Y }], ['Màmá rán mi kí n lọ ra ẹja díndín wá ní ìsọdá.', 'Mother sent me to buy fried fish across the road.'], ['x:3c9d3432', 'He pushed me aside to get past.']] },
          { words: [['òsì', 'left', { src: K }], ['ọ̀tún', 'right', { src: K }], ['títì', 'street', { src: K }], ['òpópónà', 'main street', { src: K }], ['oríta', 'crossroads', { src: K }], ['afárá', 'bridge', { src: K }]] },
        ] },
      ],
      home: 'Going home, your child is the one who decides. At every corner they say *òsì*, “left”, or *ọ̀tún*, “right”.',
      alone: 'Say left and right in Yorùbá at every turn on your next way.',
      play: [['okada', 'Left, right, and round the traffic: bring your passengers to the shop they want.', { words: ['aso_cloth', 'bata_shoe', 'fila_hat', 'buredi_bread'] }]],
      read: [['topics/?t=body&p=hand', 'Hand and arm', 'Where the words for left and right come from']], from: [S.slr, S.ybc, S.yym, S.wikt] },
    { id: 'lost', name: 'Somebody is lost', line: 'To lose the way, or a child in the crowd', pic: 'one-scared-child', lead: ['*Sọnù* is “to get lost”. People say it of a phone, of a child, and of somebody who has taken the wrong road.'],
      blocks: [
        { h: 'Lost on the way', body: [
          { lines: [['Oyíndà ti sọnù lọ́nà.', 'Oyíndà has got lost on the way.'], ['Kò yé mi o, ṣé Oshòdì lo wà?', 'I don’t understand. Are you at Oshòdì?', { src: F }], ['Gbàjarè! Wọ́n ń wá ọmọbìrin kékeré kan o.', 'Help! They are looking for a little girl.']] },
        ] },
        { h: 'Lost things', body: [
          { lines: [['Ẹ̀rọ ìbánisọ̀rọ̀ mi ti sọnù.', 'My phone is lost.'], ['Adébọ̀wálé sọ pé òun ò mọ̀ bí aṣọ òun ṣe sọnù.', 'Adébọ̀wálé says that he does not know how his clothes got lost.']] },
        ] },
      ],
      home: 'Practise with your child what to say if you lose each other: their name, your name, and *Mo ti sọnù*, “I am lost”.',
      alone: 'Imagine a call from a friend who cannot find your house. Name two things that stand near it.',
      read: [['yoruba/describing/#lost', 'Something is lost', 'To describe a bag or a child so that others can find them'], ['topics/?t=house&p=help', 'Help!', 'To call for help, and what to shout']], from: [S.slr] },
    { id: 'bus', name: 'Take the bus', line: 'Where it is going, what it costs, and where you get off', pic: 'one-sit-child', lead: ['At a large bus station the passengers wait until the bus is full, and only then does it leave. So first ask where it is going.'],
      blocks: [
        { h: 'Before you get in', body: [
          { lines: [['Ibo ni ọkọ̀ yí ń lọ?', 'Where is this bus going?'], ['Ṣé ọkọ̀ ti kún?', 'Is the bus full?', { src: P }], ['Ogún náírà ni owó ọkọ̀ o.', 'The fare is twenty naira.', { src: U, note: 'The price is from an old textbook. Today it is hundreds or thousands.' }], ['x:ba92e610', 'The passengers are waiting at the bus stop.']] },
        ] },
        { h: 'On the way', body: [
          { lines: [['Ọkọ̀ akérò ni mo wọ̀.', 'I took a passenger bus.'], ['Ó ti rẹ̀ wá sínú ọkọ̀ tí a wà, àti òwúrọ̀ ni ọkọ̀ náà ti ń wà wá kiri.', 'We are tired of sitting in this bus. It has been driving us around since this morning.'], ['Mo máa bọ́’lẹ̀ ní oríta-mẹ́rin yẹn o, ẹ jọ̀wọ́ ẹ rọra tẹná mọ́’kọ̀ o.', 'I’m getting off at that crossroads, so please brake gently.']] },
          { words: [['k:oko_vehicle', 'vehicle', { pic: null }], ['ọkọ̀ akérò', 'bus', { src: R }], ['ibùdókọ̀', 'bus stop', { src: U }], ['owó ọkọ̀', 'fare', { src: U }], ['awakọ̀', 'driver', { src: R }]] },
          '*Ọkọ̀* is every vehicle: a bus, a car, a train, a boat or a plane. The next word says which one.',
        ] },
      ],
      home: 'Put chairs in a row. Your child drives and calls out a town, and the passengers want to know what it costs.',
      alone: 'Practise the sentence for getting off until it comes quickly: *Mo máa bọ́’lẹ̀*, “I will get off”.',
      read: [[L + '#part-5', 'Take the bus', 'Fill a bus in Lagos, and watch the clock'], ['topics/?t=market&p=price', 'How much is it?', 'To understand the price']], from: [S.slr, S.uga] },
    { id: 'car', name: 'Cars, motorbikes and bicycles', line: 'Who has one, who is driving, and how', pic: 'newcar', lead: ['A car is *ọkọ̀ ayọ́kẹ́lẹ́*, and for short many people say [mọ́tò|car], from the English “motor”.'],
      blocks: [
        { h: 'Whose car is it?', body: [
          { lines: [['x:fd3c0c84', 'That car is mine.'], ['x:7c8ffafe', 'My father has a new car.'], ['Bàbá mi ní ọ̀la la máa lọ ra ọkọ̀ náà.', 'My father says we will go and buy the car tomorrow.'], ['Ọkọ̀ ayọ́kẹ́lẹ́ náà rẹwà púpọ̀.', 'The car is very beautiful.'], ['Ọ̀pọ̀lọpọ̀ ọkọ̀ bọ̀gìnì bọ̀gìnì ni mo rí lójú pópó nígbà ìrìn àjò náà.', 'On that journey I saw a lot of smart cars on the road.']] },
        ] },
        { h: 'How do you drive?', body: [
          { lines: [['Ẹ rọra sáré l’ójú ọ̀nà.', 'Drive carefully on the road.'], ['Wọn ò kọ́ ẹ bí wọ́n ṣe ń wa ọkọ̀ ni?', 'Did nobody teach you how to drive?'], ['x:87762c96', 'The driver is taking goods to the market.']] },
        ] },
        { h: 'On two wheels, and on rails', pic: 'bicycle', body: [
          { lines: [['x:87b32524', 'I have a new bicycle.'], ['x:9a166022', 'My father bought a new motorcycle last week.'], ['x:cab8793d', 'The train arrived at the station.']] },
          { words: ['w:keke', ['alùpùpù', 'motorcycle'], ['ọ̀kadà', 'motorcycle taxi', { src: K }], ['k:oko_ayokele_car', 'car', { pic: 'newcar' }], ['ọkọ̀ ojú irin', 'train'], ['ọkọ̀ òfurufú', 'aeroplane', { src: R, pic: 'plane' }]] },
        ] },
      ],
      home: 'At a red light, count with your child how many bicycles and how many motorcycles you can see: *kẹ̀kẹ́*, “bicycle”, *alùpùpù*, “motorcycle”.',
      alone: 'Say how you get to work or to school, with *Mo wọ ọkọ̀ akérò*, “I took the bus”, or *Mo ní kẹ̀kẹ́*, “I have a bicycle”.',
      play: [['race', 'You are on the motorbike yourself. Hear the word, and get behind the lorry that carries it.', { words: ['oja_market', 'moto_automobile', 'aso_cloth', 'bata_shoe', 'owo_money', 'fila_hat'] }]],
      from: [S.slr, S.wikt] },
    { id: 'traffic', name: 'Stuck in traffic', line: 'When nothing moves, and why you will be late', pic: 'one-yawn-dad', lead: ['Lagos is known for its traffic jams. *Súnkẹrẹ-fàkẹrẹ* is the word for it. It sounds as the cars move: a little push forward, and then you stand again.'],
      blocks: [
        { h: 'Nothing moves', body: [
          { lines: [['Súnkẹrẹ-fàkẹrẹ ọkọ̀ pọ̀ ní ọ̀nà Ìkòròdú.', 'There is a lot of slow traffic on Ìkòròdú Road.'], ['Awakọ̀ náà ti dí òpópónà.', 'The driver has blocked the street.'], ['Ọkọ̀ mẹ́ta ló takú sẹ́gbẹ̀ òpópónà.', 'Three cars have broken down at the side of the street.'], ['Ìjà náà bẹ́ sílẹ̀ nígbà tí awakọ̀ kọ̀ láti wa ọkọ̀ rẹ̀ kúrò lójúu pópó.', 'The fight broke out when the driver refused to move his car off the road.']] },
        ] },
        { h: 'You will be late', pic: 'clock', body: [
          { lines: [['Mo máa pẹ́ tí n kò bá ṣe kíákíá.', 'I’ll be late if I don’t hurry.', { src: U }], ['Ẹ ṣe kíákíá kí a má bàa pẹ́ dé.', 'Hurry, so that we do not get there late.'], ['Jọ̀wọ́ dúró dè mí.', 'Please wait for me.', { src: B }]] },
        ] },
        { h: 'The road is being mended', body: [
          { lines: [['Ìjọba ìbílẹ̀ ti ń tún àwọn ọ̀nà àdúgbò wa ṣe.', 'The local council is mending the roads in our neighbourhood.']] },
        ] },
      ],
      home: 'When you are stuck in traffic, take turns to say *Súnkẹrẹ-fàkẹrẹ*, “slow traffic”, once for every car that moves.',
      alone: 'Write the message that you would send from a traffic jam: *Jọ̀wọ́ dúró dè mí*, “Please wait for me”.',
      play: [['race', 'Here the traffic moves, and you can ride as fast as you dare.', { say: 'sentences', words: ['oja_market', 'aso_cloth', 'bata_shoe', 'owo_money'] }]],
      read: [[L + '#late', 'I am late', 'To warn somebody, and to say sorry when you arrive']], from: [S.slr, S.uga, S.ybc] },
    { id: 'breakdown', name: 'The car has broken down', line: 'A burst tyre, a hole in the road, and a mechanic', pic: 'broken', lead: ['*Bàjẹ́* is “to be spoiled” or “to be broken”. It does for food, for a door and for a car.'],
      blocks: [
        { h: 'What is wrong?', body: [
          { lines: [['Ọkọ̀ náà ti bàjẹ́.', 'The car has broken down.'], ['Táyà ọkọ̀ ayọ́kẹ́lẹ́ náà bẹ́.', 'The tyre of the car has burst.'], ['Gbà gbà gbà lọkọ̀ ń dún lóríi títì.', 'The car is rattling along the street.'], ['Lẹ́báa títì ni a ti rí atọ́kọ̀sẹ tí ń yẹ ọkọ̀ kan wò.', 'At the side of the street we saw a mechanic who was checking a car.']] },
        ] },
        { h: 'An accident', body: [
          { lines: [['Inú kòtò ni mọ́tò náà já sí.', 'The car fell into a hole.'], ['Tírélà náà ti dànù sí òpópónà Àpápá.', 'The lorry has overturned in Àpápá Street.'], ['Ìdí ọkọ̀ ni mo gbé ẹrù lọ ní àná nígbà tí ọkọ̀ gbá ajá àwọn màmá.', 'I was taking a load to the motor park yesterday when a vehicle hit Mama’s dog.']] },
          { words: [['táyà', 'tyre', { src: R }], ['atọ́kọ̀ṣe', 'mechanic', { src: R }], ['kòtò', 'hole', { src: R }]] },
        ] },
      ],
      home: 'A toy car has an accident. Your child calls for help and tells you what has happened to it.',
      alone: 'Listen to the sentence with *gbà gbà gbà*, “rattle, rattle”, and make the noise that your own car or bicycle makes.',
      play: [['callers', 'People call over the wall for a fire engine and other help. Listen, and bring it into the yard.', { day: 1 }]],
      read: [['topics/?t=body&p=ow', 'Ow!', 'When somebody is hurt']], from: [S.slr] },
    { id: 'towns', name: 'Towns and where you come from', line: 'Lagos, Ìbàdàn, Ọ̀yọ́, and the place that is yours', pic: 'house', lead: ['People who have lived in Lagos all their lives will still name another town when you ask where they are from. It is the town of their father’s family, and many go back there for the festivals.'],
      blocks: [
        { h: 'Where are you from?', body: [
          { lines: [['Ibo ni ìlú tí o ti wá?', 'Which town do you come from?'], ['Níbo lo ti wá?', 'Where do you come from?'], ['Láti ìlú Àjàṣẹ́ ni màmá ti wá.', 'Mother comes from the town of Àjàṣẹ́.'], ['Nígbà wo lo ń padà lọ sí ìlú yín ná?', 'When are you going back to your town?'], ['Tó bá di ọdún tó ń bọ̀, mo fẹ́ lọ ṣe ọdún Kérésì ní ìlú mi.', 'Next year I want to spend Christmas in my home town.']] },
        ] },
        { h: 'What is it like there?', pic: 'place-hills', body: [
          { lines: [['Ìlú ńlá ni Èkó.', 'Lagos is a big city.'], ['Òkè pọ̀ ní Ìsẹ́yìn ju Ọ̀yọ́ lọ.', 'There are more hills in Ìsẹ́yìn than in Ọ̀yọ́.'], ['Aṣọ àdìrẹ pọ̀ ní ìlú Abẹ́òkúta.', 'There is a lot of adìrẹ cloth in Abẹ́òkúta.', { note: 'Cloth that is dyed with indigo in patterns.' }], ['Ìdọ̀tí ti pọ̀ jù l’Ékòó.', 'There is too much rubbish in Lagos.']] },
          'Lagos is called *Èkó* in Yorùbá, and *l’Ékòó* is “in Lagos”.',
        ] },
        { h: 'Have you been there?', body: [
          { lines: [['Ǹjẹ́ ìwọ ti dé Ìdúmọ̀tà rí?', 'Have you ever been to Ìdúmọ̀tà?', { note: 'A part of Lagos with a famous market.' }], ['Mo ò tí ì dé Àbújá rí.', 'I have never been to Abuja.'], ['Ǹjẹ́ o ti dé olú ìlú orílẹ̀-èdè rẹ rí?', 'Have you ever been to the capital of your country?'], ['x:c0c11331', 'I went to Ìbàdàn last year.'], ['Lára ibi tí a dé ni ọ̀dọ̀ Aláàfin ìlú Ọ̀yọ́.', 'One of the places we visited was the home of the Aláàfin of Ọ̀yọ́.', { note: 'The Aláàfin is the king of Ọ̀yọ́.' }]] },
          '*Rí* at the end of such a question is “ever”, and after a “no” it is “never”.',
        ] },
      ],
      home: 'Show your child on a map where each grandparent comes from, and say it together: *Láti … ni … ti wá*, “… comes from …”.',
      alone: 'Say which towns you have been to, and one that you have never seen.',
      read: [['topics/?t=family&p=aboutyou', 'About you', 'The other questions that people ask'], ['topics/?t=family&p=king', 'The king', 'Crown, palace and the founder of a town']], from: [S.slr] },
    { id: 'journey', name: 'A journey', line: 'To pack, to travel, and what people wish you', pic: 'one-pack-child', lead: ['[ìrìn àjò|journey] begins with *ìrìn*, “walking”. Before you leave, older people say a prayer for the road.'],
      blocks: [
        { h: 'Before you leave', body: [
          { lines: [['Akíntúndé ti ṣètò gbogbo ìwé ìrìn àjò mi.', 'Akíntúndé has arranged all my travel papers.'], ['Mo gba ààyè ní ibi iṣẹ́ láti lè lọ fún ìrìn àjò náà.', 'I took leave from work so that I could go on that journey.'], ['Àpò ṣaka ni wọ́n kó gbogbo ẹrù wọn sí nígbà tí wọ́n lọ sí ìrìn àjò náà.', 'They packed all their things in sacks when they went on that journey.']] },
        ] },
        { h: 'On the road', pic: 'rain', body: [
          { lines: [['Ìrìn àjò láti Èkó sí Ìbàdàn tó wákàtí méjì ààbọ̀.', 'The journey from Lagos to Ìbàdàn takes two and a half hours.'], ['Òjò pa wá dé Ìbàdàn ni níjọ́ náà.', 'It rained on us all the way to Ìbàdàn that day.'], ['Ìrìn àjò ànà ò dẹrùn rárá, ẹnu gan kò lè ròyìn rẹ̀ tán.', 'Yesterday’s journey was not easy at all. I can’t even begin to tell you.'], ['Ilé ìtura tí a dé sí tóbi jọjọ, ìlú Ọ̀yọ́ ló wà.', 'The hotel where we stayed is very big. It is in the town of Ọ̀yọ́.']] },
        ] },
        { h: 'Good wishes and a saying', body: [
          { lines: [['A ò ní rìn ní ọjọ́ tí ebí ń pa ọ̀nà.', 'May we not travel on a day when the road is hungry.', { note: 'A hungry road is one on which people have accidents.' }], ['Ilé ò ní lé wa, ọ̀nà ò sì ní nà wá.', 'May home not drive us away, and may the road not beat us.'], ['Àjò ò le dùn bí ilé.', 'No journey is as sweet as home.']] },
          'To a prayer like the first two the others answer *Àṣẹ*, “May it be so”.',
        ] },
      ],
      home: 'Let your child pack a bag for a journey that you make up. For each thing they say why it has to come.',
      alone: 'Tell somebody about the worst journey of your life, and begin with *Ìrìn àjò náà ò dẹrùn rárá*, “The journey was not easy at all”.',
      read: [[L + '#part-4', 'How long does it take?', 'Hours on the road, and days until you leave']], from: [S.slr] },
    { id: 'arrive', name: 'Home again', line: 'Who has come back, and how to welcome them', pic: 'one-come-child', lead: ['Somebody who comes back is greeted with *Ẹ káàbọ̀*, “Welcome”. The word has [àbọ̀|coming back] in it.'],
      blocks: [
        { h: 'They are back', body: [
          { lines: [['Ó ti padà dé láti òkè òkun.', 'He has come back from overseas.', { note: '*Ó* can also be “she”.' }], ['Mo ṣèṣẹ̀ dé láti Kalifóníà ni.', 'I have just arrived from California.'], ['Àwọn Àńjọlá yóò dé láti Amẹ́ríkà láìpẹ́.', 'Àńjọlá and the others will soon arrive from America.'], ['x:94e4037d', 'We are happy that you have come back from your journey.']] },
        ] },
        { h: 'They were away', body: [
          { lines: [['Ìfẹ́ wá mi wá sílé ṣùgbọ́n mo ti lọ ìrìn àjò nígbà náà.', 'Ìfẹ́ came to see me at home, but by then I had gone on a journey.'], ['Bọ̀dá Táyé ti lọ sí Mecca ní ọdún tó kọjá.', 'Brother Táyé went to Mecca last year.'], ['Jẹ́ ka ṣeré lọ sí ìlú ọba.', 'Let us take a trip to England.', { note: '*Ìlú ọba* is “the king’s country”.' }]] },
          { words: [['òkè òkun', 'overseas', { src: R }], ['ìlú òyìnbó', 'abroad, the West', { src: R }], ['k:abo_arrival', 'coming back']] },
        ] },
      ],
      home: 'Whoever comes home is greeted by everybody at the door: *Ẹ káàbọ̀!*, “Welcome!”',
      alone: 'Say where you have just come from, with *Mo ṣèṣẹ̀ dé láti*, “I have just arrived from”.',
      read: [['yoruba/greetings/', 'Greetings', 'Welcome, goodbye, and a greeting for every moment']], from: [S.slr] },
  ],
  sources: { 'Ẹ rọra sáré lójú ọ̀nà': R, 'Ǹjẹ́ ìwọ ti dé Ìbàdàn rí?': M, 'Mi ò tíì dé Ìbàdàn rí': M, 'lẹ́gbẹ̀ẹ́ mi': M, 'Ẹ jọ̀wọ́, ẹ júwe ọ̀nà fún mi.': B, 'Ọ̀nà ibo ni … wà?': R, 'Mo ti sọnù': M, 'Mo wọ ọkọ̀ akérò': M, 'Láti … ni … ti wá': R, 'Ìrìn àjò náà ò dẹrùn rárá': M },
};
