// Every day: work and play. Seventeen parts in five groups, one activity for a class in each group, and a list of all the words. node tools/topics/world.mjs checks this file and turns it into doing.json, which world.js shows.
// The order: what somebody is doing now and can do, then a day from morning to night, then work, then how to hurry or stop somebody, and last free time.
// In the texts [Yorùbá|English] shows both, and *Yorùbá* stands alone because its English is beside it. Each form stands in the classes or the recordings, or its source is named.
const K = 'Wiktionary', M = 'put together from recorded sentences', R = 'OpenSLR 86, in a recorded sentence', W = 'our lesson on how to say what is done', G = 'our lesson on greetings';
const S = {
  wikt: ['Wiktionary', 'https://en.wiktionary.org/wiki/Category:Yoruba_lemmas'],
  slr: ['OpenSLR 86, sentences read aloud by Yorùbá speakers (CC BY-SA 4.0). The English is ours', 'https://www.openslr.org/86/'],
};
const D = 'yoruba/doing/', N = 'yoruba/when/';
export default {
  name: 'Every day: work and play', kind: 'everyday',
  lead: ['Somebody is in the bathroom, the homework is not done, and the neighbours are making a noise. These are the sentences for an ordinary day, from getting up to going to sleep.', 'Yorùbá verbs never change their form. Small words in front of them say whether something is happening now, happens often, or is already done: [Mo wẹ̀ ní òwúrọ̀|I bathed in the morning], [Mo máa ń wẹ̀|I usually bathe].'],
  start: [
    ['Ṣé o ti ṣe iṣẹ́ àmúrelé rẹ?', 'Have you done your homework?'],
    ['Ariwo yín ti pọ̀ jù.', 'You are making too much noise.'],
  ],
  groups: [
    { h: 'What people do', p: 'To say what somebody is doing, what you can do, what you like, and what you always do.', parts: ['now', 'canyou', 'like', 'usually'], teach: { h: 'What is the child doing?', p: 'About 10 minutes. Make some room.', body: [
      { steps: ['Walk on the spot and say *Ọmọ ń rìn*, “The child is walking”. Everybody walks and says it with you.', 'One child acts something without a word, for example sleeping or eating.', 'The others say the whole sentence: *Ọmọ ń sùn*, “The child is sleeping”.', 'Whoever said it first acts next. Later ask *Kí lò ń ṣe?*, “What are you doing?”, and the child who acts answers with *Mò ń*, “I am”, and the verb.'] },
    ] } },
    { h: 'From morning to night', p: 'Getting up, washing, going to bed, and what is planned for tomorrow.', parts: ['morning', 'night', 'days'], teach: { h: 'A whole day in the classroom', p: 'About 10 minutes.', body: [
      { steps: ['Everybody puts their head on the table and sleeps. Ask *Ṣé ẹ ti jí?*, “Are you awake?”, and everybody gets up.', 'Say *Bí mo bá jí, mo máa ń wẹ̀*, “When I wake up, I bathe”. Everybody washes without water.', 'The children say what comes next, and the class acts it: eating, walking, playing, sleeping.', 'At the end one child leads the whole day, and the class follows.'] },
    ] } },
    { h: 'Work', p: 'To go to work, to finish, to ask for help, and to learn something new.', parts: ['work', 'finish', 'help', 'learn'], teach: { h: 'Too heavy for one', p: 'About 10 minutes. You need a table or a full box.', body: [
      { steps: ['One child tries to lift the table and says *Mi ò lè gbé e*, “I cannot lift it”.', 'Then the child asks somebody: *Jọ̀wọ́, ràn mí lọ́wọ́*, “Please help me”. The two try together.', 'They ask more children, one at a time, until the table moves.', 'Everybody who helped hears *Ẹ ṣé fún ìrànlọ́wọ́ yín*, “Thank you for your help”.'] },
    ] } },
    { h: 'Hurry, wait, stop', p: 'What to say when somebody is too slow, too fast or too loud.', parts: ['hurry', 'stop'], teach: { h: 'Fast, slow, stop', p: 'About 5 minutes. Make some room.', body: [
      { steps: ['Everybody walks around the room. Say *Ẹ ṣe kíákíá*, “Hurry”, and they walk fast.', 'Say *Ẹ dúró*, “Stop, wait”, and nobody moves.', 'Say *Ẹ jókòó*, “Sit down”, and everybody sits. Mix the three.', 'Now a child gives the orders. Anybody who does the wrong thing gives the next one.'] },
    ] } },
    { h: 'Free time', p: 'To play, to dance, to watch something, and to talk about football.', parts: ['play', 'football', 'music', 'watch'], teach: { h: 'Can you do that?', p: 'About 10 minutes.', body: [
      { steps: ['Ask a child *Ṣé o lè jó?*, “Can you dance?” The child answers *Bẹ́ẹ̀ni, mo lè jó!*, “Yes, I can dance!”, and shows it.', 'Ask about singing and running too: [kọrin|sing], [sáré|run].', 'The children go around and ask each other. They look for somebody who can do all three.', 'At the end say *Jẹ́ ká jọ jó*, “Let us dance together”, and put on a song.'] },
    ] } },
  ],
  parts: [
    { id: 'now', name: 'What are you doing?', line: 'What is going on at this moment', pic: 'one-sweep-child', lead: ['Put *ń* before the verb, and it is happening now: [Ọmọ náà ń lùwẹ̀|The child is taking a bath]. To ask, say *Kí lò ń ṣe?*, “What are you doing?”'],
      blocks: [
        { h: 'In the house', body: [
          { lines: [['Ọmọ náà ń lùwẹ̀.', 'The child is taking a bath.'], ['Ìyá mi ń fi ọwọ̀ gbá ilé.', 'My mother is sweeping the house with a broom.'], ['Bàbá ń sọ̀rọ̀ lórí fóònù.', 'Father is talking on the phone.'], ['Àwọn ọ̀rẹ́ Fẹ́mi ń sọ̀rọ̀ kẹ́lẹ́kẹ́lẹ́ kí ẹlòmíràn má ba lè gbọ́ wọn.', 'Fẹ́mi’s friends are talking quietly, so that nobody else can hear them.']] },
        ] },
        { h: 'Through the window', pic: 'one-look-child', body: [
          { lines: [['Láti ojú fèrèsé ni mo ti ń rí gbogbo ohun tí wọ́n ń ṣe.', 'From the window I could see everything that they were doing.'], ['Àwọn ọ̀rẹ́ méjì ń ya àwòrán láàárọ̀ ọjọ́ náà.', 'That morning two friends were drawing pictures.']] },
          'With *ń* it can also be something that was going on in the past. The rest of the sentence tells you when.',
        ] },
        { h: 'Verbs for every day', body: [
          { words: [['k:rin_to_walk', 'to walk', { pic: 'one-walk-child' }], ['k:sare_run', 'to run', { pic: 'one-run-child' }], ['k:jokoo_sit', 'to sit', { pic: 'one-sit-child' }], ['k:dide_stand', 'to stand up', { pic: 'one-stand-child' }], ['k:jeun_eat', 'to eat', { pic: 'one-eat-child' }], ['k:mu_to_drink', 'to drink', { pic: 'one-drink-child' }], ['k:ko_write', 'to write', { pic: 'one-write-child' }], ['k:ka_read', 'to read, to count', { pic: 'one-read-child' }]] },
        ] },
      ],
      home: 'Call from another room: *Kí lò ń ṣe?*, “What are you doing?” Your child answers, and then calls the same question back to you.',
      alone: 'Look out of the window and say what three people are doing.',
      play: [['signs', 'A dog is standing in the gate. Say that it is sleeping, and it sleeps.', { yard: 1, one: 1 }], ['race', 'A voice says what somebody is doing. Ride up behind the lorry with that picture.', { set: 'what-is-he-doing', first: 1 }]],
      read: [[N + '#part-2', 'Morning: what is going on', 'People on their way to the farm, and a phone call']], from: [S.slr] },
    { id: 'canyou', name: 'Can you do that?', line: 'I can, I can’t, and I never learned it', pic: 'one-jump-child', lead: ['*Lè* before the verb is “can”, and *ò lè* is “cannot”. For something that a person has learned you also hear [mọ̀|to know].'],
      blocks: [
        { h: 'I can', body: [
          { lines: [['Ṣé o lè jó?', 'Can you dance?'], ['Bẹ́ẹ̀ni, mo lè jó!', 'Yes, I can dance!'], ['Ṣé àbúrò rẹ lè rìn?', 'Can your little brother or sister walk?'], ['x:8bf8b9b1', 'A water turtle can swim well.']] },
        ] },
        { h: 'I can’t', pic: 'one-shrug-child', body: [
          { lines: [['Ó ti tóbi jù, mi ò lè gbé e.', 'It is too big, I cannot lift it.'], ['Mi ò lè bá ẹ ṣé, má bínú.', 'I cannot do it for you, don’t be angry.'], ['x:d7ae95fd', 'It is difficult for me to see in the dark.']] },
        ] },
        { h: 'What people have learned', body: [
          { lines: [['Àwọn adánilárayá náà mọ̀ọ́ jó púpọ̀.', 'Those entertainers dance very well.'], ['Àwọn kan sọ pé mi ò mọ oúnjẹ sè.', 'Some people say that I can’t cook.'], ['Bàbá mi gbọ́ òyìnbó, ṣùgbọ́n kò fi bẹ́ẹ̀ mọ̀ọ́ sọ.', 'My father understands English, but he does not speak it very well.', { note: '*Gbọ́* is “to hear”. With a language it is “to understand”.' }]] },
        ] },
      ],
      home: 'Take turns to ask for something harder each time: *Ṣé o lè …?*, “Can you …?” Whoever can do it shows it.',
      alone: 'Say two things that you can do, and one that you cannot.',
      play: [['forehead', 'Hold the phone to your forehead. The others act what somebody is doing, and you guess the verb.', { deck: 'act' }]],
      read: [[D + '#part-8', 'I can’t, and I’m late', 'To refuse without hurting anybody']], from: [S.slr] },
    { id: 'like', name: 'What do you like to do?', line: 'Singing, running, playing, and what you don’t like', pic: 'one-glad-child', lead: ['To like doing something is *fẹ́ràn láti máa*, and then the verb. For a thing, *fẹ́ràn* alone is enough.'],
      blocks: [
        { h: 'You ask', body: [
          { lines: [['Kí lo fẹ́ràn láti máa ṣe?', 'What do you like to do?'], ['Ṣé o fẹ́ràn láti máa sáré?', 'Do you like to run?'], ['Ṣé o fẹ́ràn láti máa kọrin?', 'Do you like to sing?'], ['Ṣé o fẹ́ràn láti máa ṣeré?', 'Do you like to play?']] },
        ] },
        { h: 'You answer', body: [
          { lines: [['Mo fẹ́ràn láti máa ṣeré.', 'I like to play.'], ['x:48e26061', 'Adé likes to sing.'], ['x:8a654ab0', 'I like football.'], ['Mi ò fẹ́ràn kẹ̀kẹ́.', 'I don’t like the bicycle.']] },
        ] },
        { h: 'Do you feel like it?', pic: 'one-shrug-child', body: [
          { lines: [['Ṣé o fẹ́ ṣeré?', 'Do you want to play?'], ['x:f5d36db8', 'I want to play.'], ['Òde ò wù mí lọ.', 'I don’t feel like going out.']] },
        ] },
      ],
      home: 'On a walk you ask each other *Kí lo fẹ́ràn láti máa ṣe?*, “What do you like to do?” Nobody may give the same answer twice.',
      alone: 'Say what you like to do on a free day.',
      play: [['copyme', 'Make the girl jump, clap, sing and dance, and hear the word each time.', { words: ['fo_jump', 'patewo_clap', 'jo_dance', 'korin_sing'] }]],
      read: [['topics/?t=food&p=like', 'What you like, and what you don’t eat', 'The same verb, with food']], from: [S.slr] },
    { id: 'usually', name: 'What you always do', line: 'Every day, only on Saturdays, or sometimes', pic: 'clock', lead: ['*Máa ń* before the verb says that something happens again and again. It can be every day, or every time something else happens.'],
      blocks: [
        { h: 'Again and again', body: [
          { lines: [['x:b2cf8d30', 'We usually pray at night.'], ['Bí mo bá jí, mo máa ń wẹ̀.', 'When I wake up, I bathe.'], ['Bí o bá jẹun, kí lo máa ń mu?', 'When you eat, what do you drink?'], ['Ilé ayé gba jẹ́jẹ́ ni bàbá máa ń sọ.', '“Life has to be taken gently” is what Father always says.']] },
        ] },
        { h: 'A question for an adult', body: [
          { lines: [['Ṣé o máa ń mutí?', 'Do you drink alcohol?', { note: 'A doctor may ask this. To an older person it is *Ṣé ẹ máa ń mutí?*' }]] },
        ] },
        { h: 'Seldom, or only sometimes', body: [
          { lines: [['Mi ò kí n fi bẹ́ẹ̀ ṣeré níta.', 'I don’t play outside very much.'], ['Ọjọ́ àbámẹ́ta nìkan ni mo máa ma lọ sí ibi iṣẹ́.', 'I will only be going to work on Saturdays.'], ['Ẹ̀rọ ayélujára máa ń parọ́ nígbà mìíràn.', 'The internet sometimes tells lies.']] },
          { words: [['lójoojúmọ́', 'every day', { src: R }], ['ní gbogbo ìgbà', 'all the time', { src: R }], ['nígbà mìíràn', 'sometimes', { src: R }]] },
        ] },
      ],
      home: 'Each of you says one thing that somebody in the family always does. The others guess who it is.',
      alone: 'Say three things that you do every morning, in order. Begin each with *Mo máa ń*, “I usually”.',
      read: [[N + '#part-3', 'Midday: what you can count on', 'Promises, plans and good wishes']], from: [S.slr] },
    { id: 'morning', name: 'Getting up', line: 'Awake, washed, dressed, and hungry', pic: 'skymorning', lead: ['To an older person you say *Ṣé ẹ ti jí?*, “Are you awake?” With *ẹ* it is respectful.'],
      blocks: [
        { h: 'Are you awake?', body: [
          { lines: [['Bàbá àgbà, ṣé ẹ ti jí?', 'Grandfather, are you awake?'], ['Ká máa gbàdúrà tí a bá jí dára púpọ̀.', 'It is very good to pray when we wake up.']] },
        ] },
        { h: 'To wash', pic: 'one-bathe-child', body: [
          { lines: [['Lọ wẹ̀ kí o yé rùn.', 'Go and have a bath, so that you stop smelling.'], ['x:e7625d0c', 'I bathed in the morning.'], ['Mo ò tíì wẹ̀ láti àárọ̀.', 'I have not washed since this morning.'], ['Ta ló fi omi tí mo pọn wẹ̀?', 'Who has washed with the water that I fetched?']] },
        ] },
        { h: 'To get ready and eat', pic: 'one-dress-child', body: [
          { lines: [['Kí lo fẹ́ wọ̀?', 'What do you want to wear?'], ['Folúkẹ́ ti múra tán kí àwọn àlejòo rẹ̀ tó dé.', 'Folúkẹ́ had finished getting ready before her visitors came.'], ['Kí la lè jẹ lówurọ̀ yìí, ebi gan ni mo bá jí.', 'What can we eat this morning? I woke up really hungry.'], ['Gba owó yìí kí o fi jẹun àárọ̀.', 'Take this money for your breakfast.']] },
          { words: [['jí', 'to wake up', { src: R }], ['k:we_to_bathe', 'to bathe', { pic: 'one-bathe-child' }], ['múra', 'to get ready', { src: R, pic: 'one-dress-child' }], ['oúnjẹ àárọ̀', 'breakfast', { src: K }]] },
        ] },
      ],
      home: 'In the morning your child knocks at every bedroom door and calls *Ṣé ẹ ti jí?*, “Are you awake?”',
      alone: 'Say what you did this morning, one sentence for each thing.',
      play: [['where', 'Hear what the boy wants to do, and take him to the place for it.', { words: ['we_to_bathe', 'jeun_eat', 'mu_to_drink'] }], ['space-day', 'A family gets up, eats and goes out. Touch anybody, and hear what they are doing.', {}]],
      read: [['topics/?t=body&p=wash', 'Washing', 'Soap, hands, teeth and hair'], ['yoruba/good-morning/', 'Good morning', 'What to say first']], from: [S.slr, S.wikt] },
    { id: 'night', name: 'Going to bed', line: 'Feet washed, and then to sleep', pic: 'skynight', lead: ['“To go to sleep” and “to sleep” are one word, *sùn*. The sleep that you get is *oorun*.'],
      blocks: [
        { h: 'Before bed', body: [
          { lines: [['Màmá ní kí a máa fọ ẹsẹ̀ kí a tó bọ́ sórí ibùsùn.', 'Mum says that we should wash our feet before we get into bed.'], ['Ó dáa kí á gbàdúrà kí a tó sùn.', 'It is good to pray before we sleep.'], ['Àgbàdo yíyan ni mo fẹ́ jẹ sùn.', 'Roast maize is what I want for supper.', { note: '*Jẹ sùn* is “to eat and sleep”.' }]] },
        ] },
        { h: 'Did you sleep well?', pic: 'one-sleep-child', body: [
          { lines: [['x:beb2832a', 'Sleep well.'], ['Olú sùn fọnfọn lóru.', 'Olú slept soundly at night.'], ['Orí ẹní ni mo sùn mọ́jú.', 'I slept on a mat all night.'], ['Mo ti sùn lé ọrùn mi.', 'I have slept on my neck.', { note: 'Now it hurts.' }], ['Kò rí oorun sùn lálẹ́ àná; èyí múu bínú.', 'He could not sleep last night, and that made him angry.']] },
        ] },
        { h: 'In the daytime', body: [
          { lines: [['Ẹ jẹ́ ká sùn díẹ̀, ṣùgbọ́n oorun ò kùn mí.', 'Let’s sleep a little. But I am not sleepy.'], ['Àtàná ni mo ti ń sùn.', 'I have been sleeping since yesterday.']] },
          { words: [['k:sun_to_sleep', 'to sleep', { pic: 'one-sleep-child' }], ['w:g_oorun', 'sleep', { pic: null }], ['ẹní', 'mat', { src: K }], ['ibùsùn', 'bed', { src: K, pic: 'bed' }]] },
        ] },
      ],
      home: 'The last words of the day are *Sùn dáadáa*, “Sleep well”. Your child says them to everybody, and to the toys too.',
      alone: 'Say how you slept last night.',
      play: [['house', 'Everything in the house is asleep. Touch a thing, and it wakes up and says its name.', {}]],
      read: [['topics/?t=feelings&p=sleep', 'Sleepy, and a good night', 'To say good night, and that you are sleepy']], from: [S.slr, S.wikt] },
    { id: 'days', name: 'Yesterday, today, tomorrow', line: 'What you did, and what you will do', pic: 'one-think-child', lead: ['For yesterday the verb needs no small word at all: [Mo wẹ̀|I bathed]. For tomorrow you put *máa* before it, and “I will” is often short: *màá*.'],
      blocks: [
        { h: 'Yesterday', body: [
          { lines: [['x:1d0cfb91', 'I met my friend yesterday.'], ['Lánàá, ìyá ń fọ aṣọ.', 'Yesterday Mother was washing clothes.'], ['Kí ló dé tò ń pè mí lánàá?', 'Why were you calling me yesterday?']] },
        ] },
        { h: 'Today', body: [
          { lines: [['Kí lẹ ṣe ní kílàsì lénìí?', 'What did you do in class today?', { note: '*Ẹ* asks several children, or an older person.' }], ['x:2a12f378', 'She did not go to school today.', { note: 'It can also be “he”.' }], ['x:231023c0', 'We shall see one another in the evening.']] },
        ] },
        { h: 'Tomorrow', body: [
          { lines: [['Màá ṣeré lọ́la.', 'I will play tomorrow.'], ['x:463df2e7', 'I will go to the market tomorrow.'], ['Mi ò ní lọ sí ọjà ní ọ̀la.', 'I will not go to the market tomorrow.'], ['Mo ní kí Òkèjọbí pè mí lórí ẹ̀rọ ìbánisọ̀rọ̀ tó bá di ọ̀la.', 'I told Òkèjọbí to call me on the phone tomorrow.'], ['Ọ̀la ni ìsimi ọlọ́jọ́ gbọọrọ máa bẹ̀rẹ̀.', 'The long holiday begins tomorrow.']] },
          { words: [['k:ana_yesterday', 'yesterday', { pic: null }], ['k:oni_today', 'today', { pic: null }], ['ọ̀la', 'tomorrow', { src: K }]] },
        ] },
      ],
      home: 'At supper everybody says one thing that they did today and one that they will do tomorrow.',
      alone: 'Say one sentence for yesterday and one for tomorrow with the same verb.',
      read: [['yoruba/days/', 'Which day?', 'How the days are counted, and the seven names'], ['yoruba/plans/', 'Making plans', 'To agree on a day and an hour']], from: [S.slr, S.wikt] },
    { id: 'work', name: 'At work', line: 'To have work, to look for it, and to do it well', pic: 'one-lift-child', lead: ['Anybody who is working is greeted with *Ẹ kú iṣẹ́*, and you can say it to a stranger in the street. [Iṣẹ́|work] is in it, and it thanks people for the work they are doing.'],
      blocks: [
        { h: 'How is work?', body: [
          { lines: [['x:38166aa1', 'How is work going?'], ['Mò ń ṣe iṣẹ́ mi dáadáa.', 'I am doing my work well.'], ['Kú iṣẹ́ takuntakun, ìwọ ọmọ yìí.', 'Well done for working so hard, child.', { note: 'To an adult you would say *Ẹ kú iṣẹ́*.' }]] },
        ] },
        { h: 'Where you work', body: [
          { lines: [['Ibi tí mo ti ń ṣiṣẹ́ nìyí.', 'This is where I work.'], ['Mò ń jáde lọ sí ibi iṣẹ́ láti lọ gba owó oṣù.', 'I am going out to work to collect my salary.'], ['Ọmọ iṣẹ́ méjì ló wà ní ibi iṣẹ́ yín.', 'There are two apprentices at your place of work.'], ['Wọ́n ti gbé iṣẹ́ mìíràn fún mi.', 'They have given me other work.']] },
        ] },
        { h: 'No work, and too much of it', pic: 'one-tired-child', body: [
          { lines: [['Iṣẹ́ ni wọ́n ń wá kiri.', 'They are going around looking for work.'], ['Láti ìgbà tí Ọlákúnlé ti kàwé tán, kò tíì ríṣẹ́.', 'Since Ọlákúnlé finished his studies, he has not found work.'], ['À ń ṣiṣẹ́ kí a tó rówó ni.', 'We have to work before we get money.'], ['Mi ò lè wá kú nítorí iṣẹ́ ẹni ẹlẹ́ni.', 'I am not going to kill myself over somebody else’s work.']] },
          { words: [['iṣẹ́', 'work', { src: K }], ['ṣiṣẹ́', 'to work', { src: R }], ['òṣìṣẹ́', 'worker', { src: K }], ['owó oṣù', 'salary', { src: R }], ['ìsinmi', 'rest, holiday', { src: K }]] },
        ] },
      ],
      home: 'When somebody is cooking or repairing something, your child goes to them and says *Ẹ kú iṣẹ́*, “Well done with the work”.',
      alone: 'Say where you work or study, and how it is going.',
      play: [['rush', 'You work at a food stall, and everybody is hungry. Listen to what they want.', {}]],
      read: [['topics/?t=family&p=work', 'What people do', 'Doctor, tailor, driver and farmer'], ['topics/?t=feelings&p=tired', 'I am tired', 'After work']], from: [S.slr, S.wikt] },
    { id: 'finish', name: 'Have you finished?', line: 'To begin, to go on, and to be done', pic: 'one-write-child', lead: ['*Ti* before the verb says that it is done. *Parí* is “to finish”. So *A ti parí iṣẹ́* is “We have finished the work”.'],
      blocks: [
        { h: 'Is it done?', body: [
          { lines: [['Ṣé o ti ṣe iṣẹ́ àmúrelé rẹ?', 'Have you done your homework?'], ['A ti parí iṣẹ́, a dúpẹ́.', 'We have finished the work, thank God.'], ['x:22a3e344', 'I finished my work on time.']] },
        ] },
        { h: 'Not yet', pic: 'clock', body: [
          { lines: [['Iṣẹ́ ṣì pọ̀ nílẹ̀ táa fẹ́ ṣe.', 'There is still a lot of work for us to do.'], ['x:5ff0c182', 'I will finish my work tonight.'], ['Báwo ni mo ṣe fẹ́ parí iṣẹ́ yìí ná?', 'How am I going to finish this work?'], ['Ọjọ́ mẹ́wa ni ó kù kí a kásẹ̀ gbogbo ètò nílẹ̀.', 'Ten days are left for us to finish all the arrangements.']] },
        ] },
        { h: 'To begin', body: [
          { lines: [['Wọ́n ṣẹ̀ṣẹ̀ bẹ̀rẹ̀ sí ní kọ́ ilé òhún ni.', 'They have only just begun to build that house.']] },
          { words: [['k:pari_finish', 'to finish', { pic: null }], ['bẹ̀rẹ̀', 'to begin', { src: K }], ['iṣẹ́ àmúrelé', 'homework', { src: R }]] },
        ] },
      ],
      home: 'Ask with *Ṣé o ti …?*, “Have you …?”, for everything that has to happen before you leave the house. Your child checks it and answers.',
      alone: 'Say one thing that you have finished today, and one that you will finish tonight.',
      read: [[N + '#part-4', 'Evening: what is done and what is not yet done', 'The same people on their way home']], from: [S.slr, S.wikt] },
    { id: 'help', name: 'To help somebody', line: 'To ask for help, to offer it, and to do it together', pic: 'one-give-child', lead: ['There are two ways. *Ràn mí lọ́wọ́* is “help me”. With *bá mi* before a verb you ask somebody to do that one thing for you or with you.'],
      blocks: [
        { h: 'Help me', body: [
          { lines: [['x:c7257e12', 'Please, help me.'], ['x:5f1d993d', 'How can I help you?'], ['x:554f914f', 'Thank you for your help.']] },
        ] },
        { h: 'Do it for me', body: [
          { lines: [['Bá mi gbé ìwé wá.', 'Bring me a book.'], ['Lọ bá mi ra owó sí orí ẹ̀rọ ìbánisọ̀rọ̀ mi.', 'Go and buy credit for my phone.'], ['Èmi ni mo bá àbúrò mi ṣe iṣẹ́ àmúrelé rẹ̀.', 'I was the one who did my little brother’s homework with him.'], ['Gbogbo èyí ni mo ti ṣe fún ẹ, ǹjẹ́ ìwọ́ lè ṣe èyí fún mi?', 'I have done all this for you. Can you do this for me?']] },
        ] },
        { h: 'Together', body: [
          { lines: [['x:ea63e03a', 'My opinion is that we should work together.'], ['Jẹ́ ká jọ lọ jẹun níta.', 'Let’s go and eat out together.']] },
          '*Jọ* before the verb is “together”.',
        ] },
      ],
      home: 'Ask your child for help with something real today, and thank them in Yorùbá when it is done.',
      alone: 'Think of one thing that you need help with. Ask for it with *Bá mi*, and a verb after it.',
      play: [['home', 'Grandma and Grandpa need help. Hear the whole sentence, and do what they ask.', {}], ['helper', 'Wipe it, hold it or throw it away: do what Grandma says.', {}]],
      read: [['topics/?t=house&p=bring', 'Bring it here, put it there', 'To fetch things at home'], [D, 'Bring, take and give', 'Why one errand needs several verbs']], from: [S.slr] },
    { id: 'learn', name: 'Learning and trying', line: 'A trade, a language, the piano, an exam', pic: 'one-read-child', lead: ['*Kọ́* is “to learn” and also “to teach”. Who learns from whom shows in the sentence.'],
      blocks: [
        { h: 'To learn', body: [
          { lines: [['Àwọn ọmọ náà fẹ́ kọ́ èdè Yorùbá.', 'The children want to learn Yorùbá.'], ['Mo fẹ́ kọ́ bí wọ́n ti ń tẹ dùùrù.', 'I want to learn how to play the piano.'], ['Ṣé iṣẹ́ lo fẹ́ kọ́ àbí ìwé lo fẹ́ kà?', 'Do you want to learn a trade, or do you want to study?'], ['Láti mọ iṣẹ́ náà, ó gba ìfarabalẹ̀.', 'To learn that work takes patience.']] },
        ] },
        { h: 'To teach', body: [
          { lines: [['Àwọn ọ̀rẹ́ mi ni wọ́n kọ́ mi bí wọ́n ṣe máa ń se oúnjẹ.', 'It was my friends who taught me how to cook.'], ['Wọn ò kọ́ ẹ bí wọ́n ṣe ń wa ọkọ̀ ni?', 'Did nobody teach you how to drive?']] },
        ] },
        { h: 'To try, and to do well', pic: 'one-clap-child', body: [
          { lines: [['Mo ti gbìyànjú ohun tí mo lè dá lárà.', 'I have tried everything that I can.'], ['Iṣẹ́ àmúrelé tí olùkọ́ àgbà fún wa yìí le gan o.', 'This homework that the head teacher gave us is really hard.'], ['Aríṣekọ́lá ṣe dáadáa nínú ìdánwò.', 'Aríṣekọ́lá did well in the exam.'], ['x:84057377', 'You did a good job.'], ['x:fdc5ba52', 'If you work hard, you will succeed.']] },
          { words: [['kọ́', 'to learn, to teach', { src: R }], ['gbìyànjú', 'to try', { src: K }], ['ìdánwò', 'exam', { src: K }]] },
        ] },
      ],
      home: 'Your child teaches you something that they can do and you can’t. At the end say *O ṣe iṣẹ́ tó dára*, “You did a good job”.',
      alone: 'Say what you want to learn: *Mo fẹ́ kọ́*, “I want to learn”.',
      play: [['parrot', 'Your child is the teacher. Does the word belong to the picture, or has the parrot learned it wrong?', { words: ['jokoo_sit', 'sun_to_sleep', 'jeun_eat', 'sare_run'] }]],
      read: [['topics/?t=school', 'School and books', 'Pencils, tables and chairs, and the people in a classroom']], from: [S.slr, S.wikt] },
    { id: 'hurry', name: 'Hurry up! Slowly!', line: 'When somebody is too slow, or too fast', pic: 'one-run-child', lead: ['*Yára* and *ṣe kíákíá* both hurry somebody up. To slow them down, say *pẹ̀lẹ́* (gently) or *díẹ̀díẹ̀* (little by little).'],
      blocks: [
        { h: 'Faster', body: [
          { lines: [['x:dba39001', 'Hurry up and come here.'], ['Ẹ ṣe kíákíá kí a má bàa pẹ́ dé.', 'Hurry, so that we do not get there late.'], ['Ṣé o lè rìn kíá ju báyi lọ?', 'Can you walk faster than this?']] },
        ] },
        { h: 'Slower', pic: 'one-walk-child', body: [
          { lines: [['x:80e67e5f', 'Walk slowly.'], ['x:b739ecf5', 'Please, do it gently.'], ['x:a4bcd53e', 'The food is hot. Please wait a little for it to cool down.'], ['Ọ̀rẹ́ mi má ṣe kánjú ju kádàrá.', 'My friend, don’t be in more of a hurry than your destiny.', { note: 'What is meant for you will come in its own time.' }]] },
          { words: [['k:yara_hurry', 'to hurry', { pic: null }], ['kíákíá', 'quickly', { src: R }], ['díẹ̀díẹ̀', 'slowly, little by little', { src: R }], ['dúró', 'to stop, to wait', { src: R }]] },
        ] },
      ],
      home: 'Play a race in slow motion. Call *Rìn díẹ̀díẹ̀*, “Walk slowly”, and whoever arrives last has won.',
      alone: 'Walk across the room twice, and say each time how you are walking.',
      play: [['race', 'The faster you come up behind the right lorry, the higher its load flies.', { set: 'what-is-he-doing' }]],
      read: [['yoruba/telling-time/#part-5', 'Too early, too late', 'When somebody has to wait for you']], from: [S.slr] },
    { id: 'stop', name: 'Stop it!', line: 'Too much noise, and hands where they should not be', pic: 'one-angry-child', lead: ['“Don’t” is *má* or *má ṣe* before the verb. To several people or to somebody older it is *ẹ má*.'],
      blocks: [
        { h: 'Too loud', pic: 'one-listen-child', body: [
          { lines: [['Ariwo yín ti pọ̀ jù.', 'You are making too much noise.'], ['Àwọn wo ló ń pariwo láàárọ̀ kùtùkùtù báyìí?', 'Who is making a noise so early in the morning?'], ['Ṣó o lè jáde kúrò nínú yàrá mi?', 'Can you get out of my room?']] },
        ] },
        { h: 'Don’t do that', body: [
          { lines: [['x:72ecaf6c', 'Don’t do that.'], ['x:2ad44fca', 'Don’t touch it, it may get damaged.'], ['x:190ef0a5', 'Don’t fight with your friends.'], ['Rọra máa gbá èyàn jàre, ṣé ò mọ̀ pé ọwọ́ rẹ máa ń dùyan ni?', 'Don’t hit people so hard! Don’t you know that your hand hurts people?'], ['Fi ara balẹ̀ ṣá, má ṣèjọ̀gbọ̀n.', 'Just calm down, and don’t make trouble.']] },
        ] },
        { h: 'And if nobody listens', body: [
          { lines: [['A sọ fún un, ṣùgbọ́n kò gbọ́.', 'We told him, but he did not listen.', { note: 'It can also be “her” and “she”.' }], ['Ọmọ yìí ò kí ń gbọ́ràn ṣá.', 'This child simply never listens.'], ['O gbọdọ̀ gbọ́ ohun tí mo bá sọ fún ẹ, èmi ni mo bí ẹ.', 'You must listen to what I tell you. I gave birth to you.']] },
          { words: [['ariwo', 'noise', { src: K }], ['pariwo', 'to make a noise', { src: R }], ['gbọ́ràn', 'to listen, to obey', { src: R }]] },
        ] },
      ],
      home: 'Change places for five minutes: your child is the parent. You make a noise, and your child tells you to stop.',
      alone: 'Say what you would call through the wall to loud neighbours.',
      play: [['helper', 'Grandma says what to do with a thing, and what not to touch.', {}]],
      read: [['topics/?t=house&p=neighbours', 'The neighbours', 'Noise, and how to complain about it'], ['topics/?t=feelings&p=quarrel', 'A quarrel, and how it ends', 'When it went too far']], from: [S.slr, S.wikt] },
    { id: 'play', name: 'Let’s play', line: 'In the garden, in the rain, and when it is only a joke', pic: 'one-laugh-child', lead: ['“To play” is *ṣeré*, and [eré|play, a game] is in it. The same word is used when somebody is only joking.'],
      blocks: [
        { h: 'Come and play', body: [
          { lines: [['Ẹ jẹ́ ká ṣeré!', 'Let us play!'], ['x:af14b21e', 'We will play in the garden.'], ['Ẹ jẹ́ ká ṣeré nínú òjò.', 'Let’s play in the rain.'], ['Kí Ajíjọlá wọlé kí á jọ ṣeré.', 'Let Ajíjọlá come in, so that we can play together.']] },
        ] },
        { h: 'Where are they?', pic: 'rain', body: [
          { lines: [['Áà! Inú òjò làwọn ọmọ yí ti ń ṣeré.', 'Ah! These children are playing in the rain.'], ['Àgbàlá bàbá Fọlákẹ́ ni àwọn ọmọ ti máa ń ṣeré ní ìrọ̀lẹ́.', 'In the evening the children play in Fọlákẹ́’s father’s yard.'], ['Òpẹ́bí ni àwọn ọ̀rẹ́ rẹ̀ ti lọ ń ṣeré.', 'His friends have gone to Òpẹ́bí to play.', { note: 'Òpẹ́bí is a part of Lagos.' }]] },
        ] },
        { h: 'Are you joking?', body: [
          { lines: [['Mi ò ṣeré o; òdodo ọ̀rọ̀ ni.', 'I am not joking. It is the truth.']] },
          { words: [['k:sere_play', 'to play', { pic: 'one-play-child' }], ['k:ere_game', 'play, a game', { pic: null }], ['k:isere_toy', 'toy', { pic: null }]] },
        ] },
      ],
      home: 'Before a game your child calls everybody together: *Ẹ jẹ́ ká ṣeré!*, “Let us play!”',
      alone: 'Say where you played when you were a child.',
      play: [['sandbox', 'A yard to play in. Bring things in, join them, and see what happens.', {}], ['climb', 'Say the word with the goat, one sound at a time, before the water comes.', { words: ['sare_run', 'sere_play', 'korin_sing'] }]],
      read: [['topics/?t=feelings&p=laugh', 'Laughing and smiling', 'When something is funny']], from: [S.slr] },
    { id: 'football', name: 'Football', line: 'To kick, to score, and to have sore legs', pic: 'one-play-child', lead: ['*Gbá bọ́ọ̀lù* is “to play football”. [Gbá|to hit, to kick, to sweep] goes with the ball and with a broom.'],
      blocks: [
        { h: 'On the pitch', body: [
          { lines: [['x:50ac55e8', 'They kicked the ball.'], ['Mo gbá bọ́ọ̀lù wọ’nú àwọ̀n fún ìgbà àkọ́kọ́.', 'I kicked the ball into the net for the first time.'], ['Ọ̀rẹ́ mi gbá bọ́ọ̀lù lẹ́ẹ̀mẹ́ta kó tó wọlé.', 'My friend kicked the ball three times before it went in.'], ['Nínú bọ́ọ̀lù àfọwọ́gbá ni wọ́n ti jáwé olúborí.', 'It was in handball that they won.']] },
        ] },
        { h: 'Are you any good?', body: [
          { lines: [['x:7f5304b0', 'My mother’s younger brother likes football.'], ['Mo ò dára nínú eré bọ́ọ̀lù gbígbá.', 'I am not good at playing football.'], ['Ẹsẹ̀ ń ro mí ooo, ta ló rán mi níṣẹ́ bọ́ọ̀lù gbígbá?', 'Oh, my legs ache! Who sent me to play football?']] },
          { words: [['k:boolu_ball', 'ball', { pic: null }], ['gbá bọ́ọ̀lù', 'to play football', { src: R }], ['bọ́ọ̀lù àfọwọ́gbá', 'handball', { src: R }], ['àwọ̀n', 'net', { src: K }]] },
        ] },
      ],
      home: 'Kick a ball to each other and count aloud in Yorùbá. When it rolls away, begin again at [ení|one].',
      alone: 'Watch one minute of a match and say what you see.',
      read: [['topics/?t=body&p=ow', 'Ow!', 'When somebody falls or is hurt'], ['yoruba/counting/', 'Counting', 'The numbers, for the score']], from: [S.slr, S.wikt] },
    { id: 'music', name: 'Singing and dancing', line: 'Drums, songs, and dancing in the bathroom', pic: 'one-dance-child', lead: ['*Jó* is “to dance” and *kọrin* is “to sing”. [Orin|song] is in *kọrin*, and [ijó|dance] comes from *jó*.'],
      blocks: [
        { h: 'To dance', body: [
          { lines: [['Jẹ́ ká jọ jó.', 'Let us dance together.'], ['x:6fda7bb4', 'I want to dance at the party.'], ['Balùwẹ̀ ni mo bọ́ sí tí mo ti ń jó.', 'I went into the bathroom, and there I danced.'], ['Ọmọ yìí fẹ́ fi ijó ṣe mí léṣe.', 'This child is going to hurt me with this dancing.']] },
        ] },
        { h: 'Songs and singers', pic: 'one-sing-child', body: [
          { lines: [['Orin náà ń fa ọkàn mi.', 'The song pulls at my heart.'], ['Ọ̀gá akọrin wa fẹ́ràn mi gidi.', 'The head of our choir really likes me.'], ['Àwọn ohun èlò akọrin ni ìlù, fèrè, jìtá, àti agogo.', 'The instruments of the musicians are drum, flute, guitar and bell.']] },
        ] },
        { h: 'The drum', pic: 'talkingdrum', body: [
          { lines: [['Ìlù Àyándélé ń ró kokoko.', 'Àyándélé’s drum is sounding loud.', { note: '*Àyàn* is the spirit of the drums, and names that begin with it belong to families of drummers.' }], ['Ọba nìkan ló lè jó sí ìlù gbẹ̀du.', 'Only the king may dance to the gbẹ̀du drum.']] },
          { words: [['k:jo_dance', 'to dance', { pic: 'one-dance-child' }], ['k:korin_sing', 'to sing', { pic: 'one-sing-child' }], ['k:orin_song', 'song', { pic: null }], ['ijó', 'dance', { src: K }], ['w:ilu', 'drum', { pic: 'talkingdrum' }], ['k:patewo_clap', 'to clap', { pic: 'one-clap-child' }]] },
        ] },
      ],
      home: 'Put on a song and call out *Ẹ jẹ́ ká jó!*, “Let us dance!” When the music stops, nobody may move.',
      alone: 'Choose a Yorùbá song that you like, and write down three words that you can hear in it.',
      play: [['dundun', 'Drum the tune of a word, and the drum answers you.', { words: ['jo_dance', 'korin_sing', 'orin_song'] }], ['callers', 'People call over the wall and want a song and a party. Bring them what they ask for.', { day: 3 }]],
      read: [['yoruba/after-the-verb/', 'Verbs made of two words', 'Why singing is “to sing a song”']], from: [S.slr, S.wikt] },
    { id: 'watch', name: 'Books, television and the internet', line: 'To read, to watch, and not to believe everything', pic: 'tv', lead: ['Each of these machines has a name that says what it does. All of them begin with [ẹ̀rọ|machine].'],
      blocks: [
        { h: 'To watch', body: [
          { lines: [['x:9f7ec8f2', 'We sat down to watch the programme.'], ['Mo gbádùn eré náà dáadáa láti ìjẹta.', 'I have been enjoying that show since the day before yesterday.'], ['Ó bi bàbá rẹ̀ bí òun bá lè tan ẹ̀rọ amóhùnmáwòrán náà.', 'He asked his father whether he could turn on the television.']] },
        ] },
        { h: 'To read', pic: 'book', body: [
          { lines: [['Ìwé mélòó lo ti kà?', 'How many books have you read?'], ['Ta ló kọ ìwé náà?', 'Who wrote that book?'], ['Mo nífẹ̀ẹ́ àwọn ìwé D. O. Fágúnwà.', 'I love the books of D. O. Fágúnwà.', { note: 'His best-known novel is about a hunter in a forest full of spirits.' }]] },
        ] },
        { h: 'Computer and internet', pic: 'phone', body: [
          { lines: [['Ẹ̀rọ ayárabíàṣá ni mo fi ṣe iṣẹ́ náà.', 'I did the work on a computer.', { note: '*Ayárabíàṣá* is “as quick as a hawk”.' }], ['Ẹ̀rọ ayélujára máa ń parọ́ nígbà mìíràn.', 'The internet sometimes tells lies.'], ['Kò sí iná lórí ẹ̀rọ ìbánisọ̀rọ̀ mi.', 'There is no charge on my phone.']] },
          { words: [['ẹ̀rọ amóhùnmáwòrán', 'television', { src: R, pic: 'tv' }], ['ẹ̀rọ ayárabíàṣá', 'computer', { src: R }], ['ẹ̀rọ ayélujára', 'internet', { src: R }], ['w:foonu', 'phone', { pic: 'phone' }]] },
        ] },
      ],
      home: 'After a film each of you says one thing that somebody did in it. The others say who it was.',
      alone: 'Say what you have watched or read this week, and whether you enjoyed it.',
      read: [['topics/?t=family&p=phone', 'On the phone', 'To call, to answer, and to send a message'], ['topics/?t=house&p=sitting', 'The sitting room', 'Television, chairs and a fan']], from: [S.slr, S.wikt] },
  ],
  sources: { 'Kí lò ń ṣe?': W, 'Ẹ kú iṣẹ́': G, 'Ẹ dúró': M, 'Àyàn': K, 'Ṣé ẹ máa ń mutí?': M },
};
