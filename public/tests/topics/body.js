// The body: nineteen parts in seven groups, one activity for a class in each group, and a list of all the words. node tools/topics/world.mjs checks this file and turns it into body.json, which world.js shows.
// The order: the names, then what somebody needs them for most, which is being ill, hurt or at the doctor's; then every day, babies and old age; and last the words and sayings that are made from the body.
// In the texts [Yorùbá|English] shows both, and *Yorùbá* stands alone because its English is beside it. Each form stands in the classes or the recordings, or its source is named.
// Left out on purpose until somebody who knows has read it: how much medicine to take, signs of danger in a small child, the word for measles, allergies (plan/prototypes/body-practical.md).
const L = 'the lesson The body in Yorùbá', K = 'Wiktionary', R = 'OpenSLR 86, recorded sentence', B = 'JW300 corpus', Y = 'Yorùbá Yé Mi, chapter 8', G = 'Yoruba Online, University of Georgia, unit 18', U = 'University of Wisconsin, pain and illness', O = 'Owomoyela, Yoruba Proverbs', M = 'put together from recorded sentences';
const S = {
  wikt: ['Wiktionary', 'https://en.wiktionary.org/wiki/Category:yo:Body_parts'],
  yym: ['Yorùbá Yé Mi, University of Texas, chapter 8'],
  uga: ['Yoruba Online, University of Georgia, unit 18'],
  wis: ['University of Wisconsin, pages on pain and illness'],
  row: ['E. C. Rowlands, Teach Yourself Yoruba, 1969'],
  prov: ['Oyekan Owomoyela, Yoruba Proverbs', 'https://yoruba.unl.edu'],
  slr: ['OpenSLR 86, sentences read aloud by Yorùbá speakers (CC BY-SA 4.0). The English is ours', 'https://www.openslr.org/86/'],
};
const H = 'yoruba/body/';
export default {
  name: 'The body',
  lead: ['You need these words most when something is wrong: a child falls, your head hurts, or you stand in a pharmacy and have to say what you came for. So after the names of the parts come illness, accidents, the doctor and medicine.', 'If you speak no Yorùbá yet, learn one sentence first. *Orúnkún mi ń dùn mí* is “My knee hurts”. Change the first word, and it is your shoulder, your ear or your tooth.'],
  start: [
    ['Orúnkún mi ń dùn mí.', 'My knee hurts.'],
    ['Jọ̀wọ́, ràn mí lọ́wọ́.', 'Please, help me.'],
  ],
  groups: [
    { h: 'The names', p: 'Learn these on yourself: touch the part and say its name.', parts: ['head', 'hand', 'leg', 'middle'], teach: { h: 'Put your hand on it', p: 'About 10 minutes, standing up. The sentence is *Fọwọ́ sórí*, “Put your hand on”, and then a part of the body.', body: [
      { steps: ['Say *Fọwọ́ sórí orí!*, “Put your hand on your head!”, and do it. The children do it with you. Go on with *imú*, “nose”, *etí*, “ear”, *èjìká*, “shoulder”, and *orúnkún*, “knee”.', 'Now say the sentence and keep your own hands down. The children have only the words to go by.', 'Say one thing and touch another: say *imú* and touch your ear. Whoever follows your hand and not your voice helps you call.', 'A child takes over and calls the next five.'] },
    ] } },
    { h: 'When you are ill', p: 'In Yorùbá an illness does something to you. The fever, the cough or the painful knee comes first in the sentence, and *mi* or *mí*, “me”, comes at the end.', parts: ['hurts', 'ill', 'since'], teach: { h: 'What is the matter?', p: 'About 15 minutes. The question for a friend or a child is *Kí ló ń ṣe ẹ́?*, “What is the matter with you?”', body: [
      { steps: ['Practise three answers with the hand on the place: *Orí ń fọ́ mi*, “I have a headache”, *Inú ń run mí*, “I have a stomach ache”, and *Orúnkún mi ń dùn mí*, “My knee hurts”.', 'One child comes in and only acts. The class asks *Kí ló ń ṣe ẹ́?*', 'The child answers with the whole sentence. Everybody says *Pẹ̀lẹ́!*, “Sorry!”', 'The next child may choose another part: the same sentence works with *eyín*, “tooth”, *etí*, “ear”, and *ẹsẹ̀*, “leg”.', 'At the end, ask who was ill with what. The class has to remember.'] },
    ] } },
    { h: 'An accident', p: 'When somebody is hurt, there is no time to look up a word. Say these aloud a few times while everything is fine.', parts: ['ow', 'help'], teach: { h: 'Somebody fell', p: 'About 10 minutes, with a cloth for a bandage.', body: [
      { steps: ['One child pretends to fall and says *Mo ṣubú. Orúnkún mi ń dùn mí*, “I fell down. My knee hurts”.', 'Another child comes and says *Pẹ̀lẹ́!*, “Sorry!”, and ties the cloth round the knee.', 'The one who fell says *O ṣé!*, “Thank you!”', 'Change places. This time it is the shoulder, *èjìká*. The helper has to listen, because the bandage must go where it hurts.'] },
    ] } },
    { h: 'The doctor and the medicine', p: 'These pages teach you the words. What to take, and how much, is for the doctor or the pharmacist to say.', parts: ['doctor', 'medicine'], teach: { h: 'At the pharmacy', p: 'About 15 minutes. Put some empty boxes on a table.', body: [
      { steps: ['One child is the pharmacist, *apòògùn*. The others stand in line.', 'The first customer says *Mo fẹ́ ra oògùn*, “I want to buy medicine”.', 'The pharmacist asks *Kí ló ń ṣe ẹ́?*, “What is the matter with you?”', 'The customer says what hurts. The pharmacist touches the same place on their own body, to show that they understood, and gives a box.', 'After four customers, somebody else is the pharmacist.'] },
    ] } },
    { h: 'Every day', p: 'Some of this happens every morning, and the question about the toilet you will need in every house you visit.', parts: ['wash', 'toilet', 'hair'], teach: { h: 'The morning in the right order', p: 'About 10 minutes.', body: [
      { steps: ['Act three things and say them: *Mo wẹ̀*, “I bathed”, *Mo fọ eyín mi*, “I brushed my teeth”, and *Mo ya irun mi*, “I combed my hair”.', 'The children say each sentence and act it with you.', 'Now act without a word. The class says what you did.', 'In pairs, one child acts the three in an order of their own. The other says all three sentences in that order.'] },
    ] } },
    { h: 'From the baby to Grandma', p: 'The body changes, and so do the words: for a child who is on the way, for the first tooth, and for eyes that don’t see so well any more.', parts: ['baby', 'eyes', 'looks'], teach: { h: 'Whose tooth is it?', p: 'About 10 minutes.', body: [
      { steps: ['Say *Ọmọ mi ní eyín kan*, “My child has one tooth”, and show one finger at your mouth.', 'Ask who in the family has one tooth, who has many, and who has none any more. The children answer with *ọmọ ọwọ́*, “baby”, or the name of somebody in the family.', 'Each child draws a face from their family. The drawing has to show one thing about it: a beard, *irùngbọ̀n*, a gap in the teeth, *èjí*, or glasses.', 'They show it and say who it is. The others touch that part of their own face and name it.'] },
    ] } },
    { h: 'What is made from the body', p: 'Many Yorùbá words have a part of the body in them, and many sayings too.', parts: ['inside', 'sayings'], teach: { h: 'Who is in this word?', p: 'About 10 minutes. Write these words on the board: *fọyín*, “brush your teeth”; *ọmọ ọwọ́*, “baby”; *lórí*, “on”; *ojú ọ̀nà*, “road”.', body: [
      { steps: ['Say the first word slowly. The children touch the part of the body that they hear in it: *eyín*, “tooth”.', 'Do the same with the others. They will find *ọwọ́*, “hand”, *orí*, “head”, and *ojú*, “eye, face”.', 'Ask why a baby is the child of the hand. Take every idea that the children have.', 'Each child chooses one of the words and draws both things in one picture: what it means, and the part that is in it.'] },
    ] } },
  ],
  end: [
    { h: 'The whole lesson', p: 'The lesson shows a child that you can touch, and what each part of the body gives to other words.', read: [[H, 'The body in Yorùbá', 'One part at a time'], ['yoruba/feelings/', 'Feelings in Yorùbá', 'Hunger, cold and fear also do something to you']] },
  ],
  parts: [
    { id: 'head', name: 'Head and face', line: 'Eyes, ears, nose and mouth, and how many you have', pic: 'one-near-head', lead: ['One word here does two jobs. [ojú|eye, face] is the eye and also the whole face. The rest of the sentence tells you which one somebody means.'],
      blocks: [
        { body: [{ words: ['k:ori_head', 'k:irun_hair', ['k:oju_eye', 'eye, face'], 'k:eti_ear', 'k:imu_nose', 'k:enu_mouth', 'k:ete_lip', ['k:eyin_tooth', 'tooth, teeth'], 'k:ahon_tongue', ['ẹ̀rẹ̀kẹ́', 'cheek', { src: L }], ['àgbọ̀n', 'chin', { src: L }], 'k:orun_neck'] }] },
        { h: 'How many?', body: [
          { lines: [['Ojú mélòó lo ní?', 'How many eyes do you have?'], ['Mo ní ojú méjì.', 'I have two eyes.'], ['Mo ní imú kan.', 'I have one nose.'], ['Erin ní etí ńlá.', 'Elephants have big ears.', { pic: 'elephant' }]] },
          'The number comes after the word, and the word itself stays the same: *ojú kan*, “one eye”, *ojú méjì*, “two eyes”.',
        ] },
        { h: 'Don’t mix these up', body: [
          'Three pairs differ only in how the voice moves. When you hear the sentence, you will seldom be in doubt.',
          { words: [['k:orun_neck', 'neck'], ['ọ̀run', 'sky, heaven', { src: L }], ['k:eyin_tooth', 'tooth'], ['ẹyin', 'egg'], ['àgbọ̀n', 'chin', { src: L }], ['àgbọn', 'coconut']] },
        ] },
      ],
      home: 'In the bath or at the mirror, say *Fọwọ́ sórí imú!*, “Put your hand on your nose!”, and go round the whole face. Then the child tells you where your hand has to go.',
      alone: 'Look in the mirror and name what you see from the top down: *orí*, *irun*, *ojú*, *imú*, *ẹnu*, *àgbọ̀n*.',
      play: [['parrot', 'Is that really a nose, or is the parrot being silly?', { words: ['ori_head', 'eti_ear', 'imu_nose', 'enu_mouth', 'oju_eye', 'eyin_tooth'] }], ['race', 'The parts of the face are painted on the lorries. Catch the one you hear.', { words: ['ori_head', 'eti_ear', 'ete_lip', 'eyin_tooth'] }]],
      read: [[H + '#names', 'All the names', 'Every part of the body in one list']], from: [S.wikt] },
    { id: 'hand', name: 'Arms and hands', line: 'From the shoulder to the nails, and left and right', pic: 'one-near-elbow', lead: ['Yorùbá names some parts with the help of others. The wrist is *ọrùn ọwọ́*, the neck of the hand.'],
      blocks: [
        { body: [{ words: ['k:ejika_shoulder', ['apá', 'arm', { src: L }], ['ìgúnpá', 'elbow', { src: L, pic: 'one-near-elbow' }], ['ọrùn ọwọ́', 'wrist', { src: L }], 'k:owo_hand', ['k:atelewo_palm', 'palm'], 'k:ika_owo_finger', ['k:eekanna_nail', 'nail', { pic: null }]] }] },
        { h: 'Left and right', body: [
          { words: [['ọwọ́ ọ̀tún', 'right hand, right'], ['ọwọ́ òsì', 'left hand, left']] },
          { lines: [['x:277d2fbe', 'Please, turn to the left.', { note: '*apá òsì* is “the left side”.' }]] },
          'In Nigeria you give and take with the right hand, above all with somebody older than you. If your right hand is dirty or full, say sorry first.',
        ] },
        { h: 'What hands do', pic: 'one-clap-child', body: [
          { lines: [['x:1fb36a5c', 'Let us count our fingers.'], ['x:ed5dea1a', 'The child raised his hand up.'], ['x:143f5b4c', 'I wrote my name on my palm.'], ['x:17545874', 'Do not point at people with your finger.'], ['x:2ad44fca', 'Don’t touch it; it may get damaged.']] },
          'Say *fọwọ́ kàn*, “touch”, and you have the hand in it: *fi*, “use”, and *ọwọ́*, “hand”, have grown together.',
        ] },
      ],
      home: 'Play mirror: you raise a hand and say *ọwọ́ ọ̀tún*, “right hand”, or *ọwọ́ òsì*, “left hand”. Your child raises the same one. Go faster until somebody gets it wrong.',
      alone: 'Count your fingers aloud from one to ten, touching each one.',
      play: [['giant', 'Tickle the giant on his palm, his finger or his nail. He tells you where.', { words: ['atelewo_palm', 'ika_owo_finger', 'eekanna_nail', 'aya_chest', 'ese_leg'] }]],
      read: [[H + '#part-7', 'What the hand gives you', 'Help, touch, work, left and right'], ['yoruba/counting/', 'Counting in Yorùbá', 'Up to ten and further']], from: [S.wikt] },
    { id: 'leg', name: 'Legs and feet', line: 'One word for the foot and the leg, and the finger of the foot', pic: 'one-near-knee', lead: ['*Ẹsẹ̀* is the foot and the whole leg. A toe is *ìka ẹsẹ̀*, a finger of the foot.'],
      blocks: [
        { body: [{ words: [['k:ese_leg', 'leg, foot'], 'k:itan_thigh', 'k:orunkun_knee', ['ojúgun', 'shin', { src: L }], ['ọrùn ẹsẹ̀', 'ankle'], ['gìgísẹ̀', 'heel', { src: L }], ['k:atelese_sole', 'sole'], ['ìka ẹsẹ̀', 'toe']] }] },
        { h: 'The same names twice', body: [
          'The ankle is the neck of the foot, as the wrist is the neck of the hand. The sole and the palm are a pair too: *àtẹ́lẹsẹ̀* ends in *ẹsẹ̀*, and *àtẹ́lẹwọ́* ends in *ọwọ́*.',
        ] },
        { h: 'Say it in a sentence', pic: 'one-walk-child', body: [
          { lines: [['Mo fọ àtẹ́lẹsẹ̀ mi lẹ́yìn eré.', 'I washed the soles of my feet after playing.'], ['Ó ní ẹsẹ̀ méjì.', 'It has two legs.', { pic: 'hen' }], ['Ó ní ẹsẹ̀ mẹ́rin.', 'It has four legs.', { pic: 'goat' }], ['Ẹsẹ̀ àga náà ti kán.', 'The leg of the chair is broken.', { pic: 'chair' }]] },
          'A chair stands on *ẹsẹ̀* too, as it stands on legs in English.',
        ] },
      ],
      home: 'Ask riddles with legs: *Ó ní ẹsẹ̀ mẹ́rin*, “It has four legs”. Your child guesses. If it is a table, they win twice.',
      alone: 'Put on your socks and shoes slowly tomorrow and name each part that disappears.',
      play: [['giant', 'The giant is ticklish on his knee, his thigh and his leg.', { words: ['orunkun_knee', 'itan_thigh', 'ese_leg', 'irun_hair', 'eti_ear'] }], ['climb', 'The goat climbs by the letters. Hear the word, and go up the path that spells it.', { words: ['ese_leg', 'itan_thigh', 'orunkun_knee', 'irun_hair', 'eti_ear', 'ori_head'] }]],
      read: [[H + '#part-12', 'A step, trust and courage', 'What the foot, the heart and the chest give you']], from: [S.wikt] },
    { id: 'middle', name: 'Belly, back and inside', line: 'What is under your shirt, and what is under your skin', pic: 'one-near-belly', lead: ['For the belly there are two words. [ikùn|belly] is what you can touch from outside. [inú|the inside] is where a stomach ache is, and where you are happy or angry.'],
      blocks: [
        { body: [{ words: ['k:aya_chest', ['k:ikun_stomach', 'belly'], ['inú', 'the inside, stomach'], ['k:idodo_navel', 'belly button'], ['k:eyin_back', 'back'], ['ìbàdí', 'waist, hip', { src: L }]] }] },
        { h: 'Under the skin', body: [
          { words: [['ara', 'the whole body', { src: L }], ['awọ', 'skin', { src: L }], ['eegun', 'bone', { src: L }], ['ẹ̀jẹ̀', 'blood', { src: L }], ['ọkàn', 'heart', { src: L }], ['ọpọlọ', 'brain', { src: L, pic: 'brain' }], ['ọ̀fun', 'throat', { src: L }]] },
          'Be careful with *ọpọlọ*, “brain”. A frog is *ọ̀pọ̀lọ́*.',
        ] },
        { h: 'Happy inside', pic: 'one-glad-child', body: [
          { lines: [['Inú mi dùn.', 'I am happy.', { note: 'My inside is sweet.' }], ['Inú mi bàjẹ́.', 'I am sad.', { note: 'My inside is spoiled.' }], ['Inú ń bí mi.', 'I am angry.']] },
        ] },
      ],
      home: 'Before sleep, put a hand on your child’s belly and say *ikùn*. Ask *Ṣé inú rẹ dùn?*, “Are you happy?”, and let them answer with a whole sentence.',
      alone: 'Say how you are right now with one of the three sentences that begin with *inú*.',
      play: [['giant', 'Tickle the giant on his chest or his belly button.', { words: ['aya_chest', 'idodo_navel', 'irun_hair', 'ese_leg', 'oju_eye'] }]],
      read: [['yoruba/feelings/', 'Feelings in Yorùbá', 'More that happens inside you'], [H + '#part-5', 'The inside', 'What you cannot see']], from: [S.wikt] },
    { id: 'hurts', name: 'Something hurts', line: 'Head, stomach, back, tooth: how to say where it is', pic: 'one-sore-child', lead: ['Yorùbá has more than one word for hurting. *Dùn* fits nearly every part, so learn it first: *Orúnkún mi ń dùn mí*, “My knee hurts”.'],
      blocks: [
        { h: 'This one nearly always works', body: [
          { lines: [['Orúnkún mi ń dùn mí.', 'My knee hurts.'], ['Èjìká mi ń dùn mí.', 'My shoulder hurts.'], ['Etí mi ń dùn mí.', 'My ear hurts.', { src: L }], ['Eyín mi ń dùn mí.', 'My tooth hurts.', { src: L }], ['Ẹ̀yìn mi ń dùn mí.', 'My back hurts.', { src: L }], ['Ọrùn mi ń dùn mí.', 'My neck hurts.', { src: L }]] },
          'The part comes first, with *mi*, “my”. At the end comes *mí*, “me”.',
        ] },
        { h: 'Head and stomach', body: [
          { lines: [['Orí ń fọ́ mi.', 'I have a headache.', { src: L, note: 'My head is breaking me.' }], ['Inú ń run mí.', 'I have a stomach ache.', { src: L, note: 'My inside is crushing me.' }], ['Inú ń lọ́ mi.', 'I have stomach cramps.', { src: 'Rowlands 1969; ' + K, note: 'My inside is twisting me.' }]] },
        ] },
        { h: 'An ache that stays', pic: 'one-tired-child', body: [
          'For a dull ache in a leg, in the stomach or in the whole body people say *ro*.',
          { lines: [['Inú ń ro mí o.', 'My stomach aches.'], ['Ẹsẹ̀ ń ro mí o, ta ló rán mi níṣẹ́ bọ́ọ̀lù gbígbá?', 'My leg aches! Who sent me to play football?', { note: 'Nobody did. That is how you complain when it was your own idea.' }], ['Gbogbo ara ń ro mí.', 'My whole body aches.', { src: Y }]] },
        ] },
        { h: 'It itches', body: [
          { lines: [['Orí ń yún mi láti ìjẹta.', 'My head has been itching for three days.'], ['Etí ń rìn mí ṣá.', 'My ear keeps itching.'], ['Eéwo mú mi lábẹ́ etí.', 'I have a boil under my ear.']] },
        ] },
      ],
      home: 'When your child comes to you with a bump or a scratch, ask *Kí ló ń ṣe ẹ́?*, “What is the matter?”, and wait until they have named the part.',
      alone: 'Touch five places on your body, one after the other, and say that each of them hurts.',
      play: [['breeze', 'Somebody calls across the yard, such as “My ear keeps itching”, and the wind takes one word away. Which part of the body was it?', { words: ['ori_head', 'eti_ear', 'eyin_tooth', 'orun_neck', 'owo_hand', 'ese_leg'] }]],
      read: [['yoruba/unwell/#where', 'Where does it hurt?', 'Name the part first, and then the pain'], [H + '#part-2', 'One sentence for every part', 'Touch a child in the picture, and he says what hurts']], from: [S.wis, S.yym, S.row, S.slr] },
    { id: 'ill', name: 'Fever, cold and cough', line: 'What is the matter, and what people answer', pic: 'one-shiver-child', lead: ['Somebody who sees that you are not well asks *Kí ló ń ṣe ẹ́?*, “What is the matter with you?” Word for word it is “What is doing you?” That is why a fever or a cough can be the answer.'],
      blocks: [
        { h: 'Not well', body: [
          { lines: [['Kí ló ń ṣe ẹ́?', 'What is the matter with you?', { note: 'To a friend or a child.' }], ['Ara mi ò yá.', 'I am not well.', { src: U }], ['Ó rẹ̀ mí.', 'I am tired.'], ['Ojú rẹ̀ funfun, ó dà bí ẹni tí ara ẹ̀ kò yá.', 'His face is pale. He looks like somebody who is not well.']] },
        ] },
        { h: 'The illness does it to you', body: [
          { lines: [['Ibà ń ṣe mí.', 'I have a fever.', { src: L }], ['Ọ̀fìnkìn ń ṣe mí.', 'I have a cold.', { src: G }], ['Ikọ́ ń ṣe mí.', 'I have a cough.', { src: L }], ['Ara mi ń gbóná.', 'My body is hot.', { src: G }], ['Òtútù ń mú mi.', 'I am cold.']] },
          '*Ibà* is fever, and people also use it for malaria. In a clinic that difference matters, so ask which one is meant.',
        ] },
        { h: 'Each one has its own verb', body: [
          { lines: [['Ikọ́ burúkú wo ni ò ń wú báyìí?', 'What a bad cough you have!'], ['Èébì ń gbé mi.', 'I feel sick. I am going to vomit.', { src: U }], ['Òòyì ń kọ́ mi.', 'I feel dizzy.', { src: U }], ['Mò ń húkọ́.', 'I am coughing.', { src: G }]] },
        ] },
        { h: 'What others say to you', pic: 'one-sad-friend', body: [
          'To somebody who is in pain or ill you say [Pẹ̀lẹ́!|Sorry!] It does not mean that you did anything wrong. To an older person, or to several people, it is *Ẹ pẹ̀lẹ́!*',
        ] },
      ],
      home: 'Let your child’s doll or bear be ill. Ask it *Kí ló ń ṣe ẹ́?* Your child answers for it, and both of you say *Pẹ̀lẹ́!*',
      alone: 'Think of the last time you were ill, and say what you had in one sentence.',
      play: [['whois', 'Three visitors tell you how they feel. Give each of them the right thing.', { case: 1, one: 1 }]],
      read: [['yoruba/unwell/#part-2', 'What is the matter?', 'A child stays in bed, and her mother asks'], [H + '#part-2', 'What is the matter?', 'Questions and answers with the cough and the fever'], ['topics/?t=animals&p=ill', 'When your animal is ill', 'The same questions at the vet’s']], from: [S.wis, S.uga, S.slr] },
    { id: 'since', name: 'Since when?', line: 'Since this morning, since February, all night', pic: 'clock', lead: ['A doctor always wants to know how long you have had it. You answer with *láti*, “since”, and the time.'],
      blocks: [
        { h: 'láti and the time', body: [
          { lines: [['Ibà ló ń ṣe é látàárọ̀.', 'She has had a fever since this morning.', { note: '*láti* and *àárọ̀*, “morning”, have grown together.' }], ['Orí ń yún mi láti ìjẹta.', 'My head has been itching for three days.', { note: '*ìjẹta* is the day before yesterday.' }], ['Orí ń fọ́ mi láti oṣù kejì.', 'My head has been aching since February.', { note: '*oṣù kejì* is the second month.' }]] },
          'English says that you “have had” a fever. In Yorùbá it is simply happening: *ń* stays, as in “I have a fever” now.',
        ] },
        { h: 'All night', pic: 'skynight', body: [
          { lines: [['Ara mi ń kóná ní òru mọ́jú, ọpẹ́lọpẹ́ Ṣayọ̀ tó tọ́jú mi.', 'My body was burning all night. Thank goodness for Ṣayọ̀, who looked after me.']] },
          '*ọpẹ́lọpẹ́* and a name is what you say about the person without whom it would have ended badly.',
        ] },
        { h: 'And now?', body: [
          { lines: [['Ó ṣì ń dùn mí.', 'It still hurts.', { src: M }], ['Ara mi yá dáadáa.', 'I am very well.', { src: L }]] },
        ] },
      ],
      home: 'Ask at dinner what hurt whom today. Whoever says since when gets the first spoonful.',
      alone: 'Say how long you have been tired, hungry or cold today: the sentence, and then *látàárọ̀*, “since this morning”.',
      read: [['yoruba/when/', 'How Yorùbá says when', 'Now, already, every day'], ['yoruba/days/', 'The days in Yorùbá', 'Yesterday, tomorrow and the days of the week']], from: [S.slr] },
    { id: 'ow', name: 'Ow!', line: 'Falls, cuts, burns and stings', pic: 'one-fall-child', lead: ['Most accidents at home are small, and a child wants to tell you about each one. These sentences say what happened.'],
      blocks: [
        { h: 'When it happens', body: [
          { lines: [['Yéè! Ó dùn mí!', 'Ow! It hurts!', { src: K }], ['Mo ṣubú. Orúnkún mi ń dùn mí.', 'I fell down. My knee hurts.'], ['Ọmọ bọ̀dá Kofí ṣubú.', 'Mr Kofí’s child fell down.'], ['x:b310d1cb', 'The child fell on the road.'], ['mo yọ̀ ṣubú', 'I slipped and fell', { src: K }]] },
        ] },
        { h: 'What did it?', body: [
          { lines: [['Kọ́lá ti fi ẹsẹ̀ gún ìṣó.', 'Kọ́lá has stepped on a nail.'], ['Òróró gbígbóná ta bà mí nígbà tí à ń dín ẹran.', 'Hot oil splashed on me while we were frying meat.'], ['Agbọ́n ta Ṣubúọ́lá.', 'A wasp stung Ṣubúọ́lá.', { note: 'The same letters with other tones are *àgbọn*, “coconut”, and *àgbọ̀n*, “chin”.' }]] },
        ] },
        { h: 'Blood and a bandage', pic: 'bandage', body: [
          { words: [['ẹ̀jẹ̀', 'blood', { src: L }], ['ọgbẹ́', 'wound, cut', { src: K }], ['egbò', 'sore', { src: K }], ['ọgbẹ́ iná', 'burn', { src: B }]] },
          { lines: [['Ẹ̀jẹ̀ ń yọ ní etí ẹ.', 'Blood is coming out of your ear.'], ['Má jẹ́ kó dùn mí.', 'Don’t let it hurt me.', { note: 'For the moment when somebody cleans the cut.' }]] },
        ] },
        { h: 'Later', body: [
          { lines: [['Ọgbẹ́ ti sàn.', 'The wound has healed.', { src: K }], ['Àpá kan wà lẹ́yìn ọrùn mi.', 'There is a scar on the back of my neck.', { note: '*Àpá* is a scar. An arm is *apá*.' }]] },
        ] },
      ],
      home: 'When somebody falls or bumps into a table, say *Pẹ̀lẹ́!*, “Sorry!”, at once, even if it was the table’s fault.',
      alone: 'Do you have a scar? Say where it is: *Àpá kan wà*, “There is a scar”, and then the place.',
      read: [['yoruba/unwell/#part-3', 'A cut, a burn, a fall', 'Say what happened'], ['yoruba/creatures/#part-1', 'When an animal bites, stings or butts', 'A dog, a bee and a ram'], [H + '#part-4', 'The face of the road', 'Why the child fell “on the face of the road”']], from: [S.wikt, S.slr] },
    { id: 'help', name: 'Help!', line: 'What to call out, and how to offer help', pic: 'fireengine', lead: ['In Nigeria the emergency number is 112. But the people near you can often come sooner, so learn first how to call them.'],
      blocks: [
        { h: 'You need help', body: [
          { lines: [['Ẹ gbà mí o!', 'Help! Save me!', { src: K, note: 'For real danger.' }], ['Jọ̀wọ́, ràn mí lọ́wọ́.', 'Please, help me.'], ['x:3cf38c14', 'Please, come quickly.'], ['Mi ò lè mí dáadáa.', 'I can’t breathe well.', { src: B }]] },
          'With *Ẹ* you call everybody who can hear you, or one older person.',
        ] },
        { h: 'Somebody else needs help', body: [
          { lines: [['x:5f1d993d', 'How can I help you?'], ['x:08a5ef78', 'Don’t cry, everything will be fine.'], ['Wọ́n gbé mi lọ sílé ìwòsàn.', 'They carried me to the hospital.', { src: B }]] },
          { words: [['pàjáwìrì', 'emergency', { src: K }], ['ọlọ́pàá', 'police, police officer', { src: K }], ['ọkọ̀ panápaná', 'fire engine', { pic: 'fireengine' }], ['dákú', 'faint', { src: B }]] },
        ] },
        { h: 'It went well', pic: 'one-glad-child', body: [
          { lines: [['x:89b73c05', 'The fire engine arrived quickly to put out the fire.'], ['x:554f914f', 'Thank you for your help.', { note: 'To an older person, or to several people.' }]] },
        ] },
      ],
      home: 'Practise once with your child: who do they call when you have fallen and can’t get up? Let them call out *Ẹ gbà mí o!* as loudly as they can.',
      alone: 'Say *Ẹ gbà mí o!* until it comes without thinking. Then say the same to one friend, politely: *Jọ̀wọ́, ràn mí lọ́wọ́*.',
      read: [['yoruba/unwell/#part-1', 'Help, now', 'What to shout when you are in danger'], ['yoruba/asking/', 'Asking in Yorùbá', 'How to ask politely']], from: [S.wikt, S.slr] },
    { id: 'doctor', name: 'At the doctor’s', line: 'The hospital, the test room and the injection', pic: 'nurse', lead: ['The hospital is *ilé ìwòsàn*, “house of healing”. Two of the people who work there have a name that you already know: *dókítà* comes from “doctor”, and *nọ́ọ̀sì* from “nurse”.'],
      blocks: [
        { h: 'Who is there', body: [
          { words: [['dókítà', 'doctor', { src: K }], 'w:noosi', ['agbẹ̀bí', 'midwife', { src: K }], ['aláìsàn', 'patient, sick person', { src: K }], ['dókítà eyín', 'dentist', { src: Y }], ['dókítà ojú', 'eye doctor', { src: B }]] },
          { lines: [['Àwọn elétò ìlera ló ń ṣe ìtọ́jú fún àwọn aláàárẹ̀.', 'It is the health workers who look after the sick.'], ['x:41760cd7', 'She wants to become a doctor.']] },
        ] },
        { h: 'Come in', body: [
          { lines: [['Dókítà ní kí o wá sínú yàrá ìṣàyẹ̀wò.', 'The doctor says you should come into the examination room.'], ['Dókítà ní kí wọ́n máa mu omi láàárọ̀ kùtùkùtù.', 'The doctor says they should drink water early in the morning.']] },
          '*Dókítà ní kí o* is “The doctor says you should”. A nurse, a mother or a friend can stand in the same place.',
          { words: [['àyẹ̀wò', 'test, examination', { src: B }], ['àyẹ̀wò ẹ̀jẹ̀', 'blood test', { src: B }], ['iṣẹ́ abẹ', 'operation', { src: B }]] },
        ] },
        { h: 'The injection', pic: 'needle', body: [
          { lines: [['Dókítà gún mi lábẹ́rẹ́.', 'The doctor gave me an injection.', { src: K }], ['Abẹ́rẹ́ mẹ́ta ni ó gbà sí apá rẹ̀.', 'She got three injections in her arm.'], ['Ojú abẹ́rẹ́ náà ṣì ń dùn ún.', 'The place of the injection still hurts him.', { note: '*Ojú abẹ́rẹ́* is “the eye of the needle”, the spot where it went in.' }]] },
          '*abẹ́rẹ́* is the needle that you sew with and also the injection. A vaccination is *abẹ́rẹ́ àjẹsára*.',
        ] },
        { h: 'Going home', body: [
          { lines: [['Èní ni màmá Kọ́ládé yóò fi ilé ìwòsàn sílẹ̀.', 'Kọ́ládé’s mother is leaving the hospital today.']] },
        ] },
      ],
      home: 'Before your child’s next visit to a doctor, play it at home. The doctor says *Dókítà ní kí o wá*, “The doctor says you should come”, and asks *Kí ló ń ṣe ẹ́?*',
      alone: 'Tell in two sentences what happened at your last visit: who you saw, and whether you got an injection.',
      read: [['yoruba/unwell/#part-4', 'At the doctor’s', 'A mother takes her daughter to the clinic'], [H + '#part-2', 'My knee is hurting me', 'The sentence you need at the doctor’s']], from: [S.wikt, S.yym, S.slr] },
    { id: 'medicine', name: 'Medicine', line: 'Buying it, and what the doctor prescribed', pic: 'content/img/oogun_medicine.webp', lead: ['In a Nigerian town you will find a chemist’s on nearly every big street. Say what you want first, and then what hurts.'],
      blocks: [
        { h: 'In the shop', body: [
          { lines: [['Mo fẹ́ ra oògùn.', 'I want to buy medicine.'], ['Mo lọ sí ilé ìwòsàn láti gba oògùn.', 'I went to the hospital to get medicine.'], ['Oògùn ni wọ́n tà lọ́jà.', 'Medicine is what they sell at the market.']] },
          'In a shop you buy medicine: *ra*. In a hospital you receive it: *gbà*, the same word as for an injection.',
          { words: ['k:oogun_medicine', ['apòògùn', 'pharmacist', { src: K }], ['àgbo', 'herbal drink', { src: K }]] },
        ] },
        { h: 'Taking it', body: [
          { lines: [['Ṣara gírí kí o lo àwọn oògùn tí dókítà kọ fún ẹ.', 'Make sure you take the medicines that the doctor prescribed for you.', { note: '*kọ* is “write”: the doctor wrote them down for you.' }], ['Oògùn yẹn mú mi sùn.', 'That medicine made me sleep.', { src: K }]] },
          'The word for taking medicine is *lo*, “use”. *Mu*, “drink”, fits when you drink it.',
        ] },
        { h: 'How often?', body: [
          { words: [['lẹ́ẹ̀mejì lójúmọ́', 'twice a day', { src: 'recorded sentence 465d0445' }], ['lẹ́ẹ̀mẹ́ta lójúmọ́', 'three times a day', { src: B }]] },
          'You know the first one from your teeth: *A gbọ́dọ̀ máa fọ eyín wa lẹ́ẹ̀mejì lójúmọ́*, “We must brush our teeth twice a day”. Always let the pharmacist write down how much you should take.',
        ] },
      ],
      home: 'Put empty boxes on a table and be the pharmacist. Your child comes to the counter and says *Mo fẹ́ ra oògùn*, and then what hurts. Use only empty boxes, so that nobody thinks medicine is a toy.',
      alone: 'Say both sentences you need in the shop, one after the other: that you want to buy medicine, and what hurts.',
      play: [['okada', 'One passenger wants to buy medicine, another needs something else. Hear the word, and stop at the right shop.', { words: ['oogun_medicine', 'ose_soap', 'buredi_bread', 'osan_orange', 'ibepe_papaya', 'aago_clock', 'kokoro_key'] }]],
      read: [['yoruba/unwell/#part-5', 'Medicine', 'From the doctor to the pharmacy'], ['topics/?t=food&p=market', 'Food: at the market', 'How to ask for the price']], from: [S.wikt, S.slr] },
    { id: 'wash', name: 'Washing', line: 'Bath, teeth, hands and feet', pic: 'one-bathe-child', lead: ['For the whole body you say [wẹ̀|bathe]. For one part of it, and also for clothes and pots, you say [fọ̀|wash].'],
      blocks: [
        { h: 'The whole body', body: [
          { lines: [['Mo wẹ̀ ní òwúrọ̀.', 'I bathed in the morning.'], ['Ọmọ náà ń lùwẹ̀.', 'The child is taking a bath.'], ['Ta ló fi omi tí mo pọn wẹ̀?', 'Who bathed with the water that I fetched?', { note: 'Where water has to be fetched, this is a serious question.' }], ['Désọ́lá lọ wẹ̀ lódò.', 'Désọ́lá went to bathe in the river.'], ['Lọ wẹ̀ kí o yé rùn.', 'Go and have a bath, so that you stop smelling.', { note: 'For a brother or a sister, and nobody else.' }]] },
          { words: [['k:baluwe_bathroom', 'bathroom'], 'w:osewe', ['w:kainkain', 'bathing sponge', { note: 'Made of plant fibres. It rubs more than a soft one.' }]] },
        ] },
        { h: 'One part at a time', pic: 'one-brush-child', body: [
          { lines: [['A gbọ́dọ̀ máa fọ eyín wa lẹ́ẹ̀mejì lójúmọ́.', 'We must brush our teeth twice a day.'], ['x:83408788', 'I washed the soles of my feet after playing.']] },
          '*fọ̀* and *eyín* grow together: [fọyín|brush your teeth].',
        ] },
        { h: 'In the bathroom', body: [
          { lines: [['Inú balùwẹ̀ yìí ṣe ń rùn báyìí?', 'Why does this bathroom smell like this?'], ['Dígí tí a gbé sí balùwẹ̀ ti fọ́ ní àná.', 'The mirror that we put in the bathroom broke yesterday.']] },
        ] },
      ],
      home: 'In the bath your child tells you what to wash next. You may only wash what they have named in Yorùbá.',
      alone: 'Each morning this week, say *Mo wẹ̀ ní òwúrọ̀*, “I bathed in the morning”, when it is true.',
      play: [['okada', 'Passengers need soap, a mirror, clothes and more. Hear the word, and stop at the right shop.', { words: ['ose_soap', 'digi_mirror', 'aso_cloth', 'aago_clock', 'sokoto_pants', 'bata_shoe', 'fila_hat'] }]],
      read: [[H + '#part-2', 'I washed my face', 'The verbs for washing and combing']], from: [S.slr] },
    { id: 'toilet', name: 'The toilet', line: 'The question you need in every house', pic: 'door', lead: ['A toilet is *ilé ìgbọ̀nsẹ̀*. In a house or a restaurant people understand “toilet” too, but a grandmother on the phone may only know this one.'],
      blocks: [
        { h: 'Ask', body: [
          { lines: [['Níbo ni ilé ìgbọ̀nsẹ̀ wà?', 'Where is the toilet?', { src: 'Wikivoyage' }], ['Wọ́n wà nílé ìgbọ̀nsẹ̀.', 'They are in the toilet.', { note: '*Wọ́n* can also be one older person: “He is in the toilet.”' }], ['Ilé ìgbọ̀nsẹ̀ náà rẹwà.', 'The toilet is very nice.']] },
        ] },
        { h: 'Small children', pic: 'baby', body: [
          { lines: [['x:3f396f3c', 'Mummy washed the potty after the child used it.'], ['Ọmọ náà tọ̀.', 'The child wet himself.']] },
        ] },
        { h: 'For women and girls', body: [
          { words: [['nǹkan oṣù', 'period', { src: B, note: 'The thing of the month.' }], ['ṣe nǹkan oṣù', 'have one’s period', { src: B }]] },
        ] },
      ],
      home: 'Let your child ask for the toilet in Yorùbá for a whole day, at home first. Then they can do it at Grandma’s.',
      alone: 'Learn *Níbo ni ilé ìgbọ̀nsẹ̀ wà?* by heart. If you change the middle, you can ask for the bathroom or the hospital: *Níbo ni balùwẹ̀ wà?*',
      read: [['yoruba/unwell/#part-6', 'Toilet and washing', 'At the clinic, or as a guest'], ['yoruba/at-home/', 'House and home in Yorùbá', 'The rooms, and where things are']], from: [S.slr, ['Wikivoyage, Yoruba phrasebook']] },
    { id: 'hair', name: 'Hair', line: 'Combing, plaiting, cutting, and beards', pic: 'one-near-hair', lead: ['Plaited hair takes hours, and somebody always sits between somebody else’s knees. So this is a good place for talking.'],
      blocks: [
        { h: 'Looking after it', body: [
          { lines: [['x:ba8f1712', 'We need to take care of our hair.'], ['x:9e5a34da', 'I used a comb to comb my hair.'], ['Irun rẹ̀ ta kókó.', 'Her hair is in knots.'], ['Mo fẹ́ràn irun orí rẹ̀.', 'I like the hair on his head.']] },
          { words: [['dirun', 'plait, braid hair', { src: B }], ['gẹrun', 'cut hair', { src: B }], ['onídìrí', 'hairdresser', { src: K }], ['onígbàjámọ̀', 'barber', { src: K }]] },
        ] },
        { h: 'After the barber', body: [
          { lines: [['Irú irun wo lo wá gé sórí báyìí?', 'What sort of haircut is this on your head?', { note: 'You may hear this at home. Nobody is waiting for an answer.' }]] },
        ] },
        { h: 'Beards', pic: 'beard', body: [
          { lines: [['Irun àgbọ̀n mi ti pọ̀ jù.', 'My beard is too long.']] },
          'A beard is the hair of the chin: [irùngbọ̀n|beard] is *irun*, “hair”, and *àgbọ̀n*, “chin”.',
        ] },
      ],
      home: 'While you comb or plait your child’s hair, say *irun*, *orí*, *etí* and *ọrùn* as your hands pass them.',
      alone: 'Look at three people today and say one thing about each one’s hair or beard.',
      read: [[H + '#part-1', 'The hair of the chin', 'How two names grow into one']], from: [S.wikt, S.slr] },
    { id: 'baby', name: 'A baby', line: 'Waiting for it, greeting it, and the first tooth', pic: 'baby', lead: ['When a child is born in a Yorùbá family, everybody comes, and everybody greets the parents with *Ẹ kú ewu ọmọ!* *Ewu* is danger: you are glad with them that mother and child came through it.'],
      blocks: [
        { h: 'Before the birth', body: [
          { words: [['aboyún', 'pregnant woman', { src: B }], ['lóyún', 'be pregnant', { src: B }], ['agbẹ̀bí', 'midwife', { src: K }]] },
          { lines: [['Oyún náà ti pé oṣù mẹ́jọ, Ìyá Bọ́lá ò ní pẹ́ ja ẹrù náà kalẹ̀.', 'The pregnancy has reached eight months. Bọ́lá’s mother will soon put the load down.'], ['Èébì ń gbé ìyá olóyún yẹn.', 'That pregnant woman feels sick.']] },
          'To give birth is to put the load down, in this sentence. People carry a great deal on their heads, and everybody knows how that moment feels.',
        ] },
        { h: 'The child is here', body: [
          { lines: [['Ẹ kú ewu ọmọ!', 'Congratulations on the baby!', { note: 'To the parents and the family.' }], ['Arómáṣọdún bímọ ọkùnrin làǹtilanti.', 'Arómáṣọdún had a big baby boy.']] },
          { words: [['ọmọ tuntun', 'new baby', { src: R }], ['ọmọ ọwọ́', 'baby', { src: L, note: 'The child of the hand: it is still carried.' }], ['ọmọ ìkókó', 'newborn baby', { src: R }]] },
        ] },
        { h: 'Every day with a baby', pic: 'one-cry-child', body: [
          { lines: [['x:9707499d', 'The baby is crying.'], ['Imú ọmọ ìkókó náà dọ̀tí.', 'The baby’s nose is dirty.'], ['Ọmọ-ọwọ́ ṣì ń mu ọmú.', 'The baby is still breastfeeding.', { src: K }], ['Ọmọ mi ti pé oṣù mẹ́jọ, ó sì ní eyín kan.', 'My child is eight months old and has one tooth.']] },
          { words: [['pọ̀n', 'carry on the back', { src: K }], ['ọ̀já', 'the cloth that ties a baby to the back', { src: K }]] },
        ] },
      ],
      home: 'Tell your child about the day they were born. Use three words in Yorùbá: *ọmọ tuntun*, *ọwọ́* and *ẹnu*.',
      alone: 'Somebody you know has a baby? Say *Ẹ kú ewu ọmọ!* before you ask its name.',
      read: [['yoruba/unwell/#part-7', 'Pregnant, and a new baby', 'The midwife, and what you say to the mother'], ['yoruba/greetings/', 'Greetings in Yorùbá', 'More greetings that begin with Ẹ kú'], ['yoruba/family-words/', 'Family in Yorùbá', 'What the baby will call everybody']], from: [S.wikt, S.slr, ['R. G. Armstrong and R. Awujọọla, 1969, for the greeting']] },
    { id: 'eyes', name: 'Seeing and hearing', line: 'Glasses, noises, and a stick to walk with', pic: 'one-look-child', lead: ['You need these words when Grandpa is looking for his glasses, and when somebody did not hear what you said.'],
      blocks: [
        { h: 'Eyes', body: [
          { lines: [['Gbé dígí ẹ sójú, kí o lè kà á dáadáa.', 'Put your glasses on, so that you can read it well.', { src: K, note: '*dígí* is glass, a mirror and a pair of glasses.' }], ['x:52f75069', 'Please, look at me.']] },
        ] },
        { h: 'Ears', body: [
          { words: [['gbọ́ràn', 'hear', { src: B }], ['gbọ́', 'hear, understand']] },
          { lines: [['x:d9d6e3d5', 'I heard the sound of a bell.'], ['x:babf408f', 'Do not put anything inside the child’s ear.']] },
        ] },
        { h: 'Getting old', pic: 'face-oldwoman', body: [
          { words: [['àgbàlagbà', 'old person, elder'], ['ọ̀pá', 'walking stick', { src: K }]] },
          { lines: [['Gbogbo eyín Ìyá Bọ̀dé ló ti yọ tán.', 'All of Bọ̀dé’s mother’s teeth have come out.']] },
          'With older people use *ẹ* and *wọ́n*, not *o* and *ó*. Helping them is part of the respect, so offer your arm before they ask.',
        ] },
      ],
      home: 'Shut your eyes and let your child lead you through a room by voice only, with *ọwọ́ ọ̀tún*, “right”, and *ọwọ́ òsì*, “left”.',
      alone: 'Sit still for a minute, then say three things that you heard: *Mo gbọ́ ìró*, “I heard the sound of”, and the thing.',
      read: [['yoruba/unwell/#part-8', 'Seeing, hearing and moving', 'Things that help people every day'], [H + '#part-8', 'What the ear gives you', 'To remember and to remind']], from: [S.wikt, S.slr] },
    { id: 'looks', name: 'What somebody looks like', line: 'Tall, short, a beard, a gap between the teeth', pic: 'face-tall', lead: ['You describe somebody so that another person can find them in a crowd, or because you like the way they look.'],
      blocks: [
        { h: 'Find them', body: [
          { lines: [['x:8efa3cc3', 'My older sibling is tall.'], ['Ó ga.', 'He is tall.', { src: 'the lesson Describing in Yorùbá' }], ['Ó kúrú.', 'She is short.', { src: 'the lesson Describing in Yorùbá' }]] },
        ] },
        { h: 'A compliment', pic: 'one-smile-friend', body: [
          { lines: [['Mo nífẹ̀ẹ́ ẹyin ojú rẹ.', 'I love your eyes.', { note: '*ẹyin ojú* is the egg of the eye.' }], ['Tutù ní èjí ní eyín rẹ̀.', 'Tutù has a gap between her teeth.', { note: '*èjí*, the gap between the front teeth, is thought beautiful.' }]] },
        ] },
        { h: 'Better not', body: [
          'Somebody’s blind eye, deaf ear or lame leg is easy to name and can hurt them. If you have to describe a person, begin with their clothes or their height.',
        ] },
      ],
      home: 'Describe somebody in the family in three sentences, without the name. The others guess who it is.',
      alone: 'Choose a person in a photo and say whether they are tall or short, and what you like about their face.',
      play: [['forehead', 'Hold the phone to your forehead. The others point and act, and you guess the part of the body.', { deck: 'body' }]],
      read: [['yoruba/describing/', 'Describing in Yorùbá', 'Big, small, beautiful and many more']], from: [S.wikt, S.slr] },
    { id: 'inside', name: 'The body in other words', line: 'Why “on”, “road” and “help” have a part of the body in them', pic: 'pos-on', lead: ['When you know the parts of the body, you can already read a piece of many longer words.'],
      blocks: [
        { h: 'Places', body: [
          { lines: [['lórí', 'on', { src: L, note: 'At the head of a thing: *orí*.' }], ['lẹ́yìn', 'behind, after', { src: L, note: 'At its back: *ẹ̀yìn*.' }], ['nínú', 'in', { src: L, note: 'At its inside: *inú*.' }], ['níwájú', 'in front of', { src: L, note: 'Where the face is: *ojú*.' }]] },
          { lines: [['x:b07dd0d0', 'Father placed the pillow on the bed.'], ['x:c3379631', 'The children are feeding the chickens behind the house.']] },
        ] },
        { h: 'People and help', pic: 'one-hand-friend', body: [
          { lines: [['ràn lọ́wọ́', 'help', { src: L, note: 'With *ọwọ́*, “hand”.' }], ['agbára', 'strength', { src: L, note: 'What carries the body, *ara*.' }], ['ìlera', 'health', { src: L, note: 'A firm body.' }]] },
        ] },
        { h: 'Sky and road', pic: 'oneroad', body: [
          { lines: [['ojú ọ̀nà', 'road', { src: L, note: 'The face of the way.' }], ['ojú ọjọ́', 'weather', { src: L, note: 'The face of the day.' }], ['x:67699348', 'The bird flew upwards into the sky.', { note: '*ojú ọ̀run* is the face of heaven.' }]] },
        ] },
      ],
      home: 'Say *lórí*, *nínú* and *lẹ́yìn*, and let your child put a toy on, in and behind a box. Which part of the body can they hear in each?',
      alone: 'Cover the English on this page. Find the part of the body in each word, and guess the rest.',
      read: [[H + '#part-3', 'What each part gives you', 'Touch a part and see its words'], ['yoruba/joining/', 'How Yorùbá words join', 'What disappears when two words meet']], from: [S.wikt] },
    { id: 'sayings', name: 'Sayings about the body', line: 'For somebody who listens, and for somebody who is asked to eat', pic: 'one-listen-child', lead: ['Everybody has a mouth, an ear and a face, so a saying about them needs no explanation. What matters is when you say it.'],
      blocks: [
        { h: 'Two sides to a quarrel', pic: 'one-angry-friend', body: [
          { lines: [['Etí, gbọ́ èkejì kí o tó dájọ́.', 'Ear, hear the other side before you judge.', { src: O }]] },
          'You have heard only one of the two who quarrelled, and you are already angry with the other. The proverb speaks to your ear, because it is the ear that has done half of its work.',
        ] },
        { h: 'Say it yourself', pic: 'one-talk-child', body: [
          { lines: [['Ẹnu ẹni la fi ń kọ mé jẹ.', 'You use your own mouth to say “I won’t eat”.']] },
          'If you don’t want something, nobody else can refuse it for you.',
        ] },
        { h: 'The face of an elder', pic: 'face-grandma', body: [
          { lines: [['Inú burúkú làgbà ń ní, àgbà kì í ní ojú burúkú.', 'An elder may be angry inside, but an elder does not show an angry face.', { src: O }]] },
          'People expect an elder to stay calm, whatever happens. So it can be praise for a grandmother, and advice to an older brother who shouts.',
        ] },
      ],
      home: 'After a quarrel between two children, hold your ear and say *Etí, gbọ́ èkejì*, “Ear, hear the other side”. Then the one who has not spoken yet tells it.',
      alone: 'Which of these would you need most often? Learn that one by heart.',
      read: [[H + '#part-4', 'Grandma keeps her face', 'See it in a picture, and change what each of them feels']], from: [S.prov, S.slr] },
  ],
  sources: { 'ọpẹ́lọpẹ́': R, 'Mo fọ eyín mi': M, 'Mo ya irun mi': M, 'Ọmọ mi ní eyín kan': M, 'èjí': K, 'irùngbọ̀n': L, 'apòògùn': K, 'gbà': K, 'lo': G, 'Ẹ pẹ̀lẹ́!': 'class', 'ro': Y, 'láti': R, 'àárọ̀': K, 'ìjẹta': R, 'abẹ́rẹ́ àjẹsára': B, 'Níbo ni balùwẹ̀ wà?': M, 'dígí': K, 'Mo wẹ̀': M, 'nọ́ọ̀sì': 'class', 'dókítà': K, 'Mo gbọ́ ìró': M, 'mé jẹ': R },
};
