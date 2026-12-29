// The page for teachers: what a student has to know, when you would use it, and the interactive pictures for that.   node dev/games/teachers/build.mjs [--check]
// Everything on the page is written here; index.html is made from it. It is sorted by what is asked of the student, never by how a picture works.
// A part: [id, name, what students need to know, what happens, kinds]. A kind: [id, name, what the student does, good for, what they need (empty: as the part says), examples]. The simplest example comes first.
// An example: [picture, link, name, what the student does]. A picture without a slash is in teachers/img/ and is a photo of the exact place the link goes to.
import fs from 'node:fs'; import path from 'node:path';
const HERE = import.meta.dirname, G = path.join(HERE, '..'), Y = 'yoruba/';
const GROUPS = [
  ['show', 'In class: students help you show it', 'Nothing yet.', 'You are teaching something for the first time. One student, or the whole class, touches the picture for you, and it shows what the sentence means. No answer is wrong.', [
    ['two', 'Two verbs, three things', 'The student chooses a verb and a thing. The sentence appears, and a short film shows it. Every pair has its own film.', 'Verbs that take an object. The class sees that the verb and the noun change separately.', '', [
      ['two', 'pairs/', 'Wash and put on', 'Clothes, trousers or shoes: he washes them or puts them on. Say the sentences yourself: only the single words are recorded.'],
      ['pair', 'pairs/?s=animals', 'Sleep and eat', 'A dog, a chicken or a cow. Every sentence is spoken.']]],
    ['change', 'Change one thing', 'The student swaps one thing in the picture. One word in the sentence changes, and the rest stays.', 'Sentence patterns, opposites, negatives, tenses.', '', [
      ['table', Y + 'eating/', 'What he wants', 'Put rice, yam or water in front of the boy.'],
      ['bring', Y + 'doing/', 'Bring it or take it away', 'Pull the boy towards you or send him away. The last verb changes.'],
      ['art/proto_patterns.png', 'patterns/', 'The small word', 'Fill or empty the plate. One small word changes.']]],
    ['slide', 'Pull along a line', 'The student pulls something along a line. At each stop the picture and the sentence change.', 'Things that come in an order: size, time, days, colours.', '', [
      ['size', Y + 'describing/', 'The cap', 'Pull the cap from too small to too big.'],
      ['path', Y + 'days/', 'Five days', 'Pull the boy from the day before yesterday to the day after tomorrow.'],
      ['street', Y + 'greetings/', 'The street', 'Pull the sun across the sky. The greeting changes with the time of day.'],
      ['dye', Y + 'in-colour/', 'The dye pots', 'Pull a cloth along nine pots and see when the colour word changes.']]],
    ['do', 'Do it, then hear it', 'The student does one small thing in a picture. Then the sentence for it appears and is spoken.', 'Actions, everyday sentences, proverbs. Almost any sentence you can act out.', '', [
      ['sweep', Y + 'at-home/#sweep', 'Sweep the house', 'Move the broom across the floor.'],
      ['cook', Y + 'eating/#cook', 'In the kitchen', 'Cook the rice. The sentence says who it is for.'],
      ['with', Y + 'doing/#with', 'Meet them at home', 'Open the door and see who is there.']]],
    ['touch', 'Touch it to name it', 'The student touches part of a picture and hears its name.', 'A set of words that belong together: the body, a family, a house, feelings.', '', [
      ['chart', Y + 'body/#names', 'Parts of the body', 'Touch a part of the boy or his face.'],
      ['tree', Y + 'family-words/', 'Two families', 'Touch anybody on the mother’s side or the father’s side.'],
      ['mirror', Y + 'feelings/', 'Feelings', 'Touch a feeling and the girl shows it.'],
      ['yoruba/home/thumb.jpg', Y + 'home/', 'Things in a house', 'Touch a thing for its name. Touch it again for a sentence.']]],
    ['fit', 'Which ones fit?', 'The student chooses a word. The picture shows which things it is true of.', 'Describing words, “which one?”', '', [
      ['which', Y + 'describing/#which', 'Six dogs', 'Choose “small” or “white” and see which dogs are left.']]],
    ['count', 'Count with things', 'The student adds or takes away things and sees how the number word is built.', 'Numbers, prices, ages.', '', [
      ['ring', Y + 'counting/', 'Twenty cowries', 'Run a finger round the ring. After fourteen, the words count back from twenty.'],
      ['tens', Y + 'counting/#tens', 'How many twenties?', 'Add ten at a time, up to a hundred.']]],
    ['whose', 'Same person, different word', 'The student changes who is speaking, or who is being spoken about. The words for the people change.', 'Family words, respect for elders, “my” and “your”.', '', [
      ['five', Y + 'family-words/#five', 'Five children', 'Move the light from child to child. Older and younger change places.'],
      ['yoruba/brother-sister/thumb.jpg', Y + 'brother-sister/', 'Brother or sister?', 'Walk along the line of children and watch their names change.'],
      ['yoruba/thank-you/thumb.jpg', Y + 'thank-you/', 'Thank you', 'Thank a boy, then a grandmother. The first word changes.']]],
    ['cover', 'Cover a part and ask', 'The student covers one part of the picture. The sentence turns into the question about that part.', 'Question words, yes-or-no questions.', '', [
      ['hide', Y + 'asking/', 'Who, what, where', 'Pull a blind over the person, the thing or the place.'],
      ['came', Y + 'asking/#came', 'Did he come?', 'Cover the picture to ask. Uncover it for the answer.'],
      ['lessons/questions/thumb.jpg', 'lessons/questions/', 'Ask a question', 'Turn a plain sentence into a question by adding one word.']]],
    ['light', 'Shine a light on one part', 'The student moves a light. Whatever it shines on moves to the front of the sentence.', 'Word order, and saying “it was her, not him”.', '', [
      ['lamp', Y + 'first/', 'The lamp', 'Move the lamp to the mother, the cloth or the market.'],
      ['lessons/feelings/thumb.jpg', 'lessons/feelings/', 'Hunger goes first', 'Switch from English to Yorùbá and see the light move from the boy to his hunger.']]],
    ['open', 'Open a word', 'The student pulls a long word apart and sees the smaller words inside it.', 'Long words, names, words that come from the same root.', '', [
      ['seam', Y + 'at-home/#comein', 'Lift the cloth', 'Lift the cloth to see the words sewn together inside.'],
      ['art/proto_blocks.png', 'blocks/', 'Word bricks', 'Touch each brick of a word to hear that piece.']]],
    ['join', 'Two words become one', 'The student moves two words together. They become one word, and some sounds disappear.', 'Words that run together in speech, and words built from two ideas.', '', [
      ['join', Y + 'after-the-verb/#join', 'Read + book', 'Close the gap between “read” and “book”.'],
      ['kaaro', Y + 'greetings/#join', 'Good morning', 'See how the greeting is made from two words.'],
      ['lectures/video/turn-fear.jpg', Y + 'feelings/#turn', 'Fear hits me', 'Turn the sentence round, and see two of its words close into one.'],
      ['lectures/video/build-fire.jpg', 'sandbox/?make=pana,panapana', 'Kill + fire', 'Drop “kill” on the fire, then the new word on the truck.']]],
    ['tone', 'See the tones', 'The student sees how high or low each syllable is, and moves it.', 'Tone marks, and words with the same letters but different tones.', '', [
      ['tonelesson/thumb.jpg', 'tonelesson/', 'Low, middle, high', 'See two words drawn on three lines, then sort sounds by ear.'],
      ['agbara-tones/thumb.jpg', 'agbara-tones/', 'Sing up a storm', 'Move the notes and get a different word each time.']]],
    ['film', 'A short film', 'The student only watches. Most films are about a minute or less.', 'Starting a lesson, or showing one idea quickly.', '', [
      ['films/tones/thumb-smile.png', 'films/tones/?f=smile', 'Smile, please!', 'One wrong tone spoils a photo.'],
      ['films/drum/thumb.png', 'films/drum/', 'The drum says it', 'A drum plays the tune of a word.'],
      ['films/words/thumbs/jo_dance.jpg', 'films/words/', 'Word films', 'Thirty very short films, one word in each.']]]]],
  ['check', 'In class: check what you have just taught', 'The words and sentences of today’s lesson.', 'The class has seen the picture explained. Now somebody has to answer.', [
    ['build', 'Read or hear it, then make it', 'The sentence is there first. The student finds the verb and the thing that match it, and the film plays. A wrong pair plays its own film, so the class can see the difference.', 'Checking that they understand every word in the sentence, and not only one.', 'To understand the sentence.', [
      ['two-make', 'pairs/?s=clothes&m=make', 'Wash and put on', 'Read the sentence aloud, then choose two pictures.'],
      ['pair-make', 'pairs/?s=animals&m=make', 'Sleep and eat', 'Hear the sentence, then choose two pictures.']]],
    ['say', 'Say what is happening', 'A film plays with no words. The class says the sentence, then you show it.', 'Speaking. This is harder than choosing a picture.', 'To say the sentence without help.', [
      ['two-say', 'pairs/?s=clothes&m=say', 'Wash and put on', 'What is he doing?'],
      ['pair-say', 'pairs/?s=animals&m=say', 'Sleep and eat', 'What is the animal doing?']]],
    ['missing', 'Look and answer', 'The student looks at a picture and completes the Yorùbá sentence. There is no English until the answer is right.', 'The end of a lesson.', 'To read the sentence and know the missing word.', [
      ['gate', Y + 'asking/#gate', 'Answer the question', 'Is the dog sleeping? Look and choose.'],
      ['dgate', Y + 'describing/#gate', 'The missing word', 'Choose the word that fits the picture.'],
      ['set', Y + 'days/#gate', 'Set the clock', 'Read the time and turn the hands to it.']]],
    ['request', 'Do what it says', 'The student reads or hears a request and does it in the picture.', 'Commands, place words.', 'To understand the verb or the place word.', [
      ['orders', Y + 'doing/#orders', 'Do what it says', 'Read the order and move the boy.'],
      ['space-where/thumb.jpg', 'space-where/', 'Where is it?', 'Put each thing on, under or in the right place.']]]]],
  ['new', 'In class: use it on something new', 'The pattern or the word parts you have taught.', 'The student has not been told the answer. It can be worked out from what they already know.', [
    ['guess', 'Work out a new word', 'The student meets a word nobody has taught them and works it out from its parts.', 'The end of a lesson on how words are built.', 'The smaller words inside.', [
      ['cold', Y + 'creatures/#cold', 'New animals', 'Which one is the tortoise of the sea?'],
      ['gcold', Y + 'greetings/#cold', 'New greetings', 'Who would you say this to?']]],
    ['make', 'Make your own sentence', 'The student puts words together and sees what happens. Every sentence works.', 'Letting students go beyond the sentences in the lesson.', 'The words, and the order they go in.', [
      ['art/proto_studio.png', 'studio/', 'Sticker studio', 'Give anyone any action.'],
      ['art/game_magic.png', 'magic/', 'Word magic', 'Give an animal an action and watch it happen.']]]]],
  ['before', 'Outside class, before the lesson: learn to hear the words', 'Nothing. They do not need to know what the words mean.', 'Students play with words you have not taught yet, so that the sound is familiar when you teach the meaning.', [
    ['syllables', 'Hear the syllables', 'The student hears a word and finds its syllables, in order.', 'New words, and words that are long or hard to catch.', '', [
      ['climb/thumb.jpg', 'climb/', 'Up, Goat!', 'Jump from syllable to syllable.'],
      ['art/game_train.png', 'train/', 'Word train', 'Join the carriages in the right order.'],
      ['stack/thumb.jpg', 'stack/', 'Stack the cloth', 'Lay falling pieces side by side to make the word.'],
      ['art/game_river.png', 'river/', 'River crossing', 'Jump to the stone that says the next syllable.'],
      ['art/game_drum.png', 'drum/', 'Beat the drum', 'Drum one beat for each syllable.']]],
    ['tune', 'Hear the tune', 'The student follows how the voice goes up and down in a word.', 'Tones, before students meet the tone marks.', '', [
      ['dundun/thumb.jpg', 'dundun/', 'Talking drum', 'Play the tune of a word on a drum.'],
      ['tonerun/thumb.jpg', 'tonerun/', 'Run the tune', 'Run high, in the middle or low, to match the voice.']]],
    ['meet', 'Meet the words with their pictures', 'Each new word is said while its picture is shown. A little later the student has to find it by ear.', 'A first meeting with the names of things.', '', [
      ['art/game_visit.png', 'visit/', 'Who came to visit?', 'Let in the guest who is named.'],
      ['art/game_fish.png', 'fish/', 'Fishing with Grandma', 'Listen to the fish and find the one she wants.'],
      ['window/thumb.png', 'window/', 'At the window', 'Open the window for the animal that is called.']]]]],
  ['after', 'Outside class, after the lesson: keep the words', 'The meaning of words from earlier lessons.', 'Students are tested on words from earlier lessons, in games they can play again and again.', [
    ['choose', 'Hear a word, find the thing', 'The student hears a word and finds what it means.', 'Names of things, parts of the body, actions.', 'What each word means.', [
      ['art/game_rally.png', 'rally/', 'Gate rally', 'Drive through the gate that matches the word.'],
      ['art/game_giant.png', 'giant/', 'Tickle the giant', 'Tickle the part of the body that is named.'],
      ['art/game_errand.png', 'errand/', 'Grandma’s errand', 'Find what Grandma asks for in a busy room.'],
      ['art/game_where.png', 'where/', 'Where it happens', 'Hear a verb and take the boy to the place where he can do it.']]],
    ['sentence', 'Understand a whole sentence', 'The student hears a short sentence and shows what it means.', 'Who is doing what, and what somebody wants.', 'All the words in the sentence.', [
      ['art/game_windows.png', 'windows/', 'Windows', 'Which animal is doing what?'],
      ['art/game_theatre.png', 'theatre/', 'Puppet theatre', 'Hear an animal and an action, then put them on the stage.'],
      ['rush/thumb.jpg', 'rush/', 'Lunch rush', 'Serve each customer before time runs out.'],
      ['space-kitchen/thumb.jpg', 'space-kitchen/', 'Help Father cook', 'Pick up the right thing and take it where it goes.']]],
    ['parts', 'Put known words together', 'The student uses small words they know to understand a bigger one.', 'Family words, and other words made from two words.', 'The two smaller words.', [
      ['art/game_family.png', 'family/', 'Family photo', 'Work out which relative is being called.'],
      ['art/game_together.png', 'together/', 'Put it together', 'Two known words go into the pot. Which picture comes out?']]],
    ['group', 'Play with other people', 'A game for two people or a group, or words on paper.', 'Practice at home with family or friends.', 'The words in the game.', [
      ['ayo/thumb.png', 'ayo/', 'Sowing board', 'Play a counting game, alone or with another person.'],
      ['art/proto_forehead.png', 'forehead/', 'Orí!', 'One person holds the phone to their forehead. The others act out the word.'],
      ['packs/thumb.jpg', 'packs/', 'Word sheets', 'Words with pictures and sound, to use on screen or print.']]]]],
  ['long', 'Longer activities, when a topic is finished', 'Some of the words already. They pick up others as they go.', 'Each of these does several things at once: looking around, listening, finding and answering. They are too full for one slide. Use them when students know a good number of the words.', [
    ['room', 'A place to explore', 'The student looks round a 3D room or street, touches things and people, and hears words and sentences about them.', 'Many words from one place.', '', [
      ['room3d/thumb.jpg', 'room3d/', 'The room', 'Look round a sitting room and kitchen, then find what Father asks for.'],
      ['space-day/thumb.jpg', 'space-day/', 'A day at home', 'Follow a family from morning to night.'],
      ['space-street/thumb.jpg', 'space-street/', 'The street', 'Watch the street, then find what Grandpa talks about.'],
      ['space-change/thumb.jpg', 'space-change/', 'Change one thing, in a room', 'Move one thing in a 3D room and hear the new sentence.']]],
    ['story', 'A story to take part in', 'The student follows a story one sentence at a time and does some of the actions.', 'Listening to connected sentences.', '', [
      ['story/thumb-dog.jpg', 'story/?s=dog', 'The little dog', 'Thirteen sentences, and two things to do.'],
      ['space-story/thumb.jpg', 'space-story/', 'The little dog, on stage', 'Watch the story in 3D, then make it happen again.'],
      ['yoruba/heads-together/thumb.jpg', Y + 'heads-together/', 'Let’s put our heads together', 'Watch the old story behind one word.']]],
    ['words', 'Explore how words are built', 'The student goes from word to word through the parts they share.', 'Seeing how many words come from a few small ones.', '', [
      ['wordweb/thumb.jpg', 'wordweb/', 'The word web', 'Follow a small word to all the bigger words made from it.'],
      ['space-words/thumb.jpg', 'space-words/', 'The house of words', 'Walk from room to room. Each room is a family of words.'],
      ['space-class/thumb.jpg', 'space-class/', 'The classroom', 'Touch things in a classroom and find words that share a part.'],
      ['sandbox/thumb.jpg', 'sandbox/', 'The yard', 'Join two words. “Kill” and “fire” put out the fire.'],
      ['words', Y + 'after-the-verb/#words', '57 words', 'Sort a wall of words four different ways.']]],
    ['class', 'One room for the whole class', 'You lead a 3D room online, and students join on their own screens.', 'Online lessons.', '', [
      ['class/thumb.jpg', 'class/', 'Our class', 'You lead a 3D room. Up to six students join by a link.']]]]]];
