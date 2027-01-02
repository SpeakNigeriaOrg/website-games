// Animals: twenty-four parts in six groups, one activity for a class in each group, and a list of all the words. node tools/topics/world.mjs checks this file and turns it into animals.json, which world.js shows.
// The order: the animals somebody meets, from the yard outwards; what they do; what you can say about them; how their names are made; and what Yorùbá people say with them.
// In the texts [Yorùbá|English] shows both, and *Yorùbá* stands alone because its English is beside it. Each form stands in the classes or the recordings, or its source is named.
// The lesson yoruba/creatures/ tells the stories behind the sayings in full. Here each saying is short and leads there.
const C = 'the lesson Animals in Yorùbá', D = 'Yorùbá dictionary', O = 'Owomoyela, Yoruba Proverbs', K = 'Wiktionary', P = 'Primary 1 lesson, classnotes.ng', J = 'Ajíbádé 2005, Animals in the traditional worldview of the Yorùbá', A = 'Adegbodu 2023, riddles', T = 'Ọlátéjú 2005, animal metaphors', M = 'put together from recorded sentences', V = 'JW300 corpus, line 192766; WordHippo', R = 'OpenSLR 86, recorded sentence', B = 'JW300 corpus';
const S = {
  prov: ['Oyekan Owomoyela, Yoruba Proverbs', 'https://yoruba.unl.edu'],
  wikt: ['Wiktionary', 'https://en.wiktionary.org/wiki/Category:yo:Animals'],
  primary: ['A Primary 1 Yorùbá lesson at classnotes.ng'],
  ajibade: ['George Olusola Ajíbádé, “Animals in the traditional worldview of the Yorùbá”, Folklore, 2005'],
  riddles: ['Olumide Adegbodu, “Ecopoetics in Yorùbá Riddles”, 2023', 'https://journals.flvc.org/ysr/article/view/134894'],
  blood: ['Gbadamosi and Beier, 1959, for how the game is played'],
  olateju: ['Adésọlá Ọlátéjú, “The Yorùbá Animal Metaphors”, 2005', 'https://www.njas.fi/njas/article/download/260/245'],
  feed: ['Feedipedia, for what the stones do in a hen', 'https://www.feedipedia.org'],
};
const L = 'yoruba/creatures/';
export default {
  name: 'Animals', kind: 'animal',
  lead: ['A child from a Yorùbá family meets the same animals again and again: the goat in the yard, the leopard in a ring game, the tortoise in a story, and the hen in something Grandma says. If you know what each animal is called and what it does, you can follow all four.', 'If you speak no Yorùbá yet, begin with *Mo rí*, “I saw”. Put an animal after it, and you have a sentence for your next walk.'],
  start: [
    ['Mo rí ajá.', 'I see a dog. I saw a dog.'],
    ['Mo rí ejò!', 'I saw a snake!'],
  ],
  groups: [
    { h: 'In the house and the yard', p: 'In many yards in Nigeria goats and hens walk about freely, so a small child knows them before any lion or elephant.', parts: ['dogcat', 'yard', 'hen'], teach: { h: 'What has blood?', p: 'About 10 minutes. Children in Nigeria play this with the names of animals. The question is *Kí ní ń lẹ́jẹ̀?*, “What has blood?”', body: [
      { steps: ['Show a picture of each animal you want to practise, for example *ajá*, “dog”, *ewúrẹ́*, “goat”, and *ẹṣin*, “horse”. The children repeat the names.', 'Show a stone too: *òkúta*. It has no blood.', 'Ask *Kí ní ń lẹ́jẹ̀?* and call out one name after another, without the pictures. For an animal, everybody throws both arms up. For the stone nobody may move.', 'Go faster. Mix in other things without blood, such as *ilé*, “house”, or *igi*, “tree”. Whoever moves for one of them helps you call.', 'Then a child is the caller.'] },
    ] } },
    { h: 'Further out', p: 'Behind the houses is the farm, *oko*, and behind the farm the forest, *igbó*. The biggest animals are rare there now, and most people see them where you do: at the zoo.', parts: ['forest', 'zoo', 'birds', 'water', 'small'], teach: { h: 'Where did you see it?', p: 'About 15 minutes. Write four places on four sheets and hang one in each corner: *nínú igbó*, “in the forest”; *ní oko*, “on the farm”; *lórí igi*, “in a tree”; *ní ọgbà ẹranko*, “at the zoo”.', body: [
      { steps: ['Read the four places aloud. The children walk to each corner as you say it.', 'Say *Mo rí erin kan ní ọgbà ẹranko*, “I saw an elephant at the zoo”. The children run to the right corner. Go on with *Mo rí ehoro kan nínú igbó*, “I saw a rabbit in the forest”, and *Mo rí ọ̀kẹ́rẹ́ kan lórí igi*, “I saw a squirrel on a tree”.', 'Give each child an animal card. They choose a corner, stand in it and say their own sentence: *Mo rí*, the animal, and the place.', 'Strange ones are welcome. If somebody saw an elephant in a tree, the class asks for the sentence again, louder.'] },
    ] } },
    { h: 'What is it doing?', p: 'With a few words for what animals do, a picture becomes a sentence. Put *ń* before the word, and it is happening now: [Ajá ń sùn|The dog is sleeping].', parts: ['move', 'eat', 'where', 'voice'], teach: { h: 'Who is it, and what is it doing?', p: 'About 15 minutes, with some space to move.', body: [
      { steps: ['Practise four words with movements: *sáré*, “run”, *fò*, “jump”, *sùn*, “sleep”, and *rìn*, “walk”.', 'Say a whole sentence: *Ajá ń sáré*, “The dog is running”. Everybody is a dog and runs on the spot. Then *Ọ̀pọ̀lọ́ ń fò*, “The frog is jumping”, and *Ológbò ń sùn*, “The cat is sleeping”.', 'One child acts an animal doing something, without a sound.', 'The others say the sentence: the animal, *ń*, and what it does. If they say only the animal, ask for the rest.', 'Whoever said it first acts next.'] },
    ] } },
    { h: 'Saying something about an animal', p: 'People who meet somebody’s dog ask its name, and say whether they like dogs. Children in class do the same, so these are questions you will really use.', parts: ['mine', 'keep', 'ill', 'meat', 'like', 'looks'], teach: { h: 'Who likes snakes?', p: 'About 15 minutes. Each child needs paper and a pencil.', body: [
      { steps: ['Ask the class *Ṣé o fẹ́ràn ajá?*, “Do you like dogs?” They answer *Bẹ́ẹ̀ni, mo fẹ́ràn ajá*, “Yes, I like dogs”, or *Rárá, mi ò fẹ́ràn ajá*, “No, I don’t like dogs”.', 'Each child draws three animals at the top of the paper. One of them should be an animal that some people don’t like.', 'They go round and ask five others *Ṣé o fẹ́ràn* and the name of each animal, and make a mark for every yes.', 'Back in the circle, each child says which animal won.'] },
    ] } },
    { h: 'How the names are made', p: 'Some long names are made of short words that you may know already. Then the name tells you where the animal lives, whose child it is, or what it does.', parts: ['places', 'young', 'telling'], teach: { h: 'Build an animal', p: 'About 15 minutes. Write these words on cards: *ajá*, “dog”; *erin*, “elephant”; *ẹyẹ*, “bird”; *oko*, “farm, wild land”; *omi*, “water”; *ilé*, “house”; *ọmọ*, “child”.', body: [
      { steps: ['Hold *erin* and *omi* side by side and ask what an elephant of the water could be. Let the children guess before you say *erinmi*, “hippopotamus”.', 'Do the same with *ẹyẹ* and *ilé*, for *ẹyẹlé*, “pigeon”, and with *ajá* and *oko*, for *ajáko*, “jackal”.', 'Put *ọmọ* in front of an animal: *ọmọ ajá* is a dog’s child, a puppy. Each child names the young of another animal in the same way.', 'In pairs, the children invent an animal out of two cards, draw it and say its name. These names are their own, so nobody needs to write them in the vocabulary book.'] },
    ] } },
    { h: 'What people say with animals', p: 'People who lived close to these animals knew what each of them does, and they say it about other people. Somebody who talks too much, somebody who is slow but gets there, somebody who praises himself: there is an animal for each of them.', parts: ['leopard', 'tortoise', 'sayings'], teach: { h: 'The leopard and the goat', p: 'About 15 minutes, in a large space. This is a traditional ring game.', body: [
      { lines: [
        ['Ẹkùn mẹ́ran.', 'The leopard has caught the goat.', { src: P, note: 'The ring answers *Mẹ́ẹ̀!*' }],
        ['Ó torí bọgbó.', 'It has put its head into the bush.', { src: P, note: 'The ring answers *Mẹ́ẹ̀!*' }],
        ['Ojú ẹkùn ń pọ́n.', 'The leopard’s eyes are turning red.', { src: P, note: 'The ring answers *Mẹ́ẹ̀!*' }],
        ['Ìrù ẹkùn ń le.', 'The leopard’s tail is going stiff.', { src: P, note: 'The ring answers *Mẹ́ẹ̀!*' }],
      ] },
      { steps: ['Everybody holds hands in a ring. One child, the goat, is inside. Another, the leopard, is outside.', 'Say the lines one by one. After each, the ring answers with the goat’s cry, *Mẹ́ẹ̀!*', 'With each line the leopard comes nearer. After the last one it tries to get in, and the ring holds on tight.', 'If the leopard gets in, the ring lets the goat out on the other side. Then two others play.'] },
    ] } },
  ],
  end: [
    { h: 'If you are choosing for a child', p: 'For a child of about three to six, open the first page below. It has gentle games with ten animals. For somebody of seven and up, open the second. Teachers find an activity for a class in the third.', read: [['topics/?t=animals&l=1', 'First animals', 'Games in which a voice says every word'], ['topics/?t=animals&l=2', 'More animals, and whole sentences', 'Twenty-one animals, and where you saw them'], ['topics/?t=animals&for=class', 'An activity for a class', 'About 15 minutes']] },
    { h: 'The lesson to read', p: 'Seven animals, one after another: what each of them really does, and the songs, praise and sayings that come from it.', read: [[L, 'Animals in Yorùbá', 'The leopard, the duiker, the elephant, the partridge, the hen, the lizard and the tortoise']] },
  ],
  parts: [
    { id: 'dogcat', name: 'The dog and the cat', line: 'Who chases whom, and what happens when the cat is out', pic: 'dog', lead: ['Both of them have work to do. At night the dog barks when somebody comes, and the cat keeps the rats out of the food.'],
      blocks: [
        { body: [{ words: ['w:aja', 'w:ologbo', ['eku', 'rat, mouse', { src: C }], ['èkúté', 'rat, mouse', { src: O }]] }] },
        { h: 'Who is chasing whom?', body: [
          '[lé|chase] stands between the one who runs behind and the one who runs in front, as “chases” does in English. So be careful with the order: if you turn it round, the rat is chasing the cat.',
          { lines: [['Kí ni ajá ń lé?', 'What is the dog chasing?'], ['Ó ń lé ológbò.', 'It is chasing the cat.'], ['x:8be711df', 'The cat is chasing a giant rat.'], ['Ológbò náà ń lé eku kiri nínú ilé.', 'The cat is chasing a mouse around the house.', { note: '*kiri* is “around, from place to place”.' }]] },
        ] },
        { h: 'At night', pic: 'dogblack', body: [
          'With *máa ń* you say what an animal does again and again, and not only now.',
          { lines: [['x:a8d2c7a3', 'The dog always barks at night.'], ['x:3ae3aaca', 'The dog is sleeping.']] },
        ] },
        { h: 'When the cat is out', pic: 'cat', body: [
          { lines: [['Àìsí-ńlé ológbò, ilé dilé èkúté.', 'When the cat is not at home, the house becomes the rats’ house.', { src: O }]] },
          'You can say it when your parents come back and find out what you did while they were away. English has nearly the same saying: when the cat’s away, the mice will play.',
        ] },
      ],
      home: 'One of you is the dog, one the cat and one the rat. Somebody calls *Ajá ń lé ológbò*, “The dog is chasing the cat”, or *Ológbò ń lé eku*, “The cat is chasing the rat”. Run only if you are in the sentence, and run the right way.',
      alone: 'Say *Kí ni ajá ń lé?*, “What is the dog chasing?”, and answer it with three different animals: *Ó ń lé* and the animal.',
      play: [['story', 'A dog barks at night, and a father comes to the door.', { s: 'dog' }, { name: 'The Little Dog', img: 'story/thumb-dog.jpg' }]],
      read: [['yoruba/when/', 'How Yorùbá says when', 'More about máa ń']], from: [S.prov] },
    { id: 'yard', name: 'In the yard', line: 'Goat, cow, pig, duck, and which of them is the male', pic: 'goat', lead: ['These animals belong to somebody. Even a goat that walks down the road by itself has an owner, and usually it goes home in the evening.'],
      blocks: [
        { body: [{ words: ['w:ewure', ['àgùntàn', 'sheep', { src: C }], 'w:maluu', ['k:elede_pig', 'pig'], 'w:esin', ['k:ketekete_donkey', 'donkey'], ['k:adiye_chicken', 'chicken, hen', { note: 'People say *adìẹ* too.' }], 'w:pepeye', 'w:tolotolo'] }] },
        { h: 'Reared, or from the bush', body: [
          'Yorùbá asks who feeds the animal. *Ẹran ọ̀sìn* are the animals that people keep, and *ẹran ìgbẹ́* are the ones that hunters bring from the bush.',
          { lines: [['Ẹran ọ̀sìn ni àgùntàn, ewúrẹ́, òbúkọ, ẹlẹ́dẹ̀ àti màálù.', 'Sheep, goats, he-goats, pigs and cows are animals that people keep.', { src: R, note: '*màálù* and *màlúù* are the same word.' }], ['Ẹran ìgbẹ́ ni ìgalà àti àgbọ̀nrín.', 'Two kinds of antelope, ìgalà and àgbọ̀nrín, are animals of the bush.', { src: R }]] },
        ] },
        { h: 'Say what you saw on the farm', body: [
          { lines: [['x:86431366', 'We saw a cow on the farm.', { note: '*abo* is “female”, so this is certainly not a bull.' }], ['x:622c9c98', 'I saw two turkeys on the farm.'], ['x:69a3d85e', 'The donkey is standing beside a tree.'], ['x:248ca177', 'The child rode a pony.', { note: 'A small horse: *ẹṣin kékeré*.' }]] },
          'In *tòlótòló méjì* the number comes after the animal, and the animal itself does not change. Yorùbá needs no ending like the “s” in “turkeys”.',
        ] },
        { h: 'Male and female', pic: 'rooster', body: [
          'Some males have a name of their own. For the other animals you can add [abo|female].',
          { words: ['w:akuko', ['òbúkọ', 'he-goat', { src: O }], ['àgbò', 'ram, male sheep', { src: O }], ['màlúù abo', 'cow, female', { src: 'recording 86431366', pic: 'cow' }]] },
        ] },
        { h: 'The goat does not listen', body: [
          'Goats eat what they find, and they come back when you chase them away. So people say:',
          { lines: [['Ewúrẹ́ ò ṣe-e fiṣu ṣọ́.', 'You can’t leave a goat to watch the yams.', { src: O }], ['Ẹ má ṣe bí ewúrẹ́.', 'Don’t behave like the goat.', { src: P }]] },
          'The second one ends a rhyme that children learn at school. A goat is punished, shakes its ears, and goes straight back to the same place. *Ẹ* at the beginning is there because the teacher is talking to a whole class.',
        ] },
      ],
      home: 'Walk round the room as a goat, a hen, a duck or a horse. The others say what you are: *ewúrẹ́*, *adìyẹ*, *pẹ́pẹ́yẹ* or *ẹṣin*. Somebody who is right becomes the next animal.',
      alone: 'Imagine that you own a small farm. Say how many of each animal you have, with the number after the name: *Mo ní ewúrẹ́ méjì*, “I have two goats”.',
      play: [['parrot', 'The parrot holds up a cow and says “goat”. Is it right?', { words: ['b_ewure', 'maluu_cow', 'elede_pig', 'esin_horse', 'adiye_chicken', 'pepeye_duck'] }], ['race', 'Farm animals are on their way to market, standing in the back of the lorries. Catch the right one.', { words: ['b_ewure', 'maluu_cow', 'elede_pig', 'esin_horse', 'adiye_chicken', 'pepeye_duck', 'tolotolo_turkey'] }]],
      read: [[L + '#morning', 'The same yard in the morning', 'The kitten, the goat and the cock']], from: [S.prov, S.primary] },
    { id: 'hen', name: 'The hen and her chicks', line: 'Why she eats stones, and what she knows about the hawk', pic: 'hen', lead: ['Whoever has hens watches them every day, so people have noticed a good deal about them.'],
      blocks: [
        { body: [{ words: ['w:adie', 'w:akuko', ['b:ẹyin', 'egg', { pic: 'egg' }], ['ọmọ adìẹ', 'chick', { src: C }], ['àṣá', 'hawk', { src: C }]] },
          { lines: [['Àwọn ọmọ ń bọ́ adìẹ ní ẹ̀yìn ilé.', 'The children are feeding the chickens behind the house.'], ['adìyẹ yé ẹyin mẹ́wàá', 'the hen laid ten eggs', { src: K }]] }] },
        { h: 'She has no teeth', pic: 'maize', body: [
          { lines: [['Adìẹ́ ń jẹkà, ó ń mumi, ó ń gbé òkúta pẹ́-pẹ̀-pẹ́ mì, ó ní òun ò léhín.', 'The hen eats corn, drinks water, swallows little stones, and says that she has no teeth.', { src: O }], ['ìdérègbè tó léhín ń gbé irin mì bí?', 'The goat has teeth. Does it swallow iron?', { src: O }]] },
          'Hens really do swallow little stones. The stones stay in a strong part of the stomach and grind the corn there, so a hen can manage without teeth. The proverb tells somebody who complains to look at what they can do already.',
        ] },
        { h: 'She has seen the hawk before', pic: 'bird', body: [
          { lines: [['Àṣá gbé ọmọ adìẹ fò lọ.', 'A hawk carried a chick away.'], ['Òròmọ-adìẹ ò màwòdì; ìyá ẹ̀ ló màṣá.', 'The chick does not know the hawk. It is its mother who knows it.', { src: O }]] },
          '*Àwòdì* and *àṣá* are both birds that hunt. A chick does not run from them, because it has never seen what they do. People say this about children who can’t understand why their parents worry.',
        ] },
        { h: 'From egg to cock', body: [
          { lines: [['Ẹyin ní ń di àkùkọ.', 'It is an egg that becomes a cock.', { src: O }]] },
          'A child is small today. This says what may come later.',
        ] },
      ],
      home: 'One of you is the hen, one the hawk, and the rest are chicks behind the hen. When the hawk comes near, the hen shouts *Àṣá!*, “Hawk!”, and all the chicks hide behind her.',
      alone: 'Somebody you know worries about you too much. Say the line about the chick and the hawk aloud, and decide whether it is true this time.',
      read: [[L + '#part-8', 'The hen knows the hawk', 'The whole story, with the hen that fell into a hole']], from: [S.prov, S.feed, S.wikt] },
    { id: 'forest', name: 'In the forest and on the farm', line: 'Squirrel, monkey, rabbit, and a bird that scares you', pic: 'squirrel', lead: ['On the way to a farm you hear most animals before you see them. Some sit still until you nearly step on them.'],
      blocks: [
        { body: [{ words: ['w:okere', 'w:obo', 'w:ehoro', ['ẹtu', 'duiker, a small antelope', { src: C }], ['àparò', 'partridge, bush fowl', { src: C }], ['k:igbo_forest', 'forest, bush', { pic: 'place-forest' }]] }] },
        { h: 'I saw it', body: [
          '[Mo rí|I saw] comes first, then the animal, then the place. *Kan* after the animal is “one” or “a”.',
          { lines: [['x:733a49a1', 'I saw a rabbit in the forest.'], ['x:a669db08', 'I saw a monkey in the forest.'], ['x:1537d26e', 'I saw a squirrel on a tree.'], ['Ọ̀kẹ́rẹ́ náà sá gorí igi.', 'The squirrel ran up the tree.']] },
        ] },
        { h: 'A fright that does no harm', body: [
          'The partridge sits still in the corn until you are almost on top of it. Then it flies up all at once, with a loud whirr: *gìrì!* Your heart jumps, but nothing has happened. So people wish somebody who is going out:',
          { lines: [['Kò sí ewu lóko, àfi gìrì àparò.', 'There is no danger on the farm, except the partridge flying up.', { src: O }]] },
        ] },
        { h: 'The duiker falls in again', body: [
          'The duiker walks along the same narrow path every day. Hunters know that, so they dig their pit there.',
          { lines: [['Òní, ẹtú jìnfìn, ọ̀la, ẹtú jìnfìn.', 'Today the duiker falls into the pit; tomorrow the duiker falls into the pit.', { src: O }], ['Ẹtu nìkan lẹran tó wà nígbó?', 'Is the duiker the only animal in the forest?', { src: O }]] },
          'It is said about somebody who is in trouble every time. Perhaps they should try another path.',
        ] },
      ],
      home: 'One of you hides behind the sofa as the partridge. Another walks past slowly and says *Kò sí ewu lóko*, “There is no danger on the farm”. The partridge jumps up: *gìrì!*',
      alone: 'Look out of the window for two minutes. Say what you see with *Mo rí*, “I saw”. For an animal whose name you don’t know, say [ẹranko|animal] or [ẹyẹ|bird].',
      play: [['breeze', 'Somebody calls a sentence, and the wind takes the animal away. Which one was it?', { words: ['okere_squirrel', 'b_obo', 'ehoro_rabbit', 'ejo_snake', 'eye_bird'] }]],
      read: [[L + '#part-5', 'The duiker always takes the same path', 'Its face, and the praise that describes it'], [L + '#part-7', 'The partridge shouts in the corn', 'What people hear in its call']], from: [S.prov] },
    { id: 'zoo', name: 'The big ones', line: 'Elephant, lion, leopard: say what you saw at the zoo', pic: 'elephant', lead: ['Only a few elephants are left in the forests of southern Nigeria. So you are more likely to say these names at the zoo, *ọgbà ẹranko*. *Ọgbà* is a garden or a fenced place, and *ẹranko* is a wild animal.'],
      blocks: [
        { body: [{ words: ['w:erin', ['k:kiniun_lion', 'lion'], 'w:ekun', ['k:amotekun_cheetah', 'cheetah'], ['k:agunfon_giraffe', 'giraffe'], ['k:ketekete_abila_zebra', 'zebra', { note: 'A donkey with stripes' }], 'w:rakunmi', 'w:obo'] }] },
        { h: 'One sentence, every animal', pic: 'lion', body: [
          'Change the animal, and the rest of the sentence stays as it is.',
          { lines: [['x:fdc35eba', 'I saw an elephant at the zoo.'], ['x:0445b04e', 'I saw a lion at the zoo.'], ['x:dc2b7bb8', 'I saw a leopard at the zoo.']] },
        ] },
        { h: 'Tell somebody about them', body: [
          { lines: [['x:39a8fa75', 'Elephants have big ears.'], ['Ṣé erin tóbi?', 'Is the elephant big?'], ['x:f36094d5', 'A leopard is a strong animal.'], ['x:55280e75', 'A zebra has black and white colours.']] },
        ] },
        { h: 'If you saw an elephant, say so', pic: 'elephant', body: [
          { lines: [['Àjànàkú kúro ni “A rí ǹkan fìrí”; bí a bá rérin ká wí.', 'An elephant is more than “We caught a glimpse of something”. If we have seen an elephant, let us say so.', { src: O }], ['Kò sí ibi tí ọwọ́-ọ̀jà erin ò tó.', 'There is no place that an elephant’s trunk can’t reach.', { src: O }]] },
          'The first is for somebody who says “maybe” about a thing that everybody can see. *Àjànàkú* is another name for the elephant. The second is about somebody with a great deal of power.',
        ] },
      ],
      home: 'Plan a zoo on paper. Each of you draws an animal in its own place. Then walk through with your finger and say *Mo rí erin kan ní ọgbà ẹranko*, “I saw an elephant at the zoo”, or whatever is there.',
      alone: 'Say that you saw each of the eight animals on this page at the zoo: *Mo rí*, the animal, *ní ọgbà ẹranko*. Try it once without looking at the names.',
      play: [['railway', 'Change one carriage of the train, and it was a lion and not an elephant.', { t: 'animals' }], ['race', 'The big animals, in the back of the lorries. Catch the one you hear.', { words: ['erin_elephant', 'kiniun_lion', 'ekun_leopard', 'agunfon_giraffe', 'ketekete_abila_zebra', 'b_obo', 'esin_horse'] }]],
      read: [[L + '#part-6', 'You cannot half see an elephant', 'A riddle, and a forest that elephants planted']], from: [S.prov] },
    { id: 'birds', name: 'Birds', line: 'Dove, owl, cock, and a word for flying and jumping', pic: 'bird', lead: ['If you don’t know which bird it is, *ẹyẹ* is right for all of them.'],
      blocks: [
        { body: [{ words: ['w:eye', 'w:adaba', 'w:owiwi', 'w:akuko', 'w:pepeye', 'w:tolotolo', ['àṣá', 'hawk', { src: C }], ['ẹyẹlé', 'pigeon', { src: C }]] }] },
        { h: 'Up in the air', body: [
          { lines: [['Àdàbà ń fò.', 'The dove is flying.'], ['x:63697bc8', 'The bird flew to the top of the tree.'], ['x:67699348', 'The bird flew upwards into the sky.'], ['Òkè ni ẹyẹ ti máa ń fò.', 'High up is where birds fly.'], ['Ẹyẹ méjì ló wà lórí igi ọ̀pẹ.', 'Two birds are in the palm tree.']] },
        ] },
        { h: 'A dog can do it too', pic: 'dog', body: [
          '[fò|fly, jump] is the word whenever somebody leaves the ground. So a bird does it with its wings, and a dog or a frog with its legs. The animal tells you which one is meant.',
          { lines: [['Ajá ń fò.', 'The dog is jumping.'], ['Ọ̀pọ̀lọ́ ń fò.', 'The frog is jumping.'], ['Jẹ́ ká fò bí ẹyẹ.', 'Let’s fly like a bird.']] },
        ] },
        { h: 'Bit by bit', pic: 'orangefruit', body: [
          { lines: [['Díẹ̀-díẹ̀ lẹyẹ ń mu ọsàn.', 'Bit by bit is how a bird eats an orange.', { src: O }], ['Ẹyẹ kì í fò kó forí sọ igi.', 'A bird does not fly and hit its head on a tree.', { src: O }]] },
          'Say the first when a job looks too big. The word for the orange is [mu|drink] and not [jẹ|eat], because of the juice.',
        ] },
      ],
      home: 'Say *Jẹ́ ká fò bí ẹyẹ*, “Let’s fly like a bird”, and fly through the room together. Then somebody else says it with another animal in place of *ẹyẹ*, and everybody jumps like that one.',
      alone: 'Count the birds you see today. Say *Mo rí ẹyẹ kan*, “I saw a bird”, and for two *ẹyẹ méjì*.',
      play: [['parrot', 'Is that really an owl, or is the parrot being silly?', { words: ['eye_bird', 'b_adaba', 'b_owiwi', 'pepeye_duck', 'b_akuko', 'tolotolo_turkey'] }]],
      read: [['yoruba/eating/', 'Food in Yorùbá: eat and drink', 'Why an orange is drunk']], from: [S.prov] },
    { id: 'water', name: 'In the water', line: 'Fish, frog, duck and turtle', pic: 'fish', lead: ['A river is *odò*, and water is *omi*. Fish live in it, ducks swim on it, and a frog sits beside it.'],
      blocks: [
        { body: [{ words: ['w:eja', 'w:opolo', 'w:pepeye', ['k:ijapa_inu_omi_aquatic_turtle', 'water turtle', { note: 'A tortoise “inside the water”' }], ['odò', 'river', { src: 'recording 827179b4', pic: 'place-water' }]] }] },
        { h: 'Who is in the river?', body: [
          { lines: [['Inú omi ni ẹja ń gbé.', 'Fish live in water.'], ['Pẹ́pẹ́yẹ ń wẹ̀ nínú odò.', 'The duck is swimming in the river.'], ['x:8bf8b9b1', 'A water turtle can swim well.'], ['x:827179b4', 'I saw a frog beside the river.']] },
          '[wẹ̀|bathe, wash] is also what you do in the bathroom. In a river it can be swimming as well. If you want to say only “swim”, there is [lúwẹ̀ẹ́|swim].',
        ] },
        { h: 'Why “in water” comes first', body: [
          'In *Inú omi ni ẹja ń gbé* the place stands at the front, with *ni* after it, because that is the news: fish live in water, and not in a tree. You can do this with other places. *Òkè ni ẹyẹ ti máa ń fò*: high up is where birds fly.',
        ] },
        { h: 'Fish for dinner', pic: 'smokedfish', body: [
          'The word is the same for the fish in the river and the fish on the plate.',
          { lines: [['Ta ló gbé ẹja àrọ̀ wá?', 'Who brought catfish?', { note: '*ẹja àrọ̀* is a kind of catfish.' }], ['Oríṣiríṣi ẹja ló wà níbẹ̀.', 'There are all kinds of fish there.'], ['Adébánjọ fẹ́ràn ẹja tútù láti jẹ.', 'Adébánjọ likes to eat fresh fish.']] },
        ] },
      ],
      home: 'At bath time put some toys in the water and one beside it. Ask *Ta ló wà nínú omi?*, “Who is in the water?” The child names them.',
      alone: 'Say where three animals live, with the place first: *Inú omi ni ẹja ń gbé*, “Fish live in water”. Then do it with *ọ̀bọ*, “monkey”, and [igbó|forest].',
      read: [[L + '#where', 'House, farm or water', 'Carry an animal to the river, and see its name change'], ['topics/?t=food&p=soup', 'The soup', 'Where the fish goes next']] },
    { id: 'small', name: 'Small and creeping', line: 'Lizard, snake, snail, butterfly, mosquito', pic: 'lizard', lead: ['In the south of Nigeria there is a lizard on almost every sunny wall. It runs, stops, and nods its head.'],
      blocks: [
        { body: [{ words: [['k:alangba_lizard', 'lizard'], 'w:ejo', ['b:ìgbín', 'snail', { pic: 'snail' }], 'w:labalaba', 'w:esinsin', ['ẹ̀fọn', 'mosquito', { src: B }], ['b:oyin', 'bee; honey', { src: K }], ['aláǹtakùn', 'spider', { src: C }]] }] },
        { h: 'Look!', body: [
          { lines: [['Mo rí ejò!', 'I saw a snake!'], ['x:6dc40df1', 'The children saw a snail beside the tree.'], ['x:b37c4cf6', 'Butterflies have different colours.'], ['ẹ̀fọn máa ń jẹ wá', 'mosquitoes bite us', { src: B, note: 'Word for word: they “eat” us.' }]] },
        ] },
        { h: 'The lizard praises itself', pic: 'lizard', body: [
          { lines: [['Aláǹgbá tó já látorí ìrókò tí kò fẹsẹ̀ ṣẹ́, ó ní bẹ́nìkan ò yìn un òun ó yinra òun.', 'The lizard that fell from the top of an ìrókò tree and did not break a leg says that if nobody praises it, it will praise itself.', { src: O }]] },
          'An *ìrókò* is one of the tallest trees in the forest. That is why the lizard nods: it is telling itself “well done”. You can say this when you have done something well and nobody has noticed.',
        ] },
        { h: 'The snail gets there', pic: 'snail', body: [
          { lines: [['Ẹ̀sọ̀ ẹ̀sọ̀ ni ìgbín fi ń gbà gun igi.', 'Slowly, slowly is how a snail climbs a tree.', { src: O }]] },
          'It is for somebody who wants to be finished already, or who thinks they are too slow.',
        ] },
        { h: 'A bee and its honey', body: [
          '*Oyin* is the bee and also the honey. Listen to what happens to it, and you know which one is meant.',
          { lines: [['x:c6ed111c', 'The child is licking honey.'], ['oyín ta wọ́n', 'the bee stung them', { src: K }]] },
        ] },
      ],
      home: 'Who can cross the room most slowly? Everybody is a snail and says *ẹ̀sọ̀ ẹ̀sọ̀*, “slowly, slowly”. The last one to arrive wins, but nobody may stop.',
      alone: 'Learn the line about the lizard, and use it once this week when you have done something well.',
      play: [['race', 'Snake, lizard, fly or butterfly? Catch the lorry that carries it.', { words: ['alangba_lizard', 'ejo_snake', 'esinsin_fly', 'b_labalaba', 'ijapa_tortoise', 'ehoro_rabbit'] }]],
      read: [[L + '#part-9', 'The lizard praises itself', 'How it falls, and why it nods']], from: [S.prov, S.wikt] },
    { id: 'move', name: 'Run, jump, sleep', line: 'Say what an animal is doing now', pic: 'horse', lead: ['The sentence has three pieces: the animal, *ń*, and what it is doing. *Ń* says that it is going on now.'],
      blocks: [
        { h: 'The same animal', body: [{ lines: [['Ewúrẹ́ ń sáré.', 'The goat is running.'], ['Ewúrẹ́ ń rìn.', 'The goat is walking.'], ['Ewúrẹ́ ń fò.', 'The goat is jumping.'], ['Ewúrẹ́ ń sùn.', 'The goat is sleeping.']] }] },
        { h: 'The same movement', body: [{ lines: [['Ajá ń sáré.', 'The dog is running.'], ['Ẹkùn ń sáré.', 'The leopard is running.'], ['Erin ń sáré.', 'The elephant is running.'], ['Ìjàpá ń sùn.', 'The tortoise is sleeping.'], ['Òwìwí ń sùn.', 'The owl is sleeping.'], ['Ọ̀bọ ń rìn.', 'The monkey is walking.']] }] },
        { h: 'Move like it', pic: 'one-run-child', body: [
          '[bí|like, as] compares somebody with an animal. So you can tell a child how to run or jump.',
          { lines: [['Ẹ sáré bí ajá!', 'Run like a dog!', { note: '*Ẹ*, because several people are asked. To one child you say *Sáré bí ajá!*' }], ['Jẹ́ ká fò bí ẹyẹ.', 'Let’s fly like a bird.']] },
        ] },
      ],
      home: 'Call out *Ẹ sáré bí ajá!*, “Run like a dog!” Then change one piece: [fò|jump] for the running, or [ẹkùn|leopard] for the dog. Everybody does it until you call the next.',
      alone: 'Choose an animal, and make four sentences with it: *ń sáré*, *ń rìn*, *ń fò* and *ń sùn*.',
      play: [['windows', 'An animal is in every window. Which one is doing what the voice says?', { words: ['aja_dog', 'ehoro_rabbit', 'adiye_chicken', 'maluu_cow'] }], ['theatre', 'Choose an animal and what it does, and it plays it for you.', { words: ['aja_dog', 'ehoro_rabbit', 'adiye_chicken', 'maluu_cow'] }]],
      read: [['topics/?t=doing&l=1', 'Who is doing what', 'The same words, with people']] },
    { id: 'eat', name: 'What does it eat?', line: 'Grass, meat, bananas, and a riddle about the hungriest', pic: 'maize', lead: ['For what an animal eats every day, put *máa ń* before [jẹ|eat].'],
      blocks: [
        { body: [{ lines: [['Koríko ni ewúrẹ́ máa ń jẹ.', 'Grass is what goats eat.'], ['Àwọn ẹranko wo ló máa ń jẹ ọ̀gẹ̀dẹ̀?', 'Which animals eat bananas?'], ['x:30bb94c5', 'A cheetah hunts other animals.'], ['Ejò náà gbé ẹran mì.', 'The snake swallowed meat.', { note: 'A snake does not chew.' }]] }] },
        { h: 'Eating and drinking now', pic: 'cup', body: [
          { lines: [['Ajá ń jẹun.', 'The dog is eating.'], ['Erin ń jẹun.', 'The elephant is eating.'], ['Ológbò ń jẹun.', 'The cat is eating.'], ['Ajá ń mu omi.', 'The dog is drinking water.'], ['Ọ̀bọ ń mu omi.', 'The monkey is drinking water.'], ['Ìjàpá ń mu omi.', 'The tortoise is drinking water.']] },
          'If you don’t say what it eats, use *jẹun*. If you say it, *jẹ* is enough: *jẹ koríko*, “eat grass”.',
        ] },
        { h: 'Who am I?', pic: 'elephant', body: [
          'Before a riddle somebody calls *Ààlọ́ o!*, and everybody answers *Ààlọ̀!* Then comes: I ate two hundred yams. I ate four hundred bananas.',
          { lines: [['Mo tún ní ebi ń pa mí.', 'And I still say that I am hungry.', { src: A }]] },
          'It is [erin|the elephant].',
        ] },
        { h: 'Meat is an animal too', pic: 'meat', body: [
          '*Ẹran* is an animal such as a goat, and also its meat. In the market it is always the meat.',
          { lines: [['x:35310747', 'My mother bought meat at the market.'], ['x:37ee880a', 'The child cut the meat and ate it.']] },
        ] },
      ],
      home: 'Ask *Àwọn ẹranko wo ló máa ń jẹ ọ̀gẹ̀dẹ̀?*, “Which animals eat bananas?”, and name as many as you can. Then ask again with [koríko|grass].',
      alone: 'Say what three animals eat, with the food first: *Koríko ni ewúrẹ́ máa ń jẹ*, “Grass is what goats eat”.',
      play: [['theatre', 'Make the animals eat, drink and sleep.', { words: ['aja_dog', 'ehoro_rabbit', 'adiye_chicken', 'maluu_cow'] }]],
      read: [[L + '#riddle', 'Somebody is still hungry', 'The riddle of the elephant']], from: [S.riddles] },
    { id: 'where', name: 'Where is it?', line: 'The goat is on the table', pic: 'pos-on', lead: ['Animals are often where they should not be. *Wà* says where somebody is, and *lórí* and *lábẹ́* are “on” and “under”.'],
      blocks: [
        { h: 'On', body: [
          { lines: [['Ewúrẹ́ wà lórí tábìlì.', 'The goat is on the table.'], ['Ológbò wà lórí igi.', 'The cat is in the tree.'], ['Ọ̀bọ wà lórí igi.', 'The monkey is in the tree.'], ['Ajá wà lórí tábìlì.', 'The dog is on the table.']] },
          'In English a cat is “in” a tree, but in Yorùbá it is *lórí igi*, “on the tree”. The same word does for a tree and a table.',
        ] },
        { h: 'Under', pic: 'table', body: [
          { lines: [['Ajá wà lábẹ́ igi.', 'The dog is under the tree.'], ['Ológbò wà lábẹ́ tábìlì.', 'The cat is under the table.'], ['x:100e892b', 'The dog is lying under the table.']] },
          '*Lórí* is made of [ní|at] and [orí|head, top], and *lábẹ́* of *ní* and [abẹ́|underside].',
        ] },
        { h: 'Calling the dog', body: [{ lines: [['Ajá mi dà?', 'Where is my dog?'], ['x:b3a566bf', 'The kitten is playing outside.']] }] },
      ],
      home: 'Put a toy animal somewhere while the others close their eyes. Ask *Ajá mi dà?*, “Where is my dog?” They look, and answer with *lórí*, “on”, or *lábẹ́*, “under”.',
      alone: 'Look round the room. Put an animal you would not like to find there into three sentences, for example *Ewúrẹ́ wà lórí tábìlì*, “The goat is on the table”.',
      play: [['whois', 'The animals got out. Three messages say where they are. Put each one in its place.', { case: 2, one: 1 }], ['hide', 'A puppy hides on things, under them and in them.', {}]],
      read: [['topics/?t=where&p=onunder', 'On and under', 'The same words, in the house']] },
    { id: 'voice', name: 'What does it say?', line: 'The dog barks, the cock crows, and the partridge talks too much', pic: 'rooster', lead: ['There is a word of its own for what a dog does and for what a cock does, as “bark” and “crow” are in English.'],
      blocks: [
        { body: [{ lines: [['x:a8d2c7a3', 'The dog always barks at night.', { note: '[gbó|bark]' }], ['Kìnnìún bú ramúramù.', 'The lion roared.', { src: K, note: '*ramúramù* is how it sounds.' }], ['Mẹ́ẹ̀!', 'What the goat says', { src: C }]] }] },
        { h: 'The cock and the lazy person', pic: 'rooster', body: [
          { lines: [['Àkùkọ-ọ́ kọ, ọ̀lẹ-ẹ́ pòṣé.', 'The cock crows, and the lazy person hisses.', { src: O }]] },
          'The cock crows when it is time to get up. Somebody who would like to sleep longer hisses through the teeth, as people do when they are annoyed.',
        ] },
        { h: 'The dog and the leopard', pic: 'leopard', body: [
          { lines: [['Àìsí-ńlé ẹkùn, ajá ń gbó.', 'The leopard is not at home, and the dog is barking.', { src: O }], ['Ajá kì í gbó níbojì ẹkùn.', 'A dog does not bark in the leopard’s den.', { src: O }]] },
          'It is easy to be loud when somebody stronger is out of the room.',
        ] },
        { h: 'The partridge says too much', body: [
          'People hear words in the call of the partridge:',
          { lines: [['Kìkì ọ̀rá, kìkì ọ̀rá!', 'Nothing but fat, nothing but fat!', { src: O }]] },
          'The hunter hears them too, and a fat bird is a good dinner. So this is for somebody whose own mouth gets them into trouble.',
        ] },
      ],
      home: 'Close your eyes. Somebody makes the noise of an animal, and you say its name. If you don’t know it, say *Mi ò mọ̀*, “I don’t know”, and hear it again.',
      alone: 'Tomorrow morning, when your alarm goes off, say the line about the cock and the lazy person. You may hiss.',
      play: [['forehead', 'Hold the phone to your forehead. The others make the noise of the animal, and you guess it.', { deck: 'animals' }]],
      read: [[L + '#shout', 'What is it shouting?', 'The partridge’s two calls']], from: [S.prov, S.wikt] },
    { id: 'mine', name: 'My dog', line: 'Its name, its colour, and where it has gone', pic: 'dogred', lead: ['If you have an animal at home, these are the first things people will ask about it.'],
      blocks: [
        { body: [{ lines: [['Ṣé o ní ajá?', 'Do you have a dog?'], ['Bẹ́ẹ̀ni, mo ní ajá.', 'Yes, I have a dog.'], ['x:3db20d05', 'I have a little dog.'], ['Kí ni orúkọ ajá rẹ?', 'What is your dog’s name?'], ['Ajá mi nìyí. Inú ajá mi dùn!', 'This is my dog. My dog is happy!'], ['Ajá mi dà?', 'Where is my dog?']] },
          'In *ajá mi*, “my dog”, and *ajá rẹ*, “your dog”, the owner comes after the dog. The words work for any animal: *ológbò mi* is “my cat”.'] },
        { h: 'Which one is yours?', body: [
          { words: ['w:aja_dudu', 'w:aja_funfun', 'w:aja_pupa'] },
          'The colour comes after the dog as well. A brown dog is *pupa*, “red”, because that word covers brown fur too.',
          { lines: [['Ajá wo lo fẹ́?', 'Which dog do you want?'], ['Mo fẹ́ ajá pupa.', 'I want the reddish brown dog.'], ['Ajá dúdú ni ti wọn.', 'A black dog is what they have.']] },
        ] },
        { h: 'A name that says something', body: [
          'You call your dog out loud, so the whole street hears its name. Some people use that. In a play on television a wife calls her dog by a name that is meant for the other wives:',
          { lines: [['Sùúrù-lérè!', 'Patience has its reward!', { src: T }]] },
          'Nobody can complain, because she was only calling the dog. A black dog may simply be [Adú|Blackie].',
        ] },
      ],
      home: 'Each of you chooses a toy or an imaginary animal. Ask *Kí ni orúkọ ajá rẹ?*, “What is your dog’s name?” For a cat, put *ológbò* in. Answer with a name you made up.',
      alone: 'Introduce an animal you know in three sentences: that you have it or saw it, what colour it is, and its name.',
      play: [['whois', 'Four people take an animal home. They say which dogs they like, and which they don’t.', { case: 3, one: 1 }]],
      read: [[L + '#pets', 'Call your dog, and let the neighbours hear', 'More names, and who they were for'], ['yoruba/colours/', 'Colours in Yorùbá', 'What dúdú, funfun and pupa cover']], from: [S.olateju] },
    { id: 'keep', name: 'Feeding and looking after', line: 'Who feeds the hens, and who walks the dog', pic: 'hen', lead: ['In many families feeding the animals is a child’s job. [bọ́|feed] is the word for it.'],
      blocks: [
        { body: [{ lines: [['Àwọn ọmọ ń bọ́ adìẹ ní ẹ̀yìn ilé.', 'The children are feeding the chickens behind the house.'], ['Koríko ni ewúrẹ́ máa ń jẹ.', 'Grass is what goats eat.'], ['Ó nífẹ̀ẹ́ láti máa mú ajá rẹ̀ kiri.', 'He or she likes to walk the dog.', { note: '*mú … kiri* is “take around”.' }]] }] },
        { h: 'New ones', pic: 'eggs', body: [
          'For an egg the word is [yé|lay]. For young that are born it is [bí|give birth to], as for people.',
          { lines: [['Adìẹ ti yé ẹyin sílẹ̀.', 'The hen has laid eggs.', { src: R }], ['Ọmọ mẹ́rin ni ẹran náà bí.', 'The animal had four young.', { src: R }]] },
        ] },
        { h: 'A ram for the festival', body: [
          'For *Iléyá*, the big Muslim festival, many families buy a ram or a sheep weeks before and feed it at home. Buyers compare how fat the animals are, and where they come from.',
          { lines: [['Bàbá mi ra àgùntàn méjì ní ọjà.', 'My father bought two sheep at the market.'], ['Àgùntàn Bísí sanra ju ti Bọ́lá lọ.', 'Bísí’s sheep is fatter than Bọ́lá’s.', { src: R }], ['Òṣogbo ni wọ́n ti gbé àgbò náà bọ̀.', 'It is from Òṣogbo that they brought the ram.', { src: R }], ['Wọ́n ní kí a wá gba ẹran ọdún.', 'They said that we should come and collect the festival meat.', { src: R, note: 'The family shares the meat with neighbours.' }]] },
        ] },
      ],
      home: 'If you have an animal, let a child feed it today and say what they are doing. If you have none, a toy will do. Ask *Ṣé ó ti jẹun?*, “Has it eaten?”',
      alone: 'Say what each animal eats while you imagine feeding it: *Koríko ni ewúrẹ́ máa ń jẹ*, “Grass is what goats eat”.',
      read: [[L + '#part-8', 'The hen knows the hawk', 'What people see when they feed hens']] },
    { id: 'ill', name: 'When your animal is ill', line: 'What you need at the vet’s, and before you touch somebody’s dog', pic: 'dogwhite', lead: ['Your dog can’t say where it hurts, so at the vet’s you have to speak for it. [dókítà|doctor] comes from the English word, and a vet is *dókítà ẹranko*, a doctor of animals. A dentist is made in the same way: *dókítà eyín*, a doctor of teeth.'],
      blocks: [
        { h: 'What is the matter?', body: [
          { lines: [['Kí ló dé?', 'What is the matter?'], ['Kò fẹ́ jẹun.', 'He or she does not want to eat.', { note: 'For an animal too: “It does not want to eat”.' }], ['Ẹsẹ̀ ẹran náà ti kán.', 'The animal’s leg is broken.', { src: R }], ['Ipin máa ń wà lójú ajá náà ní gbogbo ìgbà.', 'There is always discharge in the dog’s eyes.', { src: R }], ['Pẹ̀lẹ́!', 'Sorry! (You say it to anybody who is in pain.)']] },
          'You can say the name of the animal first and then the question: *Erin, kí ló dé?*, “Elephant, what is the matter?”',
        ] },
        { h: 'The doctor and the medicine', body: [
          { lines: [['dókítà ẹranko', 'vet, animal doctor', { src: V }], ['abẹ́rẹ́ àjẹsára', 'vaccination', { src: B, note: '[abẹ́rẹ́|needle] is also an injection.' }], ['dìgbòlugi', 'rabies', { src: B, note: 'A vaccination protects a dog from it.' }], ['Dókítà ní kí o wá sínú yàrá ìṣàyẹ̀wò.', 'The doctor says you should come into the examination room.'], ['Mo fẹ́ ra oògùn.', 'I want to buy medicine.'], ['Mo lọ sí ilé ìwòsàn láti gba oògùn.', 'I went to the hospital to get medicine.', { note: '*ilé ìwòsàn* is “house of healing”.' }]] },
        ] },
        { h: 'Before you touch a dog', pic: 'dogblack', body: [
          'Ask the owner first. Many people in Nigeria keep a dog to guard the house, and not to play with.',
          { lines: [['Má fọwọ́ kan ajá náà.', 'Don’t touch that dog.', { src: M }], ['Ṣé ẹ̀rù ń bà ẹ́?', 'Are you scared?'], ['Ẹ̀rù ń bà mí.', 'I am scared.']] },
        ] },
      ],
      home: 'One of you is the vet, one has an animal that is ill, and one is the animal. The vet asks *Kí ló dé?*, “What is the matter?” The owner says *Kò fẹ́ jẹun*, “It does not want to eat”. The vet says *Pẹ̀lẹ́!* and finds out why.',
      alone: 'Say what you would tell a vet about an animal you know: its name, *Kò fẹ́ jẹun*, and that you want to buy medicine.',
      read: [['yoruba/creatures/#part-2', 'Your animal is ill', 'Tell a neighbour or the vet what is wrong'], ['yoruba/creatures/#part-1', 'When an animal bites, stings or butts', 'What to say when a dog or a bee has hurt somebody'], ['yoruba/body/', 'The body in Yorùbá', 'The words for where it hurts']], from: [S.wikt] },
    { id: 'meat', name: 'Animal or meat?', line: 'Buying meat and eggs, and what some people do not eat', pic: 'meat', lead: ['English has “cow” and “beef”. In Yorùbá you say *ẹran*, “meat”, and then the animal: *ẹran màlúù* is beef, and *ẹran adìyẹ* is chicken.'],
      blocks: [
        { h: 'At the market', pic: 'eggs', body: [
          { lines: [['x:35310747', 'My mother bought meat at the market.'], ['Ṣé ẹ ní dòdò àti ẹran?', 'Do you have fried plantain and meat?', { note: '*Ẹ* is polite: you say it to the seller.' }], ['Mo fẹ́ ra ẹyin bíbọ̀.', 'I want to buy boiled eggs.', { src: R }], ['Mo ra ẹyin mẹ́fà ní ọjà.', 'I bought six eggs at the market.']] },
          'The butcher is *alápatà*.',
        ] },
        { h: 'On your plate', body: [
          { lines: [['Ẹ fi ṣàkì mẹ́ta sórí ìrẹsì àkọ́kọ́.', 'Put three pieces of tripe on the first rice.', { src: R }], ['Fún mi ní ẹran àti ẹja jẹ.', 'Give me meat and fish to eat.']] },
          'In a food stall you point and name the piece you want:',
          { words: [['ṣàkì', 'tripe', { src: K }], ['pọ̀nmọ́', 'cow skin', { src: K }], ['ẹ̀dọ̀', 'liver', { src: K }], ['iwe', 'gizzard', { src: K }], ['bọ̀kọ́tọ̀', 'cow foot', { src: K }], ['eegun', 'bone', { src: K }]] },
        ] },
        { h: 'Not everybody eats everything', body: [
          'Muslims do not eat pork or dog. Some other families have an animal that they never eat, and everybody there knows it. That is their [èèwọ̀|what somebody must not do or eat].',
          { lines: [['Ẹ̀sìn mùsùlùmí ò fàyè sílẹ̀ fún ajá jíjẹ.', 'Islam does not allow eating dog.', { src: R }]] },
          'So before you cook for a guest, ask what they don’t eat.',
        ] },
      ],
      home: 'Play food stall with pictures or toys. The buyer says *Fún mi ní ẹran*, “Give me meat”, or *Fún mi ní ẹja*, “Give me fish”, and the seller puts it on the plate.',
      alone: 'The next time you eat meat, say which animal it is: *ẹran màlúù*, “beef”, or *ẹran adìyẹ*, “chicken”.',
      read: [['yoruba/creatures/#part-3', 'Animal or meat?', 'Buying meat, and ordering it with your rice'], ['topics/?t=food&p=market', 'Food: at the market', 'How to ask for a price, and how to refuse one'], ['topics/?t=food&p=like', 'Food: what I like', 'How to say that you don’t eat something']], from: [S.wikt] },
    { id: 'like', name: 'Do you like dogs?', line: 'Yes, no, and “but”', pic: 'one-smile-child', lead: ['[fẹ́ràn|like, love] is the same for a dog, a dish or a person. In front of the animal it needs no “the” and no “-s”: *Mo fẹ́ràn ajá* is “I like dogs”.'],
      blocks: [
        { h: 'Ask', body: [{ lines: [['Ṣé o fẹ́ràn ajá?', 'Do you like dogs?'], ['Ṣé o fẹ́ràn ológbò?', 'Do you like cats?'], ['Ṣé o fẹ́ràn ejò?', 'Do you like snakes?'], ['Ṣé o fẹ́ràn ajá dúdú?', 'Do you like black dogs?']] }] },
        { h: 'Answer', body: [
          { lines: [['Bẹ́ẹ̀ni, mo fẹ́ràn ológbò.', 'Yes, I like cats.'], ['Rárá, mi ò fẹ́ràn ológbò.', 'No, I don’t like cats.'], ['Mo fẹ́ràn ajá, ṣùgbọ́n mi ò fẹ́ràn ejò.', 'I like dogs, but I don’t like snakes.']] },
          'For “I” you say *mo* in the yes, and *mi ò* in the no. The little *ò* is what says “not”.',
        ] },
        { h: 'Want is a different word', body: [
          '[fẹ́|want] is shorter. *Mo fẹ́ràn ajá* says that you like dogs. *Mo fẹ́ ajá* says that you would like to have one now.',
          { lines: [['Mo fẹ́ ajá kan.', 'I want one dog.'], ['Rárá, mo fẹ́ ajá!', 'No, I want a dog!']] },
        ] },
        { h: 'Afraid', pic: 'one-scared-child', body: [{ lines: [['Àyà rẹ̀ já nígbà tó rí ẹkùn yẹn.', 'Her heart jumped when she saw that leopard.', { note: 'Said of a friend or a child. It can be “his” as well.' }]] }] },
      ],
      home: 'Go round the table. Each of you says one animal you like and one you don’t, with [ṣùgbọ́n|but] in the middle: *Mo fẹ́ràn ajá, ṣùgbọ́n mi ò fẹ́ràn ejò*, “I like dogs, but I don’t like snakes”.',
      alone: 'Answer all four questions above for yourself, aloud, in whole sentences.',
      play: [['whois', 'Grandma does not like dogs. Who takes which animal home?', { case: 3, one: 1 }]] },
    { id: 'looks', name: 'Big, small, striped', line: 'Describe an animal so that somebody can guess it', pic: 'butterfly', lead: ['In Yorùbá an animal does not need an “is” to be big. *Tóbi* alone is “be big”: *Ẹlẹ́dẹ̀ náà tóbi*, “The pig is big”.'],
      blocks: [
        { h: 'Big and small', body: [
          { lines: [['x:71c3d878', 'The pig is very big.'], ['x:cbb0c800', 'The baby rabbit is very small.'], ['Ṣé erin tóbi?', 'Is the elephant big?']] },
          '[gan-an|very] goes at the end.',
        ] },
        { h: 'What it has', pic: 'tortoise', body: [
          { lines: [['x:39a8fa75', 'Elephants have big ears.'], ['Ìjàpá ní ìkarahun líle.', 'A tortoise has a hard shell.'], ['x:55280e75', 'A zebra has black and white colours.'], ['x:b37c4cf6', 'Butterflies have different colours.']] },
          'With [ní|have] you can describe nearly every animal: say what it has that others don’t.',
        ] },
        { h: 'Strong', pic: 'leopard', body: [{ lines: [['x:f36094d5', 'A leopard is a strong animal.']] }] },
      ],
      home: 'Think of an animal and describe it: *Ó tóbi*, “It is big”, or *Ó ní etí ńlá*, “It has big ears”. The others guess. Then change places.',
      alone: 'Describe a zebra, an elephant and a tortoise, one sentence each, and begin with the animal.',
      play: [['forehead', 'Describe the animal on the phone until your friend knows it.', { deck: 'animals' }]],
      read: [['yoruba/colours/', 'Colours in Yorùbá', 'Black, white, red and everything near them']] },
    { id: 'places', name: 'The place in the name', line: 'An elephant of the water, and a bird of the house', pic: 'place-water', lead: ['*Oko* is the farm and the wild land behind it, *omi* is water, and *ilé* is the house. Join one of them to an animal, and you have another animal.'],
      blocks: [
        { body: [{ lines: [['erinmi', 'hippopotamus', { src: C, note: '[erin|elephant] and [omi|water]' }], ['ajáko', 'jackal, wild dog', { src: C, note: '[ajá|dog] and [oko|farm, wild land]' }], ['ẹyẹlé', 'pigeon', { src: C, note: '[ẹyẹ|bird] and [ilé|house]' }], ['ẹranko', 'wild animal', { src: C, note: '[ẹran|animal, meat] and *oko*' }], ['ẹranmi', 'animal of the sea, such as a dolphin', { src: C, note: '*ẹran* and *omi*' }]] }] },
        { h: 'How they join', body: [
          'The first sound of the second word disappears: *erin* and *omi* meet as *erinmi*. Yorùbá does this whenever two words grow together. You will see it again in *lórí*, “on”, and in many names of people.',
          'Not every pair makes an animal. There is no *ewúrẹ́* of the water, unless you draw one.',
        ] },
        { h: 'Named after another animal', pic: 'tortoise', body: [
          'When people met a new animal, they often described it with one they knew.',
          { lines: [['k:ketekete_abila_zebra', 'zebra', { note: 'A donkey with stripes' }], ['k:ijapa_inu_omi_aquatic_turtle', 'water turtle', { note: 'A tortoise inside the water' }], ['ẹja onírùngbọ̀n', 'threadfin, a fish', { src: K, note: 'A fish with a beard' }], ['ajá òṣùpá', 'the planet Venus', { src: K, note: 'The dog of the moon' }]] },
        ] },
      ],
      home: 'Say *ajá*, “dog”, and then *oko*, *omi* or *ilé*. The child says what kind of dog that would be and shows how it moves. *Ajáko*, the jackal, is a real one.',
      alone: 'Read only the first line of each box above, and work out the animal from its two words.',
      read: [[L + '#where', 'House, farm or water', 'Carry the animals to each place yourself'], ['yoruba/joining/', 'How Yorùbá words join', 'What disappears, and why']], from: [S.wikt] },
    { id: 'young', name: 'Whose child is it?', line: 'Kitten, chick, and a duck with nine behind it', pic: 'leveret', lead: ['English needs a new word for each: kitten, puppy, chick, foal. In Yorùbá you say [ọmọ|child] and then the animal.'],
      blocks: [
        { body: [{ words: [['k:omo_ologbo_kitten', 'kitten', { pic: null }], ['k:omo_ehoro_baby_bunny', 'baby rabbit'], ['ọmọ adìẹ', 'chick', { src: C }], ['k:odo_agutan_lamb', 'lamb', { note: '[ọ̀dọ́|young person] also works here.' }], ['ọmọ ajá', 'puppy', { src: D, pic: 'puppy' }]] }] },
        { h: 'Small ones in sentences', body: [
          { lines: [['x:b3a566bf', 'The kitten is playing outside.'], ['x:cbb0c800', 'The baby rabbit is very small.'], ['Mo rí pẹ́pẹ́yẹ tí ọmọ mẹ́sàn-án wà lẹ́yìn rẹ̀.', 'I saw a duck with nine ducklings behind it.', { note: 'The duck has been named already, so *ọmọ* alone is enough for its ducklings.' }]] },
        ] },
        { h: 'The elephant’s child', pic: 'elephant', body: [
          { lines: [['Ọmọ erin-ín jogún ọlá.', 'An elephant’s child inherits greatness.', { src: O }]] },
          'It can be said of the son or daughter of somebody important.',
        ] },
      ],
      home: 'One of you is the mother animal and says what she is: *Èmi ni pẹ́pẹ́yẹ*, “I am the duck”. The children walk behind her and say whose they are: *ọmọ pẹ́pẹ́yẹ*.',
      alone: 'Name the young of five animals with *ọmọ*, and then say of each *Ó kéré gan-an*, “It is very small”.',
      read: [[L + '#part-8', 'The hen knows the hawk', 'A mother and her chicks']], from: [S.prov] },
    { id: 'telling', name: 'Names that tell you what it does', line: 'One weaves string, one puts out the lamp, and one tells the truth', pic: 'parrot', lead: ['Most animal names are simply names. *Ajá* is a dog and does not say anything about it. But a few are little sentences.'],
      blocks: [
        { h: 'The spider', body: [{ lines: [['aláǹtakùn', 'spider', { src: C, note: 'The one who weaves string: [okùn|string, rope] is at the end.' }]] }] },
        { h: 'The moth', pic: 'candle', body: [
          { lines: [['àfòpiná', 'moth', { src: C, note: '[fò|fly], [pa|put out], [iná|the light]' }]] },
          'In the evening it flies into the lamp, and the flame goes out. The name tells it in the same order.',
        ] },
        { h: 'The parrot', pic: 'parrot', body: [
          { lines: [['ayékòótọ́', 'parrot', { src: K, note: '[ayé|the world], *kọ̀*, “refuse”, [òótọ́|truth]: “the world refuses the truth”' }], ['odídẹrẹ́', 'parrot', { src: K, note: 'The everyday word' }]] },
          'A parrot repeats what it has heard, in front of everybody. People don’t always want to hear that.',
        ] },
        { h: 'Creeping animals', pic: 'snake', body: [
          { lines: [['afàyàfà', 'reptile: lizard, snake, tortoise', { src: C, note: 'It uses its chest, [àyà|chest], to crawl.' }]] },
        ] },
      ],
      home: 'Each of you is an animal that does one thing the whole evening. The others give you a name in English that says it, such as “Puts-out-the-light”. Then say the real one: *àfòpiná*.',
      alone: 'Take *àfòpiná* apart aloud, *fò*, *pa*, *iná*, and put it together again.',
      read: [[L + '#names-that', 'Names that tell you what it does', 'The spider and the moth at the lamp'], [L + '#six', 'Six names you have not met', 'Take each one apart']], from: [S.wikt] },
    { id: 'leopard', name: 'The leopard', line: 'A ring game, a king, and a boy who said too much', pic: 'leopard', lead: ['The leopard is strong, and it takes goats and dogs. So Yorùbá sayings speak of it with fear, and also with great respect.'],
      blocks: [
        { h: 'In the game', pic: 'goat', body: [
          'Children hold hands in a ring to keep the leopard away from the goat. Somebody says the lines, and the ring answers *Mẹ́ẹ̀!*',
          { lines: [['Ẹkùn mẹ́ran.', 'The leopard has caught the goat.', { src: P }], ['Ó torí bọgbó.', 'It has put its head into the bush.', { src: P }], ['Ojú ẹkùn ń pọ́n.', 'The leopard’s eyes are turning red.', { src: P }], ['Ìrù ẹkùn ń le.', 'The leopard’s tail is going stiff.', { src: P }]] },
          '*Mẹ́ran* is two words in one: [mú|catch] and [ẹran|animal].',
        ] },
        { h: 'In its praise', body: [
          { lines: [['Alábẹlọ́wọ́', 'The one with a blade in its hand', { src: J }], ['Ẹkùn jẹ́ ẹranko tó lágbára.', 'A leopard is a strong animal.']] },
          'The blade is its claws. They stay folded in the paw until the leopard strikes, so you don’t see them when it walks by. Kings have sat with their feet on a leopard’s skin.',
        ] },
        { h: 'The boy who said too much', pic: 'okra', body: [
          'A boy called Sàárẹ́ ran home and said that he had seen a leopard. His father was so glad to have him back alive that he killed a cock to give thanks. Sàárẹ́ told him how big it was, and his father killed a he-goat as well. Then Sàárẹ́ told him how the leopard went from one okra plant to the next and ate the okra.',
          'Leopards don’t eat okra. Antelopes do. So his father asked why he had not brought it home for dinner.',
          { lines: [['Àmọ̀jù là ń mọ ẹkùn-un Sàárẹ́.', 'Sàárẹ́ always knows too much about his leopard.', { src: O }]] },
          'Say it when somebody’s story was good, and then they added one thing more.',
        ] },
      ],
      home: 'Tell the story of Sàárẹ́, and stop before the okra. Ask whether his father should believe him. Then tell the rest.',
      alone: 'Say the four lines of the game, and make the goat’s answer yourself, *Mẹ́ẹ̀!*, louder each time.',
      play: [['breeze', 'The wind takes the animal out of the sentence. Catch the right one.', { words: ['ekun_leopard', 'aja_dog', 'b_ewure', 'erin_elephant', 'kiniun_lion'] }]],
      read: [[L + '#part-4', 'The leopard catches the goat', 'The game, and why the dog goes quiet'], [L + '#saare', 'The boy and his leopard', 'The story, and how to say a proverb to your grandmother']], from: [S.primary, S.prov, S.ajibade] },
    { id: 'tortoise', name: 'The tortoise', line: 'Small, slow, clever, and greedy', pic: 'tortoise', lead: ['When somebody tells a story in the evening, it is very often about *Ìjàpá*. There he lives like a person: he has a wife called *Yánníbo*, a stall at the market, and debts.'],
      blocks: [
        { body: [{ lines: [['Ìjàpá gbọ́n gan ni nínú àwọn ìtàn Yorùbá.', 'Tortoise is very clever in Yorùbá stories.'], ['Ìjàpá ní ìkarahun líle.', 'A tortoise has a hard shell.']] },
          'The other animals are bigger and faster, so he has to think. That works until he wants too much. Then something happens to him that you can still see on a tortoise today.'] },
        { h: 'The fight at the market', pic: 'squirrel', body: [
          'Ìjàpá and the squirrel were friends and sold plates together. The shrew sold plates at the next stall. One day the squirrel and the shrew had a fight. Ìjàpá ran over to make peace, but he held only the shrew, and the squirrel went on hitting it. So the shrew turned round and bit him on the nose. He sang to the whole market:',
          { lines: [['Asín òun ọ̀kẹ́rẹ́, àwọn ló jọ ń jà.', 'The shrew and the squirrel, they are the ones who were fighting.', { src: P }], ['Ìjà yìí mo wá là.', 'I came to stop this fight.', { src: P }], ['Asín bù mí nímú jẹ.', 'The shrew has bitten my nose.', { src: P }], ['Jó ó mi jó.', 'What the listeners sing after every line', { src: P }]] },
          'Nobody came to help, because everybody had seen how he made peace. That is why a tortoise has such a short nose.',
        ] },
        { h: 'Safe in its shell', pic: 'snake', body: [
          { lines: [['Ebí ń pa ejò, ahún ń yan.', 'The snake is hungry, and the tortoise strolls past.', { src: O }]] },
          'The snake can’t do anything about the shell. *Ahun* is another name for the tortoise. People also call a miser *ahun*, because there is no room for a guest in a tortoise’s house.',
        ] },
      ],
      home: 'Tell the story of the fight. One of you sings or says Ìjàpá’s lines, and the others answer *Jó ó mi jó* each time. At the end, ask: was he making peace, or was he fighting for his friend?',
      alone: 'Tell the story in English to somebody who does not know it, but keep *Ìjàpá*, *ọ̀kẹ́rẹ́* and *asín* in Yorùbá.',
      read: [[L + '#part-10', 'The tortoise joins a fight', 'The whole story and its song']], from: [S.primary, S.prov] },
    { id: 'sayings', name: 'Say it with an animal', line: 'Which saying fits which person', pic: 'snail', lead: ['Proverbs belong first of all to older people. If you use one in front of your grandparents, you can say *Tótó, ó ṣe bí òwe*, “Excuse me, it sounds like a proverb”. They may answer *O ó pa òmíràn*, “You will tell another”.'],
      blocks: [
        { h: 'For somebody who is in a hurry', pic: 'snail', body: [{ lines: [['Ẹ̀sọ̀ ẹ̀sọ̀ ni ìgbín fi ń gbà gun igi.', 'Slowly, slowly is how a snail climbs a tree.', { src: O }], ['Díẹ̀-díẹ̀ lẹyẹ ń mu ọsàn.', 'Bit by bit is how a bird eats an orange.', { src: O }]] }] },
        { h: 'For somebody who wants two things at once', body: [
          { lines: [['Ẹní léku méjì á pòfo.', 'Whoever chases two rats catches none.', { src: O }]] },
        ] },
        { h: 'For somebody who has no help', pic: 'cow', body: [
          { lines: [['Màlúù tí ò nírù, Ọlọ́run ní ń bá a léṣinṣin.', 'The cow that has no tail: God chases the flies away for it.', { src: O }]] },
          'A cow uses its tail against flies. This comforts somebody who has nobody to look after them.',
        ] },
        { h: 'For somebody who always lands well', pic: 'cat', body: [
          { lines: [['ẹ̀yìn ológbò kì í kanlẹ̀', 'A cat’s back never touches the ground.', { src: K }]] },
          'A falling cat turns in the air and lands on its feet.',
        ] },
        { h: 'Names that hurt', body: [
          'To call somebody *erin*, “elephant”, or *ẹkùn*, “leopard”, is praise. But *ọ̀bọ*, “monkey”, is said to a person for “fool”, and *ẹlẹ́dẹ̀*, “pig”, for somebody dirty. You may hear them. Know what they are, and don’t use them.',
        ] },
      ],
      home: 'Tell a very short story about somebody: they want everything today, or they chase two things at once. The others choose the animal that fits and say the line.',
      alone: 'Choose the one line here that you would like somebody to say to you, and learn it by heart.',
      read: [[L + '#proverbs', 'Before you say a proverb to your grandmother', 'How to excuse it'], [L, 'Animals in Yorùbá', 'Where the sayings come from']], from: [S.prov, S.wikt] },
  ],
  // M: one word of a recorded sentence changed for another of the same kind
  sources: { 'ẹran màlúù': B, 'ẹran adìyẹ': B, 'Ṣé ó ti jẹun?': M, 'Iléyá': R, 'alápatà': R, 'èèwọ̀': D, 'mú … kiri': 'class', 'Fún mi ní ẹja': M, 'Ẹran ìgbẹ́': R, 'dókítà eyín': K, 'Erin, kí ló dé?': 'class', 'Bẹ́ẹ̀ni, mo fẹ́ràn ajá': M, 'Rárá, mi ò fẹ́ràn ajá': M, 'Ológbò ń lé eku': M, 'Mo ní ewúrẹ́ méjì': M, 'Mo rí ẹyẹ kan': M, 'Ta ló wà nínú omi?': M, 'jẹ koríko': M, 'ológbò mi': M, 'Ó ní etí ńlá': M, 'Èmi ni pẹ́pẹ́yẹ': M, 'ọmọ pẹ́pẹ́yẹ': M, 'Ó kéré gan-an': M, 'okùn': C, 'kọ̀': K, 'òótọ́': K, 'Ahun': C, 'ahun': C, 'Tótó, ó ṣe bí òwe': C, 'O ó pa òmíràn': C, 'Yánníbo': C, 'ìrókò': C, 'asín': C, 'Àwòdì': C, 'Àjànàkú': C, 'gìrì!': C, 'Ààlọ́ o!': C, 'Ààlọ̀!': C, 'Kí ní ń lẹ́jẹ̀?': C, 'Adú': T, 'ramúramù': K, 'mẹ́ran': C },
};
