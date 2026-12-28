// The page for teachers: every kind of interactive picture we have, with examples.   node dev/games/teachers/build.mjs [--check]
// Everything on the page is written here; index.html is made from it. A new kind of picture goes in STYLES, and a new example goes under its kind.
// An example: [picture, link, name, what the student does]. A picture without a slash is in teachers/img/ and is a photo of the exact place the link goes to.
import fs from 'node:fs'; import path from 'node:path';
const HERE = import.meta.dirname, G = path.join(HERE, '..'), Y = 'yoruba/';
const GROUPS = [
  ['Show what a sentence means', [
    ['do', 'Do it, then hear it', 'The student does one small thing in a picture. Then the sentence for it appears and is spoken.', 'Actions, everyday sentences, proverbs. Almost any sentence you can act out.', [
      ['with', Y + 'doing/#with', 'Meet them at home', 'Open the door and see who is there.'],
      ['cook', Y + 'eating/#cook', 'In the kitchen', 'Cook the rice. The sentence says who it is for.'],
      ['sweep', Y + 'at-home/#sweep', 'Sweep the house', 'Move the broom across the floor.']]],
    ['slide', 'Pull along a line', 'The student pulls something along a line. At each stop the picture and the sentence change.', 'Things that come in an order: size, time, days, colours, before and after.', [
      ['size', Y + 'describing/', 'The cap', 'Pull the cap from too small to too big.'],
      ['path', Y + 'days/', 'Five days', 'Pull the boy from the day before yesterday to the day after tomorrow.'],
      ['street', Y + 'greetings/', 'The street', 'Pull the sun across the sky. The greeting changes with the time of day.'],
      ['dye', Y + 'in-colour/', 'The dye pots', 'Pull a cloth along nine pots and see when the colour word changes.']]],
    ['change', 'Change one thing', 'The student swaps one thing in the picture. One word in the sentence changes, and the rest stays.', 'Sentence patterns, verbs with different objects, opposites, negatives, tenses.', [
      ['table', Y + 'eating/', 'What he wants', 'Put rice, yam or water in front of the boy.'],
      ['bring', Y + 'doing/', 'Bring it or take it away', 'Pull the boy towards you or send him away. The last verb changes.'],
      ['art/proto_patterns.png', 'patterns/', 'The small word', 'Fill or empty the plate. One small word changes.'],
      ['space-change/thumb.jpg', 'space-change/', 'Change one thing, in a room', 'Move one thing in a 3D room and hear the new sentence.']]],
    ['cover', 'Cover a part and ask', 'The student covers one part of the picture. The sentence turns into the question about that part.', 'Question words, yes-or-no questions.', [
      ['hide', Y + 'asking/', 'Who, what, where', 'Pull a blind over the person, the thing or the place.'],
      ['came', Y + 'asking/#came', 'Did he come?', 'Cover the picture to ask. Uncover it for the answer.'],
      ['lessons/questions/thumb.jpg', 'lessons/questions/', 'Ask a question', 'Turn a plain sentence into a question by adding one word.']]],
    ['light', 'Shine a light on one part', 'The student moves a light. Whatever it shines on moves to the front of the sentence.', 'Word order, and saying “it was her, not him”.', [
      ['lamp', Y + 'first/', 'The lamp', 'Move the lamp to the mother, the cloth or the market.'],
      ['lessons/feelings/thumb.jpg', 'lessons/feelings/', 'Hunger goes first', 'Switch from English to Yorùbá and see the light move from the boy to his hunger.']]],
    ['whose', 'Same person, different word', 'The student changes who is speaking, or who is being spoken about. The words for the people change.', 'Family words, respect for elders, “my” and “your”, anything that depends on who you are.', [
      ['five', Y + 'family-words/#five', 'Five children', 'Move the light from child to child. Older and younger change places.'],
      ['yoruba/brother-sister/thumb.jpg', Y + 'brother-sister/', 'Brother or sister?', 'Walk along the line of children and watch their names change.'],
      ['yoruba/thank-you/thumb.jpg', Y + 'thank-you/', 'Thank you', 'Thank a boy, then a grandmother. The first word changes.']]]]],
  ['Learn the names of things', [
    ['touch', 'Touch it to name it', 'The student touches part of a picture and hears its name.', 'A set of words that belong together: the body, a family, a room, feelings.', [
      ['chart', Y + 'body/#names', 'Parts of the body', 'Touch a part of the boy or his face.'],
      ['tree', Y + 'family-words/', 'Two families', 'Touch anybody on the mother’s side or the father’s side.'],
      ['mirror', Y + 'feelings/', 'Feelings', 'Touch a feeling and the girl shows it.'],
      ['yoruba/home/thumb.jpg', Y + 'home/', 'Things in a house', 'Touch a thing for its name. Touch it again for a sentence.']]],
    ['room', 'A 3D room or street', 'The student turns the room, touches things and people, and hears words and sentences about them.', 'Many words from one place, and sentences about what people are doing there.', [
      ['room3d/thumb.jpg', 'room3d/', 'The room', 'Look round a sitting room and kitchen, then find what Father asks for.'],
      ['space-day/thumb.jpg', 'space-day/', 'A day at home', 'Follow a family from morning to night.'],
      ['space-class/thumb.jpg', 'space-class/', 'The classroom', 'Touch things in a classroom and find words that share a part.'],
      ['space-street/thumb.jpg', 'space-street/', 'The street', 'Watch the street, then find what Grandpa talks about.']]],
    ['fit', 'Which ones fit?', 'The student chooses a word or a group. The picture shows which things belong to it.', 'Describing words, groups of words, “which one?”', [
      ['which', Y + 'describing/#which', 'Six dogs', 'Choose “small” or “white” and see which dogs are left.'],
      ['words', Y + 'after-the-verb/#words', '57 words', 'Sort a wall of words four different ways.']]],
    ['count', 'Count with things', 'The student adds or takes away things and sees how the number word is built.', 'Numbers, prices, ages, days.', [
      ['ring', Y + 'counting/', 'Twenty cowries', 'Run a finger round the ring. After fourteen, the words count back from twenty.'],
      ['tens', Y + 'counting/#tens', 'How many twenties?', 'Add ten at a time, up to a hundred.'],
      ['ayo/thumb.png', 'ayo/', 'Sowing board', 'Play a counting game, alone or with another person.']]]]],
  ['See how words are made', [
    ['open', 'Open a word', 'The student pulls a long word apart and sees the smaller words inside it.', 'Long words, names, words that come from the same root.', [
      ['seam', Y + 'at-home/#comein', 'Lift the cloth', 'Lift the cloth to see the words sewn together inside.'],
      ['art/proto_blocks.png', 'blocks/', 'Word bricks', 'Touch each brick of a word to hear that piece.'],
      ['wordweb/thumb.jpg', 'wordweb/', 'The word web', 'Follow a small word to all the bigger words made from it.'],
      ['space-words/thumb.jpg', 'space-words/', 'The house of words', 'Walk from room to room. Each room is a family of words.']]],
    ['join', 'Say it slowly, say it fast', 'The student moves a slider. Two words said slowly become one word said fast.', 'Words that run together in speech, and sounds that disappear.', [
      ['join', Y + 'after-the-verb/#join', 'Read + book', 'Close the gap between “read” and “book”.'],
      ['kaaro', Y + 'greetings/#join', 'Good morning', 'See how the greeting is made from two words.'],
      ['lectures/video/turn-fear.jpg', Y + 'feelings/#turn', 'Fear hits me', 'Turn the sentence round, and see two of its words close into one.'],
      ['lectures/video/build-fire.jpg', 'sandbox/', 'Kill + fire', 'Drop one word on another. When they make a new word, the thing itself appears.']]],
    ['tone', 'See and play the tones', 'The student sees how high or low each syllable is, and plays or moves it.', 'Tone marks, and words with the same letters but different tones.', [
      ['tonelesson/thumb.jpg', 'tonelesson/', 'Low, middle, high', 'See two words drawn on three lines, then sort sounds by ear.'],
      ['dundun/thumb.jpg', 'dundun/', 'Talking drum', 'Play the tune of a word on a drum.'],
      ['agbara-tones/thumb.jpg', 'agbara-tones/', 'Sing up a storm', 'Move the notes and get a different word each time.'],
      ['tonerun/thumb.jpg', 'tonerun/', 'Run the tune', 'Run high, in the middle or low, to match the voice.']]],
    ['syllables', 'Build a word from its syllables', 'The student hears a word and puts its syllables in order.', 'New words, spelling, listening for each syllable.', [
      ['art/game_train.png', 'train/', 'Word train', 'Join the carriages in the right order.'],
      ['climb/thumb.jpg', 'climb/', 'Up, Goat!', 'Jump from syllable to syllable.'],
      ['stack/thumb.jpg', 'stack/', 'Stack the cloth', 'Lay falling pieces side by side to make the word.']]]]],
  ['Practise', [
    ['request', 'Do what you hear', 'Somebody asks for something in Yorùbá. The student does it.', 'Requests, commands, place words, names of things.', [
      ['space-kitchen/thumb.jpg', 'space-kitchen/', 'Help Father cook', 'Pick up the right thing and take it where it goes.'],
      ['space-where/thumb.jpg', 'space-where/', 'Where is it?', 'Put each thing on, under or in the right place.'],
      ['orders', Y + 'doing/#orders', 'Do what it says', 'Read the order and move the boy.'],
      ['rush/thumb.jpg', 'rush/', 'Lunch rush', 'Serve each customer before time runs out.']]],
    ['choose', 'Listen and choose', 'The student hears a word or a short sentence and chooses the picture.', 'Review of words already taught, and telling similar words apart.', [
      ['art/game_windows.png', 'windows/', 'Windows', 'Which animal is doing what?'],
      ['art/game_rally.png', 'rally/', 'Gate rally', 'Drive through the gate that matches the word.'],
      ['art/game_theatre.png', 'theatre/', 'Puppet theatre', 'Hear an animal and an action, then put them on the stage.'],
      ['art/game_family.png', 'family/', 'Family photo', 'Work out which relative is being called.']]],
    ['missing', 'Look and answer', 'The student looks at a picture and completes the Yorùbá sentence. There is no English until the answer is right.', 'Checking understanding at the end of a lesson.', [
      ['gate', Y + 'asking/#gate', 'Answer the question', 'Is the dog sleeping? Look and choose.'],
      ['dgate', Y + 'describing/#gate', 'The missing word', 'Choose the word that fits the picture.'],
      ['set', Y + 'days/#gate', 'Set the clock', 'Read the time and turn the hands to it.']]],
    ['guess', 'Guess a new word', 'The student meets a word nobody has taught them and works it out from parts they know.', 'The end of a lesson on how words are built.', [
      ['cold', Y + 'creatures/#cold', 'New animals', 'Which one is the tortoise of the sea?'],
      ['gcold', Y + 'greetings/#cold', 'New greetings', 'Who would you say this to?']]],
    ['make', 'Make your own sentence', 'The student puts words together and sees what happens. There is no wrong answer.', 'Free practice with words and patterns already taught.', [
      ['art/proto_studio.png', 'studio/', 'Sticker studio', 'Give anyone any action.'],
      ['art/game_magic.png', 'magic/', 'Word magic', 'Give an animal an action and watch it happen.'],
      ['sandbox/thumb.jpg', 'sandbox/', 'The yard', 'Join two words. “Kill” and “fire” put out the fire.']]]]],
  ['Watch, and work together', [
    ['story', 'A story to take part in', 'The student follows a story one sentence at a time and does some of the actions.', 'Listening to connected sentences, folk tales, the story behind a saying.', [
      ['story/thumb-dog.jpg', 'story/?s=dog', 'The little dog', 'Thirteen sentences, and two things to do.'],
      ['space-story/thumb.jpg', 'space-story/', 'The little dog, on stage', 'Watch the story in 3D, then make it happen again.'],
      ['yoruba/heads-together/thumb.jpg', Y + 'heads-together/', 'Let’s put our heads together', 'Watch the old story behind one word.']]],
    ['film', 'A short film', 'The student watches. Most films are about a minute or less.', 'Starting a lesson, or showing one idea quickly.', [
      ['films/tones/thumb-smile.png', 'films/tones/?f=smile', 'Smile, please!', 'One wrong tone spoils a photo.'],
      ['films/drum/thumb.png', 'films/drum/', 'The drum says it', 'A drum plays the tune of a word.'],
      ['films/words/thumbs/jo_dance.jpg', 'films/words/', 'Word films', 'Thirty very short films, one word in each.']]],
    ['class', 'For a class or a group', 'Students work together, on their own screens, in one room, or on paper.', 'Online lessons, group games, homework.', [
      ['class/thumb.jpg', 'class/', 'Our class', 'You lead a 3D room. Up to six students join by a link.'],
      ['art/proto_forehead.png', 'forehead/', 'Orí!', 'One person holds the phone to their forehead. The others act out the word.'],
      ['packs/thumb.jpg', 'packs/', 'Word sheets', 'Words with pictures and sound, to use on screen or print.']]]]],
];
// What a teacher may be teaching, and the kinds of picture to look at first.
const NEEDS = [['Names of things', ['touch', 'room', 'choose']], ['Actions', ['do', 'change', 'request']], ['Describing things', ['fit', 'slide']], ['Place words', ['request', 'room']], ['Questions', ['cover', 'missing']], ['Time, days and order', ['slide']], ['Numbers', ['count']], ['Family and respect', ['whose', 'touch']],
  ['Word order', ['light', 'change']], ['Tones', ['tone', 'film']], ['Spelling and syllables', ['syllables', 'join']], ['Long words', ['open', 'guess']], ['Listening and stories', ['story', 'film']], ['Review', ['missing', 'choose', 'make']]];
