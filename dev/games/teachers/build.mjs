// The page for teachers: interactive pictures, sorted by when they are used and what a student has to know.   node dev/games/teachers/build.mjs [--check]
// Everything on the page is written here; index.html is made from it. One part is open at a time, and a card is a picture, a title, one sentence and links: teachers do not read long pages.
// A part: [id, name, when, what students know, what its kinds have in common and why that helps, kinds]. A kind: [id, title, why a teacher would choose it, examples]. A title says what a teacher can do with it, with any words: never what is in the example.
// The sentence on a card says what students learn or what is checked, and when to choose it. It never lists what is in the example.
// An example: [picture, link, name]. The simplest comes first, and its picture is the card's. A picture without a slash is in teachers/img/.
import fs from 'node:fs'; import path from 'node:path';
const HERE = import.meta.dirname, G = path.join(HERE, '..'), Y = 'yoruba/';
const PARTS = [
  ['show', 'Introduce', 'in class', 'No knowledge needed', 'In almost all of these, a student changes something in the picture and the class sees what happens to the Yorùbá. Nobody has to know the answer, so anyone can come up and help you explain a new point.', [
    ['two', 'Combine verbs and nouns', 'Use this to teach verbs together with the nouns they go with. Students change one at a time and see how the meaning changes.', [['two', 'pairs/', 'Wash and put on'], ['pair', 'pairs/?s=animals', 'Sleep and eat']]],
    ['change', 'Swap one word in a sentence', 'Use this to teach a sentence pattern. The rest of the sentence stays the same, so students can see which word carries the change.', [['table', Y + 'eating/', 'Food'], ['bring', Y + 'doing/', 'Bring and take'], ['art/proto_patterns.png', 'patterns/', 'Full or empty']]],
    ['do', 'Act out a sentence', 'Use this when you want students to understand a sentence from the action, without translating it first.', [['sweep', Y + 'at-home/#sweep', 'Sweeping'], ['cook', Y + 'eating/#cook', 'Cooking'], ['with', Y + 'doing/#with', 'Visiting']]],
    ['cover', 'Ask for the missing piece', 'Use this to teach question words. A bubble shows what the other person already knows, and the answer fills the hole in it.', [['hide', Y + 'asking/#supper', 'Which, how many, where'], ['came', Y + 'asking/#came', 'Yes or no'], ['lessons/questions/thumb.jpg', 'lessons/questions/', 'More questions']]],
    ['light', 'Stress one part of a sentence', 'Use this to teach emphasis. Students see how the word order changes when a different part of the sentence matters most.', [['lamp', Y + 'first/#lamp', 'Buying cloth'], ['lessons/feelings/thumb.jpg', 'lessons/feelings/', 'I am hungry']]],
    ['touch', 'Label a picture', 'Use this to introduce a set of nouns that belong together. Students choose the order and can hear a word as often as they need.', [['chart', Y + 'body/#names', 'Body'], ['tree', Y + 'family-words/', 'Family'], ['mirror', Y + 'feelings/', 'Feelings'], ['yoruba/home/thumb.jpg', Y + 'home/', 'House']]],
    ['fit', 'Describe things', 'Use this to teach adjectives. Students choose one and see everything it is true of.', [['which', Y + 'describing/#which', 'Size and colour']]],
    ['slide', 'Show an order or a scale', 'Use this for words that only make sense next to each other, such as sizes, days or times of day.', [['size', Y + 'describing/', 'Size'], ['path', Y + 'days/#days', 'Days'], ['street', Y + 'greetings/', 'Time of day'], ['dye', Y + 'in-colour/', 'Colours']]],
    ['count', 'Build numbers', 'Use this to show how larger numbers are made by adding to and subtracting from smaller ones.', [['ring', Y + 'counting/#road', '10 to 30'], ['tens', Y + 'counting/#tens', 'Tens to 100']]],
    ['whose', 'Change who is speaking', 'Use this when the right word depends on who is speaking and to whom, as with family words and respect for elders.', [['five', Y + 'family-words/#five', 'Older and younger'], ['yoruba/brother-sister/thumb.jpg', Y + 'brother-sister/', 'Brother or sister?'], ['yoruba/thank-you/thumb.jpg', Y + 'thank-you/', 'Thank you']]],
    ['open', 'Break a word into parts', 'Use this to explain a long word. Students who know the parts find it easier to remember.', [['seam', Y + 'at-home/#comein', 'Owner of the house'], ['art/proto_blocks.png', 'blocks/', 'More words']]],
    ['join', 'Join two words', 'Use this when words sound different in fast speech from how they are written separately.', [['join', Y + 'after-the-verb/#join', 'Read + book'], ['kaaro', Y + 'greetings/#join', 'Good morning'], ['lectures/video/turn-fear.jpg', Y + 'feelings/#turn', 'I am afraid'], ['lectures/video/build-fire.jpg', 'sandbox/?make=pana,panapana', 'Put out a fire']]],
    ['tone', 'Compare tones', 'Use this when students confuse words that differ only in tone.', [['tonelesson/thumb.jpg', 'tonelesson/', 'Low, middle, high'], ['agbara-tones/thumb.jpg', 'agbara-tones/', 'Sing up a storm']]],
    ['film', 'Start with a short film', 'Use this to open a lesson or explain one point, when you do not need students to respond.', [['films/tones/thumb-smile.png', 'films/tones/?f=smile', 'Smile, please!'], ['films/drum/thumb.png', 'films/drum/', 'The drum says it'], ['films/words/thumbs/jo_dance.jpg', 'films/words/', 'Word films']]]]],
  ['check', 'Check', 'in class', 'They know today’s words', 'In all of these, students have to use what you have just taught, and you can see whether they understood it. They go from recognizing a sentence, to saying it, to using the pattern with new words.', [
    ['build', 'Match a sentence to pictures', 'Checks that students understand the verb and the noun, not just one of them. They do not have to speak yet.', [['two-make', 'pairs/?s=clothes&m=make', 'Wash and put on'], ['pair-make', 'pairs/?s=animals&m=make', 'Sleep and eat']]],
    ['missing', 'Fill in the missing word', 'Checks one word or form at a time. It is quick enough for the end of a lesson.', [['gate', Y + 'asking/#gate', 'Which question fits?'], ['dgate', Y + 'describing/#gate', 'Describing'], ['set', Y + 'telling-time/#gate', 'Clock times']]],
    ['request', 'Follow an instruction', 'Checks understanding of commands and place words. Students answer by acting, so shy students can take part.', [['orders', Y + 'doing/#orders', 'Bring and take'], ['space-where/thumb.jpg', 'space-where/', 'Place words']]],
    ['say', 'Describe what is happening', 'Checks whether students can produce the sentence themselves. Use it after they can match sentences to pictures.', [['two-say', 'pairs/?s=clothes&m=say', 'Wash and put on'], ['pair-say', 'pairs/?s=animals&m=say', 'Sleep and eat']]],
    ['guess', 'Work out a new word', 'Checks whether students have understood how words are built, and not only memorized the examples.', [['cold', Y + 'creatures/#six', 'Animals'], ['gcold', Y + 'greetings/#cold', 'Greetings']]],
    ['make', 'Make new sentences', 'Lets students use a pattern with words you did not practise together.', [['art/proto_studio.png', 'studio/', 'Sticker studio'], ['art/game_magic.png', 'magic/', 'Word magic']]]]],
  ['before', 'Prepare', 'at home, before class', 'They only listen', 'These games train the ear. Students get used to the sounds of the new words at home, so that in class they can concentrate on what the words mean.', [
    ['syllables', 'Hear the syllables', 'Helps students catch every part of a new word, so that it is easier to recognize and say in class.', [['climb/thumb.jpg', 'climb/', 'Up, Goat!'], ['art/game_train.png', 'train/', 'Word train'], ['stack/thumb.jpg', 'stack/', 'Stack the cloth'], ['art/game_river.png', 'river/', 'River crossing'], ['art/game_drum.png', 'drum/', 'Beat the drum']]],
    ['tune', 'Hear the tones', 'Helps students notice when the voice goes up or down, before you teach the tone marks.', [['dundun/thumb.jpg', 'dundun/', 'Talking drum'], ['tonerun/thumb.jpg', 'tonerun/', 'Run the tune']]],
    ['meet', 'Match new words to pictures', 'Gives students a first idea of what the new words mean, so you can spend class time using them.', [['art/game_visit.png', 'visit/', 'Who came to visit?'], ['art/game_fish.png', 'fish/', 'Fishing with Grandma'], ['window/thumb.png', 'window/', 'At the window']]]]],
  ['after', 'Review', 'at home, after class', 'They know earlier words', 'These games make students remember what a word means when they hear it. Playing them between lessons keeps earlier words fresh while you teach new ones.', [
    ['choose', 'Recognize words by ear', 'Tests single words from earlier lessons. Assign it when students need more practice with vocabulary.', [['art/game_rally.png', 'rally/', 'Gate rally'], ['art/game_giant.png', 'giant/', 'Tickle the giant'], ['art/game_errand.png', 'errand/', 'Grandma’s errand'], ['art/game_where.png', 'where/', 'Where it happens']]],
    ['sentence', 'Understand sentences by ear', 'Tests known words inside sentences. Assign it when students know the words but cannot yet follow speech.', [['art/game_windows.png', 'windows/', 'Windows'], ['art/game_theatre.png', 'theatre/', 'Puppet theatre'], ['rush/thumb.jpg', 'rush/', 'Lunch rush'], ['space-kitchen/thumb.jpg', 'space-kitchen/', 'Help Father cook']]],
    ['parts', 'Combine known words', 'Tests whether students can use words they know to understand a longer one.', [['art/game_family.png', 'family/', 'Family photo'], ['art/game_together.png', 'together/', 'Put it together']]],
    ['group', 'Play with other people', 'Gives students a reason to use Yorùbá with family or friends.', [['ayo/thumb.png', 'ayo/', 'Sowing board'], ['art/proto_forehead.png', 'forehead/', 'Orí!'], ['packs/thumb.jpg', 'packs/', 'Word sheets']]]]],
  ['long', 'Explore', 'longer activities', 'They know many words', 'These bring together words and sentences from several lessons. Students listen, look around and respond in one longer activity, so allow more time than for a single slide.', [
    ['room', 'Explore a 3D scene', 'Brings many words from one topic together. Use it at the end of a unit, or for students who finish early.', [['room3d/thumb.jpg', 'room3d/', 'The room'], ['space-day/thumb.jpg', 'space-day/', 'A day at home'], ['space-street/thumb.jpg', 'space-street/', 'The street'], ['space-change/thumb.jpg', 'space-change/', 'Change one thing, in a room']]],
    ['story', 'Follow a story', 'Practises following several sentences in a row. Use it when students are comfortable with single sentences.', [['story/thumb-dog.jpg', 'story/?s=dog', 'The little dog'], ['space-story/thumb.jpg', 'space-story/', 'The little dog, on stage'], ['yoruba/heads-together/thumb.jpg', Y + 'heads-together/', 'Let’s put our heads together']]],
    ['words', 'Explore word families', 'Shows how words from different lessons are related. Best for students who already know some of them.', [['wordweb/thumb.jpg', 'wordweb/', 'The word web'], ['space-words/thumb.jpg', 'space-words/', 'The house of words'], ['space-class/thumb.jpg', 'space-class/', 'The classroom'], ['sandbox/thumb.jpg', 'sandbox/', 'The yard'], ['words', Y + 'after-the-verb/#words', '57 words']]],
    ['class', 'Teach a class online', 'For online lessons. You lead, and up to six students take turns on their own screens.', [['class/thumb.jpg', 'class/', 'Our class']]]]]
];
// Headings inside a long part, each before the kind named, with what its kinds have in common.
const HEADS = {
  two: ['Sentences', 'Students change one part of a sentence and see what else changes. This shows them the pattern, so that they can make other sentences like it.'],
  touch: ['Vocabulary', 'New words are taught in groups, next to the words they relate to. This helps students see how each word differs from the others.'],
  open: ['How words are built and said', 'These look inside a word, at its parts and its tones. This helps students with words that are long, that change in fast speech, or that sound alike.']
};
const all = PARTS.flatMap((p) => p[5]), bad = []; if (new Set([...all, ...PARTS].map((s) => s[0])).size !== all.length + PARTS.length) bad.push('an id is used twice');
const src = (p) => (p.includes('/') ? '../' + p : `img/${p}.jpg`);
const check = ([pic, href]) => { const [file, hash] = href.split('#'), dir = path.join(G, file.split('?')[0], 'index.html'); if (!fs.existsSync(path.join(HERE, src(pic)))) bad.push('no picture ' + pic); if (!fs.existsSync(dir)) bad.push('no page ' + href); else if (hash && !fs.readFileSync(dir, 'utf8').includes(`id="${hash}"`)) bad.push('no place ' + href); };
const card = ([id, title, use, ex]) => { ex.forEach(check); return `<li id="${id}"><a class="pic" href="../${ex[0][1]}" tabindex="-1" aria-hidden="true"><img src="${src(ex[0][0])}" alt="" loading="lazy"></a><div><h4>${title}</h4><p>${use}</p><p class="ex"><span>${ex.length > 1 ? 'Examples' : 'Example'}:</span>${ex.map(([, href, name]) => `<a href="../${href}">${name}</a>`).join('')}</p></div></li>`; };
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
<p class="top"><a href="../">All the games and lessons</a><a href="../lectures/">Videos for lectures</a><a href="course/">The 91 live classes: the curriculum at a glance</a></p>
<h1>Interactive pictures for teachers</h1>
<p>Each can be made again with other words.</p>
<nav class="tabs" aria-label="When you use it">${PARTS.map(([id, name, when, know]) => `<a href="#${id}"><b>${name}</b><span>${when}</span><i>${know}</i></a>`).join('')}</nav>
${PARTS.map(([id, name, when, , use, kinds]) => `<section id="${id}" class="part"><h2>${name}, ${when}</h2>\n<p class="use">${use}</p>\n${kinds.map((k, i) => `${HEADS[k[0]] ? `${i ? '</ul>\n' : ''}<h3 class="group">${HEADS[k[0]][0]}</h3>\n<p class="why">${HEADS[k[0]][1]}</p>\n` : ''}${HEADS[k[0]] || !i ? '<ul class="cards">' : ''}${card(k)}`).join('\n')}</ul></section>`).join('\n')}
<script>
// One part at a time. A link to a card opens the part it is in. Without this script every part is shown.
document.documentElement.classList.add('one');
const parts = [...document.querySelectorAll('.part')], tabs = [...document.querySelectorAll('.tabs a')];
const open = (jump) => { const to = document.getElementById(location.hash.slice(1)), part = to?.closest('.part') ?? parts[0]; for (const p of parts) p.classList.toggle('on', p === part); for (const t of tabs) t.toggleAttribute('aria-current', t.hash === '#' + part.id); if (jump && to && to !== part) to.scrollIntoView({ block: 'center' }); };
for (const t of tabs) t.onclick = (e) => { e.preventDefault(); history.replaceState(null, '', t.hash); open(); }; addEventListener('hashchange', () => open(true)); open(true);
</script>
</body>
</html>
`;
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const out = path.join(HERE, 'index.html');
if (process.argv.includes('--check')) { if (fs.readFileSync(out, 'utf8') !== html) { console.error('index.html is out of date'); process.exit(1); } } else fs.writeFileSync(out, html);
console.log(`${all.length} kinds, ${all.reduce((n, s) => n + s[3].length, 0)} examples`);