// The same kinds, by what is being taught.
const NEEDS = [['Actions', ['two', 'change', 'do', 'say']], ['Names of things', ['touch', 'meet', 'choose']], ['Describing things', ['fit', 'slide', 'missing']], ['Place words', ['request']], ['Questions', ['cover', 'missing']], ['Time and days', ['slide', 'missing']], ['Numbers', ['count', 'group']], ['Family and respect', ['whose', 'touch', 'parts']],
  ['Word order', ['light', 'two', 'make']], ['Tones', ['tone', 'tune', 'film']], ['Syllables', ['syllables']], ['Long words', ['open', 'join', 'guess']], ['Listening', ['syllables', 'sentence', 'story']]];
const all = GROUPS.flatMap((g) => g[4]), no = (id) => all.findIndex((s) => s[0] === id) + 1, called = (id) => all[no(id) - 1][1], bad = [];
if (new Set(all.map((s) => s[0])).size !== all.length) bad.push('two kinds share an id');
const src = (p) => (p.includes('/') ? '../' + p : `img/${p}.jpg`);
const card = ([pic, href, name, does]) => { const [file, hash] = href.split('#'), dir = path.join(G, file.split('?')[0], 'index.html');
  if (!fs.existsSync(path.join(HERE, src(pic)))) bad.push('no picture ' + pic); if (!fs.existsSync(dir)) bad.push('no page ' + href); else if (hash && !fs.readFileSync(dir, 'utf8').includes(`id="${hash}"`)) bad.push('no place ' + href);
  return `<li><a href="../${href}"><img src="${src(pic)}" alt="" loading="lazy"><b>${name}</b><span>${does}</span></a></li>`; };