const all = GROUPS.flatMap(([, s]) => s), no = (id) => all.findIndex((s) => s[0] === id) + 1, called = (id) => all[no(id) - 1][1], bad = [];
if (new Set(all.map((s) => s[0])).size !== all.length) bad.push('two kinds share an id');
const src = (p) => (p.includes('/') ? '../' + p : `img/${p}.jpg`);
const card = ([pic, href, name, does]) => { const [file, hash] = href.split('#'), dir = path.join(G, file.split('?')[0], 'index.html');
  if (!fs.existsSync(path.join(HERE, src(pic)))) bad.push('no picture ' + pic); if (!fs.existsSync(dir)) bad.push('no page ' + href); else if (hash && !fs.readFileSync(dir, 'utf8').includes(`id="${hash}"`)) bad.push('no place ' + href);
  return `<li><a href="../${href}"><img src="${src(pic)}" alt="" loading="lazy"><b>${name}</b><span>${does}</span></a></li>`; };
const style = ([id, name, does, suits, ex]) => `<section class="style" id="${id}"><h3><i>${no(id)}</i>${name}</h3>
<p>${does}</p><p class="suits"><b>Good for:</b> ${suits}</p>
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
<h1>Interactive pictures you can ask for</h1>
<p class="lead">Here are the ${all.length} kinds of interactive picture we have, with examples to try. If one would suit something you teach, ask us for one like it, with your own words and sentences.</p>
<p>In some examples, not every word has been recorded yet.</p>
<p class="links"><a href="#ask">How to ask</a> &nbsp; <a href="../lectures/">Videos and pictures for lectures</a></p>
<h2>What are you teaching?</h2>
<dl class="needs">${NEEDS.map(([n, ids]) => `<div><dt>${n}</dt><dd>${ids.map((i) => `<a href="#${i}">${no(i)}. ${called(i)}</a>`).join('')}</dd></div>`).join('\n')}</dl>
${GROUPS.map(([g, s]) => `<h2>${g}</h2>\n${s.map(style).join('\n')}`).join('\n')}
<section id="ask"><h2>How to ask for one</h2>
<p>Send us these four things:</p>
<ol><li><b>The kind of picture.</b> Give its number and name.</li><li><b>Your words or sentences.</b> Write them in Yorùbá with tone marks, and in English.</li><li><b>What the student should notice.</b> One thing is best.</li><li><b>What the picture should show.</b> Who is in it, where they are and what they do.</li></ol>
<div class="sample"><h3>An example</h3><dl><dt>Kind</dt><dd>${no('cover')}. ${called('cover')}</dd><dt>Sentence</dt><dd><span lang="yo">Màmá ra aṣọ ní ọjà.</span> Mother bought cloth at the market.</dd><dt>Notice</dt><dd>To ask who did it, <span lang="yo">ta ló</span> goes where <span lang="yo">Màmá</span> was.</dd><dt>Picture</dt><dd>A mother, some cloth and a market, each with a blind that covers it.</dd></dl><a href="../yoruba/asking/">See what this became</a></div>
<p><button type="button" id="copy">Copy a blank form</button> <span id="copied" role="status"></span></p>
<p>If none of these fit, tell us what you want students to understand. We can work out a new kind.</p>
<p>We can make a picture before its words are recorded. Until then, it shows the words without sound.</p></section>
<script>
const form = ${JSON.stringify('Kind of picture (number and name):\n\nWords or sentences, in Yorùbá with tone marks and in English:\n\nWhat the student should notice:\n\nWhat the picture should show:\n')};
document.getElementById('copy').onclick = async () => { const says = document.getElementById('copied');
  try { await navigator.clipboard.writeText(form); says.textContent = 'Copied. Paste it into an email or a message.'; } catch { says.textContent = 'It could not be copied. The four things are listed above.'; } };
</script>
</body>
</html>
`;
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const out = path.join(HERE, 'index.html');
if (process.argv.includes('--check')) { if (fs.readFileSync(out, 'utf8') !== html) { console.error('index.html is out of date'); process.exit(1); } } else fs.writeFileSync(out, html);
console.log(`${all.length} kinds, ${all.reduce((n, s) => n + s[4].length, 0)} examples`);
