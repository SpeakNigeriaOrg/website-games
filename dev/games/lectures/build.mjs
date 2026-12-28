// The page for lecturers: short videos and still pictures for slides.   node dev/games/lectures/build.mjs [--check]
// Everything on the page is written here; index.html is made from it. The videos come from tools/film/lectures.mjs and the stills from tools/film/stills.mjs.
import fs from 'node:fs'; import path from 'node:path';
const HERE = import.meta.dirname, G = path.join(HERE, '..'), LIST = JSON.parse(fs.readFileSync(path.join(HERE, 'video/list.json'), 'utf8')), Y = 'yoruba/';
// [id, name, what it shows, what it is good for, [video, title, what happens, the page it came from]]
const KINDS = [
  ['build', 'Two ideas make a new word', 'Each piece comes with its picture. The two pictures come together, the letters close up, and a new word is left. The colour of a letter shows which piece it came from. Some words are silent because we have not recorded them yet.', 'How Yorùbá builds words. Sounds that disappear when two words join.', [
    ['build-fire', 'From “kill” to “fire truck”', '<i lang="yo">Pa</i> is “kill” and <i lang="yo">iná</i> is “fire”. Together they are <i lang="yo">paná</i>, “put out a fire”. Say it twice and it is a firefighter, <i lang="yo">panápaná</i>. Add <i lang="yo">ọkọ̀</i>, “vehicle”, and it is a fire truck.', 'sandbox/'],
    ['build-two', 'One fire, two verbs', 'Kill the fire and you put it out. Make a fire and you cook.', 'sandbox/'],
    ['build-kitchen', 'From “make fire” to “kitchen”', '“Make fire” is “cook”. “Cook” becomes “cooking”. The house of cooking is the kitchen.', 'sandbox/'],
    ['build-fish', 'From “kill fish” to “fisherman”', '<i lang="yo">Pa</i> and <i lang="yo">ẹja</i>, “fish”, make <i lang="yo">pẹja</i>, “go fishing”. A small <i lang="yo">a-</i> in front makes the person who does it.', 'wordweb/?from=apeja_fisherman'],
    ['build-boat', 'A vehicle for the face of the water', '<i lang="yo">Ojú omi</i> is the face of the water. The vehicle that goes on it is a boat.', 'wordweb/?from=oko_oju_omi_boat'],
    ['build-school', 'House + book', 'The book goes into the house, and the house becomes a school.', 'sandbox/'],
    ['build-zebra', 'Donkey + striped', 'The donkey gets its stripes and becomes a zebra.', 'sandbox/'],
    ['build-young', 'The child of a rabbit, the child of a dog', '<i lang="yo">Ọmọ</i>, “child”, in front of an animal makes the word for its young.', 'sandbox/'],
    ['build-sing', 'Recite + song', '<i lang="yo">Kọ</i> and <i lang="yo">orin</i> become <i lang="yo">kọrin</i>, “sing”. One vowel falls away.', 'sandbox/']]],
  ['turn', 'A sentence turned round', 'The words of the sentence change places, so you can see who or what is doing something. In the last three, two words then join into one.', 'Hunger, fear and other feelings. Subject and object. How a verb and its noun become one word.', [
    ['turn-hunger', 'Hunger is killing me', '“I am hungry” turns round, and hunger comes first. Then hunger moves to somebody else, and only the last word changes.', 'lessons/feelings/'],
    ['turn-fear', 'Fear hits me, I am afraid', '<i lang="yo">Ẹ̀rù bà mí</i> turns round. Then <i lang="yo">bà</i> and <i lang="yo">ẹ̀rù</i> join and become <i lang="yo">bẹ̀rù</i>. At the end she is told not to be afraid.', Y + 'feelings/#turn'],
    ['turn-anger', 'My inside angers me, I am angry', '<i lang="yo">Bí</i> and <i lang="yo">inú</i> join and become <i lang="yo">bínú</i>.', Y + 'feelings/#turn'],
    ['turn-shame', 'My face shames me, I am shy', '<i lang="yo">Tì</i> and <i lang="yo">ojú</i> join and become <i lang="yo">tijú</i>.', Y + 'feelings/#turn']]],
  ['words', 'A word taken apart', 'A word opens to show the words inside it, or two words close up into one.', 'How words are made, and sounds that disappear.', [
    ['read', 'Read + book', '<i lang="yo">Ka</i> and <i lang="yo">ìwé</i> become <i lang="yo">kàwé</i>, “to read”.', Y + 'after-the-verb/#join'],
    ['morning', 'Good morning', 'The greeting, slowly and then fast.', Y + 'greetings/#join'],
    ['owner', 'The owner of the house', 'The cloth lifts to show the two words inside.', Y + 'at-home/#comein']]],
  ['drum', 'Tone on the talking drum', 'A voice says a word, and each syllable hangs at the height of its tone: high, middle or low. Then the drum plays the same tune.', 'What tone is, tone marks, how a drum can speak.', [
    ['drum-word', 'One word', '<i lang="yo">Kẹ̀kẹ́</i>, “bicycle”: low, then high.', 'dundun/'],
    ['drum-heights', 'Same letters, two words', '<i lang="yo">Mú</i> is “take” and <i lang="yo">mu</i> is “drink”. Only the height is different.', 'dundun/'],
    ['drum-sentence', 'A whole sentence', 'The tune of a sentence, one stroke for each syllable.', 'dundun/']]],
  ['tone-story', 'A wrong tone, as a story', 'Somebody says a word at the wrong height, and the wrong thing happens. The line of the voice is drawn from the recording.', 'Opening a lecture on tone.', [
    ['film-car', 'Come back, car!', 'A mother calls a car and it drives away.', 'films/tones/?f=come'],
    ['film-smile', 'Smile, please!', 'A father is asked to smile for a photo, and he walks out of it.', 'films/tones/?f=smile']]],
  ['step', 'One sentence, changed step by step', 'The picture changes, and the sentence changes with it.', 'Word order, questions, verbs, small grammar words.', [
    ['lamp', 'What comes first', 'A lamp moves from the mother to the cloth. The lit word moves to the front.', Y + 'first/'],
    ['blinds', 'Who, what, where', 'A blind covers one part, and the sentence asks about it.', Y + 'asking/'],
    ['bring', 'Bring and take away', 'The boy comes, then goes. The last verb changes.', Y + 'doing/'],
    ['table', 'Eat or drink', 'The food changes, and so does the verb.', Y + 'eating/'],
    ['sit', 'To it, or at it', 'He goes to the chair, and then he is on it. One letter changes.', Y + 'at-home/']]],
  ['line', 'Things in order', 'Something moves along a line, and the words follow it.', 'Time, size, colour, and where one word stops and the next begins.', [
    ['sun', 'Morning to night', 'The sun crosses the sky, with a sentence for each time of day.', Y + 'days/#day'],
    ['cap', 'Too small to too big', 'A cap grows through five sizes.', Y + 'describing/'],
    ['dye', 'Three colour words', 'A cloth goes through the dye pots. The colour changes more often than the word.', Y + 'in-colour/']]],
  ['compare', 'Count and compare', 'Things are added, taken away or pointed out, and the words change.', 'Numbers, describing words, family words.', [
    ['cowries', 'Counting back from twenty', 'Cowries on a ring, from sixteen down to fourteen and up again.', Y + 'counting/'],
    ['dogs', 'Six dogs', 'The small ones, the one that is small and white, and all the white ones.', Y + 'describing/#which'],
    ['children', 'Five children', 'A light moves along the children. Older and younger depend on where it stands.', Y + 'family-words/#five']]],
  ['act', 'A sentence acted out', 'Somebody does something, and the sentence is spoken.', 'Examples of any grammar point. Everyday sentences.', [
    ['sweep', 'Sweeping the house', 'She uses a broom to sweep.', Y + 'at-home/#sweep'],
    ['cook', 'Cooking for us', 'Mother cooks rice for us.', Y + 'eating/#cook']]],
];
const STILLS = [['body', 'Parts of the body', 'The names in red have a recording.'], ['family', 'Two families', 'The father’s side and the mother’s side.'], ['feelings', 'Feelings', 'We can make one for each of twelve feelings.'], ['numbers', 'Sixteen', 'Four less than twenty.'], ['pots', 'Dye pots', 'We can make one for each pot.'], ['street', 'A street in the morning', 'We can make one for each time of day.']];
// Not made yet. Each uses something that already works.
const IDEAS = [['Your own sentence on the drum', 'The drum plays the tune of a sentence you choose. We need a clear recording of it.'], ['The line of the voice', 'A line is drawn while somebody speaks, so that students see the voice rise and fall.'], ['English beside Yorùbá', 'Two sentences side by side, with lines from each word to its match.'], ['A family that grows', 'People appear one at a time, each with the word for them.'],
  ['Another word built from its pieces', 'Send us any word made of smaller words. We need the pieces, and an idea of what each one looks like.'], ['One verb, many meanings', 'The same verb with one object after another, and a picture for each.'], ['A walk through a 3D room', 'The view moves round a room and stops at each thing as it is named.'], ['A proverb', 'The proverb is acted out first. Then its words appear.'], ['A story behind a word', 'A folk tale told in a few scenes, and the word that came from it.']];
