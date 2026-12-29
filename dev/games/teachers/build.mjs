// The page for teachers: interactive pictures, sorted by when they are used and what a student has to know.   node dev/games/teachers/build.mjs [--check]
// Everything on the page is written here; index.html is made from it. One part is open at a time, and a card is a picture, a title and links: teachers do not read long pages.
// A part: [id, name, when, what students know, kinds]. A kind: [id, title, examples]. A title says what a teacher can do with it, with any words: never what is in the example.
// An example: [picture, link, name]. The simplest comes first, and its picture is the card's. A picture without a slash is in teachers/img/.
import fs from 'node:fs'; import path from 'node:path';
const HERE = import.meta.dirname, G = path.join(HERE, '..'), Y = 'yoruba/';
const PARTS = [
  ['show', 'Introduce', 'in class', 'No knowledge needed', [
    ['two', 'Combine verbs and nouns', [['two', 'pairs/', 'Wash and put on'], ['pair', 'pairs/?s=animals', 'Sleep and eat']]],
    ['change', 'Swap one word in a sentence', [['table', Y + 'eating/', 'Food'], ['bring', Y + 'doing/', 'Bring and take'], ['art/proto_patterns.png', 'patterns/', 'Full or empty']]],
    ['do', 'Act out a sentence', [['sweep', Y + 'at-home/#sweep', 'Sweeping'], ['cook', Y + 'eating/#cook', 'Cooking'], ['with', Y + 'doing/#with', 'Visiting']]],
    ['touch', 'Label a picture', [['chart', Y + 'body/#names', 'Body'], ['tree', Y + 'family-words/', 'Family'], ['mirror', Y + 'feelings/', 'Feelings'], ['yoruba/home/thumb.jpg', Y + 'home/', 'House']]],
    ['fit', 'Describe and compare', [['which', Y + 'describing/#which', 'Size and colour']]],
    ['slide', 'Show an order or a scale', [['size', Y + 'describing/', 'Size'], ['path', Y + 'days/', 'Days'], ['street', Y + 'greetings/', 'Time of day'], ['dye', Y + 'in-colour/', 'Colours']]],
    ['count', 'Build numbers', [['ring', Y + 'counting/', '1 to 20'], ['tens', Y + 'counting/#tens', 'Tens to 100']]],
    ['whose', 'Change who is speaking', [['five', Y + 'family-words/#five', 'Older and younger'], ['yoruba/brother-sister/thumb.jpg', Y + 'brother-sister/', 'Brother or sister?'], ['yoruba/thank-you/thumb.jpg', Y + 'thank-you/', 'Thank you']]],
    ['cover', 'Turn a sentence into a question', [['hide', Y + 'asking/', 'Who, what, where'], ['came', Y + 'asking/#came', 'Yes or no'], ['lessons/questions/thumb.jpg', 'lessons/questions/', 'More questions']]],
    ['light', 'Stress one part of a sentence', [['lamp', Y + 'first/', 'Buying cloth'], ['lessons/feelings/thumb.jpg', 'lessons/feelings/', 'I am hungry']]],
    ['open', 'Break a word into parts', [['seam', Y + 'at-home/#comein', 'Owner of the house'], ['art/proto_blocks.png', 'blocks/', 'More words']]],
    ['join', 'Join two words', [['join', Y + 'after-the-verb/#join', 'Read + book'], ['kaaro', Y + 'greetings/#join', 'Good morning'], ['lectures/video/turn-fear.jpg', Y + 'feelings/#turn', 'I am afraid'], ['lectures/video/build-fire.jpg', 'sandbox/?make=pana,panapana', 'Put out a fire']]],
    ['tone', 'Compare tones', [['tonelesson/thumb.jpg', 'tonelesson/', 'Low, middle, high'], ['agbara-tones/thumb.jpg', 'agbara-tones/', 'Sing up a storm']]],
    ['film', 'Start with a short film', [['films/tones/thumb-smile.png', 'films/tones/?f=smile', 'Smile, please!'], ['films/drum/thumb.png', 'films/drum/', 'The drum says it'], ['films/words/thumbs/jo_dance.jpg', 'films/words/', 'Word films']]]]],
  ['check', 'Check', 'in class', 'They know today’s words', [
    ['build', 'Match a sentence to pictures', [['two-make', 'pairs/?s=clothes&m=make', 'Wash and put on'], ['pair-make', 'pairs/?s=animals&m=make', 'Sleep and eat']]],
    ['missing', 'Fill in the missing word', [['gate', Y + 'asking/#gate', 'Yes or no'], ['dgate', Y + 'describing/#gate', 'Describing'], ['set', Y + 'days/#gate', 'Clock times']]],
    ['request', 'Follow an instruction', [['orders', Y + 'doing/#orders', 'Bring and take'], ['space-where/thumb.jpg', 'space-where/', 'Place words']]],
    ['say', 'Describe what is happening', [['two-say', 'pairs/?s=clothes&m=say', 'Wash and put on'], ['pair-say', 'pairs/?s=animals&m=say', 'Sleep and eat']]],
    ['guess', 'Work out a new word', [['cold', Y + 'creatures/#cold', 'Animals'], ['gcold', Y + 'greetings/#cold', 'Greetings']]],
    ['make', 'Make new sentences', [['art/proto_studio.png', 'studio/', 'Sticker studio'], ['art/game_magic.png', 'magic/', 'Word magic']]]]],
  ['before', 'Prepare', 'at home, before class', 'They only listen', [
    ['syllables', 'Hear the syllables', [['climb/thumb.jpg', 'climb/', 'Up, Goat!'], ['art/game_train.png', 'train/', 'Word train'], ['stack/thumb.jpg', 'stack/', 'Stack the cloth'], ['art/game_river.png', 'river/', 'River crossing'], ['art/game_drum.png', 'drum/', 'Beat the drum']]],
    ['tune', 'Hear the tones', [['dundun/thumb.jpg', 'dundun/', 'Talking drum'], ['tonerun/thumb.jpg', 'tonerun/', 'Run the tune']]],
    ['meet', 'Match new words to pictures', [['art/game_visit.png', 'visit/', 'Who came to visit?'], ['art/game_fish.png', 'fish/', 'Fishing with Grandma'], ['window/thumb.png', 'window/', 'At the window']]]]],
  ['after', 'Review', 'at home, after class', 'They know earlier words', [
    ['choose', 'Recognize words by ear', [['art/game_rally.png', 'rally/', 'Gate rally'], ['art/game_giant.png', 'giant/', 'Tickle the giant'], ['art/game_errand.png', 'errand/', 'Grandma’s errand'], ['art/game_where.png', 'where/', 'Where it happens']]],
    ['sentence', 'Understand sentences by ear', [['art/game_windows.png', 'windows/', 'Windows'], ['art/game_theatre.png', 'theatre/', 'Puppet theatre'], ['rush/thumb.jpg', 'rush/', 'Lunch rush'], ['space-kitchen/thumb.jpg', 'space-kitchen/', 'Help Father cook']]],
    ['parts', 'Combine known words', [['art/game_family.png', 'family/', 'Family photo'], ['art/game_together.png', 'together/', 'Put it together']]],
    ['group', 'Play with other people', [['ayo/thumb.png', 'ayo/', 'Sowing board'], ['art/proto_forehead.png', 'forehead/', 'Orí!'], ['packs/thumb.jpg', 'packs/', 'Word sheets']]]]],
  ['long', 'Explore', 'longer activities', 'They know many words', [
    ['room', 'Explore a 3D scene', [['room3d/thumb.jpg', 'room3d/', 'The room'], ['space-day/thumb.jpg', 'space-day/', 'A day at home'], ['space-street/thumb.jpg', 'space-street/', 'The street'], ['space-change/thumb.jpg', 'space-change/', 'Change one thing, in a room']]],
    ['story', 'Follow a story', [['story/thumb-dog.jpg', 'story/?s=dog', 'The little dog'], ['space-story/thumb.jpg', 'space-story/', 'The little dog, on stage'], ['yoruba/heads-together/thumb.jpg', Y + 'heads-together/', 'Let’s put our heads together']]],
    ['words', 'Explore word families', [['wordweb/thumb.jpg', 'wordweb/', 'The word web'], ['space-words/thumb.jpg', 'space-words/', 'The house of words'], ['space-class/thumb.jpg', 'space-class/', 'The classroom'], ['sandbox/thumb.jpg', 'sandbox/', 'The yard'], ['words', Y + 'after-the-verb/#words', '57 words']]],
    ['class', 'Teach a class online', [['class/thumb.jpg', 'class/', 'Our class']]]]]
];
const all = PARTS.flatMap((p) => p[4]), bad = []; if (new Set([...all, ...PARTS].map((s) => s[0])).size !== all.length + PARTS.length) bad.push('an id is used twice');
const src = (p) => (p.includes('/') ? '../' + p : `img/${p}.jpg`);
const check = ([pic, href]) => { const [file, hash] = href.split('#'), dir = path.join(G, file.split('?')[0], 'index.html'); if (!fs.existsSync(path.join(HERE, src(pic)))) bad.push('no picture ' + pic); if (!fs.existsSync(dir)) bad.push('no page ' + href); else if (hash && !fs.readFileSync(dir, 'utf8').includes(`id="${hash}"`)) bad.push('no place ' + href); };
const card = ([id, title, ex]) => { ex.forEach(check); return `<li id="${id}"><a class="pic" href="../${ex[0][1]}" tabindex="-1" aria-hidden="true"><img src="${src(ex[0][0])}" alt="" loading="lazy"></a><h3>${title}</h3><p>${ex.map(([, href, name]) => `<a href="../${href}">${name}</a>`).join('')}</p></li>`; };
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
<p class="top"><a href="../">All the games and lessons</a><a href="../lectures/">Videos for lectures</a></p>
<h1>Interactive pictures for teachers</h1>
<p>Each can be made again with other words.</p>
<nav class="tabs" aria-label="When you use it">${PARTS.map(([id, name, when, know]) => `<a href="#${id}"><b>${name}</b><span>${when}</span><i>${know}</i></a>`).join('')}</nav>
${PARTS.map(([id, name, when, , kinds]) => `<section id="${id}" class="part"><h2>${name}, ${when}</h2>\n<ul class="cards">${kinds.map(card).join('\n')}</ul></section>`).join('\n')}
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
console.log(`${all.length} kinds, ${all.reduce((n, s) => n + s[2].length, 0)} examples`);
