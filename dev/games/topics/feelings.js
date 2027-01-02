// Feelings: nineteen parts in six groups, one activity for a class in each group, and a list of all the words. node tools/topics/world.mjs checks this file and turns it into feelings.json, which world.js shows.
// The order: ask what is wrong and understand the answer, then glad and sad, then fear, anger and worry, then tired and bored, then what people say to one another, then love and longing, and the two days when everybody comes: good news, and a death.
// In the texts [Yorùbá|English] shows both, and *Yorùbá* stands alone because its English is beside it. Each form stands in the classes or the recordings, or its source is named.
// Left out on purpose: depression and wanting to die, I am stressed, quieting a baby, stop fighting you two, and the elder form of “what is the matter” (plan/prototypes/feelings-practical.md).
const K = 'Wiktionary', R = 'Rowlands, Teach Yourself Yoruba', J = 'JW300, translations by Yorùbá speakers', A = 'Armstrong and Awujọọla, A Book of Greetings and Responses', W = 'the Yorùbá course of the University of Wisconsin', M = 'put together from recorded sentences', L = 'our lesson on feelings';
const S = {
  wikt: ['Wiktionary', 'https://en.wiktionary.org/wiki/Category:Yoruba_lemmas'],
  row: ['E. C. Rowlands, Teach Yourself Yoruba'],
  jw: ['JW300, translations by Yorùbá speakers'],
  arm: ['Armstrong and Awujọọla, A Book of Greetings and Responses'],
  wis: ['The Yorùbá course of the University of Wisconsin'],
  slr: ['OpenSLR 86, sentences read aloud by Yorùbá speakers (CC BY-SA 4.0). The English is ours', 'https://www.openslr.org/86/'],
};
const F = 'yoruba/feelings/';
export default {
  name: 'Feelings', kind: 'feelings',
  lead: ['Your child comes home and says nothing. Or a friend has lost somebody, and you have to phone. This page has the words for such days, and for the good ones: how to ask, how to say what you feel, and what to answer.', 'Begin with one sentence: *Ebi ń pa mí*, “I am hungry”. Word for word it says that hunger is killing you. Many feelings work in the same way: the feeling comes first, and “me” comes last.'],
  start: [
    ['Kí ló dé?', 'What is it?'],
    ['Inú mi dùn.', 'I am happy.'],
  ],
  groups: [
    { h: 'What is it?', p: 'Ask first. Then understand the answer, and do something about it.', parts: ['ask', 'need'], teach: { h: 'What do you need?', p: 'About 10 minutes. You need a cup, a plate and a jacket.', body: [
      { steps: ['Put the cup, the plate and the jacket on a table. Hold your tummy and say *Ebi ń pa mí*, “I am hungry”. A child gives you the plate.', 'Do the same with *Òǹgbẹ ń gbẹ mí*, “I am thirsty”, and *Òtútù ń mú mi*, “I am cold”.', 'Now say a sentence without acting. Whoever knows what you need fetches it.', 'A child stands at the front. The class asks *Kí ló dé?*, “What is it?” The child answers, and somebody else helps.'] },
    ] } },
    { h: 'Glad and sad', p: 'Both of them begin with your inside, *inú*. It is sweet, or it is spoilt.', parts: ['happy', 'laugh', 'sad'], teach: { h: 'Because…', p: 'About 15 minutes.', body: [
      { steps: ['Smile and say *Inú mi dùn*, “I am happy”. Look sad and say *Inú mi bàjẹ́*, “I am sad”. The children copy your face and your sentence.', 'Ask each child *Ṣé inú rẹ dùn?*, “Are you happy?” They answer with one of the two.', 'Now add a reason: *nítorí pé mo ṣubú*, “because I fell down”, or *nítorí pé ìyá fún mi ní kẹ̀kẹ́*, “because Mother gave me a bicycle”.', 'You say only the reason. The class decides which of the two sentences belongs before it, and says it.'] },
    ] } },
    { h: 'Afraid, angry, worried', p: 'How to say it, and how to calm somebody.', parts: ['afraid', 'angry', 'worried'], teach: { h: 'The dog at the gate', p: 'About 10 minutes, standing up.', body: [
      { steps: ['One child is a dog and barks. Another child stops and says *Ẹ̀rù ń bà mí*, “I am scared”.', 'The class answers *Má bẹ̀rù!*, “Don’t be afraid!”', 'The dog sits down. The child breathes out and says *Ọkàn mi balẹ̀*, “I feel calm again”.', 'Two others take their places. The dog may become a goat, or a hen.'] },
    ] } },
    { h: 'Tired, and tired of it', p: 'Being tired is one thing in Yorùbá, and having had enough is another.', parts: ['tired', 'sleep', 'bored'], teach: { h: 'I have had enough of the house', p: 'About 10 minutes.', body: [
      { steps: ['Sigh and say *Ilé ti sú mi, ibo ni a lè lọ?*, “I am tired of being at home. Where can we go?”', 'The children call out places: [ọjà|market], [ilé ìwé|school], [oko|farm]. Everybody walks there on the spot.', 'You yawn: *Oorun ń kùn mí*, “I am sleepy”. Everybody lies down or puts their head on the table.', 'A child takes your part and is tired of something.'] },
    ] } },
    { h: 'What to say to somebody', p: 'A word of comfort, a real apology, and the end of a quarrel.', parts: ['comfort', 'sorry', 'quarrel'], teach: { h: 'Which sorry?', p: 'About 15 minutes. You need a pencil.', body: [
      { steps: ['Pretend to stumble. The class says *Pẹ̀lẹ́!*, “Sorry that happened to you!”', 'Take a child’s pencil and drop it. Now you have done something wrong, so you say *Má bínú*, “I am sorry, don’t be angry”.', 'In pairs, the children act one of the two. The class calls out the right sorry.', 'At the end one pair quarrels, and the one who began it says sorry. Both of them finish with *A kò jà mọ́*, “We are no longer fighting”.'] },
    ] } },
    { h: 'One another', p: 'Love, longing and envy. And the two days when everybody comes to your house.', parts: ['love', 'missing', 'proud', 'goodnews', 'death'], teach: { h: 'Who do you miss?', p: 'About 10 minutes. Everybody draws somebody.', body: [
      { steps: ['The children draw somebody who lives far away.', 'Hold up your own drawing and say who it is, for example *Àárò màmá mi ń sọ mí*, “I miss my mother”.', 'Each child shows the drawing and says the sentence with their own person.', 'Those who are missing nobody say *Mo fẹ́ràn*, “I love”, and a name.'] },
    ] } },
  ],
  parts: [
    { id: 'ask', name: 'What is it?', line: 'To ask somebody who looks unhappy, and to listen', pic: 'one-puzzled-friend', lead: ['Somebody you know is very quiet. You can begin with *Kí ló dé?*, “What is it?” It has no word for “you” in it, so it is right for your child, a friend, or your grandmother.'],
      blocks: [
        { h: 'You ask', body: [
          { lines: [['Kí ló dé?', 'What is it? What has happened?'], ['Ọ̀rẹ́ mi, kí ló dé?', 'My friend, what is it?', { src: M }], ['Kí ló ń ṣe ẹ́?', 'What is the matter with you?', { src: R, note: 'To a friend or a child.' }], ['Kí ni ìṣẹ̀lẹ̀ tó ń da ọkàn rẹ rú?', 'What has happened to trouble you?'], ['Báwo ló ṣe rí lára ẹ?', 'How did it make you feel?', { src: J }]] },
        ] },
        { h: 'They answer', body: [
          { lines: [['Ó rẹ̀ mí.', 'I am tired.'], ['Ọkàn mí wúwo púpọ̀.', 'My heart is very heavy.'], ['Inú mi bàjẹ́.', 'I am sad.'], ['Ara mi yá dáadáa.', 'I am feeling well.']] },
          'If you don’t know the word for a feeling, say what it makes you want to do. Begin with *Ó máa ń ṣe mí bíi kí*, “I often feel as if”:',
          { lines: [['Ó máa ń ṣe mí bíi kí a jọ máa wà ní gbogbo ìgbà.', 'I often feel as if we should be together all the time.'], ['Ó máa ń ṣe mí bíi kí n sunkún.', 'I often feel like crying.', { src: L }]] },
        ] },
      ],
      home: 'At supper everybody asks the person on their left *Kí ló dé?*, “What is it?” The answer may be made up, as long as it is in Yorùbá.',
      alone: 'Ask yourself *Kí ló dé?* in the mirror and answer. Try another answer every day.',
      play: [['breeze', 'Somebody calls a sentence across the yard, and the wind takes one word of it. What was the matter?', { set: 'it-comes-to-me,inside-me' }]],
      read: [[F + '#part-1', 'What is it?', 'How the two questions are made, and a picture where you can pull hunger onto a girl']], from: [S.slr, S.row, S.jw] },
    { id: 'need', name: 'Hungry, thirsty, cold, hot', line: 'What a small child needs to say first', pic: 'one-hungry-child', lead: ['Here the feeling does something to you. Hunger kills you, thirst dries you, and cold takes hold of you. Each of them has its own verb, so learn the whole sentence.'],
      blocks: [
        { h: 'I am…', body: [
          { lines: [['Ebi ń pa mí.', 'I am hungry.'], ['Òǹgbẹ ń gbẹ mí.', 'I am thirsty.'], ['Òtútù ń mú mi.', 'I am cold.'], ['Ooru ń mú mi, nítorí pé oòrùn ń ràn.', 'I am hot, because the sun is shining.'], ['Kí la lè jẹ lówurọ̀ yìí, ebi gan ni mo bá jí.', 'What can we eat this morning? I woke up really hungry.'], ['Òtútù ń mú mi. Mo fẹ́ wọ ṣòkòtò.', 'I am cold. I want to put on trousers.']] },
          { words: [['k:ebi_hunger', 'hunger', { pic: 'one-hungry-child' }], ['w:g_ongbe', 'thirst', { pic: 'one-thirsty-child' }], ['w:otutu', 'cold', { pic: 'one-shiver-child' }], ['ooru', 'heat', { src: R }]] },
        ] },
        { h: 'Are you…?', pic: 'one-thirsty-friend', body: [
          { lines: [['Ṣé ebi ń pa ẹ́?', 'Are you hungry?'], ['Ṣé òǹgbẹ ń gbẹ ẹ́?', 'Are you thirsty?'], ['Ṣé gbogbo ìgbà ni òtútù máa ń mú ìwọ ni?', 'Are you always cold?'], ['x:aacd1edd', 'I can see that you are hungry.'], ['x:0bd13b75', 'The child is grunting because he or she is hungry.']] },
          'In these questions “you” is a friend or a child. You ask your grandmother *Ṣé ebi ń pa yín?*, “Are you hungry?”',
        ] },
      ],
      home: 'Before you put the food on the table, ask *Ṣé ebi ń pa ẹ́?*, “Are you hungry?” Whoever answers *Ebi ń pa mí*, “I am hungry”, gets a plate.',
      alone: 'When you next drink something, say first *Òǹgbẹ ń gbẹ mí*, “I am thirsty”.',
      play: [['whois', 'Three visitors tell you how they feel. Give each of them the right thing.', { case: 1, one: 1, first: 1 }, { does: 'Three people say how they feel. Give one the food, one the water and one the bed.' }], ['signs', 'There is yam in the gate. Put the sentence together, and the girl can eat her way out.', { yard: 5, one: 1 }], ['rush', 'Everybody is hungry. Listen to what they want to eat, and bring it before they get cross.', {}]],
      read: [[F + '#part-1', 'Hunger is killing me', 'Why hunger comes first, and how “me” becomes “him” and “her”'], ['topics/?t=food', 'Everything about food', 'What to say once you are at the table']], from: [S.slr, S.row] },
    { id: 'happy', name: 'I am happy', line: 'A sweet inside, and a song', pic: 'one-glad-child', lead: ['When you are happy, your inside is sweet: *Inú mi dùn*. [dùn|be sweet] is also what you say about an orange.'],
      blocks: [
        { h: 'Say it, and say why', body: [
          { lines: [['Inú mi dùn.', 'I am happy.'], ['Ṣé inú rẹ dùn?', 'Are you happy?', { src: L }], ['Bẹ́ẹ̀ni, inú mi dùn.', 'Yes, I am happy.'], ['Inú mi dùn, nítorí pé ìyá fún mi ní kẹ̀kẹ́!', 'I am happy, because Mother gave me a bicycle!'], ['Ajá mi nìyí. Inú ajá mi dùn!', 'This is my dog. My dog is happy!']] },
        ] },
        { h: 'What makes people glad', pic: 'one-dance-child', body: [
          { lines: [['x:94e4037d', 'We are happy about your return from the journey.'], ['Ṣé ó ń dùn mọ́ ẹ?', 'Are you enjoying it?'], ['Orin náà ń fa ọkàn mi.', 'The song pulls at my heart.'], ['Mo gbádùn yàrá tí mo wà.', 'I am enjoying the room I am in.'], ['Ó yẹ kí a gbádùn ayé ni.', 'We ought to enjoy life.'], ['Ijó, ẹ̀rín, ayọ̀, àti ọpẹ́ ló yẹ wá.', 'Dancing, laughter, joy and thanks are what is right for us.']] },
          { words: [['w:ayo', 'joy'], ['ìdùnnú', 'happiness', { src: L }], ['gbádùn', 'to enjoy', { src: K }]] },
          'You can still see the sweet inside in [ìdùnnú|happiness]: it is made of [dùn|be sweet] and [inú|inside].',
        ] },
      ],
      home: 'At bedtime each of you says one thing that was good today, and then *Inú mi dùn*, “I am happy”.',
      alone: 'Put on a song that you like, and say *Orin náà ń fa ọkàn mi*, “The song pulls at my heart”.',
      play: [['callers', 'People call over the wall and want a song and a party. Listen, and bring them what they ask for.', { day: 3 }], ['copyme', 'Make the girl laugh, clap, sing and dance, and hear the word each time.', { words: ['rerin-in_laugh', 'patewo_clap', 'jo_dance', 'korin_sing'] }]],
      read: [[F + '#part-3', 'My heart sank', 'Happy and sad, and what happens to your inside'], [F + '#part-4', 'You cheered me up', 'When somebody else makes you happy']], from: [S.slr, S.wikt] },
    { id: 'laugh', name: 'Laughing and smiling', line: 'A joke, a smile, and a laugh at somebody', pic: 'one-laugh-child', lead: ['To laugh is *rẹ́rìn-ín*. When something is very funny, laughter kills you, as hunger does: *Ẹ̀rín pa mí*.'],
      blocks: [
        { h: 'Very funny', body: [
          { lines: [['x:47cfd9a3', 'The child is laughing because he or she heard a joke.'], ['Ẹ̀rín pa mí gidi nígbà tí mo gbọ́.', 'I laughed and laughed when I heard it.'], ['x:c34969d1', 'The child’s laughter makes me happy.']] },
          { words: [['k:rerin-in_laugh', 'to laugh', { pic: 'one-laugh-child' }], ['k:erin_smile', 'laughter, a laugh', { pic: 'one-laugh-mum' }], ['àwàdà', 'joke', { src: K }]] },
        ] },
        { h: 'A smile', pic: 'one-smile-mum', body: [
          'To smile is to laugh softly: *rẹ́rìn-ín músẹ́*.',
          { lines: [['x:5745d946', 'The child smiled when they saw their mother.'], ['x:a5172df1', 'The mother smiled at her child.']] },
        ] },
        { h: 'At somebody', body: [
          { lines: [['x:252ea183', 'He or she laughed at me.']] },
          'This sentence can be friendly or not. The face shows which it is.',
        ] },
      ],
      home: 'Sit opposite each other and look serious. Whoever laughs first has to say *Ẹ̀rín pa mí*, “Laughter killed me”.',
      alone: 'The next time something makes you laugh, say *Ẹ̀rín pa mí gidi*, “I laughed and laughed”.',
      play: [['copyme', 'Tickle the girl, and she laughs. Then find who is laughing.', { words: ['rerin-in_laugh', 'patewo_clap', 'jo_dance', 'fo_jump'] }], ['climb', 'The goat goes up by the letters: laugh, love and hunger.', { words: ['erin_smile', 'ife_love', 'ebi_hunger'] }]],
      read: [[F + '#part-4', 'A laugh and a smile', 'What is sweet to whom']], from: [S.slr, S.wikt] },
    { id: 'sad', name: 'I am sad', line: 'Tears, a heavy heart, and a broken one', pic: 'one-sad-child', lead: ['When you are sad, your inside is spoilt: *Inú mi bàjẹ́*. A door that is broken is also [bàjẹ́|broken, spoilt].'],
      blocks: [
        { h: 'Say it, and say why', body: [
          { lines: [['Inú mi bàjẹ́.', 'I am sad.'], ['Inú mi bàjẹ́, nítorí pé mo ṣubú.', 'I am sad, because I fell down.'], ['Ọkàn mí wúwo púpọ̀.', 'My heart is very heavy.']] },
        ] },
        { h: 'Crying', pic: 'one-cry-child', body: [
          { lines: [['x:9707499d', 'The baby is crying.'], ['x:fe915f5d', 'The child loves crying.', { note: 'For a child who cries about everything.' }], ['Kò burú láti sunkún o.', 'It is all right to cry.', { src: J }]] },
          { words: [['w:sunkun', 'to cry', { pic: 'one-cry-child' }], ['ẹkún', 'tears, crying', { src: K }], ['ìbànújẹ́', 'sadness', { src: K }]] },
        ] },
        { h: 'When somebody did it', body: [
          { lines: [['Ó bà mí nínú jẹ́.', 'He made me sad. She made me sad.', { src: L }], ['Moróunkẹ́ fọ́ ọkàn mi sí wẹ́wẹ́.', 'Moróunkẹ́ broke my heart into little pieces.'], ['Adémọ́lá nìkan ni ẹni tó mọ ẹ̀dùn ọkàn mi.', 'Only Adémọ́lá knows the sorrow in my heart.']] },
          'A mirror can be [fọ́|broken] and so can a heart. English says it in the same way.',
        ] },
      ],
      home: 'When your child cries, ask first: *Kí ló dé?*, “What is it?” Then say for them what you see: *Inú rẹ bàjẹ́*, “You are sad”.',
      alone: 'Say *Inú mi dùn*, “I am happy”, and *Inú mi bàjẹ́*, “I am sad”, one after the other until you can change quickly.',
      play: [['race', 'A voice says how somebody feels. Ride up behind the lorry with that face on it.', { set: 'inside-me,it-comes-to-me' }]],
      read: [[F + '#part-3', 'My heart sank', 'Happy and sad, and what happens to your inside'], [F + '#part-7', 'What to say to somebody', 'When somebody else is crying']], from: [S.slr, S.wikt, S.jw] },
    { id: 'afraid', name: 'Afraid', line: 'Cats, leopards, and “Don’t be afraid”', pic: 'one-scared-child', lead: ['There are two ways to say it. In *Ẹ̀rù ń bà mí*, “I am scared”, fear comes over you. In *Mo bẹ̀rù*, “I am afraid of”, you come first, and after it you say what frightens you.'],
      blocks: [
        { h: 'I am scared', body: [
          { lines: [['Ẹ̀rù ń bà mí.', 'I am scared.'], ['Ṣé ẹ̀rù ń bà ẹ́?', 'Are you scared?'], ['Mo bẹ̀rù olóńgbò púpọ̀.', 'I am very afraid of cats.'], ['Àyà rẹ̀ já nígbà tó rí ẹkùn yẹn.', 'Her heart jumped when she saw that leopard.']] },
        ] },
        { h: 'To somebody who is scared', pic: 'one-hand-child', body: [
          { lines: [['w:s_beru', 'Don’t be afraid!'], ['x:3cb41c38', 'Don’t be afraid.', { note: 'The same, said a little longer.' }], ['Ẹ má bẹ̀rù.', 'Don’t be afraid.', { src: M, note: 'To an older person, or to several people.' }]] },
          { words: [['w:g_eru', 'fear', { pic: 'one-scared-child' }], ['ìgboyà', 'courage', { src: K }], ['ojo', 'coward', { src: K, note: 'An insult.' }]] },
        ] },
      ],
      home: 'Hide behind a door and jump out. Whoever was frightened says *Àyà mi já!*, “I got a fright!”',
      alone: 'Say what you are afraid of. Begin with *Mo bẹ̀rù*, and add an animal: *Mo bẹ̀rù ejò*, “I am afraid of snakes”.',
      play: [['whois', 'Grandma does not like dogs. Who takes which animal home?', { case: 3, one: 1 }], ['sandbox', 'In the yard a leopard can turn up. See who runs away.', {}]],
      read: [[F + '#part-6', 'Don’t be afraid', 'The two ways side by side, for fear, anger and shyness'], ['topics/?t=animals', 'Everything about animals', 'The ones to keep away from']], from: [S.slr, S.wikt, S.row] },
    { id: 'angry', name: 'Angry', line: 'To say that you are, and why', pic: 'one-angry-child', lead: ['Anger also begins with your inside: *Inú ń bí mi*, “I am angry”. The name of the feeling is [ìbínú|anger].'],
      blocks: [
        { h: 'I am angry', body: [
          { lines: [['Inú ń bí mi.', 'I am angry.'], ['Mo ya ìwé náà sí méjì nítorí inú bí mi gidigidi.', 'I tore the paper in two because I was very angry.'], ['Inú ò bí mi.', 'I am not angry.', { src: L }], ['Inú ò bí mi mọ́.', 'I am no longer angry.', { src: L }]] },
        ] },
        { h: 'Somebody else is', pic: 'one-angry-mum', body: [
          { lines: [['Yèyé mi a máa bínú ní ọ̀pọ̀ ìgbà lórí ohun tí kò tó nǹkan.', 'My mother often gets angry about something that is hardly worth it.'], ['Kò rí oorun sùn lálẹ́ àná; èyí múu bínú.', 'He could not sleep last night, and that made him angry.'], ['Wàhálà rẹ pọ̀jù, Àdùnní. Kí lo fẹ́ kí n ṣe fún ẹ?', 'You are too much trouble, Àdùnní. What do you want me to do for you?'], ['w:s_binu', 'Don’t be angry! I am sorry!']] },
          { words: [['bínú', 'to be angry', { src: R }], ['ìbínú', 'anger', { src: K }]] },
        ] },
      ],
      home: 'Whoever is angry may say so in Yorùbá, *Inú ń bí mi*, and the others have to listen until the end.',
      alone: 'Practise the step back: *Inú bí mi*, “I was angry”, and then *Inú ò bí mi mọ́*, “I am no longer angry”.',
      play: [['breeze', 'A sentence comes across the yard without one word. Was it anger, sadness or joy?', { set: 'inside-me' }]],
      read: [[F + '#part-6', 'Don’t be afraid, don’t be angry', 'How the person moves to the front'], [F + '#part-8', 'Sorry!', 'When somebody is angry with you']], from: [S.slr, S.row] },
    { id: 'worried', name: 'Worried, and calm again', line: 'What keeps you awake, and who calms you', pic: 'one-think-friend', lead: ['You feel a worry in your chest, *àyà*. You are calm again when your heart has come down to the ground: *Ọkàn mi balẹ̀*.'],
      blocks: [
        { h: 'Worried', body: [
          { lines: [['Àyà mí máa ń já nítorí a ò mọ bí ọ̀la ṣe máa rí.', 'I keep feeling anxious, because we don’t know what tomorrow will be like.'], ['Mi ò fẹ́ kí ọ̀rọ̀ mí máa dàmú ẹ.', 'I don’t want my affairs to worry you.'], ['Jùwọ́n ló gbà mí sílẹ̀ nígbà tí wàhálà pọ̀ fún mi.', 'It was Jùwọ́n who saved me when I had a lot of trouble.']] },
          { words: [['àníyàn', 'worry', { src: K }], ['wàhálà', 'trouble', { src: K }], ['ìrètí', 'hope', { src: K }]] },
        ] },
        { h: 'You calm somebody', body: [
          { lines: [['Farabalẹ̀ kí o gbóhùn wọn.', 'Calm down, so that you can hear their voices.'], ['Fi ara balẹ̀ ṣá, má ṣèjọ̀gbọ̀n.', 'Just calm down, and don’t make trouble.', { note: 'To a child, not to a friend who is worried.' }], ['Má ṣàníyàn.', 'Don’t worry.', { src: J }], ['Ṣe sùúrù.', 'Be patient.', { src: J }], ['Ìrètí ń bẹ, bí ẹ̀mí bá ti wà.', 'Where there is life, there is hope.']] },
        ] },
        { h: 'Calm again', pic: 'one-smile-friend', body: [
          { lines: [['Ọkàn mi balẹ̀.', 'I feel calm again.', { src: K }], ['x:8f5f3e68', 'Peace is important for everyone in the world.']] },
          { words: [['àlàáfíà', 'peace', { src: K }], ['sùúrù', 'patience', { src: K }]] },
          '[balẹ̀|reach the ground] is also what a bird does when it lands.',
        ] },
      ],
      home: 'When your child is too excited to listen, sit down on the floor together and say *Farabalẹ̀*, “Calm down”. Say it more slowly and more quietly each time.',
      alone: 'Breathe out and let your shoulders fall. Then say *Ọkàn mi balẹ̀*, “I feel calm again”.',
      read: [[F + '#part-5', 'Worried, and calm again', 'The chest, the heart and the ground']], from: [S.slr, S.wikt, S.jw] },
    { id: 'tired', name: 'I am tired', line: 'After work, and what you need then', pic: 'one-tired-dad', lead: ['“It” makes you tired, and nobody says what “it” is: *Ó rẹ̀ mí*. English has the same kind of “it” in “It’s raining”.'],
      blocks: [
        { h: 'Tired', body: [
          { lines: [['Ó rẹ̀ mí.', 'I am tired.'], ['Ó rẹ̀ mí gan-an.', 'I am very tired.', { src: L }], ['Àárẹ̀ mú mi.', 'I am worn out.', { src: R }], ['Òde ò wù mí lọ.', 'I don’t feel like going out.']] },
        ] },
        { h: 'Rest', pic: 'one-sit-grandma', body: [
          { lines: [['Ó sàn kí a sinmi.', 'We had better rest.', { src: K }], ['Mo fẹ́ sùn.', 'I want to sleep.', { src: K }]] },
          { words: [['w:f_re', 'I am tired', { pic: 'one-tired-child' }], ['sinmi', 'to rest', { src: K }], ['àárẹ̀', 'tiredness', { src: R }]] },
          'Yorùbá also has a greeting for somebody who is working or has worked: [Ẹ kú iṣẹ́|Well done, I greet you for the work].',
        ] },
      ],
      home: 'Whoever comes home from work or school falls into a chair and says *Ó rẹ̀ mí*, “I am tired”. Whoever is at home answers *Pẹ̀lẹ́*, “Sorry”.',
      alone: 'After the next long flight of stairs, say *Ó rẹ̀ mí gan-an*, “I am very tired”.',
      play: [['copyme', 'Hold a finger on the girl, and she falls asleep. Swipe up, and she jumps again.', { words: ['sun_to_sleep', 'jokoo_sit', 'fo_jump', 'sare_run'] }]],
      read: [[F + '#part-2', 'It has tired me', 'Put basins on a woman’s head, and watch the sentence grow']], from: [S.slr, S.row, S.wikt] },
    { id: 'sleep', name: 'Sleepy, and a good night', line: 'To go to bed, and to ask in the morning', pic: 'one-yawn-child', lead: ['Sleep comes over you: *Oorun ń kùn mí*. [Oorun|sleep] is not [oòrùn|sun]: listen for the low tones in the sun.'],
      blocks: [
        { h: 'In the evening', body: [
          { lines: [['Oorun ń kùn mí!', 'I am sleepy!'], ['Ṣé oorun ń kùn ẹ́?', 'Are you sleepy?'], ['Ẹ jẹ́ ká sùn díẹ̀, ṣùgbọ́n oorun ò kùn mí.', 'Let’s sleep a little. But I am not sleepy.'], ['Ẹ sùn bí ọmọ!', 'Sleep like a child!']] },
          { words: [['k:sun_to_sleep', 'to sleep', { pic: 'one-sleep-child' }], ['oorun', 'sleep', { src: K }], ['àlá', 'dream', { src: K }]] },
        ] },
        { h: 'In the morning', body: [
          { lines: [['Ṣé ẹ sùn dáadáa?', 'Did you sleep well?', { src: K, note: 'To an older person, or to several people.' }], ['Olú sùn fọnfọn lóru.', 'Olú slept soundly at night.'], ['Ọlárótìwọ́n sùn fọnfọn bí ẹfọ̀n.', 'Ọlárótìwọ́n slept as soundly as a buffalo.'], ['Àtàná ni mo ti ń sùn.', 'I have been sleeping since yesterday.'], ['Kò rí oorun sùn lálẹ́ àná; èyí múu bínú.', 'He could not sleep last night, and that made him angry.']] },
          '*Fọnfọn* is only for sleep. It says how deep the sleep is.',
        ] },
      ],
      home: 'In the evening ask *Ṣé oorun ń kùn ẹ́?*, “Are you sleepy?” In the morning tell each other who slept *bí ẹfọ̀n*, “like a buffalo”.',
      alone: 'Say the last sentence of your day in Yorùbá: *Mo fẹ́ sùn*, “I want to sleep”.',
      play: [['where', 'The boy is sleepy, hungry or thirsty. Take him to the right place.', { words: ['sun_to_sleep', 'jeun_eat', 'mu_to_drink'] }], ['callers', 'It is night, and somebody wants the moon.', { day: 4 }]],
      read: [['topics/?t=house&p=bedroom', 'The bedroom', 'The bed, the pillow and the blanket'], [F + '#part-1', 'Hunger is killing me', 'Sleep is the fifth of five sentences that work in the same way']], from: [S.slr, S.wikt] },
    { id: 'bored', name: 'Bored and fed up', line: 'To have had enough of something', pic: 'one-shrug-child', lead: ['[sú|tire of something] is what a thing does to you when you have had too much of it. Say what it is, and then *ti sú mi*.'],
      blocks: [
        { h: 'I have had enough', body: [
          { lines: [['Ilé ti sú mi, ibo ni a lè lọ?', 'I am tired of being at home. Where can we go?'], ['Ó ti sú mi.', 'I am fed up.', { src: R }], ['Iṣẹ́ ti sú mi.', 'I have had enough of work.', { src: L }]] },
          'Any word can stand at the beginning. *Ìrẹsì ti sú mi* is “I am tired of rice”.',
        ] },
        { h: 'Something better to do', pic: 'one-play-child', body: [
          { lines: [['Kí lo fẹ́ràn láti máa ṣe?', 'What do you like to do?'], ['Ṣé o fẹ́ràn láti máa ṣeré?', 'Do you like to play?'], ['Mo fẹ́ràn láti máa ṣeré.', 'I like to play.'], ['Ṣé o fẹ́ràn láti máa kọrin?', 'Do you like to sing?']] },
        ] },
        { h: 'Leave me alone', body: [
          { lines: [['Ọ̀gbẹ́ni, fi mí sílẹ̀ jọ̀ọ́.', 'Mister, leave me alone, please.', { note: 'To a stranger who doesn’t stop.' }]] },
        ] },
      ],
      home: 'On a rainy day one of you says *Ilé ti sú mi*, “I am tired of being at home”. The other has to answer with a place or a game.',
      alone: 'Make the sentence with three things that you have had enough of this week.',
      play: [['whois', 'Five people at a party say what they like and what they don’t like.', { case: 6, one: 1 }]],
      read: [[F + '#part-2', 'I have had enough of it', 'Tired, bored, and missing somebody']], from: [S.slr, S.row] },
    { id: 'comfort', name: 'To comfort somebody', line: 'A child who cries, a friend, somebody who is ill', pic: 'one-hand-friend', lead: ['If you know only one word, take *Pẹ̀lẹ́*. It says that you have seen what happened and that you feel it too. To an older person it is *Ẹ pẹ̀lẹ́*.'],
      blocks: [
        { h: 'A child cries', pic: 'one-cry-child', body: [
          { lines: [['w:s_pele', 'Sorry that happened to you!'], ['w:s_sunkun', 'Don’t cry!'], ['x:08a5ef78', 'Don’t cry, everything will be fine.'], ['Má sunkún mọ́.', 'Don’t cry any more.', { src: L }], ['Ṣe pẹ̀lẹ́.', 'Gently. Take it slowly.', { src: J }]] },
          { words: [['gbá mọ́ra', 'to hug', { src: J }]] },
        ] },
        { h: 'A friend has bad news', body: [
          { lines: [['Ẹ pẹ̀lẹ́.', 'I am sorry.', { note: 'To an older person, or to several people.' }], ['Áà, ó mà ṣe o.', 'Oh, what a pity.', { src: J }], ['Kò burú láti sunkún o.', 'It is all right to cry.', { src: J }]] },
        ] },
        { h: 'Somebody is ill', body: [
          { lines: [['Ẹ tọ́jú ara yín o.', 'Look after yourself.', { src: W, note: 'To an older person, or to several people.' }], ['Ara mi ń kóná ní òru mọ́jú, ọpẹ́lọpẹ́ Ṣayọ̀ tó tọ́jú mi.', 'My body was burning all night. Thank goodness for Ṣayọ̀, who looked after me.']] },
        ] },
      ],
      home: 'Let a doll or a teddy fall down. Your child picks it up and comforts it: *Pẹ̀lẹ́. Má sunkún*, “Sorry. Don’t cry”.',
      alone: 'Say *Pẹ̀lẹ́* whenever you see somebody stumble in a film.',
      play: [['story', 'A child falls in the road and goes home. What do people say?', {}], ['say', 'Something happens in a picture. What do you say?', {}]],
      read: [[F + '#part-7', 'What to say to somebody', 'Don’t cry, and don’t be afraid'], ['yoruba/unwell/', 'When somebody is unwell', 'Where it hurts, and what to do']], from: [S.slr, S.jw, S.wis] },
    { id: 'sorry', name: 'Sorry!', line: 'For what you did, and how to be forgiven', pic: 'brokenbowl', lead: ['English has one “sorry”. Yorùbá has one for what happened to somebody, *Pẹ̀lẹ́*, and another for what you did, *Má bínú*. It asks the other person not to be angry.'],
      blocks: [
        { h: 'It was me', body: [
          { lines: [['w:mabinu', 'I am sorry, don’t be angry.'], ['w:emabinu', 'I am sorry.', { note: 'To an older person, or to several people.' }], ['Ohun tí mo ṣe dùn mí gan-an.', 'I am truly sorry for what I did.', { src: J }], ['Dárí jì mí.', 'Forgive me.', { src: J }], ['Mo dárí jì ẹ́.', 'I forgive you.', { src: J }]] },
        ] },
        { h: 'Has he apologised?', pic: 'one-kneel-child', body: [
          { lines: [['Ṣé o ti tọrọ àforíjì?', 'Have you apologised?'], ['Ó sọ pé kí n má bínú.', 'He asked me not to be angry. She asked me not to be angry.']] },
          'To apologise is to beg, [tọrọ|beg for], for forgiveness, [àforíjì|forgiveness].',
        ] },
        { h: 'When you have to say no', body: [
          { lines: [['Mi ò lè bá ẹ ṣé, má bínú.', 'I am sorry, I can’t do it for you.'], ['Mo tọrọ àforíjì pé mi ò lè dé ibi tí wọ́n wà lónìí.', 'I apologise that I can’t get to where they are today.'], ['Pẹ̀lẹ́, mi ò ní omi.', 'Sorry, I don’t have any water.']] },
        ] },
      ],
      home: 'When two children have quarrelled, ask *Ṣé o ti tọrọ àforíjì?*, “Have you apologised?” They know then what you are waiting for.',
      alone: 'Think of three small accidents. Say for each one whether it needs *Pẹ̀lẹ́* or *Má bínú*.',
      play: [['say', 'Somebody has broken something, or has fallen down. Which sorry is it?', {}]],
      read: [[F + '#part-8', 'Sorry!', 'Two kinds of sorry, and the end of a quarrel']], from: [S.slr, S.jw] },
    { id: 'quarrel', name: 'A quarrel, and how it ends', line: 'Angry with each other, and friends again', pic: 'one-angry-friend', lead: ['This is a small story in sentences. Moyọ̀ and Bíbí are angry with each other, and somebody has to begin.'],
      blocks: [
        { h: 'They quarrel', body: [
          { lines: [['Moyọ̀ àti Bíbí ń bínú sí ara wọn.', 'Moyọ̀ and Bíbí are angry with each other.'], ['x:190ef0a5', 'Don’t fight with your friends.'], ['Ṣé o ti tọrọ àforíjì?', 'Have you apologised?'], ['w:mabinu', 'I am sorry, don’t be angry.'], ['x:aed40422', 'We are no longer fighting.']] },
          '[mọ́|any more] at the end of a sentence with “not” says that something has stopped.',
        ] },
        { h: 'Other people’s quarrels', body: [
          { lines: [['Àwọn méjì ń jà lójú títì.', 'Two people are fighting in the street.'], ['Mi ò lè dé mọ́ lónìí, torí àwọn ọ̀rẹ́ méjì yìí ti bá mi jà.', 'I can’t come today after all, because these two friends have quarrelled with me.']] },
          { words: [['ìjà', 'fight, quarrel', { src: K }], ['aáwọ̀', 'quarrel, disagreement', { src: J }], ['ọ̀rẹ́', 'friend', { src: K }]] },
        ] },
        { h: 'Friends', pic: 'one-smile-friend', body: [
          { lines: [['Mo fẹ́ràn àwọn ọ̀rẹ́ mi.', 'I love my friends.'], ['Bíbíire, Tìmílẹ́yìn àti Ṣẹ́gun jẹ́ ọ̀rẹ́ tímọ́tímọ́.', 'Bíbíire, Tìmílẹ́yìn and Ṣẹ́gun are close friends.']] },
        ] },
      ],
      home: 'Two hand puppets, or two socks, fight over a biscuit. Your child is the third one and makes peace.',
      alone: 'Tell the story of Moyọ̀ and Bíbí aloud, with the five sentences in order. Then give them other names.',
      read: [[F + '#part-8', 'A quarrel, and how it ends', 'The story of the last orange']], from: [S.slr, S.jw] },
    { id: 'love', name: 'I love you', line: 'To a child, a friend, your mother', pic: 'one-glad-friend', lead: ['Love is something that you do, so you come first: *Mo fẹ́ràn rẹ*, “I love you”. To your mother or your father it is *Mo fẹ́ràn yín*.'],
      blocks: [
        { h: 'To somebody', body: [
          { lines: [['x:83ede680', 'I love you.'], ['Mo fẹ́ràn yín.', 'I love you.', { src: L, note: 'To an older person, or to several people.' }], ['Mo nífẹ̀ẹ́ ẹyin ojú rẹ.', 'I love your eyes.'], ['Tí mo bá gbàgbé ohun gbogbo, ojú rẹ ni mi ò le gbàgbé.', 'If I forget everything else, I cannot forget your face.'], ['Ta lo fẹ́ràn?', 'Whom do you love?']] },
        ] },
        { h: 'In the family', pic: 'one-smile-mum', body: [
          { lines: [['Mo nífẹ̀ẹ́ màmá mi.', 'I love my mother.'], ['x:51c1fa00', 'I love my younger brothers and sisters very much.'], ['Mo nífẹ̀ẹ́ àwọn mọ̀lẹ́bí mi púpọ̀.', 'I love my relatives very much.'], ['x:68995b7e', 'The wife loves her husband.'], ['x:aab1b437', 'Parents’ love for their child has no end.']] },
          { words: [['k:ife_love', 'love'], ['w:feran', 'to love, to like']] },
        ] },
        { h: 'Things that you like', body: [
          { lines: [['x:8a654ab0', 'I like playing football.'], ['Mo fẹ́ràn ajá, ṣùgbọ́n mi ò fẹ́ràn ejò.', 'I like dogs, but I don’t like snakes.'], ['Mi ò fẹ́ràn wàrà.', 'I don’t like milk.']] },
          'For people and for things it is the same verb. English also “loves” both a child and a soup.',
        ] },
      ],
      home: 'Say *Mo fẹ́ràn rẹ*, “I love you”, when you say good night. Your child answers *Mo fẹ́ràn yín*, because you are older.',
      alone: 'Write a message with *Mo nífẹ̀ẹ́ rẹ*, “I love you”, to somebody who speaks Yorùbá, and see what comes back.',
      play: [['whois', 'Five people at a party say what they like and what they don’t like.', { case: 6, one: 1 }]],
      read: [[F + '#part-9', 'I love you', 'To a friend, your mother, or the person you want to marry']], from: [S.slr] },
    { id: 'missing', name: 'Missing somebody, missing home', line: 'For everybody with family far away', pic: 'one-sad-friend', lead: ['Longing is *àárò*. It calls you, and you come last: first *àárò*, then the person, then *ń sọ mí*.'],
      blocks: [
        { h: 'I miss you', body: [
          { lines: [['Àárò Wọnúọlá sọ mí.', 'I miss Wọnúọlá.'], ['Àárò rẹ ń sọ mí.', 'I miss you.', { src: L, note: 'To a friend or a child.' }], ['Àárò yín ń sọ mí.', 'I miss you.', { src: L, note: 'To an older person, or to several people.' }], ['Àárò ilé ń sọ mí.', 'I am homesick.', { src: J }], ['Ó máa ń ṣe mí bíi kí a jọ máa wà ní gbogbo ìgbà.', 'I often feel as if we should be together all the time.']] },
        ] },
        { h: 'Alone', body: [
          { lines: [['Ṣé o dá wà báyìí?', 'Are you lonely now?', { src: J }], ['Ṣe ìlérí fún mi pé ò ní fi mí sílẹ̀.', 'Promise me that you will not leave me.']] },
          { words: [['àárò', 'longing', { src: J }], ['dá wà', 'to be alone', { src: J }], ['ìlérí', 'promise', { src: K }]] },
        ] },
        { h: 'Together again', pic: 'one-wave-mum', body: [
          { lines: [['x:94e4037d', 'We are happy about your return from the journey.'], ['x:5745d946', 'The child smiled when they saw their mother.']] },
        ] },
      ],
      home: 'Record a voice message for somebody far away: *Àárò yín ń sọ mí*, “I miss you”. Let your child say it.',
      alone: 'Who do you miss today? Put the name in the middle of *Àárò … sọ mí*, and say it aloud.',
      read: [[F + '#part-2', 'I miss you', 'Touch a photo, and the sentence changes'], ['yoruba/how-are-you/', 'How are you?', 'What to ask once you have them on the phone']], from: [S.slr, S.jw] },
    { id: 'proud', name: 'Shy, proud and jealous', line: 'Three feelings that people notice in others', pic: 'one-shrug-friend', lead: ['You feel shy in your face, or rather your eyes: *Ojú ń tì mí*. [ojú|eye, face] is the word for both.'],
      blocks: [
        { h: 'Shy', body: [
          { lines: [['Ojú ń tì mí.', 'I am shy. I am ashamed.', { src: R }], ['Má tijú.', 'Don’t be shy.', { src: L }]] },
          { words: [['ìtìjú', 'shame, shyness', { src: K }]] },
        ] },
        { h: 'Proud', body: [
          { lines: [['Ìgbéraga kò dára rárá.', 'Pride is not good at all.']] },
          'This is the pride of somebody who looks down on others. Inside [ìgbéraga|pride] are [gbé|lift] and [ara|body]: you lift yourself up.',
        ] },
        { h: 'Jealous', body: [
          { lines: [['Àwọn ọ̀rẹ́ Adéṣẹwà ń jowú rẹ̀ nítorí ẹni tó ń fẹ́ nísìyí ní owó púpọ̀.', 'Adéṣẹwà’s friends are jealous of her, because the man she is seeing now has a lot of money.']] },
          { words: [['jowú', 'to be jealous', { src: 'OpenSLR 86, in a recorded sentence' }], ['ìgbéraga', 'pride', { src: K }]] },
        ] },
      ],
      home: 'When your child hides behind you in front of visitors, whisper *Má tijú*, “Don’t be shy”.',
      alone: 'Learn the long sentence about Adéṣẹwà in three pieces: her friends, *ń jowú rẹ̀*, “are jealous of her”, and the reason.',
      read: [[F + '#part-6', 'Don’t be shy', 'Fear, anger and shyness side by side']], from: [S.slr, S.wikt, S.row] },
    { id: 'goodnews', name: 'Good news and surprises', line: 'A birthday, a wedding, a new baby', pic: 'one-clap-child', lead: ['Yorùbá has greetings for many good days. Most of them begin with [Ẹ kú|I greet you for], and then comes what there is to celebrate.'],
      blocks: [
        { h: 'Congratulations', body: [
          { lines: [['x:d8291a6b', 'Congratulations!'], ['Ẹ kú ọjọ́ ìbí ooo, ọ̀jọ̀gbọ́n Ṣóyínká.', 'Happy birthday, Professor Ṣóyínká!'], ['Ẹ kú ayẹyẹ ìgbéyàwó!', 'Congratulations on the wedding!'], ['Ẹ kú ewu ọmọ.', 'Congratulations on the baby.', { src: K, note: '*Ewu* is “danger”: the danger of the birth is over.' }], ['Mo gba ìpè oríire kan láti ìlú òyìnbó.', 'I got a phone call with good news from abroad.']] },
          'Without [Ẹ|you, with respect] the greeting is for one friend: *Kú oríire*.',
        ] },
        { h: 'A surprise', pic: 'one-give-friend', body: [
          { lines: [['Ó yà mí lẹ́nu, ètè mí yà pẹ̀lú.', 'I was surprised. My lips opened too.'], ['x:6d063874', 'His or her behaviour surprised me.']] },
          { words: [['ìyàlẹ́nu', 'surprise', { src: K }], ['ẹ̀bùn', 'gift', { src: K }]] },
          'A surprise opens your mouth. That is why [ẹnu|mouth] is in *Ó yà mí lẹ́nu*.',
        ] },
      ],
      home: 'On a birthday the whole family calls *Ẹ kú ọjọ́ ìbí!*, “Happy birthday!” To a child it is *Kú ọjọ́ ìbí!*',
      alone: 'Send somebody *Kú oríire!*, “Congratulations!”, for something small: a good exam, a new job, a mended bicycle.',
      play: [['callers', 'Somebody wants a party with music. Bring what they call for.', { day: 3 }]],
      read: [[F + '#part-3', 'Surprise and courage', 'What the mouth and the chest do'], ['yoruba/how-are-you/', 'How are you?', 'The same greeting for work, for rain and for a journey']], from: [S.slr, S.wikt] },
    { id: 'death', name: 'When somebody has died', line: 'What to say to the family', pic: 'one-sad-mum', lead: ['A few words are enough. Which ones are right depends on who has died. If you don’t know, say *Ẹ pẹ̀lẹ́ o*.'],
      blocks: [
        { h: 'To the family', body: [
          { lines: [['Ẹ pẹ̀lẹ́ o.', 'I am so sorry.', { src: A, note: 'You can say this after any death.' }], ['Ẹ kú ìrọ́jú.', 'I greet you for bearing what is hard.', { src: A }], ['Ẹ kú ará fẹ́ra kù.', 'I greet you for the loss of one of your own.', { src: 'Yoruba Online, University of Georgia' }], ['Ẹ má barajẹ́. Ẹ mú ọkàn le.', 'Don’t lose heart. Be strong.', { src: W }], ['A dúpẹ́.', 'Thank you.', { src: A, note: 'The family answers this: “We give thanks”.' }]] },
        ] },
        { h: 'Only after a long life', body: [
          { lines: [['Ẹ kú àṣẹ̀yìndè.', 'For the family of an old person who has died.', { src: R }]] },
          'When somebody has died in old age, Yorùbá people celebrate the long life, and this greeting belongs to that day. Never say it when a child or a young person has died, because it would hurt the family. Say *Ẹ pẹ̀lẹ́ o* instead.',
        ] },
        { h: 'To speak about it', body: [
          { lines: [['Ikú Olóògbé Dúró Ládiípọ̀ dun gbogbo ìlú.', 'The death of the late Dúró Ládiípọ̀ grieved the whole town.', { note: 'He wrote plays and acted in them.' }]] },
          { words: [['ikú', 'death', { src: K }], ['ṣọ̀fọ̀', 'to mourn', { src: J }]] },
        ] },
      ],
      home: 'Before you visit a family in mourning, tell your child the one sentence that they need: *Ẹ pẹ̀lẹ́ o*, “I am so sorry”.',
      alone: 'Learn *Ẹ pẹ̀lẹ́ o* now. You won’t want to look it up on the day.',
      read: [[F + '#part-10', 'When somebody has died', 'The greetings, and what the family answers']], from: [S.arm, S.row, S.wis, S.slr] },
  ],
  sources: { 'Àárò màmá mi ń sọ mí': M, 'Ṣé ebi ń pa yín?': M, 'Inú rẹ bàjẹ́': M, 'Àyà mi já!': L, 'Mo bẹ̀rù ejò': M, 'Ẹ kú iṣẹ́': K, 'Ìrẹsì ti sú mi': M, 'Pẹ̀lẹ́. Má sunkún': M, 'Mo nífẹ̀ẹ́ rẹ': M, 'Àárò … sọ mí': M },
};
