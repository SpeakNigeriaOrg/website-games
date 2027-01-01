// Topics: for each, two levels, and for each level a short way through: a few words to meet, some games in a good order, and something to do with no screen. Pure module.
//   words   kit ids, met on the topic page itself: touch to hear     art: a painted picture for the older level (slides/art), else the word's own
//   path    [game, why it comes here, settings]. words: the topic's words the game should bring first. More settings go into the address as they are
//   home    something to do together. {id} is a word that can be heard, [Yorùbá|meaning] is written only
//   classes the live classes about it      look: [address, name, what it is] for somebody who learns by themselves
import { SETS } from '../units/sets.js';
const SMALL = SETS['animals-first'].kit, MORE = SETS['animals-more'].kit, DOING_FEEL = ['rerin-in_laugh', 'patewo_clap', 'jeun_eat', 'mu_to_drink', 'sun_to_sleep'], DOING = ['sare_run', 'rin_to_walk', 'jokoo_sit', 'sun_to_sleep', 'jeun_eat', 'mu_to_drink', 'rerin-in_laugh', 'soro_talk'];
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
    look: [['yoruba/doing/#part-6', 'Bring, take and give', 'Part 6: one small word says whether it will happen, is happening or has happened.']],
    group: 'One child acts, and the others say the whole sentence. Then the child who said it first may act.',
  },
};
/** Topics that are planned and have no page yet. They follow the units of the live classes. */
export const SOON = ['Where is it?', 'Food and being hungry', 'My face and body', 'My family', 'Greetings', 'Colours', 'Numbers'];
