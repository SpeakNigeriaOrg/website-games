// In the house: twenty parts in six groups, one activity for a class in each group, and a list of all the words. node tools/topics/world.mjs checks this file and turns it into house.json, which world.js shows.
// The order: what goes wrong in a house and cannot wait, then the door, the rooms, where things are, the work, errands, and the people next door.
// In the texts [Yorùbá|English] shows both, and *Yorùbá* stands alone because its English is beside it. Each form stands in the classes or the recordings, or its source is named.
// Left out on purpose until a speaker has given them: the house is on fire, I smell gas, I need the toilet, I am locked out, a polite request for quiet (plan/prototypes/home-practical.md).
const K = 'Wiktionary', Y = 'Yorùbá Yé Mi', G = 'Yoruba Online, University of Georgia, unit 13', I = 'Injongo, requests written by Yorùbá speakers', N = 'MENYO-20k', R = 'OpenSLR 86, in a recorded sentence', X = 'our recorded sentences', M = 'put together from recorded sentences';
const S = {
  wikt: ['Wiktionary', 'https://en.wiktionary.org/wiki/Category:Yoruba_lemmas'],
  yym: ['Yorùbá Yé Mi, University of Texas'],
  uga: ['Yoruba Online, University of Georgia, unit 13'],
  inj: ['Injongo, requests written by Yorùbá speakers', 'https://huggingface.co/datasets/masakhane/InjongoIntent'],
  men: ['MENYO-20k, translations by Yorùbá speakers', 'https://github.com/uds-lsv/menyo-20k_MT'],
  slr: ['OpenSLR 86, sentences read aloud by Yorùbá speakers (CC BY-SA 4.0). The English is ours', 'https://www.openslr.org/86/'],
};
const H = 'yoruba/at-home/', D = 'yoruba/doing/';
export default {
  name: 'In the house', kind: 'house',
  lead: ['You need some of these words today: the light has gone, a door is broken, or somebody has moved your keys. So the page begins with what goes wrong in a house. Then come the door, the rooms, the work and the neighbours.', 'If you speak no Yorùbá yet, learn one sentence first. *Ilẹ̀kùn ilé náà ti bàjẹ́* is “The door of the house is broken”. Change the beginning, and it is the chair, the fan or the phone.'],
  start: [
    ['Ilẹ̀kùn ilé náà ti bàjẹ́.', 'The door of the house is broken.'],
    ['Èyí ni ilé mi.', 'This is my house.'],
  ],
  groups: [
    { h: 'When something goes wrong', p: 'Each of these sentences tells somebody what has happened, so that they can help.', parts: ['light', 'water', 'broken', 'help'], teach: { h: 'They have taken the light', p: 'About 10 minutes, with the light switch of the classroom.', body: [
      { steps: ['Switch the light off and say *Wọ́n ti múná lọ!*, “They have taken the light!” Switch it on and say *Wọ́n ti múná dé!*, “They have brought the light back!”', 'Do it again. This time the children call out the sentence.', 'Now keep your hand on the switch and say one of the two sentences. The children close their eyes for *lọ*, “go”, and open them for *dé*, “arrive”.', 'A child takes over the switch and decides what happens. The class says it.'] },
    ] } },
    { h: 'At the door', p: 'A visitor says something before coming in, and somebody inside answers.', parts: ['door', 'visitor'], teach: { h: 'Who is at the door?', p: 'About 15 minutes. You need a door.', body: [
      { steps: ['Two children go outside and knock gently. They call *Ẹ kúulé!*, “Hello to everybody at home!”', 'Those inside ask one child to open: *Jọ̀wọ́, ṣí ilẹ̀kùn náà*, “Please, open the door”.', 'The visitors ask for somebody: *Ṣé ó wà nílé?*, “Is he at home?” The class answers *Rárá, kò sí nílé*, “No, he isn’t at home”, or lets them in.', 'Whoever comes in gets a chair, and then a drink of water. Two others go outside.'] },
    ] } },
    { h: 'From room to room', p: 'With “room”, *yàrá*, and “house”, *ilé*, you can name most of a building.', parts: ['rooms', 'sitting', 'bedroom', 'kitchen'], teach: { h: 'A house on the floor', p: 'About 15 minutes, with chalk or string.', body: [
      { steps: ['Draw four rooms on the floor: the kitchen, *ilé ìdáná*, the sitting room, *yàrá ìgbàlejò*, the bathroom, *balùwẹ̀*, and a bedroom with a *ibùsùn*, “bed”.', 'Call out a room. Everybody goes and stands in it.', 'Call out a thing: *ìkòkò*, “pot”, *ìrọ̀rí*, “pillow”, *ọṣẹ*, “soap”. Now they have to think where it belongs.', 'One child stands in a room and acts what people do there. The others say where they are.'] },
    ] } },
    { h: 'Where is it?', p: 'Somebody is always looking for something.', parts: ['find', 'bring'], teach: { h: 'Where are my shoes?', p: 'About 15 minutes.', body: [
      { steps: ['Hide one of your shoes before the lesson. Look for it and ask *Bàtà mi dà?*, “Where are my shoes?”', 'The children look with you. When they have found it, help them to say where it is: *lábẹ́ àga*, “under the chair”, or *lórí tábìlì*, “on the table”.', 'One child goes outside and the others hide a cup. The child comes back and asks *Ife mi dà?*, “Where is my cup?”', 'The class may only answer with a place. Then the next child goes outside.'] },
    ] } },
    { h: 'The work', p: 'In most houses the children help. These are the orders that they hear, and what they can say back.', parts: ['tidy', 'laundry', 'pests'], teach: { h: 'Who is doing it?', p: 'About 10 minutes, standing up.', body: [
      { steps: ['Act three jobs and say them: *gbá ilé*, “sweep the house”, *fọ aṣọ*, “wash clothes”, and *tẹ́ ibùsùn*, “make the bed”.', 'Say a job. Everybody acts it.', 'Say who does it: *Bàbá ń gbá ilé*, “Father is sweeping the house”. Now the children sweep as Father would. Go on with *Ìyá*, “Mother”.', 'A child acts a person and a job. The class says the whole sentence.'] },
    ] } },
    { h: 'Errands, rent and the neighbours', p: 'A house needs things from outside, and other people live close by.', parts: ['errand', 'lend', 'rent', 'neighbours', 'houses'] , teach: { h: 'Lend me your pen', p: 'About 10 minutes.', body: [
      { steps: ['Ask a child *Yá mi ní gègé ìkọ̀wé rẹ*, “Lend me your pen”. Take it, write one word, and give it back with *O ṣé!*, “Thank you!”', 'The children do the same in pairs.', 'Now everybody borrows something from three people and has to remember what belongs to whom.', 'They bring everything back. Whoever gets the wrong thing says *Rárá!*, “No!”'] },
    ] } },
  ],
  parts: [
    { id: 'light', name: 'The light has gone', line: 'Power cuts, the phone and the fan', pic: 'one-scared-child', lead: ['*Iná* is fire, and it is also the light and the electricity in the house. In Nigeria the power often goes off. People then say that “they” have taken the light. “They” are the power company.'],
      blocks: [
        { h: 'It goes and it comes back', body: [
          { lines: [['Wọ́n ti múná lọ.', 'They have taken the light.'], ['Wọ́n ti múná dé.', 'They have brought the light back.'], ['Wọ́n ti mú iná lọ kí n tó jí.', 'They had taken the light before I woke up.'], ['Iná ìjọba máa ń wà dáadáa ní agbègbè Ilémobọ́lá.', 'The government supply is usually good in the Ilémobọ́lá area.']] },
          'You can take both sentences apart. [mú|take] and [iná|light] grow together into *múná*. Then the light goes, [lọ|go], or arrives, [dé|arrive].',
        ] },
        { h: 'When it is dark', body: [
          { words: [['àbẹ́là', 'candle', { src: K, pic: 'candle' }], ['fìtílà', 'lamp', { src: K }], ['ìṣáná', 'matches', { src: K }], ['jẹnẹrétọ̀', 'generator', { src: K }], ['gílóòbù', 'light bulb', { src: K }], ['òpó iná', 'electricity pole', { src: R }]] },
          { lines: [['x:8e219a63', 'Father put out the lamp.'], ['Òpó iná náà ti wó lulẹ̀.', 'The electricity pole has fallen down.', { note: 'Stay away from it and tell a grown-up.' }]] },
        ] },
        { h: 'The phone and the fan', pic: 'phone', body: [
          { lines: [['Iná ti tán lórí ẹ̀rọ ìbánisọ̀rọ̀ mi.', 'The battery of my phone is flat.', { note: 'The light in it is finished.' }], ['Kò sí iná lórí ẹ̀rọ ìbánisọ̀rọ̀ mi.', 'There is no charge on my phone.'], ['Yọ ẹ̀rọ ìbánisọ̀rọ̀ kúrò nínú iná.', 'Unplug the phone.'], ['Ẹ yí fáànù náà sókè.', 'Turn up the fan.', { note: 'To an older person, or to several people.' }]] },
        ] },
      ],
      home: 'Whoever switches a light off this evening calls *Wọ́n ti múná lọ!*, “They have taken the light!” Whoever switches one on calls *Wọ́n ti múná dé!*, “They have brought the light back!”',
      alone: 'The next time your phone is flat, say *Iná ti tán*, “The light is finished”.',
      play: [['callers', 'People call over the wall for a fire, or want one put out. Listen, and make what they ask for.', { day: 1 }]],
      read: [['yoruba/at-home/#light', 'The light has gone', 'What you say when the lamp goes out'], [H + '#part-3', 'Father put out the lamp', 'How “kill” and “fire” make one word']], from: [S.slr, S.wikt] },
    { id: 'water', name: 'Water', line: 'Fetched, spilled and covered', pic: 'bucket', lead: ['In many houses the water comes from a well or in a bucket, and somebody has carried it home. So people notice when it is gone.'],
      blocks: [
        { h: 'Fetched water', body: [
          { lines: [['Ta ló gbé omi tí mo pọn?', 'Who took the water that I fetched?'], ['Mo ti gbé omi sí ẹ̀yìn ilẹ̀kùn.', 'I have put the water behind the door.'], ['x:b7c3a3fd', 'The child carried water on their head.'], ['Omi wà nínú garawa.', 'There is water in the bucket.']] },
          { words: ['w:garawa', ['korobá', 'bucket', { src: K, note: 'Another word for it.' }], ['kànga', 'well', { src: K }], ['omi ẹ̀rọ', 'tap water', { src: G, note: 'Water from a machine.' }]] },
        ] },
        { h: 'To drink', pic: 'one-drink-child', body: [
          { lines: [['x:c5bd4df9', 'Bring water for me.'], ['Lọ fi aṣọ bo omi mímu yẹn.', 'Go and cover that drinking water with a cloth.'], ['Lọ gbé omi inú ọ̀rá yẹn wá.', 'Go and bring that water in the bag.', { note: 'In Nigeria drinking water is sold in small plastic bags.' }], ['Pẹ̀lẹ́, mi ò ní omi.', 'Sorry, I don’t have any water.']] },
        ] },
        { h: 'On the floor', body: [
          { lines: [['Omi ti dànù.', 'The water has spilled.'], ['x:85967268', 'The child splashed water on the floor.'], ['x:c83b662e', 'Wipe up the water.']] },
        ] },
      ],
      home: 'At the table your child asks for water with *Mú omi wá fún mi*, “Bring water for me”. To you they say it with *Jọ̀wọ́*, “Please”.',
      alone: 'Fill a glass, and say where the water is: *Omi wà nínú ife*, “There is water in the cup”.',
      read: [[D + '#part-2', 'The child spilled water', 'What to wipe it up with, and where that stands in the sentence']], from: [S.slr, S.wikt, S.uga] },
    { id: 'broken', name: 'It is broken', line: 'Doors, chairs, the air conditioner, and who mends them', pic: 'chair', lead: ['One sentence is enough for nearly everything that breaks. Say what it is, and then [ti bàjẹ́|is broken].'],
      blocks: [
        { h: 'What is broken', body: [
          { lines: [['Ilẹ̀kùn ilé náà ti bàjẹ́.', 'The door of the house is broken.'], ['Ilẹ̀kùn yàrá Tádé ti bàjẹ́.', 'The door of Tádé’s room is broken.'], ['Ẹ̀rọ amúlétutù náà ti bàjẹ́.', 'The air conditioner is broken.'], ['Kọ́bọ́ọ̀dù rẹ̀ ti bàjẹ́.', 'Her cupboard is broken.']] },
          'When something has snapped or gone to pieces, people say so:',
          { lines: [['Ẹsẹ̀ àga náà ti kán.', 'The leg of the chair has snapped.'], ['Dígí tí a gbé sí balùwẹ̀ ti fọ́ ní àná.', 'The mirror that we put in the bathroom broke yesterday.'], ['x:ceade3a9', 'The plate broke into pieces.'], ['Ẹyin àtùpà náà ti fọ́.', 'The bulb of the lamp is broken.'], ['Àrá ló ya ògiri yí lulẹ̀.', 'It was lightning that broke this wall.']] },
        ] },
        { h: 'Somebody mends it', body: [
          { lines: [['Àwọn bíríkìlà ń tún ilé náà ṣe.', 'The bricklayers are repairing the house.'], ['x:49e3656e', 'The clock is working properly.']] },
          '[tún … ṣe|mend] goes round the thing: *tún ilé náà ṣe* is “repair the house”.',
          { words: [['gbẹ́nàgbẹ́nà', 'carpenter', { src: K }], ['bíríkìlà', 'bricklayer', { src: K }]] },
        ] },
        { h: 'Before it breaks', body: [
          { lines: [['x:2ad44fca', 'Don’t touch it, it may get damaged.']] },
        ] },
      ],
      home: 'Walk through the house together and look for three things that are broken. Say each one with *ti bàjẹ́*, “is broken”. Then decide which one you will mend.',
      alone: 'Say the sentence with five things that you can see: *Àga náà ti bàjẹ́*, “The chair is broken”. They don’t have to be broken.',
      play: [['okada', 'Passengers say whole sentences about beds, keys, clocks and mirrors. Catch the word, and stop at the right shop.', { words: ['ibusun_bed', 'kokoro_key', 'aago_clock', 'digi_mirror', 'ose_soap', 'abo_plate', 'sibi_spoon'] }]],
      read: [['yoruba/at-home/#broken', 'Something is broken', 'Tell the landlord or a workman']], from: [S.slr, S.wikt] },
    { id: 'help', name: 'Thieves, fire and a call for help', line: 'What to shout, and who comes', pic: 'firefighter', lead: ['The firefighter is called after the work: *panápaná* is somebody who puts out fires. These words are on one short page, so that you can find them quickly.'],
      blocks: [
        { h: 'Call somebody', body: [
          { lines: [['x:c7257e12', 'Please help me.'], ['x:3cf38c14', 'Please, come quickly.'], ['Ẹ gbà mí o!', 'Help! Save me!', { src: K, note: 'For real danger.' }], ['Gbàjarè! Wọ́n ń wá ọmọbìrin kékeré kan o.', 'Help! They are looking for a little girl.', { note: '*Gbàjarè* calls the whole street.' }]] },
          { words: [['olè', 'thief', { src: K }], ['ọlọ́pàá', 'police, police officer', { src: K }], 'w:panapana', ['èéfín', 'smoke', { src: K }]] },
        ] },
        { h: 'Afterwards', pic: 'fireengine', body: [
          { lines: [['x:89b73c05', 'The fire engine arrived quickly to put out the fire.'], ['x:c75741e1', 'We caught the thief.'], ['x:e2722033', 'Firefighters work to protect people.']] },
        ] },
      ],
      home: 'Agree with your child on two people near you whom they can call. Then practise *Jọ̀wọ́, tètè wá*, “Please, come quickly”.',
      alone: 'Say *Jọ̀wọ́, ràn mí lọ́wọ́*, “Please help me”, three times aloud. It is the sentence that you can’t look up when you need it.',
      play: [['callers', 'Build a fire engine, and use it when fires break out all over the yard.', { day: 2 }]],
      read: [['yoruba/at-home/#help', 'Calling for help', 'When people have to come at once'], ['topics/?t=body&p=help', 'Help!', 'What to call when somebody is hurt']], from: [S.slr, S.wikt] },
    { id: 'door', name: 'Doors, windows and keys', line: 'Open, shut, knock, and where the key is', pic: 'door', lead: ['To open is *ṣí*. For shutting there are two ways to say it: you can *tì*, “shut”, a door or a window, and you can *pa … dé*, “close” or “cover”, a window or a pot.'],
      blocks: [
        { h: 'Open and shut', body: [
          { lines: [['x:514156b0', 'Please, open the door.'], ['x:29a6a649', 'Please, open the window.'], ['Ṣí àwọn fèrèsé yẹn.', 'Open those windows.'], ['Ti ilẹ̀kùn kí o bá mi ní ojú ọ̀nà.', 'Shut the door and meet me on the road.'], ['Pa fèrèsé dé kí o bá mi ní ìsàlẹ̀.', 'Close the window and meet me downstairs.'], ['x:560582cc', 'The door is firmly shut.']] },
        ] },
        { h: 'Knock first', body: [
          { lines: [['Kan ilẹ̀kùn pẹ̀lú sùúrù.', 'Knock on the door gently.'], ['Kí ló dé ti ò kìí kan ilẹ̀kùn?', 'Why don’t you ever knock on the door?', { note: 'For a brother or a sister.' }]] },
        ] },
        { h: 'The key', pic: 'content/img/kokoro_key.webp', body: [
          { lines: [['x:09b8d3c4', 'My house key is on the table.'], ['Lọ gba kọ́kọ́rọ́ wá.', 'Go and get the key.'], ['Gàní ti mú kọ́kọ́rọ́ lọ.', 'Gàní has taken the key away.']] },
          { words: ['k:kokoro_key', 'w:ilekun', 'w:ferese', ['àgádágodo', 'padlock', { src: K }]] },
        ] },
      ],
      home: 'For one day nobody opens a door for anybody who doesn’t ask in Yorùbá: *Jọ̀wọ́, ṣí ilẹ̀kùn náà*, “Please, open the door”.',
      alone: 'When you leave the house, look at your key and say *kọ́kọ́rọ́*, “key”. All three syllables have the same high tone.',
      play: [['breeze', 'Somebody calls a sentence across the yard, and the wind takes one word away. Catch it.', { words: ['ile_home', 'yara_room', 'ibusun_bed', 'aga_chair', 'tabili_table', 'kokoro_key', 'ose_soap', 'abo_plate'] }]],
      read: [[H + '#part-1', 'Somebody is at the door', 'What people say from the door to the chair']], from: [S.slr, S.wikt] },
    { id: 'visitor', name: 'Visitors', line: 'Is anybody at home?', pic: 'one-wave-mum', lead: ['A visitor greets the whole house before coming in: *Ẹ kúulé!*, “Hello to everybody at home!” A guest in a Yorùbá house is soon offered a chair, and water to drink.'],
      blocks: [
        { h: 'Is he at home?', body: [
          { lines: [['w:kuule', 'Hello to everybody at home!'], ['x:9dcaf2b0', 'Is he at home? No, he isn’t at home.'], ['x:c23b8dfb', 'My father is at home.'], ['x:21ad628e', 'I am at home.'], ['Mi ò bá wọn ńlé.', 'I didn’t meet her at home.', { note: 'Said about one older person. *Wọn*, “them”, shows respect.' }], ['Padà wá ní ọ̀la jàre.', 'Do come back tomorrow.']] },
        ] },
        { h: 'Somebody comes in', body: [
          { lines: [['x:6bd1161f', 'A visitor came to our house.'], ['x:0d444f71', 'The owner of the house greeted the visitors.'], ['x:89d0495e', 'The visitor sat in the sitting room.'], ['x:058f2c13', 'Hospitality is important in Yorùbá culture.']] },
          { words: [['k:alejo_guest', 'visitor, guest'], 'k:yara_igbalejo_living_room'] },
          'The sitting room is the room for receiving visitors: [yàrá|room], [gbà|receive] and [àlejò|visitor] are all in *yàrá ìgbàlejò*.',
        ] },
        { h: 'Going home again', pic: 'one-wave-dad', body: [
          { lines: [['x:73b87b1d', 'Goodbye, greet everyone at home for me.'], ['Àjò ò le dùn bí ilé.', 'No journey is as sweet as home.']] },
        ] },
      ],
      home: 'The next time somebody in the family comes home, they have to call *Ẹ kúulé!* before anybody lets them in.',
      alone: 'Learn to say who is in: *Bàbá mi wà ní ilé*, “My father is at home”. Then change the person.',
      read: [['yoruba/meeting-people/#part-5', 'Asking for somebody', 'What you say when somebody else opens the door'], [H + '#part-1', 'Somebody is at the door', 'What people say from the door to the chair']], from: [S.slr] },
    { id: 'rooms', name: 'The rooms', line: 'Big, clean, upstairs, and who is in them', pic: 'house', lead: ['*Yàrá* is a room, and *ilé* is a house. Some rooms are called a house in Yorùbá: the kitchen is *ilé ìdáná*, the house for making fire.'],
      blocks: [
        { h: 'Their names', body: [
          { words: ['k:yara_room', 'k:yara_igbalejo_living_room', 'k:ile_idana_kitchen', 'k:baluwe_bathroom', ['ilé ìgbọ̀nsẹ̀', 'toilet', { src: Y }], ['àtẹ̀gùn', 'stairs', { src: K }], 'w:ogiri', ['ẹ̀yìnkùlé', 'back yard', { src: R }]] },
        ] },
        { h: 'What they are like', body: [
          { lines: [['x:763eacc0', 'My room is big.'], ['x:0625c53f', 'My room is very clean.'], ['Mo gbádùn yàrá tí mo wà.', 'I like the room that I am in.'], ['x:f7b3af1c', 'That house is very big.']] },
        ] },
        { h: 'Who is there', body: [
          { lines: [['Àwọn mélòó ló wà nínú yàrá yìí?', 'How many people are in this room?'], ['x:7767624c', 'The child went upstairs to his room.'], ['x:c909cec1', 'The children are playing under the stairs.'], ['x:c3379631', 'The children are feeding the chickens behind the house.'], ['x:557eb630', 'The old man sat in front of the house.']] },
        ] },
      ],
      home: 'Your child shows a teddy or a doll round the house and says the name of each room at its door.',
      alone: 'Put a small piece of paper with its Yorùbá name on the door of every room. Take one down when you no longer look at it.',
      play: [['callers', 'People want a house, a school and a kitchen. Build them out of two words.', { day: 5 }], ['race', 'Get behind the lorry that carries the thing you hear.', { words: ['ile_home', 'ikoko_pot', 'ibusun_bed', 'aga_chair', 'digi_mirror', 'ose_soap', 'abo_plate', 'sibi_spoon'] }]],
      read: [[H + '#part-4', 'Who lives there?', 'A nest, a beehive and a palace are houses too']], from: [S.slr, S.wikt, S.yym] },
    { id: 'sitting', name: 'The sitting room', line: 'Chairs, the television, the fan and the clock', pic: 'tv', lead: ['Here people sit together, and here visitors are received. There is nearly always a fan.'],
      blocks: [
        { h: 'What is in it', body: [
          { words: ['w:aga', 'w:tabili', 'w:tv', 'w:faanu', 'w:aago', 'w:foonu', ['asọ̀rọ̀mágbèsì', 'radio', { src: X, note: 'It speaks, and it waits for no answer.' }]] },
          { lines: [['Fáànù mẹ́ta ló wà nínú yàrá ìgbàlejò.', 'There are three fans in the sitting room.'], ['x:bcfe573d', 'The television is in the sitting room.']] },
        ] },
        { h: 'Sit down', pic: 'one-sit-child', body: [
          { lines: [['x:48d0c825', 'I sat on the chair.'], ['x:0199dff5', 'The child sat still on the chair.'], ['x:02c6d235', 'I sat on the floor.'], ['Gbé àpótí yẹn fún mi.', 'Bring me that stool.']] },
        ] },
        { h: 'Something new', body: [
          { lines: [['x:937e98c9', 'We bought a new television for our house.'], ['Mo fẹ́ràn aago yìí.', 'I like this clock.'], ['x:cc0a18a6', 'Father is talking on the phone.']] },
        ] },
      ],
      home: 'In the evening one of you says what is in the sitting room, and the others touch it: *àga*, “chair”, *tábìlì*, “table”, *aago*, “clock”.',
      alone: 'Sit down and say where you are sitting: *Mo jókòó lórí àga*, “I sat on the chair”.',
      from: [S.slr, S.wikt] },
    { id: 'bedroom', name: 'The bedroom', line: 'Pillows, blankets and a good night', pic: 'bed', lead: ['The place for sleeping is called just that: in [ibùsùn|bed] stands [sùn|sleep].'],
      blocks: [
        { h: 'The bed', body: [
          { lines: [['Lọ tẹ́ ibùsùn bàbá.', 'Go and make Father’s bed.'], ['x:b07dd0d0', 'Father placed the pillow on the bed.'], ['Aṣọ ìbora náà kò nípọn.', 'The blanket is not thick.'], ['Lọ mú aṣọ ìbora fún Adúnmáradán.', 'Go and bring a blanket for Adúnmáradán.']] },
          { words: ['k:ibusun_bed', 'k:irori_pillow', ['aṣọ ìbora', 'blanket', { src: R, note: 'The cloth for covering yourself.' }]] },
        ] },
        { h: 'Good night', pic: 'one-yawn-child', body: [
          { lines: [['Oorun ń kùn mí!', 'I am sleepy!'], ['x:beb2832a', 'Sleep well.'], ['Ó ti dùbúlẹ̀ sórí ibùsùn.', 'She has lain down on the bed.'], ['x:14db0d7c', 'The child slept lightly.']] },
        ] },
        { h: 'Under the bed', body: [
          { lines: [['x:95c7c037', 'My shoes are under the bed.'], ['x:28db1796', 'He put his shoes under the bed.'], ['Dáníẹ̀lì wọ bàtà dùbúlẹ̀.', 'Daniel wore his shoes to bed.']] },
        ] },
      ],
      home: 'Say *Sùn dáadáa*, “Sleep well”, to your child tonight. Your child says it to the toys.',
      alone: 'Make your bed tomorrow, and say what you are touching: *ibùsùn*, “bed”, *ìrọ̀rí*, “pillow”, *aṣọ ìbora*, “blanket”.',
      play: [['space-where', 'A bedroom to turn with a finger. A brother says where each thing belongs, and you put it there.', {}]],
      from: [S.slr] },
    { id: 'kitchen', name: 'The kitchen', line: 'Pots, plates, spoons and knives', pic: 'kitchen', lead: ['You will hear two words for it. [ilé ìdáná|kitchen] is the house for making fire, and *kíṣìnì* is the English word.'],
      blocks: [
        { h: 'What you need', body: [
          { words: ['k:ikoko_pot', 'k:abo_plate', 'k:awo_plate', 'k:sibi_spoon', 'k:obe_knife', 'k:ife_cup', 'w:firiji'] },
          { lines: [['x:a57f0451', 'Mummy is in the kitchen.'], ['Mú àwo wá!', 'Bring a plate!'], ['Ibo lẹ fi ọ̀bẹ sí?', 'Where did you put the knife?', { note: 'To an older person, or to several people.' }], ['x:af7b623a', 'Please, cover the pot.']] },
        ] },
        { h: 'On the fire', pic: 'pot', body: [
          { lines: [['Lọ wo ẹ̀wà tí mò ń sè nínú kíṣìnì.', 'Go and look at the beans that I am cooking in the kitchen.'], ['Ọbẹ̀ ẹ̀fọ́ náà ti yí dànù lórí iná.', 'The vegetable soup has spilled on the fire.'], ['x:fd59f124', 'The water is already hot.']] },
        ] },
        { h: 'After the meal', body: [
          { lines: [['Gbogbo abọ́ ló ti dọ̀tí.', 'All the bowls are dirty.'], ['Mú ṣíbí yẹn kúrò nílẹ̀.', 'Take that spoon off the floor.']] },
        ] },
      ],
      home: 'Your child lays the table, and you ask for one thing at a time: *Mú àwo wá!*, “Bring a plate!” Then change places.',
      alone: 'While you cook, name each thing when you pick it up: *ìkòkò*, “pot”, *ọ̀bẹ*, “knife”, *ṣíbí*, “spoon”.',
      play: [['space-kitchen', 'Father is cooking, and he asks for things. Pick up the right one, and take it where it goes.', {}]],
      read: [['topics/?t=food', 'Food and being hungry', 'The topic about cooking and eating']], from: [S.slr] },
    { id: 'find', name: 'Where is it?', line: 'On, under, in and behind', pic: 'one-puzzled-child', lead: ['There is a very short way to ask for something that has gone: the thing, and then *dà*. *Ife mi dà?* is “Where is my cup?”'],
      blocks: [
        { h: 'Ask', body: [
          { lines: [['Ife mi dà?', 'Where is my cup?'], ['Bàtà mi dà? Níbo lo kó wọn sí?', 'Where are my shoes? Where did you put them?'], ['Ìgbákọ tí mo fẹ́ lò dà?', 'Where is the serving spoon that I want to use?'], ['Ẹ̀rọ ìbánisọ̀rọ̀ mi ti sọnù.', 'My phone is lost.']] },
        ] },
        { h: 'On and under', pic: 'pos-on', body: [
          { lines: [['Ṣíbí wà lórí tábìlì.', 'The spoon is on the table.'], ['Ṣíbí wà lábẹ́ tábìlì.', 'The spoon is under the table.'], ['x:48164e64', 'The ball is under the chair.']] },
        ] },
        { h: 'In, behind and beside', body: [
          { lines: [['Abọ́ wà nínú korobá náà.', 'There is a bowl in the bucket.'], ['x:0697afee', 'The broom is behind the door.'], ['x:51f55bc5', 'The cup is beside the plate.']] },
        ] },
      ],
      home: 'When somebody is looking for something, they get an answer only if they ask with *dà*: *Bàtà mi dà?*, “Where are my shoes?”',
      alone: 'Look for five things in the room, and say where each is: *lórí*, “on”, *lábẹ́*, “under”, or *nínú*, “in”.',
      play: [['where', 'Somebody says where a thing is. Look there, and nowhere else.', {}]],
      read: [[H + '#part-5', 'Where is the book?', 'Hear from one letter whether it is there already'], ['topics/?t=where', 'Places and getting around', 'On, under and behind, and then the way through the town']], from: [S.slr] },
    { id: 'bring', name: 'Bring it here, put it there', line: 'Small orders that everybody gives', pic: 'one-give-child', lead: ['An order to bring something ends with *wá*, “come”: the thing has to come to you.'],
      blocks: [
        { h: 'Bring it', body: [
          { lines: [['x:52170e02', 'Bring your shoes.'], ['Mú ife wá!', 'Bring a cup!'], ['Bá mi gbé ìwé wá.', 'Bring me the book, please.', { note: '*Bá mi* makes a favour of it.' }], ['Lọ mú àtòrì wá lẹ́yìn ilẹ̀kùn.', 'Go and bring the stick from behind the door.']] },
        ] },
        { h: 'Put it away', body: [
          { lines: [['Mú aṣọ kúrò nílẹ̀.', 'Take the clothes off the floor.'], ['x:8028d52a', 'He placed the book on the table.'], ['x:c566c795', 'They carried the chair into the room.']] },
          'The two most useful ends of such a sentence are [wá|come, to here] and [kúrò nílẹ̀|off the floor].',
        ] },
      ],
      home: 'For ten minutes everybody gives orders in Yorùbá, and the children may order the grown-ups too. To you they say *Ẹ*: *Ẹ mú ife wá!*, “Bring a cup!”',
      alone: 'Say one order to yourself before you get up for something: *Mú ìwé wá!*, “Bring a book!”',
      play: [['errand', 'Grandma needs something from the house. Listen, and go and fetch it.', { words: ['digi_mirror', 'ose_soap', 'sibi_spoon'] }]],
      read: [[D + '#part-1', 'The first verb is for the hands', 'Shoes, a chair and books are not picked up with the same word']], from: [S.slr] },
    { id: 'tidy', name: 'Tidying up', line: 'The broom, the dustpan, and what is dirty', pic: 'one-sweep-child', lead: ['Two words tell you whether there is work to do: [dọ̀tí|be dirty] and [mọ́|be clean].'],
      blocks: [
        { h: 'Sweep', body: [
          { lines: [['Ẹ gbá ilé!', 'Sweep the house!'], ['x:b48a75a4', 'My mother is sweeping the house with a broom.'], ['Lọ gbá ilẹ̀ àárín ilé àti ti ẹ̀yìnkùlé.', 'Go and sweep inside the house and the back yard.'], ['Kẹ́ẹ tún ilé ṣe kí a tó dé.', 'Tidy the house before we get back.']] },
          { words: ['w:igbale', ['ìkólẹ̀', 'dustpan', { src: K }], ['pàǹtí', 'rubbish', { src: K }]] },
          { lines: [['Ẹ̀yìn ilẹ̀kùn ni a máa ń kó ìgbálẹ̀ àti ìkólẹ̀ sí.', 'We keep the broom and the dustpan behind the door.']] },
        ] },
        { h: 'Is it clean?', body: [
          { lines: [['Ilé náà mọ́!', 'The house is clean!'], ['Dígí náà tóbi ó sì mọ́.', 'The mirror is big, and it is clean.'], ['Mo ti nù ú.', 'I have wiped it.'], ['Gọ́tà náà ń rùn.', 'The gutter stinks.']] },
        ] },
      ],
      home: 'Each of you takes one job for five minutes. Whoever has finished calls *Ilé náà mọ́!*, “The house is clean!”, and the others go and look.',
      alone: 'Before you wash something, say *Ó dọ̀tí*, “It is dirty”. Afterwards say *Ó mọ́*, “It is clean”.',
      play: [['climb', 'The goat climbs when you know the word. All the words are from the house.', { words: ['ibusun_bed', 'aga_chair', 'digi_mirror', 'ose_soap', 'sibi_spoon', 'kokoro_key'] }]],
      read: [[H + '#part-3', 'A day’s work in the house', 'The broom and the lamp']], from: [S.slr, S.wikt] },
    { id: 'laundry', name: 'Washing clothes', line: 'Dirty, wet, clean, and out of the rain', pic: 'one-wash-child', lead: ['“Wash clothes” is *fọ aṣọ*. People say the two words so quickly that they become one: *fọṣọ*.'],
      blocks: [
        { h: 'Washing', body: [
          { lines: [['x:dc7d1ecc', 'The cloth is dirty.'], ['Ẹ jẹ́ ká lọ fọṣọ wa kó bàa lè mọ́.', 'Let us go and wash our clothes, so that they will be clean.'], ['x:7ea40986', 'The children are washing their clothes.'], ['Aṣọ náà mọ́!', 'The cloth is clean!']] },
          { words: ['k:ose_soap', 'w:garawa'] },
        ] },
        { h: 'Drying', pic: 'rain', body: [
          { lines: [['Ta ló gbé aṣọ tútù sí ibí?', 'Who put wet clothes here?'], ['Ẹ ò ká aṣọ wọ’lé kí òjò tó bẹ̀rẹ̀.', 'You didn’t bring the clothes in before the rain started.', { note: 'To several people, or to an older person.' }]] },
        ] },
      ],
      home: 'When you sort the washing, your child says for each thing whether it is *dọ̀tí*, “dirty”, or *mọ́*, “clean”.',
      alone: 'On washing day say what you are doing: *Mò ń fọ aṣọ*, “I am washing clothes”.',
      play: [['okada', 'Passengers need clothes, shoes, soap and more. Hear the word, and stop at the right shop.', { words: ['aso_cloth', 'sokoto_pants', 'bata_shoe', 'fila_hat', 'ose_soap', 'digi_mirror', 'aago_clock'] }]],
      read: [['topics/?t=market', 'Clothes and the market', 'The topic about what you wear']], from: [S.slr] },
    { id: 'pests', name: 'Rats, mosquitoes and bedbugs', line: 'Who else lives in the house', pic: 'bushrat', lead: ['Nobody invited them, but every house has some. Mosquitoes matter most, because they can carry malaria.'],
      blocks: [
        { h: 'Mosquitoes and bugs', body: [
          { lines: [['Ti fèrèsé náà kí ẹ̀fọn má bàa wọlé.', 'Close the window, so that mosquitoes don’t come in.', { src: R }], ['Ìdun wà lórí ibùsùn Gbénga.', 'There are bedbugs on Gbénga’s bed.']] },
          { words: [['ẹ̀fọn', 'mosquito', { src: K }], ['ìdun', 'bedbug', { src: R }], ['aáyán', 'cockroach', { src: K }], ['èèrà', 'ant', { src: K }], ['ikán', 'termite', { src: K }], ['k:esinsin_fly', 'housefly']] },
          'The little words [kí … má bàa|so that … not] give the reason for many rules in a house.',
        ] },
        { h: 'Rats', body: [
          { lines: [['Èkúté náà ti jẹ gbogbo ẹja inú ìṣasùn.', 'The rat has eaten all the fish in the pot.'], ['Ológbò náà ń lé eku kiri nínú ilé.', 'The cat is chasing a mouse around the house.'], ['x:a72f1951', 'I have killed the rat.']] },
        ] },
      ],
      home: 'In the evening your child may give the order: *Ti fèrèsé!*, “Close the window!” Ask why, and let them say *ẹ̀fọn*, “mosquito”.',
      alone: 'Learn *ẹ̀fọn*, “mosquito”, first. You will need it on your first evening in Nigeria.',
      read: [['topics/?t=animals', 'Animals', 'The topic about all the others']], from: [S.slr, S.wikt] },
    { id: 'errand', name: 'Going on an errand', line: 'Phone credit, fried fish and a star apple', pic: 'one-run-child', lead: ['In a Yorùbá family children are sent for things all day long. To send somebody is *rán*, and the errand is *iṣẹ́*, which is also the word for work.'],
      blocks: [
        { h: 'Somebody is sent', body: [
          { lines: [['Mo fẹ́ rán ọmọ méjì níṣẹ́.', 'I want to send two children on an errand.'], ['Lọ bá mi ra owó sí orí ẹ̀rọ ìbánisọ̀rọ̀ mi.', 'Go and buy credit for my phone.', { src: R }], ['Màmá rán mi kí n lọ ra ẹja díndín wá ní ìsọdá.', 'Mother sent me to buy fried fish across the road.', { src: R }], ['Ra àgbálùmọ̀ fún mi tí o bá ń bọ̀.', 'Buy me a star apple on your way here.', { note: 'The star apple, *àgbálùmọ̀*, is a sweet and sour orange fruit.' }], ['Ṣé kí n wá gba kiní yẹn ni?', 'Shall I come and collect that thing?']] },
        ] },
        { h: 'I can’t, or I need more time', body: [
          { lines: [['Ó ti tóbi jù, mi ò lè gbé e.', 'It is too big, I can’t lift it.'], ['Mi ò lè bá ẹ ṣé, má bínú.', 'I can’t do it for you, don’t be angry.', { note: 'To a friend, or to somebody younger.' }], ['Ẹ fún mi ní àsìkò díẹ̀ sí i.', 'Give me a little more time.'], ['Ẹ ṣe kíákíá kí a má bàa pẹ́ dé.', 'Hurry, so that we don’t get there late.'], ['Màá máa dúró dè ẹ́ ní ẹ̀bá ọ̀nà.', 'I will be waiting for you by the road.']] },
        ] },
        { h: 'On the way and back', body: [
          { lines: [['Ọṣẹ ni mo lọ rà.', 'Soap is what I went to buy.'], ['Mi ò bá wọn ńlé.', 'I didn’t meet her at home.'], ['x:e5e8300a', 'Father arrived home at night.']] },
        ] },
      ],
      home: 'Send your child to another room for one thing, and say it only once. When they come back, they tell you what they brought.',
      alone: 'Before you go to the shop, say what you are going for: *Mo fẹ́ ra ọṣẹ*, “I want to buy soap”.',
      play: [['okada', 'You are the one on the road. A passenger names a thing, and you stop where it is sold.', { words: ['ose_soap', 'buredi_bread', 'osan_orange', 'ibepe_papaya', 'bata_shoe', 'fila_hat', 'kokoro_key'] }]],
      read: [['yoruba/doing/#part-8', 'I can’t, and I’m late', 'How to say no kindly, and what to call when you are late'], [D + '#part-3', 'The verb in the middle', 'Go and buy, go and pick, go and collect']], from: [S.slr] },
    { id: 'lend', name: 'Lend it and give it back', line: 'A pen, a phone, and money until the end of the month', pic: 'one-give-friend', lead: ['*Yá* is “lend”, and it is also “borrow”. The rest of the sentence tells you which way the thing goes.'],
      blocks: [
        { h: 'Borrow', body: [
          { lines: [['Yá mi ní gègé ìkọ̀wé rẹ.', 'Lend me your pen.'], ['Ṣé o lè yá mi lówó títí di ìparí oṣù?', 'Can you lend me money until the end of the month?'], ['Ọ̀dọ̀ Ṣẹ̀fíù ni mo ti yá ẹ̀rọ ìbánisọ̀rọ̀ náà.', 'It was from Ṣẹ̀fíù that I borrowed the phone.']] },
          'With *yá mi*, “lend me”, it comes to you. With *ọ̀dọ̀ Ṣẹ̀fíù*, “from Ṣẹ̀fíù”, you say whose it was.',
        ] },
        { h: 'Give it back', body: [
          { lines: [['A fẹ́ lọ dá aṣọ náà padà sí ilé aránṣọ.', 'We want to take the cloth back to the tailor’s.'], ['Dá ṣúgà náà padà sí ibi tó o ti gbé e.', 'Put the sugar back where you got it.'], ['Túndé jẹ mí ní ẹgbẹ̀rún mẹ́wàá náírà.', 'Túndé owes me ten thousand naira.', { note: '*Jẹ*, “eat”, is also “owe”.' }]] },
          '[dá … padà|return] goes round the thing, just as *tún … ṣe*, “mend”, does.',
          { words: [['gbèsè', 'debt', { src: K }]] },
        ] },
      ],
      home: 'Borrow something from your child: *Yá mi ní gègé ìkọ̀wé rẹ*, “Lend me your pen”. Forget to give it back, and see whether they ask for it.',
      alone: 'Think of something that you have borrowed, and say from whom: *Ọ̀dọ̀* and the name.',
      read: [['yoruba/doing/#part-7', 'Lend it, and give it back', 'You have a form to fill in, and no pen']], from: [S.slr, S.wikt] },
    { id: 'rent', name: 'Renting a house', line: 'The landlord, the rent, and what to ask', pic: 'movehouse', lead: ['The landlord is *onílé*, the one who has the house. Before you take a room, ask about light and water.'],
      blocks: [
        { h: 'Before you take it', body: [
          { lines: [['Báwo ni yàrá náà ṣe fẹ̀ tó?', 'How big is the room?', { src: G }], ['Ó ní iná. Ó ní omi ẹ̀rọ.', 'It has electricity. It has tap water.', { src: G }], ['A máa lọ gba ilé sí Àkóbọ̀.', 'We are going to take a house in Àkóbọ̀.', { note: 'Àkóbọ̀ is a part of Ìbàdàn.' }]] },
          { words: [['fúláàtì', 'flat', { src: Y }], ['ilé pẹ̀tẹ́ẹ̀sì', 'house with an upstairs', { src: G }], ['w:isile', 'moving house']] },
        ] },
        { h: 'The rent', body: [
          { lines: [['A ti sanwó tí wọ́n ní ká san.', 'We have paid the money that they told us to pay.'], ['Èló ni gbèsè owó ilé mi ṣẹ́kù?', 'How much rent do I still owe?', { src: I }]] },
          { words: [['onílé', 'landlord, owner of the house', { src: K }], ['ayálégbé', 'tenant', { src: K, note: 'Somebody who borrows a house to live in.' }], ['owó ilé', 'rent', { src: N, note: 'The money of the house.' }]] },
        ] },
      ],
      home: 'Play landlord: your child shows you the smallest room in the house, and you ask *Báwo ni yàrá náà ṣe fẹ̀ tó?*, “How big is the room?”',
      alone: 'Describe the place where you live in two sentences: *Ó ní iná*, “It has electricity”, and *Yàrá mi tóbi*, “My room is big”.',
      from: [S.uga, S.slr, S.wikt, S.inj, S.men, S.yym] },
    { id: 'neighbours', name: 'The neighbours', line: 'Noise, quiet, and whose house it is', pic: 'one-angry-grandma', lead: ['The neighbourhood is *àdúgbò*, and a neighbour is *aládùúgbò*, somebody who belongs to it.'],
      blocks: [
        { h: 'Noise', body: [
          { lines: [['Ariwo yín ti pọ̀ jù.', 'You are making too much noise.', { note: 'This is a complaint. Say it to children, and not to the landlord.' }], ['Àdúgbò náà máa ń dákẹ́ rọ́rọ́.', 'The neighbourhood is always very quiet.']] },
          { words: [['àdúgbò', 'neighbourhood', { src: G }], ['aládùúgbò', 'neighbour', { src: K }], ['ariwo', 'noise', { src: K }]] },
        ] },
        { h: 'Whose house is it?', pic: 'house', body: [
          { lines: [['x:524a5451', 'This is my house.'], ['Agége ni ilé àwọn Ọlámilékan wà.', 'Ọlámilékan’s house is in Agége.', { note: 'Agége is a part of Lagos.' }], ['Mò ń lọ sí ilé Ìyá Ṣọlá.', 'I am going to Ṣọlá’s mother’s house.'], ['x:6a065ec5', 'The car is parked in front of the house.']] },
        ] },
      ],
      home: 'When it gets too loud, somebody calls *Ariwo yín ti pọ̀ jù!*, “You are making too much noise!”',
      alone: 'Say where you live: *ni ilé mi wà*, “is where my house is”, with the name of your town in front.',
      from: [S.slr, S.uga, S.wikt] },
    { id: 'houses', name: 'Houses for everything', line: 'School, hospital, bank and restaurant', pic: 'content/img/ile_home.webp', lead: ['Put a word after *ilé*, “house”, and you can say what a building is for. With one word that you know, you can then read many signs in a Nigerian town.'],
      blocks: [
        { h: 'In the town', body: [
          { words: ['w:ileiwe', ['ilé ìwòsàn', 'hospital', { src: K, note: 'The house of healing.' }], ['ilé ìjọ́sìn', 'house of worship', { src: R }], ['ilé oúnjẹ', 'restaurant', { src: 'the lesson House and home', note: 'The house of food.' }], ['ilé ìfowópamọ́', 'bank', { src: K, note: 'The house for keeping money.' }]] },
        ] },
        { h: 'In Ìbàdàn', body: [
          { lines: [['Ṣé o ti rí ilé kòkó ní Ìbàdàn rí?', 'Have you ever seen Cocoa House in Ìbàdàn?', { note: 'A tower of 26 floors, built with money from cocoa and opened in 1965.' }]] },
        ] },
      ],
      home: 'On the way through the town, take turns with *ilé*: somebody points at a building, and the others say whose or what house it is.',
      alone: 'Guess what this is before you look: *ilé ẹyẹ*, the house of a bird. It is a nest.',
      play: [['callers', 'People want a house, a school and a kitchen. Build them out of two words.', { day: 5 }]],
      read: [[H + '#part-4', 'Who lives there?', 'A nest, a beehive and a palace are houses too']], from: [S.wikt, S.slr] },
  ],
  sources: { 'Omi wà nínú ife': M, 'tún … ṣe': R, 'Àga náà ti bàjẹ́': M, 'pa … dé': X, 'Ẹ mú ife wá!': M, 'Ó mọ́': M, 'Mò ń fọ aṣọ': M, 'kí … má bàa': R, 'dá … padà': R, 'ni ilé mi wà': M, 'ilé ẹyẹ': 'the lesson House and home' },
};