const bad = [], first = new Set();
const place = (href) => { const [file, hash] = href.split('#'), f = path.join(G, file.split('?')[0], 'index.html'); if (!fs.existsSync(f)) bad.push('no page ' + href); else if (hash && !fs.readFileSync(f, 'utf8').includes(`id="${hash}"`)) bad.push('no place ' + href); return '../' + href; };
const clip = ([id, name, does, from]) => { const v = LIST[id]; if (!v || !fs.existsSync(path.join(HERE, 'video', id + '.mp4'))) { bad.push('no video ' + id); return ''; } first.add(id);
  return `<li><video controls playsinline preload="none" width="${v.w}" height="${v.h}" poster="video/${id}.jpg" src="video/${id}.mp4" aria-label="${name}"></video>
<p class="run" hidden><button type="button" class="play">Play</button><button type="button" class="full">Full screen</button></p>
<h4>${name}</h4><p>${does}</p><p class="facts">${Math.round(v.seconds)} seconds, ${v.sound ? 'with sound' : 'no sound'}</p>
<p class="do"><a class="save" href="video/${id}.mp4" download="yoruba-${id}.mp4">Download the video</a><a href="${place(from)}">${id.startsWith('film-') ? 'Open it with captions you can turn off' : 'Open the interactive one'}</a></p></li>`; };
const still = ([id, name, note]) => { if (!fs.existsSync(path.join(HERE, 'still', id + '.jpg'))) bad.push('no still ' + id); return `<li><a href="still/${id}.jpg"><img src="still/${id}.jpg" alt="${name}" loading="lazy"></a><h4>${name}</h4><p>${note}</p><p class="do"><a class="save" href="still/${id}.jpg" download="yoruba-${id}.jpg">Download the picture</a></p></li>`; };
const videos = KINDS.reduce((n, k) => n + k[4].length, 0);
const html = `<!doctype html>
<html lang="en">
<head>
<!-- made by build.mjs: change the words there -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Videos and pictures for lectures</title>
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../teachers/page.css">
<link rel="stylesheet" href="page.css">
</head>
<body>
<a class="back" href="../">All the games and lessons</a>
<h1>Videos and pictures for lectures</h1>
<p class="lead">These ${videos} short videos play by themselves. Show them from this page, or download them and put them in your slides. If one would suit your lecture, ask us for one like it, with your own words and sentences.</p>
<p>Most take less than 20 seconds. Where there is no sound, you can talk over the video. Click a video to stop it on any picture.</p>
<nav class="links" aria-label="On this page">${KINDS.map(([id, name]) => `<a href="#${id}">${name}</a>`).join('')}<a href="#stills">Pictures for slides</a><a href="#ideas">What else we could make</a><a href="#ask">How to ask</a></nav>
${KINDS.map(([id, name, does, suits, clips]) => `<section class="style" id="${id}"><h2>${name}</h2>
<p>${does}</p><p class="suits"><b>Good for:</b> ${suits}</p>
<ul class="clips">${clips.map(clip).join('\n')}</ul></section>`).join('\n')}
<section class="style" id="stills"><h2>Pictures for slides</h2>
<p>These are still pictures, 1,800 pixels wide. We can make one from any picture on the lesson pages.</p>
<ul class="clips">${STILLS.map(still).join('\n')}</ul></section>
<section class="style" id="ideas"><h2>What else we could make</h2>
<p>We have not made these yet. The tools we have can do most of the work.</p>
<dl class="ideas">${IDEAS.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('\n')}</dl>
<p>Almost everything on <a href="../teachers/">the page of interactive pictures</a> can also be turned into a video.</p></section>
<section id="ask"><h2>How to ask for one</h2>
<p>Send us these five things:</p>
<ol><li><b>The kind of video or picture.</b> Give its name on this page.</li><li><b>Your words or sentences.</b> Write them in Yorùbá with tone marks, and in English.</li><li><b>The point you are making.</b> Say what students should notice.</li><li><b>Sound.</b> Say if you want a voice, or if you will talk over it.</li><li><b>Length.</b> Say how many seconds you have for it.</li></ol>
<p><button type="button" id="copy">Copy a blank form</button> <span id="copied" role="status"></span></p></section>
<script>
const form = ${JSON.stringify('Kind of video or picture:\n\nWords or sentences, in Yorùbá with tone marks and in English:\n\nThe point I am making:\n\nVoice, or no sound:\n\nLength in seconds:\n')};
document.getElementById('copy').onclick = async () => { const says = document.getElementById('copied');
  try { await navigator.clipboard.writeText(form); says.textContent = 'Copied. Paste it into an email or a message.'; } catch { says.textContent = 'It could not be copied. The five things are listed above.'; } };
// The buttons are under the video, because the browser's own controls cover the words when it is stopped.
for (const v of document.querySelectorAll('video')) { const [play, full] = v.nextElementSibling.children, name = v.getAttribute('aria-label'); v.controls = false; v.nextElementSibling.hidden = false; full.setAttribute('aria-label', 'Full screen: ' + name);
  const flip = () => (v.paused ? v.play().catch(() => {}) : v.pause()), say = () => { play.textContent = v.paused ? (v.ended ? 'Play again' : 'Play') : 'Stop here'; play.setAttribute('aria-label', play.textContent + ': ' + name); }; say();
  for (const e of ['play', 'pause', 'ended', 'emptied']) v.addEventListener(e, say); v.onclick = play.onclick = flip; v.flip = flip;
  full.onclick = () => { if (v.requestFullscreen) v.requestFullscreen().catch(() => {}); else v.webkitEnterFullscreen?.(); v.play().catch(() => {}); }; }
addEventListener('keydown', (e) => { if (e.key === ' ' && document.fullscreenElement?.flip) { e.preventDefault(); document.fullscreenElement.flip(); } });
// one video at a time
document.addEventListener('play', (e) => { for (const v of document.querySelectorAll('video')) if (v !== e.target) v.pause(); }, true);
// a file that lives at another address would open instead of being saved, so it is fetched first
for (const a of document.querySelectorAll('.save')) a.onclick = async (e) => { if (new URL(a.href).origin === location.origin) return; e.preventDefault(); const was = a.textContent; a.textContent = 'Downloading…';
  try { const r = await fetch(a.href); if (!r.ok) throw new Error(r.status); const u = URL.createObjectURL(await r.blob()), b = document.createElement('a'); b.href = u; b.download = a.download; b.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); a.textContent = was; } catch { a.textContent = was; open(a.href, '_blank'); } };
</script>
</body>
</html>
`;
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const out = path.join(HERE, 'index.html');
if (process.argv.includes('--check')) { if (fs.readFileSync(out, 'utf8') !== html) { console.error('index.html is out of date'); process.exit(1); } } else fs.writeFileSync(out, html);
console.log(`${KINDS.length} kinds, ${videos} videos, ${STILLS.length} stills`);
