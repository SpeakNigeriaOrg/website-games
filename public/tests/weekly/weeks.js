// The weekly games beside the 91 live classes: two classes make a week, and each week leaves three small things to do at home, about ten minutes in all.
//   ear   for the ear: words of NEXT week, in recorded voices (words.json, made by tools/weekly/build.mjs). Nobody has to know what they mean yet. Where next week brings no new
//         recording it is a review, and the card says so. Never the same game two weeks running; tools/weekly/build.mjs stops when one is, or when a game has too few words that week
//   play  this week's words again, in a game that is not one of the slides'. w: only games with something of the week in them; the rest are for the fun of it
//         &set=: a set of sentences (units/sets.js) that the children have met by then; the build stops if they have not
//   home  a minute with somebody, away from the screen. Nobody at home has to know Yorùbá. {id}: a word of the classes (slides/words.js), always shown with its meaning; {id|meaning}
//         to say the meaning another way, {id|} without one, {q:id} as a question, [Yorùbá|meaning]: words of a sentence from class. Say who does what, step by step, and what ends it
// Week 0 is before the first class. Every fourth week the game is for two or more.
const F = 'fireflies', C = 'climb&ease=1', C2 = 'climb&ease=2', R = 'rally&mode=syllables', T = 'train', D = 'drum', P = 'fish', B = 'baby', S = 'stretchy';
export const GAMES = { fireflies: ['Catch the Fireflies', 'One firefly sings the word you hear. Which one?'], climb: ['Up, Goat!', 'Jump up a word, sound by sound.'], rally: ['Gate Rally', 'Drive through the gate you hear.'], train: ['Word Train', 'Put the word’s carriages in order.'], drum: ['Beat the Drum', 'Hear a word, then drum it.'], fish: ['Fishing with Grandma', 'Catch the fish that says her word.'], baby: ['Teach the Baby', 'Which word goes with the picture? Teach the chick.'], stretchy: ['Stretchy Word', 'Pull a word until it is very long. Then let go!'], dundun: ['Talking Drum', 'Play the tune of a word.'], tonerun: ['Run the Tune', 'Run high, low or in the middle, like the voice.'],
  giant: ['Tickle the Giant', 'He names a place. Tickle him there!'], rush: ['Lunch Rush', 'Everybody is hungry. Who wants what?'], ayo: ['Sowing Board', 'A counting game for two.'], room3d: ['The room', 'Turn it and touch things.'], home: ['Help at Home', 'Listen, then do what they ask.'], 'space-kitchen': ['In the kitchen', 'Help Father cook.'], errand: ['Grandma’s Errand', 'Find what Grandma needs.'], 'space-class': ['The classroom', 'Turn it and find each family of words.'], magic: ['Word Magic', 'Give an animal something to do.'], yard: ['Hide and Seek', 'Find the animal that is called.'], forehead: ['Orí!', 'Hold the phone on your forehead. Can you guess the word?'],
  'space-play': ['The Playroom', 'Move things about and hear what you did.'], lift: ['Lift!', 'Lift things, people and even a whole meaning.'], where: ['Where It Happens', 'Hear what he wants to do, and take him there.'], house: ['Wake the House', 'Everything at home is asleep. Wake it up!'],
  breeze: ['Words in the Wind', 'Somebody calls a sentence, and the wind takes one word. Catch it.'],
  whois: ['Who Goes Where?', 'The animals got out. Read where they are, and put them there.'],
  race: ['Okada Race', 'Listen, or read the road sign, and catch the lorry with that picture.'],
  okada: ['Okada Dash', 'Take your passenger to the right shop.'], 'yoruba/colours': ['Paint a zebra', 'Four tins of paint, and three of them say the same word.'], 'space-day': ['A day at home', 'From morning to night with one family.'], cook: ['Syllable Kitchen', 'Cook a sound from two letters.'], stack: ['Stack the Cloth', 'Pile up pieces until they make a word.'], sandbox: ['The Yard', 'Put two words together and see what happens.'], windows: ['Windows', 'Who is doing what? Find the window.'], family: ['Family Photo', 'Who is being called into the picture?'], story: ['Get Up, the Ground Is Dirty', 'A story about a girl and her dog.'], 'space-where': ['The bedroom', 'Put things where the voice says.'], say: ['Say the Right Thing', 'Please, thank you or sorry?'], 'space-street': ['The street', 'Touch the people, the animals and the shops.'], 'space-story': ['The little dog, on stage', 'Help the story along.'], 'yoruba/counting': ['A ring of cowries', 'Run your finger round and count.'], hungry: ['You’re Hungry!', 'Give your friend what they ask for.'] };
