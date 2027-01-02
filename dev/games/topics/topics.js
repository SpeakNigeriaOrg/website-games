// Topics: for each, two levels, and for each level a short way through: a few words to meet, some games in a good order, and something to do with no screen. Pure module.
//   words   kit ids, met on the topic page itself: touch to hear     art: a painted picture for the older level (slides/art), else the word's own
//   path    [game, why it comes here, settings]. words: the topic's words the game should bring first. More settings go into the address as they are
//   home    something to do together. {id} is a word that can be heard, [Yorùbá|meaning] is written only
//   classes the live classes about it      look: [address, name, what it is] for somebody who learns by themselves
import { SETS } from '../units/sets.js';
const SMALL = SETS['animals-first'].kit, MORE = SETS['animals-more'].kit, FOOD = ['iresi_rice', 'buredi_bread', 'isu_yam', 'iyan_pounded_yam', 'osan_orange', 'ibepe_papaya'], DOING_FEEL = ['rerin-in_laugh', 'patewo_clap', 'jeun_eat', 'mu_to_drink', 'sun_to_sleep'], DOING = ['sare_run', 'rin_to_walk', 'jokoo_sit', 'sun_to_sleep', 'jeun_eat', 'mu_to_drink', 'rerin-in_laugh', 'soro_talk'];
export const TOPICS = {
  animals: {
    name: 'Animals', meet: ['Meet the animals', 'Touch each picture and say the word after the voice. A minute or two is enough.'], inClass: 'animals are classes', alone: 'Start on the right-hand level if you can read the marks, and say every sentence aloud before the voice does. To see how the names work:', pics: ['elephant', 'tortoise', 'hen', 'dog'], line: 'Dog, hen, elephant, tortoise: who they are and what they are doing.', classes: [27, 32], weeks: [14, 15, 16],
    levels: {
      1: {
        words: SMALL, can: 'By the end, your child can hear the name of an animal and find it, and can follow a short sentence such as “the dog is sleeping”.',
        path: [
          ['stretchy', 'Start here. Nothing can go wrong, and each name is heard slowly.', { words: ['aja_dog', 'erin_elephant', 'ehoro_rabbit', 'ijapa_tortoise', 'elede_pig'] }],
          ['yard', 'Now the names mean something: hear one, and find that animal.', { words: SMALL }],
          ['rally', 'The same animals on the road: hear a name, and steer to that animal.', { mode: 'pictures', only: 1, words: SMALL }, { teaches: 'To know each name quickly.', tests: 'Knowing which animal the word means. Both gates show animals.' }],
          ['train', 'The same names, in pieces, to put together.', { words: ['aja_dog', 'erin_elephant', 'ijapa_tortoise'] }],
          ['baby', 'The child becomes the teacher. This shows you best what they remember.', { words: SMALL }],
          ['windows', 'Last, the animals do something: who is it, and what is it doing?', { words: ['aja_dog', 'ehoro_rabbit', 'adiye_chicken', 'maluu_cow'] }],
        ],
        home: 'Choose an animal and move like it, without a sound. Whoever guesses says its name: {aja_dog}, {adiye_chicken}, {ehoro_rabbit} or {erin_elephant}. Then it is their turn.',
      },
      2: {
        words: MORE,
        art: { okere_squirrel: 'squirrel', ekun_leopard: 'leopard', esin_horse: 'horse', pepeye_duck: 'duck', eye_bird: 'bird', ejo_snake: 'snake', alangba_lizard: 'lizard', aja_dog: 'dog', erin_elephant: 'elephant', kiniun_lion: 'lion', ijapa_tortoise: 'tortoise' },
        can: 'By the end, you can say which animal you saw and where you saw it, and read the sentence too.',
        path: [
          ['race', 'First, know who is who. Hear a name, and catch the lorry with that animal on its side.', { words: ['okere_squirrel', 'ekun_leopard', 'esin_horse', 'pepeye_duck', 'eye_bird', 'ejo_snake', 'alangba_lizard', 'aja_dog', 'erin_elephant', 'kiniun_lion', 'ijapa_tortoise'] }, { teaches: 'The names of eleven animals.', sit: 'Take turns: one rides, and the other says the name again. Play a second round if some animals are still a guess.' }],
          ['breeze', 'Now the same names inside whole sentences, such as “The squirrel ran up the tree”. The wind takes one word away. Catch it.', { words: ['okere_squirrel', 'ekun_leopard', 'pepeye_duck', 'eye_bird', 'ejo_snake', 'alangba_lizard', 'aja_dog', 'erin_elephant', 'kiniun_lion', 'ijapa_tortoise'] }],
          ['climb', 'Now see how the names are written: hear one, and climb it.', { words: ['aja_dog', 'erin_elephant', 'ekun_leopard', 'ehoro_rabbit', 'elede_pig', 'okere_squirrel', 'ijapa_tortoise'] }],
          ['railway', 'When you know the animals, put them in sentences: “I saw a leopard at the zoo.” Change one carriage, and it was a lion.', { t: 'animals' }],
          ['story', 'A story in thirteen sentences about a dog that barks at night.', { s: 'dog' }, { name: 'The Little Dog', img: 'story/thumb-dog.jpg', does: 'A dog barks at night, and a father comes to the door. Thirteen short sentences tell the story.' }],
          ['forehead', 'Put it all to use with other people: act the animal, and guess its name.', { deck: 'animals' }],
        ],
        home: 'On your next walk or drive, look for animals. Each time you see one, say [Mo rí|I saw] and its name, for example [Mo rí ajá kan|I saw a dog].',
      },
    },
    look: [['yoruba/creatures/', 'Animals in Yorùbá', 'Carry an animal into the river or the forest and see its name change.'], ['yoruba/animals/', 'More about animal names', 'A quick answer page, with voices.']],
    group: 'Put one screen where everybody can see it. In Hide and Seek, everybody points before one child taps. In Sentence Train, give each child one carriage to call out.',
  },
  feelings: {
    name: 'Feelings', pics: ['one-hungry-child', 'one-glad-child', 'one-yawn-child', 'one-scared-child'], line: 'Hungry, thirsty, sleepy, happy, scared.', classes: [13, 16], weeks: [7, 8], inClass: 'feelings are classes', meet: ['Meet the words', 'Touch each picture and say the word after the voice. Then do it: laugh, clap, pretend to sleep.'],
    alone: 'Choose the right-hand level and say each sentence aloud when you have read it. The lesson shows why hunger comes first in the sentence:',
    levels: {
      1: {
        words: DOING_FEEL, can: 'By the end, your child can hear what somebody does when they are happy, hungry, thirsty or sleepy, and show you: laugh, clap, eat, drink, sleep.',
        path: [
          ['copyme', 'Start here. Tickle the girl and she laughs, hold a finger on her and she sleeps.', { words: DOING_FEEL }],
          ['parrot', 'The parrot shows a picture and says a word, and sometimes it is wrong. Your child says so.', { words: DOING_FEEL }],
          ['where', 'The boy wants to eat, drink or sleep. Take him to the right place.', { words: ['sun_to_sleep', 'jeun_eat', 'mu_to_drink'] }],
          ['windows', 'Now somebody is doing it: find the animal that is eating, drinking or sleeping.', { words: ['sun_to_sleep', 'jeun_eat', 'mu_to_drink'] }],
        ],
        together: {
          before: 'Have a cup, a plate and a pillow ready. Listen to these three yourself first: {jeun_eat}, {mu_to_drink} and {sun_to_sleep}.',
          during: 'Sit beside your child and do each word with them. If they are stuck, play the word again and wait. Don’t point to the answer.',
          stop: 'After one round, or at the first yawn.',
          later: 'When you put the plate on the table, say {jeun_eat}. At bedtime, say {sun_to_sleep} and lay your own head on the pillow.',
          signs: 'At first your child acts the word or points to it. Saying it comes later, sometimes weeks later.',
          none: 'Let the recording be the voice, and learn beside your child. Ask them to teach you the word. If somebody in the family speaks Yorùbá, ask them to say [Ebi ń pa mí|I am hungry] before dinner.',
        },
      },
      2: {
        words: [], sets: ['it-comes-to-me', 'inside-me'], voice: 'Most of these sentences are not recorded yet, so you read them in the games. That practises what they mean and the order of the words, not how they sound.',
        meet: ['Meet the sentences', 'Read each one aloud, or ask somebody who speaks Yorùbá to read it to you. In the first five, the feeling comes first, and you come last.'],
        can: 'By the end, you can read how somebody feels, say how you feel, and put the sentence together yourself.',
        path: [
          ['race', 'First, know which feeling is which. Read the road sign and catch the lorry with that picture.', { set: 'it-comes-to-me,inside-me' }, { does: 'A road sign says how somebody feels. Ride up behind the lorry with that picture on its side.', teaches: 'To read nine short sentences about feelings.', tests: 'Knowing what the whole sentence means.', not: 'How it sounds, until the sentences are recorded.', sit: 'Take turns: one rides, and the other reads the sign aloud.' }],
          ['whois', 'Three visitors tell you how they feel. Give each of them the right thing.', { case: 1, one: 1 }, { does: 'Three people say how they feel. Give one the food, one the water and one the bed.', teaches: 'To do something about what you have read.', sit: 'Let one person be the three visitors and read their sentences aloud, with the face that goes with each.' }],
          ['signs', 'Now build one yourself. There is yam in the gate, and you can only eat your way out if you are hungry.', { yard: 5, one: 1 }, { teaches: 'The order of the words in Ebi ń pa mí: hunger comes first, and “me” comes last.', sit: 'Read the signs aloud in the order in which they stand, and ask whether that is a sentence.' }],
        ],
        together: {
          before: 'Write [Ebi ń pa mí|I am hungry] and [Oorun ń kùn mí|I am sleepy] on two pieces of paper.',
          during: 'Before the lorries arrive, ask the player what the sign says. After a wrong lorry, act out the sentence on the sign together before you go on.',
          stop: 'After one race and one yard. Keep the next one for another day.',
          later: 'Before dinner, hold up the right piece of paper and ask [Ṣé ebi ń pa ẹ́?|Are you hungry?]. The answer is [Bẹ́ẹ̀ni, ebi ń pa mí|Yes, I am hungry].',
          signs: 'They answer without looking at the picture, and later without the paper.',
          none: 'You can still play all of it, because the meaning is shown each time. For the sound, listen to [Ebi ń pa mí|I am hungry] in the lesson about feelings, where it is recorded.',
        },
      },
    },
    look: [['yoruba/feelings/', 'Feelings in Yorùbá', 'Pull hunger, thirst or fear onto a girl, and see what each does to her.']],
    group: 'Say a word or a sentence, and everybody acts it. Then one child says the next one.',
    teach: {
      goal: 'The children say how they feel with [Ebi ń pa mí|I am hungry], [Oorun ń kùn mí|I am sleepy], [Òtútù ń mú mi|I am cold] and [Ẹ̀rù ń bà mí|I am scared], and answer [Kí ló ń ṣe ẹ́?|What is the matter?].',
      open: ['To open with', '3 minutes', ['Hold your tummy and say [Ebi ń pa mí|I am hungry]. The children do the same and say it with you.', 'Yawn and say [Oorun ń kùn mí|I am sleepy]. Shiver and say [Òtútù ń mú mi|I am cold]. Put your hands up and say [Ẹ̀rù ń bà mí|I am scared].', 'Now say a sentence without acting. The children act it.']],
      main: 'Build the sentence',
      ways: [
        { name: 'One screen', link: ['../signs/?yard=5&one=1', 'Open the yard'], steps: ['Everybody sees the yard. Yam is in the gate, and the girl can only eat it when she is hungry. Ask what she has to say.', 'The class says the whole sentence aloud, [Ebi ń pa mí|I am hungry]. Nobody touches the screen before that.', 'Ask which word stands first. If somebody says [mí|me], put that sign first and let them see that nothing happens.', 'One child pushes the signs. The others say where to go. When the sentence is right, everybody says it again and holds their tummy.', 'Press Start over and let another child do it, this time without help.'] },
        { name: 'A phone each', link: ['../race/?set=it-comes-to-me&first=1', 'Open the race'], steps: ['Paste the link for the children. Everybody rides for two minutes.', 'Say stop. Everybody puts the phone down.', 'Each child says one sentence from a road sign. The others act it.', 'Ride for two more minutes. Then ask who can say a sentence that nobody has said yet.'] },
        { name: 'No screen', steps: ['Write these four words on four sheets of paper: [ebi|hunger], [ń|happening now], [pa|kill], [mí|me].', 'Give them to four children, mixed up. The class reads aloud what stands there and tells them how to move.', 'When it says [Ebi ń pa mí|I am hungry], the child with [mí|me] holds their tummy.', 'Give out [oorun|sleep] and [kùn|come over somebody] in place of [ebi|hunger] and [pa|kill]. The same child now has to yawn.', 'With a small class, lay the sheets on the floor and let one child put them in order.'] },
      ],
      check: ['Can each child do it?', '3 minutes', ['Ask each child [Kí ló ń ṣe ẹ́?|What is the matter?]. The child answers with a whole sentence and acts it. They may choose any feeling.', 'If a child only acts, say the sentence for them and let them repeat it.', 'To the child who is scared, everybody says [Má bẹ̀rù!|Don’t be afraid!].']],
      homework: ['Okada Race with the same sentences. It shows the answer the first time each sentence comes.', '../race/?set=it-comes-to-me&first=1'],
    },
  },
  doing: {
    name: 'Who is doing what?', pics: ['one-run-child', 'one-eat-child', 'one-dance-child', 'one-sleep-child'], line: 'Run, eat, sleep, dance, and who is doing it.', classes: [3, 20], weeks: [2, 7, 10], inClass: 'this kind of sentence begins in class 3 and comes back in most classes. See classes', meet: ['Meet the words', 'Touch each picture, say the word after the voice, and do it.'],
    alone: 'Choose the right-hand level. Say each sentence aloud, then say it again with another person in front: [Ọmọ ń sùn], [Ìyá ń sùn]. To see what the small word in the middle does:',
    levels: {
      1: {
        words: DOING, can: 'By the end, your child can hear a word such as “run”, “sleep” or “eat” and do it, or find who is doing it.',
        path: [
          ['copyme', 'Start here: your child makes the girl jump, run, sit and dance, and hears each word.', {}],
          ['parrot', 'Does the word belong to the picture, or is the parrot being silly?', { words: DOING }],
          ['where', 'Take the boy to where he can do what he wants.', { words: ['sun_to_sleep', 'jeun_eat', 'mu_to_drink', 'jokoo_sit', 'we_to_bathe'] }],
          ['theatre', 'Two words at once: who is on the stage, and what are they doing?', { words: ['sun_to_sleep', 'jeun_eat', 'mu_to_drink', 'sare_run', 'rin_to_walk'] }],
        ],
        together: {
          before: 'Make some room on the floor. Listen to {sare_run}, {sun_to_sleep} and {jokoo_sit} yourself first.',
          during: 'After each word, stand up and do it together. Then let your child choose a word for you to do.',
          stop: 'After one game, while they still want more.',
          later: 'Say {jokoo_sit} when you sit down to eat, and {rin_to_walk} on the way to the shop.',
          signs: 'Your child moves before they speak. When they begin to give you orders, they know the word.',
          none: 'Let the recording say the word, and you do the action. Your child will soon correct you.',
        },
      },
      2: {
        words: [], sets: ['what-is-he-doing'], voice: 'These sentences are not recorded yet, so you read them in the games. That practises what they mean and the order of the words, not how they sound.',
        meet: ['Meet the sentences', 'Each one has three parts: who, the small word [ń|happening now], and what they are doing. Read six of them aloud today, and do what they say.'],
        can: 'By the end, you can read who is doing what, and make the sentence yourself.',
        path: [
          ['race', 'Read the road sign, and catch the lorry where the child is doing that.', { set: 'what-is-he-doing' }, { does: 'A road sign says what a child is doing. Ride up behind the lorry with that picture on its side.', teaches: 'To read up to nineteen doing words inside a sentence.', tests: 'Knowing what the sentence means.', not: 'How it sounds, until the sentences are recorded.', sit: 'One rides, and the other reads the sign aloud and acts it.' }],
          ['signs', 'Now make the sentences yourself. A dog stands in the gate. Say that it is sleeping, and it sleeps.', {}],
        ],
        together: {
          before: 'Agree who reads aloud and who plays. Change places after every yard.',
          during: 'In What the Sign Says, ask “What will happen if you push that one there?” before they push it. A silly sentence is worth trying.',
          stop: 'After one race, or two yards.',
          later: 'Look out of the window together and say what somebody is doing, for example [Ọmọ ń rìn|The child is walking].',
          signs: 'They begin to say sentences that were not in the game, with another person or another action.',
          none: 'Play beside them and read the English when the sentence comes true. Ask them to read you the Yorùbá.',
        },
      },
    },
    look: [['yoruba/doing/#names', 'Bring, take and give', 'The long list of verbs at the end: touch one, and a boy does it.'], ['yoruba/when/#part-2', 'Have you eaten yet?', 'Part 2: the small word for something that is going on.']],
    group: 'One child acts, and the others say the whole sentence. Then the child who said it first may act.',
    teach: {
      goal: 'The children say who is doing what, for example [Ajá ń sùn|The dog is sleeping], with any person and any action they know.',
      open: ['To open with', '3 minutes', ['Say [Ọmọ ń rìn|The child is walking] and walk on the spot. The children do it with you and say it.', 'Do the same with [Ọmọ ń sùn|The child is sleeping] and [Ọmọ ń jẹun|The child is eating].', 'Now only act. The children say the sentence.']],
      main: 'Make it happen',
      ways: [
        { name: 'One screen', link: ['../signs/?yard=1&one=1', 'Open the yard'], steps: ['A dog stands in the gate. Ask what it should do so that you can get past.', 'The class chooses and says the whole sentence aloud, for example [Ajá ń sùn|The dog is sleeping]. Nobody touches the screen before that.', 'One child pushes the signs, and the others say where to go.', 'Press Start over. Now make the other sentence, [Ajá ń sáré|The dog is running], and see what the dog does.'] },
        { name: 'A phone each', link: ['../race/?set=what-is-he-doing&first=1', 'Open the race'], steps: ['Paste the link for the children. Everybody rides for two minutes.', 'Say stop. Everybody puts the phone down.', 'Each child acts one sentence from a road sign. The others say it.', 'Ride for two more minutes. Then ask for a sentence that was not in the game, with another person or an animal.'] },
        { name: 'No screen', steps: ['Write [Ajá|The dog], [Ọmọ|The child] and [Ìyá|Mother] on three sheets of paper, and [sùn|sleep], [sáré|run] and [jẹun|eat] on three more. Write [ń|happening now] on one.', 'The child with [ń|happening now] stands in the middle and stays there. Somebody comes to the left, and an action comes to the right.', 'The class reads the sentence aloud, and everybody acts it.', 'Change one sheet and read again. The child in the middle never changes.'] },
      ],
      check: ['Can each child do it?', '3 minutes', ['Act something for each child and ask who is doing what. The child answers with a whole sentence.', 'If a child says only the action, say the whole sentence and let them repeat it.', 'A child who finds this easy makes the next one up, and you act it.']],
      homework: ['Okada Race with the same kind of sentence. It shows the answer the first time each sentence comes.', '../race/?set=what-is-he-doing&first=1'],
    },
  },
  food: {
    name: 'Food and being hungry', world: 'Everything about food', whole: 'Cooking, sharing, the market, drinks and proverbs, in 20 parts', pics: ['iyanplate', 'one-eat-child', 'rice', 'one-drink-child'], line: 'Rice, bread, yam, and how to ask for them.', classes: [81, 88], weeks: [41, 42, 43, 44], inClass: 'food has classes', meet: ['Meet the food', 'Touch each picture and say the word after the voice. Which of them have you eaten?'],
    alone: 'Choose the right-hand level. Say what you want before you look at the English. The lesson shows why you can’t say only “eat” in Yorùbá:',
    levels: {
      1: {
        words: FOOD, can: 'By the end, your child can hear the name of a food and find it.',
        path: [
          ['baby', 'Start here. Your child teaches a chick the names of the food.', { words: FOOD }],
          ['hungry', 'A goat asks for something to eat. Your child finds it.', { words: FOOD }],
          ['parrot', 'Is it really bread, or is the parrot being silly?', { words: FOOD }],
        ],
        together: {
          before: 'Look in the kitchen for two of these: {iresi_rice}, {buredi_bread}, {isu_yam}, {osan_orange}. Listen to their names.',
          during: 'When the goat asks for something, say the word yourself too, and wait. Don’t point.',
          stop: 'After one game, or when the goat is full.',
          later: 'Put the two foods on the table and say one of the names. Your child gives you the right one. Then your child asks, and you give.',
          signs: 'They look at the right food when they hear its name, even with no picture.',
          none: 'Play the word, say it once after the voice, and use it at dinner. Your child will hear it from you every time that food is there.',
        },
      },
      2: {
        words: [], sets: ['hungry-or-not'], voice: 'Lunch Rush speaks in recorded sentences. The puzzle and the yard are read.',
        meet: ['Meet the sentences', 'Touch the ones with a speaker to hear them. Read the others aloud.'],
        can: 'By the end, you can say that you are hungry, what you want to eat, and that you have eaten.',
        path: [
          ['rush', 'People come in hungry and say what they want. The first shift is slow.', { shift: 1 }],
          ['whois', 'A party with five dishes. Everybody likes something different. Who stands where?', { case: 6, one: 1 }, { does: 'Five people say what they like and what they don’t like. Put each of them at the right dish.', teaches: '“I like” and “I don’t like” with food, and who is in front of whom.', sit: 'In the practice round you see the English. In the second round, begin with the sentences that say who doesn’t like something.' }],
          ['signs', 'There is yam in the gate. Say that you are hungry, and you can eat it.', { yard: 5, one: 1 }, { teaches: 'The order of the words in Ebi ń pa mí: hunger comes first, and “me” comes last.' }],
        ],
        together: {
          before: 'Agree that before dinner everybody has to say one sentence in Yorùbá.',
          during: 'In Lunch Rush, one of you listens and says what the customer wants. The other one finds it.',
          stop: 'After one shift.',
          later: 'Ask [Ṣé o ti jẹun?|Have you eaten?]. The answer is [Bẹ́ẹ̀ni, mo ti jẹun|Yes, I have eaten] or [Rárá, ebi ń pa mí!|No, I am hungry!].',
          signs: 'They tell you that they are hungry before you ask.',
          none: 'Lunch Rush says every sentence for you, so begin there. Repeat what the customers say.',
        },
      },
    },
    look: [['yoruba/eating/', 'Eating and drinking in Yorùbá', 'You always eat something, and some of it you drink.'], ['bundle/?b=eat', 'Hunger Is Killing Me', 'One idea followed a long way, from food to sentences.']],
    group: 'Put five foods, or pictures of them, where everybody sees them. One child asks for one, and another brings it.',
    teach: {
      goal: 'The children say [Ebi ń pa mí|I am hungry] and what they want, for example [Mo fẹ́ jẹ iṣu|I want to eat yam], and answer [Ṣé o ti jẹun?|Have you eaten?].',
      open: ['To open with', '3 minutes', ['Hold your tummy and say [Ebi ń pa mí|I am hungry]. Ask the children [Ṣé o ti jẹun?|Have you eaten?].', 'Each child answers [Bẹ́ẹ̀ni, mo ti jẹun|Yes, I have eaten] or [Rárá, ebi ń pa mí!|No, I am hungry!].']],
      main: 'Lunch is ready',
      ways: [
        { name: 'One screen', link: ['../whois/?case=6&one=1', 'Open the puzzle'], steps: ['Give each of the people in the picture to a child. That child reads their sentence aloud.', 'The class says what it means. Touch a word if nobody knows it.', 'Ask who can’t stand at the rice. Work out together where everybody goes.', 'When the puzzle is solved, each child says one food they like and one they don’t, for example [Mo fẹ́ràn ìrẹsì|I like rice] and [Mi ò fẹ́ràn àsáró|I don’t like yam porridge].'] },
        { name: 'A phone each', link: ['../rush/?shift=1', 'Open Lunch Rush'], steps: ['Paste the link for the children. Everybody plays the first shift.', 'Say stop. Everybody puts the phone down.', 'Each child orders something from you with a whole sentence from the game. You say whether there is any left.'] },
        { name: 'No screen', steps: ['Lay out five foods, or write their names on five sheets of paper.', 'One child is the cook. The others come one after the other and say what they want: [Mo fẹ́ jẹ iṣu|I want to eat yam].', 'The cook gives it to them. If somebody says only the name of the food, the cook waits for the whole sentence.', 'After three customers, somebody else is the cook.'] },
      ],
      check: ['Can each child do it?', '3 minutes', ['Ask each child [Kí lo fẹ́?|What do you want?]. The child answers with a whole sentence.', 'If a child says only the food, say the sentence for them and let them repeat it.']],
      homework: ['The first shift of Lunch Rush. Everything in it is spoken.', '../rush/?shift=1'],
    },
  },
  where: {
    name: 'Where is it?', pics: ['pos-on', 'pos-under', 'pos-in', 'pos-behind'], line: 'On, under, in and behind.', classes: [21, 30], weeks: [11, 12, 13, 15], inClass: 'this comes in classes', meet: ['Meet the words', 'Touch each picture and say the word after the voice. Then put your hand on the table, under it and in a cup.'],
    alone: 'Choose the right-hand level, and say each sentence aloud before you move anything. The lesson shows why there are two words for “on”:',
    levels: {
      1: {
        words: ['lori_atop', 'labe_under', 'ninu_inside', 'aga_chair', 'ibusun_bed'], art: { lori_atop: 'pos-on', labe_under: 'pos-under', ninu_inside: 'pos-in' },
        can: 'By the end, your child can hear “on”, “under” and “in”, and put something there or find it.',
        path: [
          ['hide', 'Start here. Put the puppy on things, under them and in them, and then find out where it is hiding.', {}],
          ['parrot', 'The names of things at home. Is it really a shoe?', { words: ['aga_chair', 'ibusun_bed', 'bata_shoe', 'fila_hat', 'sibi_spoon', 'awo_plate'] }],
          ['errand', 'Grandma needs something. Your child goes to fetch it.', { words: ['bata_shoe', 'fila_hat', 'sibi_spoon', 'aso_cloth'] }],
        ],
        together: {
          before: 'Find a sock. Listen to {lori_atop}, {labe_under} and {ninu_inside} yourself first.',
          during: 'Each time the voice says where, put your own hand there: on your knee, under your arm, in your pocket.',
          stop: 'After one game.',
          later: 'Your child closes their eyes, and you hide the sock. Then say only where to look: {lori_atop}, {labe_under} or {ninu_inside}. When they find it, they hide it and tell you.',
          signs: 'They look in the right kind of place before they look everywhere else.',
          none: 'Three words are enough for the sock game. Play each recording just before you need it.',
        },
      },
      2: {
        words: [], sets: ['where-is-it'], voice: 'In The Bedroom a voice says every sentence. In the puzzles and the yard you read them yourself.',
        meet: ['Meet the sentences', 'The thing comes first, then [wà|is, in a place], then where. Touch the ones with a speaker to hear them, and read the others aloud.'],
        can: 'By the end, you can say where something is, and understand it when somebody tells you.',
        path: [
          ['space-where', 'Listen first. Touch things in the bedroom to hear where they are, and then put them where the brother says.', {}],
          ['whois', 'The animals got out, and somebody sends you messages about them. Put each animal where the message says.', { case: 2, one: 1 }, { does: 'Three messages say where three animals are. Put them there, and work out where the fourth one is.', teaches: '“On” and “under” with a tree and a table.', sit: 'One reads the messages aloud, and the other moves the animals.' }],
          ['signs', 'Now say it yourself. A cat is in your way, and it goes wherever your sentence says.', { yard: 4, one: 1 }, { teaches: 'How to say where somebody is: who, the word for being in a place, and the place.' }],
          ['whois', 'Five in a line at the stall. Who is in front, and who is behind?', { case: 4, one: 1 }, { does: 'Four sentences say who is in front of whom. Put everybody in line.', teaches: '“In front of” and “behind”.', sit: 'Stand up and make the line yourselves, with toys for the people who are missing.' }],
        ],
        together: {
          before: 'Put a spoon on the table and a book in a bag.',
          during: 'In the puzzles, read each sentence aloud and point to the place before you move anybody.',
          stop: 'After two games.',
          later: 'Ask [Níbo ni ṣíbí wà?|Where is the spoon?]. The answer is [Ṣíbí wà lórí tábìlì|The spoon is on the table]. Move it under the table and ask again.',
          signs: 'They answer with the whole sentence, and begin to ask you.',
          none: 'Begin with The Bedroom, which says every sentence for you, and repeat what the brother says.',
        },
      },
    },
    look: [['yoruba/at-home/', 'House and home in Yorùbá', 'Carry a book around a house, and see how the word for “on” changes when it arrives.']],
    group: 'Hide something while one child looks away. The others say where it is, in a whole sentence, and the child goes straight there.',
  },
  body: {
    name: 'The body', pics: ['near-head', 'near-ear', 'near-nose', 'near-knee'], line: 'Head, ears, hands, feet, and how to say that something hurts.', classes: [5, 12], weeks: [3, 4, 5, 6], inClass: 'the body has classes', meet: ['Meet the words', 'Touch each picture, say the word after the voice, and put your hand on that part of yourself.'],
    alone: 'Start on the right-hand level. Listen for the one word you know in each sentence, then read the whole sentence when it appears. The lesson goes through the body from the head down:',
    levels: {
      1: {
        words: ['ori_head', 'eti_ear', 'imu_nose', 'enu_mouth', 'eyin_tooth', 'owo_hand', 'ese_leg', 'orunkun_knee'], can: 'By the end, your child can hear the name of a part of the body and touch it.',
        path: [
          ['baby', 'Start here. Your child shows a chick what each word means.', { words: ['ori_head', 'eti_ear', 'imu_nose', 'owo_hand', 'ese_leg'] }],
          ['giant', 'A giant names a part of his body. Tickle him there, and he laughs.', { words: ['irun_hair', 'oju_eye', 'eti_ear', 'eyin_tooth', 'ese_leg', 'orunkun_knee'] }],
          ['parrot', 'Is that really a nose, or is the parrot being silly?', { words: ['ori_head', 'eti_ear', 'imu_nose', 'enu_mouth', 'owo_hand', 'ese_leg'] }],
        ],
        together: {
          before: 'Listen to these three and touch your own: {ori_head}, {imu_nose} and {eti_ear}.',
          during: 'Each time a word is said, both of you touch that part of yourselves before your child answers in the game.',
          stop: 'After one game, or when the giant has laughed enough.',
          later: 'In the bath or while getting dressed, say the name of each part as you wash it or cover it.',
          signs: 'Their hand goes to the right place before they look at the picture.',
          none: 'Let the recording say the word, and you touch the part. Then your child plays the word and watches whether you get it right.',
        },
      },
      2: {
        words: ['ori_head', 'irun_hair', 'eti_ear', 'ete_lip', 'eyin_tooth', 'orun_neck', 'owo_hand', 'ese_leg'], voice: 'The sentences are spoken by many different people at their normal speed. Nobody catches every word at first. Listen for the part of the body.',
        meet: ['Meet the words', 'In the games below you will hear each of them inside a whole sentence.'],
        can: 'By the end, you can pick out a part of the body when somebody speaks at normal speed, and say that your head aches.',
        path: [
          ['race', 'First the words alone, fast. Get behind the lorry with that picture.', { words: ['ori_head', 'irun_hair', 'eti_ear', 'ete_lip', 'eyin_tooth', 'orun_neck', 'owo_hand', 'ese_leg'] }],
          ['rally', 'Now somebody says a whole sentence, such as “My ear keeps itching”. Drive through the gate with that part of the body.', { mode: 'pictures', only: 1, say: 'sentences', words: ['ori_head', 'irun_hair', 'eti_ear', 'ete_lip', 'eyin_tooth', 'orun_neck', 'owo_hand', 'ese_leg'] }, { does: 'A voice says a sentence with a part of the body in it. Steer through the gate that shows that part.', teaches: 'To find a word you know inside a sentence you may not understand yet.', tests: 'Hearing the word at normal speed, and knowing what it means.', not: 'Understanding the whole sentence. It is written out, with its English, once you are through the gate.' }],
          ['breeze', 'Somebody calls across the yard, and the wind takes a word away. Which word was it?', { words: ['ori_head', 'irun_hair', 'eti_ear', 'ete_lip', 'eyin_tooth', 'orun_neck', 'owo_hand', 'ese_leg'] }],
          ['forehead', 'Put it to use with other people: point, act, and guess.', { deck: 'body' }],
        ],
        home: 'In Yorùbá, the part that hurts comes first, and it does something to you: [Orí ń fọ́ mi|My head is breaking me], which is how you say “I have a headache”. The next time somebody at home says that something hurts, ask them to say which part: {ori_head}, {eti_ear}, {eyin_tooth} or {ese_leg}.',
      },
    },
    look: [['yoruba/body/', 'The body in Yorùbá', 'One part at a time, and what people say with each.'], ['yoruba/feelings/', 'Feelings in Yorùbá', 'Hunger and sleep also come first in the sentence, as a headache does.']],
    group: 'Everybody stands. One child says a part of the body, and the others touch it. Whoever is last says the next one.',
  },
  house: {
    name: 'In the house', pics: ['house', 'bed', 'chair', 'clock'], line: 'Rooms, beds, chairs and keys, and how to ask where something has gone.', classes: [17, 26], weeks: [9, 10, 11, 12, 13], inClass: 'the house has classes', meet: ['Meet the words', 'Touch each picture and say the word after the voice. Then find the same thing in your own home.'],
    alone: 'Start on the right-hand level. Each passenger in Okada Dash says a different sentence with the same few words in it, so you get used to hearing them from many voices. The lesson goes through the rooms:',
    levels: {
      1: {
        words: ['ile_home', 'yara_room', 'ibusun_bed', 'aga_chair', 'digi_mirror', 'ose_soap', 'awo_plate', 'sibi_spoon'], can: 'By the end, your child can hear the name of a thing at home and find it.',
        path: [
          ['house', 'Start here. Everything in the house is asleep. Touch a thing, and it wakes up and says its name.', { words: ['ibusun_bed', 'aga_chair', 'digi_mirror', 'ose_soap', 'awo_plate', 'sibi_spoon'] }],
          ['baby', 'Your child teaches a chick the same words.', { words: ['ibusun_bed', 'aga_chair', 'digi_mirror', 'ose_soap', 'awo_plate', 'sibi_spoon'] }],
          ['fish', 'Grandma asks for something, and it swims past among other things.', { words: ['ibusun_bed', 'aga_chair', 'ose_soap', 'awo_plate', 'sibi_spoon'] }],
          ['errand', 'Grandma needs something. Your child goes to fetch it.', { words: ['digi_mirror', 'ose_soap', 'sibi_spoon'] }],
        ],
        together: {
          before: 'Put a spoon and a plate on the table, and some soap. Listen to {sibi_spoon}, {awo_plate} and {ose_soap}.',
          during: 'When a word comes that you have in the room, let your child run and touch the real one.',
          stop: 'After one game.',
          later: 'When you lay the table, ask for {sibi_spoon} and {awo_plate} by their Yorùbá names, and wait.',
          signs: 'They bring the right thing when you say its name from another room.',
          none: 'Let the recording ask, and you go and fetch. Your child checks whether you brought the right thing.',
        },
      },
      2: {
        words: ['ibusun_bed', 'kokoro_key', 'aago_clock', 'digi_mirror', 'ose_soap', 'abo_plate', 'sibi_spoon'], voice: 'The sentences are spoken by many different people at their normal speed. Listen for the one thing you know.',
        meet: ['Meet the words', 'Passengers will say each of these inside a whole sentence.'],
        can: 'By the end, you can catch the name of a thing at home inside a sentence, and ask where something has gone.',
        path: [
          ['race', 'First the words alone, fast. Get behind the lorry that is carrying it.', { words: ['ile_home', 'yara_room', 'ibusun_bed', 'aga_chair', 'digi_mirror', 'ose_soap', 'abo_plate', 'sibi_spoon'] }],
          ['okada', 'A passenger says a whole sentence, for example “Gàní has taken the key away”. Find the word you know in it, and stop at the shop that sells that.', { words: ['ibusun_bed', 'kokoro_key', 'aago_clock', 'digi_mirror', 'ose_soap', 'abo_plate', 'sibi_spoon'] }],
          ['breeze', 'Now without the rush: somebody calls a sentence across the yard, and the wind takes one word away. Catch it.', { words: ['ile_home', 'yara_room', 'ibusun_bed', 'aga_chair', 'tabili_table', 'kokoro_key', 'ose_soap', 'abo_plate'] }],
          ['space-where', 'Last, a bedroom to turn with a finger. A brother says where each thing belongs, and you put it there.', {}],
        ],
        home: 'Hide one thing from this page. The other person asks [Níbo lo kó wọn sí?|Where did you put them?] and you help with [lórí|on], [lábẹ́|under] and [nínú|in]. Good things to hide: {sibi_spoon}, {kokoro_key}, {ose_soap}.',
      },
    },
    look: [['yoruba/at-home/', 'At home in Yorùbá', 'The rooms, and what is on, under and in.'], ['topics/?t=where', 'Where is it?', 'The topic about on, under and in.']],
    group: 'Send one child out. The others hide something from the room. When the child comes back, they may ask about one place at a time.',
  },
  market: {
    name: 'Clothes and the market', pics: ['market', 'clothes', 'cap', 'shoes'], line: 'Shoes, trousers, caps and money, and sending somebody to buy something.', classes: [19, 36], weeks: [10, 17, 18], inClass: 'clothes are classes', meet: ['Meet the words', 'Touch each picture and say the word after the voice. Which of these are you wearing now?'],
    alone: 'Start on the right-hand level. “Market”, “shoes” and “clothes” come in more recorded sentences than almost any other words we have, so you will hear a new one nearly every time. To see what Yorùbá does with colours and clothes:',
    levels: {
      1: {
        words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'ileke_beads'], can: 'By the end, your child can hear the name of something to wear and find it.',
        path: [
          ['stretchy', 'Start here. Nothing can go wrong, and each word is heard slowly.', { words: ['bata_shoe', 'sokoto_pants', 'fila_hat', 'ileke_beads'] }],
          ['baby', 'Your child shows a chick what each word means.', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'ileke_beads'] }],
          ['sort', 'A closed box says what is inside. Is it something to wear or something to eat?', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'buredi_bread', 'osan_orange'] }],
          ['errand', 'Grandma wants to go out. Fetch what she needs.', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat'] }],
        ],
        together: {
          before: 'Put shoes, trousers and a cap on the bed. Listen to {bata_shoe}, {sokoto_pants} and {fila_hat}.',
          during: 'When you hear a word, put that thing on, even if it is not yours.',
          stop: 'When everything is on, or after one game.',
          later: 'In the morning, ask for each thing by its Yorùbá name while your child gets dressed.',
          signs: 'They hand you a shoe when you say {bata_shoe} and nothing else.',
          none: 'Let the recording say the word. Whoever finds the thing first wears it.',
        },
      },
      2: {
        words: ['oja_market', 'owo_money', 'aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat'], voice: 'The sentences are spoken by many different people at their normal speed. Listen for the one thing you know.',
        meet: ['Meet the words', 'You will hear each of them inside many different sentences.'],
        can: 'By the end, you can catch what somebody wants from the market inside a whole sentence, and send somebody to buy it.',
        path: [
          ['race', 'First the words alone, fast.', { words: ['oja_market', 'owo_money', 'aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'ileke_beads', 'moto_automobile'] }],
          ['okada', 'Passengers talk about their shoes, their clothes and what they want to buy. Stop at the shop that sells it.', { words: ['aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat', 'alubosa_onion', 'buredi_bread', 'isu_yam'] }],
          ['breeze', 'Somebody calls across the yard what they need, and the wind takes one word away. Catch it.', { words: ['oja_market', 'owo_money', 'aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat'] }],
          ['rally', 'Market and money join in. Hear the sentence, and choose the gate.', { mode: 'pictures', only: 1, say: 'sentences', words: ['oja_market', 'owo_money', 'aso_cloth', 'bata_shoe', 'sokoto_pants', 'fila_hat'] }, { does: 'A voice says a whole sentence. Steer through the gate that shows something in it.', teaches: 'To find a word you know inside a sentence you may not understand yet.', tests: 'Hearing the word at normal speed, and knowing what it means.', not: 'Understanding the whole sentence. It is written out, with its English, once you are through the gate.' }],
        ],
        home: 'Send somebody to the market in your own kitchen: [Lọ ra|Go and buy], and then what you want, for example [Lọ ra bàtà|Go and buy shoes] or {buredi_bread}. They bring it, or say what it costs.',
      },
    },
    look: [['yoruba/in-colour/', 'Colours in Yorùbá', 'Red, black and white clothes, and how to say what colour something is.'], ['topics/?t=food&p=market', 'Food from the market', 'The market part of the topic about food.']],
    group: 'Lay out clothes and pictures of food as market stalls. One child sends another to buy something, and the seller names a price.',
  },
  family: {
    name: 'Family and people', pics: ['family', 'one-smile-dad', 'one-smile-grandma', 'student'], line: 'Mother, father, children, friends and guests, and what people say about them.', classes: [49, 56], weeks: [25, 26, 27, 28], inClass: 'the family has classes', meet: ['Meet the people', 'Touch each picture and say the word after the voice. Which of them live with you?'],
    alone: 'Start on the right-hand level. “Child” comes in more of our recorded sentences than any other word with a picture, so you will keep meeting it among new words. The lesson goes on to aunts, uncles and grandparents:',
    levels: {
      1: {
        words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling'], can: 'By the end, your child can hear who somebody is in a family and find that person.',
        path: [
          ['visit', 'Start here. People stand at the door and say who they are. Then a voice calls one of them, and your child lets that person in.', { words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling'] }, { does: 'People wait at the door. A voice names one, and the child lets that person in.', teaches: 'The words for people in a family.', tests: 'Knowing who the word means.', sit: 'Ask “Who is at the door?” before your child taps, and say the word together when the person goes in.' }],
          ['parrot', 'Is that really the father, or is the parrot being silly?', { words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling'] }],
          ['family', 'Last, a family photo. Somebody is called, and your child finds them in it.', {}],
        ],
        together: {
          before: 'Find a photo with your family in it. Listen to {baba_father}, {mama_mother} and {omo_child}, and point to each of them in the photo.',
          during: 'When somebody is called in the game, ask your child who that is in your own family.',
          stop: 'After one game, or when everybody is in the house.',
          later: 'When somebody comes in at the door, ask [Ta ni yẹn?|Who is that?] Your child says who it is: {baba_father}, {mama_mother} or {egbon_older_sibling}.',
          signs: 'They call somebody at home by the Yorùbá word without being asked.',
          none: 'Let the recording say the word. You point to somebody in your photo, and your child says whether you are right.',
        },
      },
      2: {
        words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling', 'b_ore', 'b_akekoo', 'b_oluko', 'alejo_guest'], art: { omo_child: 'one-smile-child', baba_father: 'one-smile-dad', mama_mother: 'one-smile-mum' }, voice: 'The sentences are spoken by many different people at their normal speed. Listen for the one thing you know.',
        meet: ['Meet the people', 'In the games below you will hear each of them inside a whole sentence.'],
        can: 'By the end, you can catch who a sentence is about when somebody speaks at normal speed, and say who is in a photo.',
        path: [
          ['breeze', 'Start here, without any hurry. Somebody calls a sentence across the yard, and the wind takes one word away. Who was it about?', { words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling', 'b_ore', 'b_akekoo', 'b_oluko', 'alejo_guest'] }],
          ['race', 'Now on the road: hear a whole sentence, and get behind the lorry with that person on it.', { say: 'sentences', words: ['omo_child', 'baba_father', 'mama_mother', 'egbon_older_sibling', 'b_oluko'] }, { does: 'A voice says a whole sentence. Ride up behind the lorry that shows something in it.', teaches: 'To find a word you know inside a sentence, quickly.', tests: 'Hearing the word at normal speed, and knowing what it means.', not: 'Understanding the whole sentence. It is written out, with its English, once you have caught the lorry.' }],
          ['family', 'Yorùbá says whether somebody is older or younger, and whether they are from your father’s side or your mother’s. Find the right person in the photo.', { level: 2 }],
        ],
        home: 'Look at photos together. One of you points and asks [Ta ni yẹn?|Who is that?], and the other answers [Bàbá mi ni|It is my father] or [Ìyá mi ni|It is my mother]. Then say what the person is doing: [Ẹ̀gbọ́n mi ń ka ìwé|My older brother is reading a book].',
      },
    },
    look: [['yoruba/family-words/', 'Family in Yorùbá', 'Why older and younger matter more than brother and sister, and what to call everybody else.']],
    group: 'Everybody draws one person from their family. Hold up a drawing and ask who it is. Whoever drew it answers, and the others say the word again.',
  },
  school: {
    name: 'School and books', pics: ['school', 'book', 'student', 'teacher'], line: 'Books, pencils, tables and chairs, and the people in a classroom.', classes: [25, 26], weeks: [13], inClass: 'school things are classes', meet: ['Meet the words', 'Touch each picture and say the word after the voice. Which of these can you see from where you sit?'],
    alone: 'Start on the right-hand level. “Book” comes in many of our recorded sentences: about reading one, losing one and who wrote it. To say where the book is:',
    levels: {
      1: {
        words: ['b_iwe', 'gege_pencil', 'aworan_picture', 'boolu_ball', 'aga_chair', 'tabili_table', 'ile-iwe_school'], can: 'By the end, your child can hear the name of something at school and find it.',
        path: [
          ['baby', 'Start here. Your child shows a chick what each word means.', { words: ['gege_pencil', 'aworan_picture', 'boolu_ball', 'aga_chair', 'ile-iwe_school'] }],
          ['fish', 'Grandma asks for something, and it swims past among other things. The book comes in here too.', { words: ['b_iwe', 'gege_pencil', 'aworan_picture', 'boolu_ball', 'aga_chair'] }],
          ['parrot', 'Is that really a book, or is the parrot being silly?', { words: ['b_iwe', 'gege_pencil', 'boolu_ball', 'aga_chair', 'aworan_picture'] }],
        ],
        together: {
          before: 'Put a book, a pencil and a ball on the floor. Listen to {b_iwe}, {gege_pencil} and {boolu_ball}.',
          during: 'When a word comes that you have on the floor, let your child run and touch the real one.',
          stop: 'After one game.',
          later: 'At bedtime, ask for a book: [Mú ìwé wá!|Bring a book!] Then read it together.',
          signs: 'They bring a book when you say {b_iwe} from another room.',
          none: 'Let the recording say the word, and you fetch the thing. Your child checks whether you brought the right one.',
        },
      },
      2: {
        words: ['b_iwe', 'b_oluko', 'b_akekoo', 'tabili_table', 'aga_chair', 'boolu_ball', 'aworan_picture', 'ile-iwe_school'], voice: 'The sentences are spoken by many different people at their normal speed. Listen for the one thing you know.',
        meet: ['Meet the words', 'In the games below you will hear each of them inside a whole sentence.'],
        can: 'By the end, you can catch what is being talked about in a classroom, and ask where the book is.',
        path: [
          ['race', 'First the words alone, fast. Get behind the lorry with that picture.', { words: ['b_iwe', 'b_oluko', 'aga_chair', 'boolu_ball', 'aworan_picture', 'ile-iwe_school', 'gege_pencil'] }],
          ['breeze', 'Somebody calls a sentence across the yard, and the wind takes one word away. Catch it.', { words: ['b_iwe', 'b_oluko', 'b_akekoo', 'tabili_table', 'aga_chair', 'boolu_ball', 'aworan_picture', 'ile-iwe_school'] }],
          ['rally', 'Hear a whole sentence, and drive through the gate with something from it.', { mode: 'pictures', only: 1, say: 'sentences', words: ['aga_chair', 'boolu_ball', 'aworan_picture', 'gege_pencil'] }, { does: 'A voice says a whole sentence. Steer through the gate that shows something in it.', teaches: 'To find a word you know inside a sentence you may not understand yet.', tests: 'Hearing the word at normal speed, and knowing what it means.', not: 'Understanding the whole sentence. It is written out, with its English, once you are through the gate.' }],
        ],
        home: 'Hide a book. The other person asks [Níbo ni ìwé wà?|Where is the book?] and looks until they find it. Then they hide it, and you ask.',
      },
    },
    look: [['yoruba/at-home/', 'House and home in Yorùbá', 'Carry a book around a house, and say what it is on, under and in.'], ['topics/?t=where', 'Where is it?', 'The topic about on, under and in.']],
    group: 'Put six things from the classroom on a table. Everybody shuts their eyes while one child takes something away. The others say what is missing.',
  },
  outside: {
    name: 'Outside', pics: ['tree', 'sun', 'rain', 'bird'], line: 'Trees, water, fire, birds and leaves, and whether the sun is shining.', classes: [67, 68], weeks: [34], inClass: 'sun and rain are classes', meet: ['Meet the words', 'Touch each picture and say the word after the voice. Which of these can you see from a window?'],
    alone: 'Start on the right-hand level. Water and trees come in many of our recorded sentences. To say that it is hot or cold, which in Yorùbá is something the weather does to you:',
    levels: {
      1: {
        words: ['b_igi', 'eye_bird', 'ewe_leaf', 'omi_water', 'ina_fire', 'osupa_moon', 'b_oorun', 'b_ojo'], can: 'By the end, your child can hear the name of something outside and find it.',
        path: [
          ['fish', 'Start here. Grandma asks for something, and it swims past among other things.', { words: ['b_igi', 'eye_bird', 'ewe_leaf', 'omi_water', 'osupa_moon'] }],
          ['parrot', 'Is that really the moon, or is the parrot being silly?', { words: ['b_igi', 'eye_bird', 'ewe_leaf', 'ina_fire', 'osupa_moon', 'b_oorun', 'b_ojo'] }],
        ],
        together: {
          before: 'Stand at a window together. Listen to {b_igi}, {eye_bird} and {b_oorun}, and look for each of them.',
          during: 'Look up from the game when a word comes that you could see outside. Is it still there?',
          stop: 'After one game.',
          later: 'On a walk, touch a tree and say {b_igi}. Pick up a leaf and say {ewe_leaf}. Let your child find the next one.',
          signs: 'They say the Yorùbá word when they see a bird.',
          none: 'Let the recording say the word. Whoever sees one first, outside or in a book, gets to play the next word.',
        },
      },
      2: {
        words: ['b_igi', 'eye_bird', 'ewe_leaf', 'omi_water', 'ina_fire', 'igbo_forest', 'b_oorun', 'b_ojo'], voice: 'The sentences are spoken by many different people at their normal speed. Listen for the one thing you know.',
        meet: ['Meet the words', 'In the games below you will hear each of them inside a whole sentence.'],
        can: 'By the end, you can catch a tree, a bird or the rain inside a whole sentence, and say what the weather is doing.',
        path: [
          ['breeze', 'Start here, without any hurry. Somebody calls a sentence across the yard, and the wind takes one word away. Catch it.', { words: ['b_igi', 'eye_bird', 'ewe_leaf', 'omi_water', 'ina_fire', 'igbo_forest', 'b_oorun', 'b_ojo'] }],
          ['race', 'Now on the road: hear a whole sentence, and get behind the lorry with something from it.', { say: 'sentences', words: ['b_igi', 'eye_bird', 'ewe_leaf', 'omi_water', 'ina_fire', 'b_oorun', 'b_ojo', 'osupa_moon'] }, { does: 'A voice says a whole sentence. Ride up behind the lorry that shows something in it.', teaches: 'To find a word you know inside a sentence, quickly.', tests: 'Hearing the word at normal speed, and knowing what it means.', not: 'Understanding the whole sentence. It is written out, with its English, once you have caught the lorry.' }],
        ],
        home: 'Each morning, look outside before anybody checks a phone. Say [Oòrùn ń ràn|The sun is shining] or [Òjò ń rọ̀|It is raining]. If it is cold, say what the cold is doing to you: [Òtútù ń mú mi|I am cold].',
      },
    },
    look: [['yoruba/feelings/', 'Feelings in Yorùbá', 'Cold, heat and hunger come first in the sentence, and they do something to you.']],
    group: 'Go to a window or outside. One child names something in Yorùbá, and everybody points to one. Whoever points last names the next thing.',
  },
};
/** Topics that are planned and have no page yet. They follow the units of the live classes. */
export const SOON = ['Greetings', 'Colours', 'Numbers'];
