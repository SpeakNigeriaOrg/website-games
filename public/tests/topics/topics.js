// Topics: for each, two levels, and for each level a short way through: a few words to meet, some games in a good order, and something to do with no screen. Pure module.
//   words   kit ids, met on the topic page itself: touch to hear     art: a painted picture for the older level (slides/art), else the word's own
//   path    [game, why it comes here, settings]. words: the topic's words the game should bring first. More settings go into the address as they are
//   home    something to do together. {id} is a word that can be heard, [Yorùbá|meaning] is written only
//   classes the live classes about it      look: [address, name, what it is] for somebody who learns by themselves
const SMALL = ['aja_dog', 'adiye_chicken', 'maluu_cow', 'ehoro_rabbit', 'elede_pig', 'erin_elephant', 'kiniun_lion', 'ijapa_tortoise'];
export const TOPICS = {
  animals: {
    name: 'Animals', pics: ['elephant', 'tortoise', 'hen', 'dog'], line: 'Dog, hen, elephant, tortoise: who they are and what they are doing.', classes: [27, 32], weeks: [14, 15, 16],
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
        words: ['okere_squirrel', 'ekun_leopard', 'esin_horse', 'pepeye_duck', 'eye_bird', 'ejo_snake', 'alangba_lizard', 'ketekete_donkey', ...SMALL.slice(0, 1), ...SMALL.slice(5)],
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
};
/** Topics that are planned and have no page yet. They follow the units of the live classes. */
export const SOON = ['My face and body', 'Food and being hungry', 'My family', 'At home', 'Greetings', 'Colours', 'Numbers'];