const W = (ear, play, home, o = {}) => ({ ear, play, home, ...o });
export const WEEKS = [
  W(F, 'dundun', 'Ask everybody at home if they know a word in Yorùbá. If somebody does, learn to say it and bring it to your first class.'),
  W(T, 'where&w', 'Play with somebody at home. When you say {jokoo}, they sit down. When you say {dide}, they stand up. Say them faster and faster. Then they say the words, and you sit and stand.'),
  W(D, 'breeze', 'Look at family photos with somebody. When you see a father, point and say {baba}. When you see a mother, say {iya}. When you see a child, say {omo}.'),
  W(S, 'giant&w', 'When you wash your face, say the name of each part as you wash it: {oju}, {imu}, {enu}, {eti}.'),
  W(F, 'forehead&deck=body', 'Stand in front of a mirror with somebody. They say {rerin}, {sunkun} or {korin}, and you do it. Then you say one, and they do it.', { two: 1 }),
  W(P, 'giant&level=2&w', 'Say {patewo} and clap a rhythm. The other person claps the same rhythm back. Then it is their turn to say it and clap first.'),
  W(S, 'breeze', 'Call out {rin}, {sare} or {fo|jump}, and everybody does it. When you clap your hands, everybody stands still. Whoever moves calls out the next word.'),
  W(T, 'race&set=it-comes-to-me&first=1', 'Before dinner, ask somebody at home: {q:q_ebi|Are you hungry?} Teach them to answer: {f_ebi|I am hungry}.'),
  W(D, 'ayo', 'At bedtime, tell somebody how you feel. Say {f_dun}, {f_baje} or {f_re}. Tell them what it means.', { two: 1 }),
  W(F, 'breeze', 'Walk round your home with somebody. Touch each door and say {ilekun}, each window and say {ferese}, and each wall and say {ogiri}.'),
  W(S, 'home&level=1', 'Help with a job at home, and say its word while you do it: {gba}, {fo_} or {ko_|pick up}.'),
  W(P, 'space-kitchen&w', 'Help to lay the table. Say the name of each thing as you put it down: {awo}, {sibi}, {ife}.'),
  W(R, 'forehead&deck=home', 'Hide a sock on, under or in something. Say {lori}, {labe} or {ninu} to tell the other person where to look. When they find it, they hide it and you look.', { two: 1 }),
  W(B, 'errand&level=2&w', 'Find a book you like and show it to somebody. Say {iwe}. Then read them a page, or ask them to read one to you.'),
  W(F, 'magic&w', 'Move like a dog, a cat or a hen, but make no sound. When somebody guesses which animal you are, tell them its name in Yorùbá: {aja}, {ologbo} or {adie}.'),
  W(T, 'whois&case=2&one=1', 'Look out of a window for two minutes. Say the word when you see one of these: {eye}, {igi}, {alangba}.'),
  W(R, 'forehead&deck=animals', 'Draw a very big animal and a very small one. Write {tobi} under the big one and {kere} under the small one.', { two: 1 }),
  W(F, 'okada&level=1&w', 'Tell somebody at home which animals you like. For example, if you like dogs, say [Mo fẹ́ràn ajá|I like dogs].'),
  W(D, 'yoruba/colours', 'Find something red, something black and something white at home. Show each one to somebody and say its colour: {pupa}, {dudu|black}, {funfun}.'),
  W(B, 'space-day', 'Tomorrow morning, say {kaaaro} to a grown-up at home. In the evening, say {kaale|Good evening}.'),
  W(P, 'ayo', 'The next time somebody comes to your home, say {kaabo} at the door.', { two: 1 }),
  W(R, 'cook', 'Write your name. The Yorùbá alphabet has no C, Q, V, X or Z. Does your name have any of those letters?'),
  W(S, 'breeze', 'Write your favourite Yorùbá word in big letters, with all its marks. Draw a picture of it, and hang it up at home.'),
  W(F, 'sandbox', 'Choose a word from class that is made of two smaller words. Draw a picture of each small word. Show somebody the two pictures, and tell them what the big word means.'),
  W(C, 'forehead&deck=first', 'Act out one of these without talking: {jo}, {kawe}, {sun}. The others say which word it is. Whoever gets it right acts next.', { two: 1 }),
  W(T, 'where&level=3&w', 'Look at the pictures in a book with somebody. When you see a man, point and say {okunrin}. When you see a woman, say {obinrin}.'),
  W(D, 'family&level=1', 'Draw yourself with your brothers, sisters or cousins. Write {egbon} under everybody who is older than you, and {aburo} under everybody who is younger.'),
  W(F, 'breeze', 'Call somebody in your family who lives far away. If it is morning, say {kaaaro}. If it is evening, say {kaale|Good evening}.'),
  W(B, 'ayo', 'Show somebody the drawing of your family. Point to each person and say who it is: {baba}, {iya}, {egbon} or {aburo}.', { two: 1 }),
  W(C, 'breeze', 'Put everybody’s shoes in a pile. Everybody takes turns to find their own, hold them up and say [bàtà mi|my shoes].'),
  W(P, 'say', 'Say thank you in Yorùbá three times today. To a friend, say {ose_e|Thank you}. To an older person, say {ese_e|Thank you}.'),
  W(R, 'home&level=2', 'At dinner, say please in Yorùbá when you ask for something. To an older person, say {ejoo|Please}. To a brother, a sister or a friend, say {joo}.'),
  W(D, 'forehead&deck=act', 'Put on a song. One person calls out {jo}, {patewo} or {fo|jump}, and everybody does it until the next word. Take turns to call.', { two: 1 }),
  W(S, 'space-street&w', 'Look out of a window three times in one day. In the morning, say {aaro}. In the afternoon, say {osan}. At night, say {ale}.'),
  W(F, 'breeze', 'Look outside with somebody. If the sun is shining, say {oorun}. If it is raining, say {ojo}. If it is doing neither, look again tomorrow.'),
  W(T, 'lift', 'Ask everybody at home which month their birthday is in. Find the month here and say it to them: {m1}, {m2}, {m3}, {m4}, {m5}, {m6}, {m7}, {m8}, {m9}, {m10}, {m11}, {m12}.'),
  W(C2, 'forehead&deck=animals', 'Whose birthday is next in your family? Make them a card and write {ojoibi} on it.', { two: 1 }),
  W(P, 'say&level=3', 'When a friend gets hurt or has a hard day, say {pele|I am sorry that happened to you}. To an older person, say {epele|the same, with respect}.'),
  W(F, 'ayo', 'Walk to the door and count your steps in Yorùbá, from {n1} to {n10}. If you need more steps, start again at {n1|}.'),
  W(S, 'yoruba/counting', 'Throw a rolled-up sock into a basket. Count every throw that goes in, in Yorùbá. Can you get to {n20}?'),
  W(P, 'forehead&deck=home', 'Everybody guesses how many spoons there are at home. Then you count them aloud in Yorùbá. Whose guess was closest?', { two: 1 }),
  W(C2, 'rush&shift=3', 'Ask what is for dinner. If you are having one of these, say its name when it is on the table: {iresi}, {ewa}, {dodo}.'),
  W(D, 'hungry&w', 'Look for these in the kitchen or in a shop: {agbado}, {ogede}, {ila_}. When you find one, show somebody and say its name.'),
  W(B, 'breeze', 'Bring somebody a drink and tell them what it is: {omi}, {wara} or {omiosan}.'),
  W(F, 'forehead&deck=food', 'Play shop with food from the kitchen. One person sells. The other points to something and says [Mo fẹ́ ra|I want to buy] and its name. Then the buyer becomes the seller.', { two: 1 }),
  W(T, 'sandbox', 'Choose a riddle from class and ask it at home. If nobody knows the answer, tell them tomorrow.'),
  W(null, 'rush&shift=6', 'Choose three things you can say in Yorùbá. Say them to your family, and tell them what each one means. Then take a bow.'),
];
