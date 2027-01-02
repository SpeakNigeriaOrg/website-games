// Family and people: eighteen parts in five groups, one activity for a class in each group, and a list of all the words. node tools/topics/world.mjs checks this file and turns it into family.json, which world.js shows.
// The order: get through a first conversation, then the family, children, people outside the family, and last the phone and the goodbye.
// In the texts [Yorùbá|English] shows both, and *Yorùbá* stands alone because its English is beside it. Each form stands in the classes or the recordings, or its source is named.
// Left out until a speaker has given them: nice to meet you, who is speaking (on the phone). Mourning is a part of feelings.js.
const K = 'Wiktionary', U = 'Yoruba Online, University of Georgia', Y = 'Yorùbá Yé Mi', P = 'our lesson on meeting people', F = 'our lesson on the family', N = 'MENYO-20k', B = 'Yoruba Basic Course', M = 'put together from recorded sentences', R = 'OpenSLR 86, in a recorded sentence';
const S = {
  wikt: ['Wiktionary', 'https://en.wiktionary.org/wiki/Category:Yoruba_lemmas'],
  uga: ['Yoruba Online, University of Georgia'],
  yym: ['Yorùbá Yé Mi, University of Texas'],
  ybc: ['Yoruba Basic Course, Foreign Service Institute'],
  men: ['MENYO-20k, translations by Yorùbá speakers', 'https://github.com/uds-lsv/menyo-20k_MT'],
  row: ['E. C. Rowlands, Teach Yourself Yoruba'],
  slr: ['OpenSLR 86, sentences read aloud by Yorùbá speakers (CC BY-SA 4.0). The English is ours', 'https://www.openslr.org/86/'],
};
const L = 'yoruba/meeting-people/', W = 'yoruba/family-words/';
export default {
  name: 'Family and people', kind: 'people',
  lead: ['You are invited to a Yorùbá family for the first time. Somebody asks your name, somebody else introduces an aunt, and a child wants to play with you. This page has what you need for such a day: to say who you are, to understand who belongs to whom, and to say goodbye.', 'Two words are worth knowing before you go. Anybody in the family who was born before you is your [ẹ̀gbọ́n|older brother or sister], and anybody who was born after you is your [àbúrò|younger brother or sister].'],
  start: [
    ['Ta ni yẹn?', 'Who is that?', { src: Y }],
    ['Ẹbí mi nìyí.', 'This is my family.'],
  ],
  groups: [
    { h: 'You meet somebody', p: 'Your name, the people with you, and what they will ask you. It starts with what to say when you don’t understand.', parts: ['understand', 'name', 'thisis', 'aboutyou'], teach: { h: 'Call me by my name', p: 'About 10 minutes, standing in a circle. You need a soft ball.', body: [
      { steps: ['Say *Orúkọ mi ni*, “My name is”, and your name. Then throw the ball to a child.', 'Whoever catches it says their own name in the same way, and throws the ball on.', 'In the second round you call the name first: *Pè mí lórúkọ mi*, “Call me by my name”. The one who is holding the ball asks for it, and everybody calls the name.', 'Last, each child brings somebody into the middle and says *Ọ̀rẹ́ mi nìyí*, “This is my friend”.'] },
    ] } },
    { h: 'The family', p: 'Parents, brothers and sisters, aunts and uncles, grandparents, and the people who come in by marriage.', parts: ['parents', 'siblings', 'aunts', 'grandparents', 'inlaws'], teach: { h: 'A family of cards', p: 'About 15 minutes. Write the family words on cards, one for each child.', body: [
      { steps: ['Give out the cards: [bàbá|father], [ìyá|mother], [ẹ̀gbọ́n|older brother or sister], [àbúrò|younger brother or sister], [ìyá àgbà|grandmother].', 'One child without a card stands in the middle. This is their family today.', 'The others ask *Ta ni yẹn?*, “Who is that?”, and point. The child in the middle answers, for example *Bàbá mi ni*, “It is my father”.', 'When everybody has been named, they stand close together for a photo, and the child says *Ẹbí mi nìyí*, “This is my family”.'] },
    ] } },
    { h: 'Children', p: 'From the baby on its mother’s back to the twins that nobody can tell apart.', parts: ['baby', 'children', 'twins'], teach: { h: 'What is the child doing?', p: 'About 10 minutes.', body: [
      { steps: ['A child acts something without a word. The class says what it sees: *Ọmọ ń sùn*, “The child is sleeping”.', 'Go on with [Ọmọ ń jẹun|The child is eating], [Ọmọ ń kọrin|The child is singing] and [Ọmọ ń sáré|The child is running].', 'Now you say the sentence, and everybody does it. Say them faster and faster.', 'For a quiet end, say *Ẹ sùn bí ọmọ!*, “Sleep like a child!”'] },
    ] } },
    { h: 'People around you', p: 'How to speak to somebody older, and what to say about friends, about work, and about a king.', parts: ['respect', 'friends', 'work', 'king'], teach: { h: 'One person or a grandfather?', p: 'About 10 minutes. You need a cap and a walking stick.', body: [
      { steps: ['A child sits on a chair. The others greet: *Káàárọ̀, ọ̀rẹ́ mi!*, “Good morning, my friend!”', 'Put the cap on the child’s head, and give them the stick. Now this is a grandfather, and everybody greets with *Ẹ*: *Ẹ káàárọ̀, bàbá!*, “Good morning, Father!”', 'Take the cap off and put it on again when nobody expects it. The class has to change the greeting at once.', 'Whoever wants to can greet with the body too: girls kneel, and boys lie down flat.'] },
    ] } },
    { h: 'On the phone, and when you leave', p: 'To call somebody, to send a message, and to leave without hurrying.', parts: ['phone', 'goodbye'], teach: { h: 'Take a message for me', p: 'About 10 minutes.', body: [
      { steps: ['Two children sit at opposite ends of the room. They are Mother and Father.', 'Send a child from one to the other: *Bá mi jíṣẹ́ fún bàbá wa*, “Take a message to our father for me”. Whisper a short sentence that the class knows.', 'The child walks across and says the sentence aloud. Did it arrive as it was sent?', 'At the end of the class everybody says *Ó dàbọ̀*, “Goodbye”, and sends greetings to somebody at home.'] },
    ] } },
  ],
  parts: [
    { id: 'understand', name: 'I don’t understand', line: 'What to say when somebody talks too fast', pic: 'one-puzzled-child', lead: ['People will be pleased that you speak Yorùbá, and then they will talk as fast as they always do. With these sentences you can stay in the conversation.'],
      blocks: [
        { h: 'You say', body: [
          { lines: [['Kò yé mi.', 'I don’t understand.'], ['Kò yé mi, kí ni ìtumọ̀ ìyẹn?', 'I don’t understand. What does that mean?', { src: N }], ['w:tunso', 'Please say it again.', { note: 'To an older person, or to your teacher.' }], ['Jọ̀wọ́ rọra sọ̀rọ̀.', 'Please speak slowly.', { src: B, note: 'To a friend.' }]] },
          '*Kò yé mi* is the one to learn first. It has no “you” in it, so you can say it to anybody, old or young.',
        ] },
        { h: 'They ask you', pic: 'one-listen-child', body: [
          { lines: [['Ṣé ó ti yé ẹ?', 'Have you understood?', { src: N }], ['Ó ti yé mi.', 'I have understood.', { src: N }], ['w:monronu']] },
        ] },
        { h: 'Learning Yorùbá', body: [
          { lines: [['Àwọn ọmọ náà fẹ́ kọ́ èdè Yorùbá.', 'The children want to learn Yorùbá.'], ['x:d85468a0', 'The man is teaching the children Yorùbá.'], ['Mo nílò olùkọ́ Yorùbá fún ọmọ mi.', 'I need a Yorùbá teacher for my child.'], ['x:ce503e17', 'I am a Yorùbá child.', { note: 'Grown-ups say this too. It means that they belong to the Yorùbá people.' }]] },
        ] },
      ],
      home: 'Tell your child something in Yorùbá much too fast. They stop you with *Kò yé mi*, “I don’t understand”, and you say it again slowly.',
      alone: 'Play any recording on this page that you don’t know yet. Answer it aloud with *Kò yé mi* or *Ó ti yé mi*, whichever is true.',
      read: [[L + '#clear', 'When you don’t understand', 'Why these words suit everybody, and how to ask for it once more']], from: [S.slr, S.men, S.ybc] },
    { id: 'name', name: 'What is your name?', line: 'To ask for a name, and to tell yours', pic: 'one-chat-child', lead: ['[orúkọ|name] is in nearly all of these sentences, so listen for it first.'],
      blocks: [
        { h: 'Your name', body: [
          { lines: [['x:ed5c97b7', 'Tell me your name.'], ['x:9f8f124b', 'My name is Fẹ́mi.'], ['Orúkọ mi ni Àdìgún Alápòméjì.', 'My name is Àdìgún Alápòméjì.'], ['Pè mí lórúkọ mi, Ṣaléwá.', 'Call me by my name, Ṣaléwá.']] },
        ] },
        { h: 'Other people’s names', body: [
          { lines: [['Ẹniọlá ni orúkọ màmá wọn.', 'Their mother’s name is Ẹniọlá.'], ['Símisọ́lá lorúkọ ìyàwó Adékúnlé.', 'Adékúnlé’s wife is called Símisọ́lá.'], ['Fọlámí Ọlájídé lorúkọ ọ̀rẹ́ mi àtàtà.', 'My good friend is called Fọlámí Ọlájídé.'], ['Kí ni orúkọ àwọn òbí rẹ?', 'What are your parents’ names?'], ['Kí ni orúkọ ajá rẹ?', 'What is your dog’s name?'], ['x:61c1d975', 'The teacher asked for the students’ names.']] },
          'In *lorúkọ* two words have run together: *ni* and *orúkọ*.',
        ] },
        { h: 'A name means something', pic: 'baby', body: [
          { lines: [['x:e29574c8', 'Every child has a name of their own.'], ['Ọjọ́ ọdún ni a bí Abíọ́dún.', 'Abíọ́dún was born on a festival day.', { note: 'The name says so: *ọdún* is a festival, and *bí* is to give birth.' }], ['Orúkọ Yorùbá jẹ́ àkàìmọye.', 'There are more Yorùbá names than anybody can count.'], ['Orúkọ fífúnni kìí ṣe ohun yẹpẹrẹ, bẹ́ẹ̀ kì í ṣe bàbàrà tó bẹ́ẹ̀.', 'To give a name is no small matter, but it is not such a grand one either.']] },
        ] },
      ],
      home: 'Ask your child for the name of every soft toy: *Kí ni orúkọ*, “What is the name of”. The toys that have no name yet get one.',
      alone: 'If you know somebody with a Yorùbá name, ask them what it means and who chose it.',
      read: [[L, 'Meeting people', 'A whole family party, from the door to the goodbye']], from: [S.slr] },
    { id: 'thisis', name: 'This is my…', line: 'To ask who somebody is, and to introduce your own people', pic: 'family', lead: ['To introduce somebody, you say who it is and then *nìyí*, “this is”. So the person comes first.'],
      blocks: [
        { h: 'You introduce them', body: [
          { lines: [['Ẹbí mi nìyí.', 'This is my family.'], ['Àwọn òbí mi nìyí.', 'These are my parents.'], ['Àwọn àna mi nìyí.', 'These are my in-laws.'], ['Ìyàwó ẹ̀gbọ́n mi nìyí.', 'This is my older brother’s wife.'], ['Ọkọ ẹ̀gbọ́n mi nìyí.', 'This is my older sister’s husband.'], ['Ọ̀rẹ́ mi ni, mo fẹ́ kí ó rí yín.', 'This is my friend, who would like to meet you.', { src: N, note: 'To an older person.' }]] },
        ] },
        { h: 'Who is that?', pic: 'one-look-child', body: [
          { lines: [['Ta ni yẹn?', 'Who is that?', { src: Y }], ['Bàbá mi ni.', 'It is my father.'], ['Ẹ̀gbọ́n ìyá mi ni.', 'It is my mother’s older brother or sister.'], ['Báwo ni ẹ ṣe tan?', 'How are you related?', { src: U }]] },
        ] },
        { h: 'You are pleased to see them', pic: 'one-glad-child', body: [
          { lines: [['Inú mi dùn púpọ̀ láti rí yín.', 'I am very happy to see you.', { src: U, note: 'To an older person, or to several people.' }], ['Mo nífẹ̀ẹ́ àwọn mọ̀lẹ́bí mi púpọ̀.', 'I love my relatives very much.']] },
          { words: ['w:ebi', ['mọ̀lẹ́bí', 'relatives, the wide family', { src: R }], ['k:eni_person', 'person']] },
        ] },
      ],
      home: 'Look at family photos. One of you points and asks *Ta ni yẹn?*, “Who is that?”, and the other answers *Bàbá mi ni*, “It is my father”.',
      alone: 'Take out a photo and introduce everybody in it aloud, with *nìyí* at the end.',
      play: [['family', 'A family photo. Somebody is called, and you find them in it.', {}], ['visit', 'People stand at the door and say who they are. Let in the one that the voice calls.', { words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling'] }]],
      read: [[L + '#who', 'Who is this?', 'More people to introduce, and who greets first']], from: [S.slr, S.uga, S.yym, S.men] },
    { id: 'aboutyou', name: 'About you', line: 'Where you live, whether you are married, and where you come from', pic: 'one-talk-child', lead: ['Soon people want to know more about you. A short answer is enough. In many answers the place comes first, and after it *ni*.'],
      blocks: [
        { h: 'Where do you live?', body: [
          { lines: [['Níbo ni ò ń gbé?', 'Where do you live?', { src: Y }], ['Ní ẹ̀gbẹ́ ọjà ni mò ń gbé.', 'I live near the market.', { src: N }], ['À ń gbé ní ìlú Ìbàdàn.', 'We live in the town of Ìbàdàn.', { src: N }], ['Láti ìlú Àjàṣẹ́ ni màmá ti wá.', 'Mother comes from the town of Àjàṣẹ́.']] },
        ] },
        { h: 'Are you married?', pic: 'wedding', body: [
          { lines: [['Ǹjẹ́ o ti ṣègbéyàwó?', 'Are you married?', { src: Y }], ['Mo ti ṣègbéyàwó.', 'I am married.', { src: Y }], ['Mi ò tíì níyàwó.', 'I have no wife yet.', { src: P }], ['Mi ò tíì lọ́kọ.', 'I have no husband yet.', { src: P }], ['Ọmọ méjì ni mo ní.', 'I have two children.', { src: P }]] },
        ] },
        { h: 'How old are you?', pic: 'birthdaycake', body: [
          { lines: [['Ọmọ ọdún mẹ́fà ni mí.', 'I am six years old.'], ['Ọmọ ọdún mọ́kànlá ni mí.', 'I am eleven years old.'], ['Oṣù wo ni wọ́n bí ọ?', 'In which month were you born?']] },
          'Children tell their age gladly. With older people it is better not to ask, and nobody should be asked how many children they have.',
        ] },
      ],
      home: 'Ask your child these questions as if you had never met. They may also answer as somebody else, and you guess who it is.',
      alone: 'Write three sentences about yourself: your name, where you live, and how many children or brothers and sisters you have.',
      read: [[L + '#live', 'What they will ask you', 'Marriage, children, home and work, with an answer for each'], ['yoruba/numbers/', 'Numbers in Yorùbá', 'For your age, and for everything else that you count']], from: [S.slr, S.yym, S.men] },
    { id: 'parents', name: 'Mother and father', line: 'What they do for their children, and how to speak about them', pic: 'parents', lead: ['*Ìyá* and *màmá* are both “mother”, and [bàbá|father] is used at every age. Many people also say these words to a man or a woman who is as old as their parents.'],
      blocks: [
        { h: 'About them', body: [
          { lines: [['x:f104986c', 'My mother is a compassionate woman.'], ['x:c23b8dfb', 'My father is at home.'], ['Mo nífẹ̀ẹ́ màmá mi.', 'I love my mother.'], ['Ní ilẹ̀ Yorùbá, bàbá ni olórí ilé.', 'In Yorùbá land the father is the head of the house.'], ['Abẹ́ igi ọdán ni bàbá ti ń jayé.', 'Father is enjoying life under the fig tree.'], ['x:aab1b437', 'Parents’ love for their child has no end.']] },
        ] },
        { h: 'They look after you', pic: 'one-give-mum', body: [
          { lines: [['x:f826d3a6', 'My mother prepared pap for me.'], ['x:dcf046f9', 'Father gave me money.'], ['Ìyá ra àpò ìwé tuntun fún mi.', 'Mother bought me a new school bag.'], ['Bàbá àti ìyá mi ló fún mi lówó tí mo ná.', 'It was my father and mother who gave me the money that I spent.'], ['Àdúrà gbogbo òbí ni kí ọmọ wọn ṣoríire.', 'All parents pray that their child will do well.']] },
        ] },
        { h: 'They want to talk to you', pic: 'one-smile-dad', body: [
          { lines: [['Bàbá mi ní ọ̀rọ̀ kan wà tí òun fẹ́ bá mi sọ.', 'My father says there is something that he wants to talk to me about.'], ['O gbọdọ̀ gbọ́ ohun tí mo bá sọ fún ẹ, èmi ni mo bí ẹ.', 'You must listen to what I tell you. I gave birth to you.'], ['Bàbá yín ò ní pẹ́ dé o.', 'Your father will be here soon.']] },
          { words: ['w:iya', 'w:mama', 'w:baba', 'w:obi'] },
        ] },
      ],
      home: 'Let your child be the mother or the father for ten minutes, and do what you are told. Listen for the sentences that they have from you.',
      alone: 'Say three things that your mother or father did for you. Begin with *Ìyá mi*, “my mother”, or *Bàbá mi*, “my father”.',
      play: [['space-day', 'A family from morning to night. Touch anybody, and hear what they are doing.', {}], ['parrot', 'Is that really the father, or is the parrot being silly?', { words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling'] }]],
      read: [['yoruba/mother-father/', 'Mother and father', 'What the two words can mean, and how to say them'], [W + '#home', 'How is your father?', 'Why the answer is “they are fine”']], from: [S.slr] },
    { id: 'siblings', name: 'Brothers and sisters', line: 'Older or younger comes first, boy or girl comes after', pic: 'bigsister', lead: ['Yorùbá asks who was born first. [ẹ̀gbọ́n|older brother or sister] and [àbúrò|younger brother or sister] are the two words, and you use them for your cousins too.'],
      blocks: [
        { h: 'How many do you have?', body: [
          { lines: [['Ṣé o ní ẹ̀gbọ́n ọkùnrin?', 'Do you have an older brother?'], ['Rárá, mi ò ní ẹ̀gbọ́n ọkùnrin.', 'No, I don’t have an older brother.'], ['Àbúrò mélòó lo ní?', 'How many younger brothers and sisters do you have?'], ['Mo ní àbúrò kan.', 'I have one younger brother or sister.'], ['Mo ti rí àwọn àbúrò mi á ti tó ọdún márùn-ún.', 'It is about five years since I saw my younger brothers and sisters.']] },
          { words: ['w:egbonk', 'w:egbonb', 'w:aburok', 'w:aburob'] },
        ] },
        { h: 'The older ones', body: [
          { lines: [['Ẹ̀gbọ́n mi ga.', 'My older sister is tall.', { note: 'It can also be an older brother.' }], ['Bọ̀dá mi mọ oúnjẹ ṣe ju tìẹ lọ.', 'My big brother cooks better than yours.'], ['x:128e7f66', 'I respect my older brother.'], ['Bọ̀dá mi yóò mú mi lọ sí ìlú òyìnbó nígbà tó bá ń padà lọ.', 'My big brother will take me abroad with him when he goes back.']] },
          '*Bọ̀dá* comes from the English word “brother”. People say it to an older brother, and also to other men who are a little older than they are.',
        ] },
        { h: 'The younger ones', pic: 'littlebrother', body: [
          { lines: [['x:51c1fa00', 'I love my younger brothers and sisters very much.'], ['x:73327ae0', 'My younger brother likes reading books.'], ['Èmi ni mo bá àbúrò mi ṣe iṣẹ́ àmúrelé rẹ̀.', 'I was the one who did my little brother’s homework with him.'], ['Alágídí lọmọ náà, ó fi jọ ẹ̀gbọ́n rẹ̀ ni.', 'That child is stubborn, just like their older brother.'], ['Akíntóyè ni àbígbẹ̀yìn màmá rẹ.', 'Akíntóyè is your mother’s last-born.']] },
          { words: [['àkọ́bí', 'first-born', { src: K }], ['àbígbẹ̀yìn', 'last-born', { src: R }]] },
        ] },
      ],
      home: 'Line up your children, cousins or dolls by age. Each of them points to a neighbour and says *ẹ̀gbọ́n mi*, “my older brother or sister”, or *àbúrò mi*, “my younger brother or sister”.',
      alone: 'Say who is older and who is younger in your own family, cousins included.',
      play: [['family', 'Is it the older one or the younger one? Find the right person in the photo.', { level: 2 }]],
      read: [['yoruba/brother-sister/', 'Brother and sister', 'Which word to choose, with a boy and with a girl'], [W, 'Family in Yorùbá', 'Move the light from child to child, and watch the names change']], from: [S.slr, S.wikt] },
    { id: 'aunts', name: 'Aunts, uncles and cousins', line: 'How to find a relative by going through the family', pic: 'one-smile-uncle', lead: ['There is no single word for “aunt”. You say how you get to her: [àbúrò ìyá obìnrin|mother’s younger sister]. The same three words with [bàbá|father] take you to the other side of the family.'],
      blocks: [
        { h: 'Your father’s side', body: [
          { lines: [['x:a30541f7', 'My father’s older sister lives in Lagos.'], ['x:567b87e3', 'I went to greet my father’s younger sister yesterday.'], ['x:5eeb1d72', 'My father’s younger brother often gives me advice.'], ['x:b8075795', 'My father and his older brother went to the family meeting together.']] },
        ] },
        { h: 'Your mother’s side', pic: 'one-smile-miss', body: [
          { lines: [['x:d7a79b11', 'My mother’s younger sister came to our house on Sunday.'], ['x:2cb65ce6', 'My mother’s older sister gave me a present.'], ['x:81d1845f', 'My mother’s older brother is a doctor.'], ['x:7f5304b0', 'My mother’s younger brother likes football.']] },
          { words: [['k:aburo_baba_obinrin_younger_paternal_aunt', 'father’s younger sister'], ['k:aburo_iya_obinrin_younger_maternal_aunt', 'mother’s younger sister'], ['k:egbon_baba_okunrin_older_paternal_uncle', 'father’s older brother'], ['k:aburo_baba_okunrin_younger_paternal_uncle', 'father’s younger brother'], ['k:egbon_iya_okunrin_older_maternal_uncle', 'mother’s older brother']] },
        ] },
        { h: 'Their children', pic: 'one-play-child', body: [
          { lines: [['Ìrètí ni orúkọ ọmọ àbúrò màmá mi.', 'My cousin is called Ìrètí.', { note: 'Word for word she is the child of my mother’s younger sister or brother.' }], ['Ìníolúwa ni orúkọ ọmọ àbúrò ìyàwó mi.', 'My wife’s niece is called Ìníolúwa.', { note: 'It could also be a nephew: the child of my wife’s younger sister or brother.' }]] },
          'With a long name like this, listen to the end first. It ends with *mi*, “my”, and from there you walk back to the person.',
        ] },
      ],
      home: 'When an aunt or an uncle calls, ask your child whose sister or brother it is, and whether they are older or younger. Then put the Yorùbá name together.',
      alone: 'Choose one aunt and one cousin, and work out what to call them in Yorùbá.',
      play: [['family', 'Older or younger, father’s side or mother’s side? Find the right person.', { level: 2 }]],
      read: [[L + '#path', 'The name is the way to the person', 'Touch somebody, and see the way from you to them'], [W + '#build', 'Put an aunt or an uncle together', 'Three choices make eight people']], from: [S.slr] },
    { id: 'grandparents', name: 'Grandparents and old people', line: 'Grandpa’s farm, Grandma’s age, and the old man under the tree', pic: 'one-smile-grandma', lead: ['[àgbà|a grown-up, an elder] turns a mother into a grandmother: [ìyá àgbà|grandmother], [bàbá àgbà|grandfather]. You can also say “mother’s mother”, *ìyá ìyá*.'],
      blocks: [
        { h: 'Grandma and Grandpa', body: [
          { lines: [['Bàbá àgbà, ṣé ẹ ti jí?', 'Grandpa, are you awake?'], ['Mo fẹ́ràn ìyá ìyá mi.', 'I love my grandmother.'], ['Ìyá àgbà ti lé ní ọgọ́ta ọdún.', 'Grandmother is over sixty.'], ['Bàbá àgbà ti lé ní ọgọ́rin ọdún.', 'Grandpa is over eighty.'], ['Àgbàrá ti wọ́ oko bàbá àgbà lọ.', 'The flood has swept Grandfather’s farm away.']] },
        ] },
        { h: 'What are they doing?', pic: 'one-sit-grandma', body: [
          { lines: [['Bàbá bàbá mi ń jó.', 'My grandfather is dancing.'], ['Bàbá bàbá ń ka ìwé.', 'Grandfather is reading a book.'], ['Ìyá ìyá ń kọrin.', 'Grandmother is singing.'], ['Ìyá ìyá ń sáré.', 'Grandmother is running.']] },
        ] },
        { h: 'Old people in the town', pic: 'tree', body: [
          { lines: [['x:4474a7c2', 'The old man sat under the tree.', { note: 'It can also be an old woman.' }], ['x:557eb630', 'The old woman sat in front of the house.', { note: 'It can also be an old man.' }], ['Obì jẹ́ ohun ìpanu àwọn àgbàlagbà.', 'Kola nut is a snack for older people.']] },
          { words: ['w:iyaagba', 'w:babaagba', 'w:agbalagba'] },
        ] },
      ],
      home: 'Ring up a grandparent and let your child ask one thing in Yorùbá: *ṣé ẹ ti jí?*, “are you awake?”',
      alone: 'Say what your grandmother or grandfather liked to do, with *fẹ́ràn*, “to like”.',
      play: [['errand', 'Grandma wants to go out. Fetch what she needs.', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat'] }]],
      read: [[W + '#grand', 'One step further up', 'Which grandmother do you mean?'], ['yoruba/greetings/', 'Greetings', 'How children greet an older person, with the whole body']], from: [S.slr] },
    { id: 'inlaws', name: 'Husband, wife and in-laws', line: 'How they met, the wedding, and two families that become one', pic: 'wedding', lead: ['At a wedding two families come together. Everybody on the other side is now your [àna|in-law].'],
      blocks: [
        { h: 'How they met', pic: 'one-chat-child', body: [
          { lines: [['Ipele àkọ́kọ́ ní fásitì ni mo ti pàdé ìyàwó mi.', 'I met my wife in my first year at university.'], ['Adébámbọ̀ mú àfẹ́sọ́nà rẹ̀ wá sọ́dọ̀ ìyá àgbà.', 'Adébámbọ̀ brought his fiancée to meet Grandmother.'], ['Ṣé wàá jẹ́ bàbá àwọn ọmọ mi?', 'Will you be the father of my children?']] },
        ] },
        { h: 'The wedding', body: [
          { lines: [['Ẹ kú ayẹyẹ ìgbéyàwó!', 'Congratulations on the wedding!'], ['Ijọ́ ìgbéyàwó mi, ẹ ó ríran wò.', 'On my wedding day, you will see something!'], ['Ẹ̀gbọ́n mi ti ṣe ìgbéyàwó ní ọ̀sẹ̀ tó lọ.', 'My older brother got married last week.', { note: 'It can also be an older sister.' }], ['Ìyàwó wa ti kó lọ ilé ọkọ ẹ̀.', 'Our bride has moved to her husband’s house.']] },
          '*Ìyàwó* is both “wife” and “bride”. The groom’s whole family says *ìyàwó wa*, “our wife”.',
        ] },
        { h: 'Afterwards', pic: 'inlaws', body: [
          { lines: [['x:68995b7e', 'The wife loves her husband.'], ['Aṣọ tí ìyàwó rẹ wọ̀ gbayì, ó gbẹ̀yẹ.', 'The clothes your wife wore were splendid.'], ['Àwọn àna mi nìyí.', 'These are my in-laws.'], ['Akíntọ́pẹ́ jẹ́ àna sí Ògúnlèsì.', 'Akíntọ́pẹ́ is an in-law of Ògúnlèsì.']] },
          { words: ['w:oko', 'w:iyawo', 'w:ana', 'w:igbeyawo', ['ìyá ọkọ', 'husband’s mother', { src: N }], ['bàbá ọkọ', 'husband’s father', { src: N }], ['àfẹ́sọ́nà', 'fiancé, fiancée', { src: R }]] },
        ] },
      ],
      home: 'Show your child a photo of a wedding in the family, and say together who is on which side.',
      alone: 'Tell somebody in one sentence where you met your partner or your best friend, with *ni mo ti pàdé*, “is where I met”.',
      read: [[W + '#moves-in', 'A bride moves in', 'Why a small child may call her “wife”'], ['topics/?t=feelings&p=love', 'I love you', 'What to say to the person you love']], from: [S.slr, S.men] },
    { id: 'baby', name: 'A baby', line: 'The pregnancy, the birth, and the little one on its mother’s back', pic: 'baby', lead: ['On the eighth day a Yorùbá baby gets its names, and family and friends come to hear them. For the weeks before and after you need these sentences.'],
      blocks: [
        { h: 'Before', body: [
          { lines: [['Ọmọ méjì ni Simi sọ pé òun fẹ́ bí.', 'Simi says that she wants to have two children.'], ['Oyún náà ti pé oṣù mẹ́jọ, Ìyá Bọ́lá ò ní pẹ́ ja ẹrù náà kalẹ̀.', 'The pregnancy has reached eight months. Bọ́lá’s mother will soon put the load down.', { note: 'The load is the baby.' }]] },
        ] },
        { h: 'The child is here', body: [
          { lines: [['Arómáṣọdún bímọ ọkùnrin làǹtilanti.', 'Arómáṣọdún had a big baby boy.'], ['Ifálékè wà níbẹ̀ nígbà tí ìyàwó rẹ̀ bímọ.', 'Ifálékè was there when his wife had the baby.'], ['Ẹ̀gbọ́n mi ti ṣe ìkómọ ní ọ̀sẹ̀ tó lọ.', 'My older sister had a naming ceremony last week.', { note: 'It can also be an older brother.' }]] },
          { words: ['w:omobibi', ['oyún', 'pregnancy', { src: R }], ['ìkómọ', 'naming ceremony', { src: R }], ['ọmọ-ọwọ́', 'baby', { src: K }]] },
        ] },
        { h: 'Looking after it', body: [
          { lines: [['x:9707499d', 'The baby is crying.'], ['Bí ìyá náà ṣe gbé ọmọ náà pọ̀n dára jọjọ.', 'The way the mother carries the child on her back is lovely.'], ['x:f8c9bf06', 'The mother is feeding the child pap.'], ['x:9d3b25e0', 'Mother is tickling her child.'], ['Ọmọ mi ti pé oṣù mẹ́jọ, ó sì ní eyín kan.', 'My child is eight months old and has one tooth.'], ['Imú ọmọ ìkókó náà dọ̀tí.', 'The baby’s nose is dirty.']] },
          '*Pọ̀n* is to carry somebody on your back, tied on with a cloth.',
        ] },
      ],
      home: 'Tie a doll on your child’s back with a towel. Tell them what the baby is doing: *Ọmọ ọwọ́ náà ń sunkún*, “The baby is crying”. They walk up and down until it sleeps.',
      alone: 'Say how old the youngest child you know is, in months: *Ó ti pé oṣù*, “He or she is now … months old”.',
      play: [['yard', 'Mother, Father and the children are hiding in the yard. Hear one of them called, and find them.', { words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling'] }]],
      read: [['topics/?t=feelings&p=goodnews', 'Good news', 'What to say to the parents'], ['topics/?t=body&p=baby', 'The baby’s body', 'Words for washing, feeding and carrying a small child']], from: [S.slr, S.wikt] },
    { id: 'children', name: 'Children', line: 'They play, they fall, and sometimes they don’t listen', pic: 'one-play-child', lead: ['[ọmọ|child] is somebody’s child at any age, and [ọmọdé|young child] is a person who is still small. For more than one child put *àwọn* in front: *àwọn ọmọ*, “children”.'],
      blocks: [
        { h: 'They play', body: [
          { lines: [['x:06bdee79', 'The children are playing outside.'], ['x:b310d1cb', 'The child fell on the road.'], ['Kí Ajíjọlá wọlé kí á jọ ṣeré.', 'Let Ajíjọlá come in, so that we can play together.'], ['Àgbàlá bàbá Fọlákẹ́ ni àwọn ọmọ ti máa ń ṣeré ní ìrọ̀lẹ́.', 'In the evening the children play in Fọlákẹ́’s father’s yard.'], ['x:54b5586c', 'The child is fast at running.'], ['x:47cfd9a3', 'The child is laughing because of a joke.']] },
        ] },
        { h: 'They come home', pic: 'one-run-child', body: [
          { lines: [['x:5745d946', 'The child smiled when she saw her mother.'], ['x:16aa1e2b', 'He hugged his mother when he arrived home.'], ['x:d5a91f65', 'The child kissed her mother before going to school.'], ['x:3b869578', 'He hugged his sister before leaving.'], ['Ọmọ náà dọ̀tí bí ẹlẹ́dẹ̀ igàn.', 'The child is as dirty as a wild pig.']] },
        ] },
        { h: 'Good or naughty', pic: 'one-angry-child', body: [
          { lines: [['x:828325d1', 'He is a good child.', { note: '*Ó* can also be “she”.' }], ['Ọmọ yìí ò kí ń gbọ́ràn ṣá.', 'This child simply never listens.'], ['Ariwo yín ti pọ̀ jù.', 'You are making too much noise.'], ['Má ṣe bá àwọn ọ̀rẹ́ rẹ jà.', 'Don’t fight with your friends.'], ['Mo fẹ́ rán ọmọ méjì níṣẹ́.', 'I want to send two children on an errand.']] },
          { words: ['w:omo', 'w:omode', 'w:omokunrin', 'w:omobinrin'] },
        ] },
      ],
      home: 'When your child has done something well, say *Ọmọ dáadáa!*, “Good child!”',
      alone: 'Watch children on a playground for a minute, and say what each of them is doing: *Ọmọ ń sáré*, “The child is running”.',
      play: [['sandbox', 'A yard to play in. Touch things, move people about, and hear what happens.', {}], ['breeze', 'Somebody calls a sentence across the yard, and the wind takes one word away. Who was it about?', { words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling'] }]],
      read: [['yoruba/doing/', 'What are they doing?', 'Running, singing, eating, and the small word in front of them']], from: [S.slr] },
    { id: 'twins', name: 'Twins', line: 'Which one is older, and what their names tell you', pic: 'bigbrother', lead: ['More twins are born among the Yorùbá than almost anywhere else in the world. Their names are fixed before they are born. The first is *Táíwò* and the second *Kẹ́hìndé*, whether they are girls or boys.'],
      blocks: [
        { h: 'Two who look alike', body: [
          { lines: [['Àwọn ìbejì yìí ti jọra jù.', 'These twins look too much alike.']] },
          'The one who comes out second is the older one. People say that *Kẹ́hìndé* sent *Táíwò* ahead to find out what the world is like, and only an older child can send a younger one on an errand.',
        ] },
        { h: 'The names', body: [
          { words: [['ìbejì', 'twins'], ['Táíwò', 'the twin who is born first', { src: K }], ['Kẹ́hìndé', 'the twin who is born second', { src: K }], ['Ìdòwú', 'the child born after twins', { src: K }], ['Àlàbá', 'the child born after Ìdòwú', { src: F }]] },
          'So if somebody introduces himself as *Ìdòwú*, you already know that he has twins above him.',
        ] },
      ],
      home: 'Let your child be *Kẹ́hìndé* and send you out of the room to look at the world. You come back and tell them whether it is a good place.',
      alone: 'When you next meet a *Táíwò* or a *Kẹ́hìndé*, ask about the other one.',
      read: [[W + '#twins', 'Which twin is older?', 'The story of the two, and the children after them']], from: [S.slr, S.row, S.wikt] },
    { id: 'respect', name: 'To somebody older', line: '“You” and “they” for one person, and what to call them', pic: 'one-kneel-child', lead: ['To a friend you say *o*, “you”. To one older person you say *ẹ*, as if there were several of them. When you talk about that person, you say *wọ́n*, “they”.'],
      blocks: [
        { h: 'You greet them', body: [
          { lines: [['Ẹ káàárọ̀, ìyá!', 'Good morning, Mother!'], ['Káàárọ̀, ọ̀rẹ́ mi!', 'Good morning, my friend!', { note: 'Without *ẹ*, because it is a friend.' }], ['Ọmọbìnrin ń kúnlẹ̀.', 'The girl is kneeling to greet.'], ['Ọmọkùnrin ń dọ̀bálẹ̀.', 'The boy is lying flat to greet.'], ['Ọmọkùnrin ń kí ìyá.', 'The boy is greeting Mother.']] },
        ] },
        { h: 'You talk about them', pic: 'one-smile-dad', body: [
          { lines: [['Bàbáà rẹ ńkọ́?', 'How is your father?', { src: Y }], ['Wọ́n wà.', 'He is fine.', { src: Y, note: 'Word for word it is “they are there”.' }], ['Bàbá Ọba ni wọ́n ń pè wọ́n.', 'People call him Bàbá Ọba, the king’s father.']] },
        ] },
        { h: 'What to call them', body: [
          'Children and younger people don’t say an older person’s name. A mother or father can be called after a child: *Bàbáa Tádé*, “Tádé’s father”. For somebody who is only a little older than you there are two words that come from English.',
          { words: [['bùrọ̀dá', 'older brother, sir', { src: U }], ['àǹtí', 'older sister, aunt', { src: U }], 'w:dobale', ['kúnlẹ̀', 'to kneel', { src: K }]] },
          { lines: [['x:17545874', 'Don’t point at people with your finger.']] },
        ] },
      ],
      home: 'For one evening your child says *ẹ* to everybody who is older, and you say *ẹ* to the grandparents. Whoever forgets it clears the table.',
      alone: 'Think of five people you will see this week. To which of them would you say *ẹ*?',
      play: [['whois', 'Three visitors have come, and one of them is a grandfather. Read what they say, and give each of them what they need.', { case: 1, one: 1, first: 1 }]],
      read: [[W + '#home', 'How you speak about somebody older', 'One father, and still “they”'], ['yoruba/good-morning/', 'Good morning', 'The first greeting of the day, to old and young']], from: [S.slr, S.yym, S.uga, S.wikt],
      },
    { id: 'friends', name: 'Friends', line: 'To meet, to write, to quarrel, and to be the best of friends', pic: 'one-smile-friend', lead: ['Put *àtàtà* after [ọ̀rẹ́|friend], and it is a dear friend. For friends who tell each other everything there is *ọ̀rẹ́ tímọ́tímọ́*, “close friends”.'],
      blocks: [
        { h: 'Good friends', body: [
          { lines: [['Mo fẹ́ràn àwọn ọ̀rẹ́ mi.', 'I love my friends.'], ['Ọ̀rẹ́ mi àtàtà, kí lo fẹ́ kí n fún ẹ jẹ?', 'My dear friend, what shall I give you to eat?'], ['Bíbíire, Tìmílẹ́yìn àti Ṣẹ́gun jẹ́ ọ̀rẹ́ tímọ́tímọ́.', 'Bíbíire, Tìmílẹ́yìn and Ṣẹ́gun are close friends.'], ['Jùwọ́n ló gbà mí sílẹ̀ nígbà tí wàhálà pọ̀ fún mi.', 'It was Jùwọ́n who saved me when I had a lot of trouble.']] },
        ] },
        { h: 'To meet and to write', pic: 'one-write-child', body: [
          { lines: [['x:1d0cfb91', 'I met my friend yesterday.'], ['x:4c9f0815', 'I saw my friend at the market.'], ['x:f751b38f', 'I want to write a letter to my friend.'], ['x:0b4ad213', 'Father sent a letter to his friend.'], ['x:bb0d55f9', 'The child is speaking softly to her friend.']] },
        ] },
        { h: 'When it goes wrong', pic: 'one-sad-friend', body: [
          { lines: [['Ọ̀rẹ́ mi, kí ló dé?', 'My friend, what is the matter?'], ['Àwọn ọ̀rẹ́ Adéṣẹwà ń jowú rẹ̀ nítorí ẹni tó ń fẹ́ nísìyí ní owó púpọ̀.', 'Adéṣẹwà’s friends are jealous of her, because the man she is seeing now has a lot of money.'], ['Mi ò lè dé mọ́ lónìí, torí àwọn ọ̀rẹ́ méjì yìí ti bá mi jà.', 'I can’t come today after all, because these two friends have quarrelled with me.']] },
        ] },
      ],
      home: 'Let your child invite a friend and ask at the table *kí lo fẹ́ kí n fún ẹ jẹ?*, “what shall I give you to eat?”',
      alone: 'Send a friend who speaks Yorùbá a message that begins with *Ọ̀rẹ́ mi àtàtà*, “My dear friend”.',
      play: [['whois', 'A party with friends. Everybody says what they like to eat. Put each of them at the right dish.', { case: 6, one: 1, first: 1 }]],
      read: [['topics/?t=feelings&p=quarrel', 'A quarrel', 'How it starts, and how to stop it'], ['yoruba/plans/', 'Making plans', 'To ask a friend out, and to agree on a day']], from: [S.slr] },
    { id: 'work', name: 'What people do', line: 'Teachers, doctors, farmers, and what you want to be', pic: 'teacher', lead: ['To tell people where you work, walk past the place with them and say *Ibi tí mo ti ń ṣiṣẹ́ nìyí*, “This is where I work”.'],
      blocks: [
        { h: 'At school', pic: 'student', body: [
          { lines: [['x:ba788c34', 'The teacher is teaching the students.'], ['x:e4a47e2b', 'The teacher’s voice is pleasant to hear.'], ['Ó dà bí ẹni pé ó ti rẹ olùkọ́ọ wa.', 'It looks as if our teacher is tired.'], ['Akẹ́kọ̀ọ́ ìmọ̀ ẹ̀dá èdè lìgúísììkì ni mo jẹ́.', 'I am a student of linguistics.'], ['Mo ti fi ìgbà kan ṣiṣẹ́ gẹ́gẹ́ bí olùkọ́ ìmọ̀ ẹ̀rọ.', 'I once worked as a teacher of technology.']] },
        ] },
        { h: 'In the town', pic: 'nurse', body: [
          { lines: [['x:41760cd7', 'She wants to become a doctor.', { note: '*Ó* can also be “he”.' }], ['Dàásíkí ni dókítà Ọládìjì wọ̀.', 'Dr Ọládìjì is wearing a dashiki.'], ['Lára àwọn agbẹjọ́rò àgbà ni Fálànà wà.', 'Fálànà is one of the senior lawyers.'], ['Alájápá ni iṣẹ́ tí Lọlá ń ṣe kó tó wọ iṣẹ́ ọlọ́pàá.', 'Lọlá was a trader before she joined the police.', { note: 'An *alájápá* buys in one town and sells in another.' }], ['x:e2722033', 'Firefighters work to protect people.']] },
        ] },
        { h: 'On the farm and on the road', pic: 'place-farm', body: [
          { lines: [['x:7cc1c3b4', 'The farmer went to his farm in the morning.'], ['Olóko ńlá ni bàbá àgbẹ̀ náà.', 'That farmer has a big farm.'], ['Iṣẹ́ alágbẹ̀dẹ ni bàbá mi yàn láàyò.', 'My father chose to be a blacksmith.'], ['x:87762c96', 'The driver is taking goods to the market.'], ['Àwọn alápatà jẹ́ àwọn ènìyàn tó máa ń pa ẹran fún títà.', 'Butchers are people who kill animals to sell the meat.']] },
          { words: ['w:oluko', 'w:akekoo', ['dókítà', 'doctor', { src: R }], ['àgbẹ̀', 'farmer', { src: K }], ['awakọ̀', 'driver', { src: R }], ['agbẹjọ́rò', 'lawyer', { src: K }], ['ọlọ́pàá', 'police officer', { src: K }], ['alágbẹ̀dẹ', 'blacksmith', { src: K }], ['iṣẹ́', 'work', { src: K }]] },
        ] },
      ],
      home: 'Act a job until your child knows it, and say the word together. Then ask what they want to become: *Mo fẹ́ di dókítà*, “I want to become a doctor”.',
      alone: 'Find the word for your own work, and say *Iṣẹ́ … ni mo ń ṣe*, “I work as …”.',
      play: [['race', 'Hear a whole sentence, and get behind the lorry with that person on it.', { say: 'sentences', words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling', 'b_oluko'] }], ['breeze', 'The wind takes one word away. Was it the teacher, the student or the friend?', { words: ['b_oluko', 'b_akekoo', 'b_ore', 'alejo_guest'] }]],
      read: [[L + '#work', 'This is where I work', 'And what else to say about yourself'], ['topics/?t=market&p=sellers', 'Who sells what', 'The people at the market']], from: [S.slr, S.wikt, S.yym] },
    { id: 'king', name: 'The king', line: 'His crown, his palace, and the man who founded a town', pic: 'crown', lead: ['Yorùbá towns still have a king, an [ọba|king]. He has no army and makes no laws, but people ask him to settle quarrels, and his festivals fill the town.'],
      blocks: [
        { h: 'The crown and the palace', body: [
          { lines: [['Wọ́n ti dé e ládé ọba.', 'They have put the king’s crown on his head.'], ['Ìlẹ̀kẹ̀ mẹ́ta ló wà lọ́run Ọba.', 'There are three beads around the king’s neck.'], ['Ààfin ọba náà ti kéré jù.', 'The king’s palace is too small.'], ['Ìyá ọba náà tún wà níbẹ̀.', 'The king’s mother is there too.']] },
        ] },
        { h: 'The first one', pic: 'palace', body: [
          { lines: [['Ọlọ́fin ni orúkọ ẹni tí ó tẹ ìlú Ọ̀tà dó.', 'The founder of the town of Ọ̀tà was called Ọlọ́fin.']] },
          { words: [['k:oba_king', 'king', { pic: null }], ['adé', 'crown', { src: K, pic: 'crown' }], ['ààfin', 'palace', { src: K, pic: 'palace' }], ['olorì', 'king’s wife', { src: K }], ['ìjòyè', 'chief', { src: K }], 'w:oyejije', ['k:oduduwa_oduduwa', 'the ancestor of the kings']] },
          '*Odùduwà* is the ancestor from whom the Yorùbá kings say they come.',
        ] },
      ],
      home: 'Make a crown out of paper. Whoever wears it is the *ọba* and decides one thing about supper.',
      alone: 'Look up which king sits in the town that your family or a friend comes from, and what his title is.',
      from: [S.slr, S.wikt] },
    { id: 'phone', name: 'On the phone', line: 'To call, to answer, and to send a message', pic: 'phone', lead: ['*Pè* is “to call”, by name across the yard or on the phone. *Pè mí* is “call me”.'],
      blocks: [
        { h: 'To call somebody', body: [
          { lines: [['Ẹ ǹlẹ́, ṣé ẹ̀yin ni ọ̀gbẹ́ni John?', 'Hello, are you Mr John?', { src: U }], ['Ẹ jọ̀wọ́, ṣé mo lè bá ìyàwó mi sọ̀rọ̀?', 'Excuse me, may I speak to my wife?', { src: N }], ['x:cc0a18a6', 'Father is talking on the phone.'], ['Tí mo bá pè ẹ́, máa dá mi lóhùn.', 'When I call you, answer me.'], ['Kí ló dé tò ń pè mí lánàá?', 'Why were you calling me yesterday?'], ['Mo gba ìpè oríire kan láti ìlú òyìnbó.', 'I got a phone call with good news from abroad.']] },
        ] },
        { h: 'Later', body: [
          { lines: [['Mo máa pè ẹ́ láìpẹ́.', 'I will call you soon.', { src: U }], ['x:cedf6861', 'If you see her, call me.', { note: 'It can also be “him”.' }], ['Iná ti tán lórí ẹ̀rọ ìbánisọ̀rọ̀ mi.', 'The battery of my phone is flat.'], ['Lọ bá mi ra owó sí orí ẹ̀rọ ìbánisọ̀rọ̀ mi.', 'Go and buy credit for my phone.'], ['Ẹ̀rọ ìbánisọ̀rọ̀ mi ti sọnù.', 'My phone is lost.']] },
        ] },
        { h: 'Take a message', pic: 'one-run-child', body: [
          { lines: [['Bá mi jíṣẹ́ fún bàbá wa.', 'Take a message to our father for me.'], ['Àpékẹ́ ti bá mi jíṣẹ́ fún màmá.', 'Àpékẹ́ has taken my message to Mother.'], ['Mo ti fi àtẹ̀jíṣẹ́ ránṣẹ́ sí alága lórí ọ̀rọ̀ owó orí tí a fẹ́ san.', 'I have sent the chairman a text message about the tax that we want to pay.']] },
          { words: ['w:foonu', ['fóònù', 'phone', { src: R }], ['ìpè', 'call', { src: R }], ['àtẹ̀jíṣẹ́', 'text message', { src: R }]] },
        ] },
      ],
      home: 'Hold a banana to your ear and call your child. They ask who it is, and you are somebody they know.',
      alone: 'Say one of these sentences before you ring somebody today. If they speak Yorùbá, use it.',
      read: [['topics/?t=house&p=broken', 'When something is broken', 'Light, water, and a phone without a charge']], from: [S.slr, S.uga, S.men] },
    { id: 'goodbye', name: 'At the door', line: 'Is she at home? And later: goodbye, and greet everybody', pic: 'one-wave-child', lead: ['You have come to see somebody, and somebody else opens the door. When you leave, the host and you go on talking at the gate for a while.'],
      blocks: [
        { h: 'Is she at home?', pic: 'door', body: [
          { lines: [['Ṣé Ṣadé wà nílé?', 'Is Ṣadé at home?', { src: Y }], ['Rárá o. Ó ti jáde.', 'No. She has gone out.', { src: Y }], ['Ẹ̀gbọ́n mi ò sí nílé o, ẹ padà wá nírọ̀lẹ́.', 'My older brother is not at home, come back in the evening.'], ['Ó gbe ọmọ rẹ̀ wá kí mi ní’lé.', 'She brought her child to greet me at home.']] },
        ] },
        { h: 'Guests', body: [
          { lines: [['x:6bd1161f', 'A visitor came to our house.'], ['x:0d444f71', 'The owner of the house greeted the visitors.'], ['x:89d0495e', 'The visitor sat in the sitting room.'], ['Ayélàágbé ò fẹ́ràn kí ó máa rí àwọn àlejò ní ilé rẹ̀.', 'Ayélàágbé doesn’t like to see visitors at his house.']] },
          { words: [['k:alejo_guest', 'guest, visitor', { pic: 'one-wave-miss' }]] },
        ] },
        { h: 'You leave', pic: 'one-leave-child', body: [
          { lines: [['Ẹ ti fẹ́ máa lọ?', 'Are you leaving already?', { src: U }], ['Ẹ kú àbẹ̀wò.', 'Thank you for the visit.', { src: U, note: 'The host says it.' }], ['x:b4ee2e3c', 'Goodbye, Mother, I will see you tomorrow.'], ['x:73b87b1d', 'Goodbye, greet everybody at home for me.'], ['Wọ́n á gbọ́.', 'They will hear it.', { src: U, note: 'The answer. It promises that your greeting will arrive.' }], ['Gbogbo ara ni mo fi ń kí ẹ.', 'I greet you with my whole body.']] },
        ] },
      ],
      home: 'When friends leave, send a greeting home with them: *ẹ kí gbogbo àwọn ará ilé fún mi*, “greet everybody at home for me”.',
      alone: 'Practise both sides of a goodbye, yours and the host’s, until you don’t need the page.',
      play: [['visit', 'Somebody is at the door. Hear who it is, and let them in.', { words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling'] }], ['story', 'A child falls in the road and goes home. Listen for who is speaking.', {}]],
      read: [[L + '#leave', 'Saying goodbye takes a while', 'All the turns, for the host and for the guest'], ['topics/?t=house&p=visitor', 'A visitor', 'To ask somebody in and offer a chair'], ['topics/?t=feelings&p=death', 'When somebody has died', 'What to say to the family']], from: [S.slr, S.uga, S.yym] },
  ],
  sources: { 'Ọ̀rẹ́ mi nìyí': M, 'Ó ti pé oṣù': R, 'Bàbáa Tádé': Y, 'Mo fẹ́ di dókítà': M, 'Iṣẹ́ … ni mo ń ṣe': M },
};