const style = ([id, name, does, suits, needs, ex]) => `<section class="style" id="${id}"><h3>${name}</h3>
<p>${does}</p>${needs ? `<p class="suits"><b>Students need:</b> ${needs}</p>` : ''}<p class="suits"><b>Good for:</b> ${suits}</p>
<ul class="cards">${ex.map(card).join('\n')}</ul></section>`;
const html = `<!doctype html>
<html lang="en">
<head>
<!-- made by build.mjs: change the words there -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Interactive pictures for teachers</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="page.css">
</head>
<body>
<a class="back" href="../">All the games and lessons</a>
<h1>Interactive pictures for teachers</h1>
<p class="lead">These are sorted by what a student has to know, from nothing at all to whole sentences, and by when you would use them: in class, at home before a lesson, or at home after it. Any of them can be made again with other words and sentences.</p>
<p>In some examples, not every word has been recorded yet.</p>
<p class="links"><a href="../lectures/">Videos and pictures for lectures</a></p>
<ol class="parts">${GROUPS.map(([id, name, needs]) => `<li><a href="#${id}">${name}</a><span>Students need: ${needs[0].toLowerCase() + needs.slice(1)}</span></li>`).join('\n')}</ol>
${GROUPS.map(([id, name, needs, intro, s]) => `<h2 id="${id}">${name}</h2>\n<p>${intro}</p><p class="know"><b>Students need:</b> ${needs}</p>\n${s.map(style).join('\n')}`).join('\n')}
<h2 id="topics">Find one by what you are teaching</h2>
<dl class="needs">${NEEDS.map(([n, ids]) => `<div><dt>${n}</dt><dd>${ids.map((i) => `<a href="#${i}">${called(i)}</a>`).join('')}</dd></div>`).join('\n')}</dl>
</body>
</html>
`;
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const out = path.join(HERE, 'index.html');
if (process.argv.includes('--check')) { if (fs.readFileSync(out, 'utf8') !== html) { console.error('index.html is out of date'); process.exit(1); } } else fs.writeFileSync(out, html);
console.log(`${all.length} kinds, ${all.reduce((n, s) => n + s[5].length, 0)} examples`);
