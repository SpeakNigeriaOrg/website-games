// Writes index.html, the front page of the lessons: node dev/games/yoruba/front.mjs. Each lesson: folder, name, what is in it, and whether it has been rebuilt.
import fs from 'node:fs';
import path from 'node:path';
const HERE = import.meta.dirname, G = [
  ['People', 'How you greet, thank and speak to somebody depends on who they are to you.', [
    ['greetings', 'Greetings', 'Good morning to good night, and greetings that say what you have noticed about somebody.', 1],
    ['thank-you-2', 'Thank you', 'One family on New Year’s Day, and the many ways they thank each other.', 1],
    ['meeting-people', 'Meeting people', 'Say that you did not understand, find out who everybody is, answer questions about yourself and say goodbye.', 1],
    ['family-words', 'Family', 'Everybody has a place, and it depends on who was there first. Even twins have an older one.', 1]]],
  ['You and your day', 'Say how you are, what you need, where things are and when.', [
    ['body', 'Parts of the body', 'The names, and the many other words that are made from them.', 1],
    ['unwell', 'Ill or hurt', 'Call for help, say where it hurts, and understand what you hear at the doctor’s and the pharmacy.', 1],
    ['feelings', 'Feelings', 'Ask what is wrong, say that you are hungry, worried or sorry, and comfort somebody.', 1],
    ['eating', 'Food', 'Call a guest to the table, buy a meal, say what you don’t eat, and feed a child.', 1],
    ['cooking', 'Cooking', 'Pound it, press it, stir it or fry it. Then say whether it is still good.', 1],
    ['shopping', 'Shopping', 'Ask for a colour and a size, bargain, pay, and take back what is broken.', 1],
    ['at-home', 'House and home', 'A visitor at the door, things in their places, no electricity, a broken door and noisy neighbours.', 1],
    ['plans', 'Making plans', 'Phone somebody, agree on a day and an hour, take the bus, and say that you are late.', 1],
    ['days', 'Which day?', 'See you tomorrow, on Friday or next week, and why a baby is named on the eighth day.', 1],
    ['telling-time', 'What time is it?', 'Three in the afternoon or three at night. Read the clock, and arrange a call to Lagos.', 1]]],
  ['The world around you', 'Name what you see, count it and say what it is like.', [
    ['creatures', 'Animals', 'Their names, what to say when one bites or stings or is ill, which meat is which, and the sayings about them.', 1],
    ['in-colour', 'Colours', 'Say “my red cloth” and “a blue car”, dye white cloth until it is dúdú, and find out why a ripe plantain and a red cloth share a word.', 1],
    ['counting', 'Numbers', 'One to ten with anything you can count, prices, ages, and why the mother counts and then the child.', 1],
    ['describing', 'Describing things', 'Small, big, too big, taller than, and which one you mean.', 1]]],
  ['How sentences work', 'Each of these explains one pattern that you will hear every day.', [
    ['after-the-verb', 'Verbs made of two words', 'Why “eat” is longer when you are just hungry than when you ask for yam.', 1],
    ['joining', 'How words grow together', 'Why “at” and “head” become one word for “on”, and which tone you hear when two vowels meet.', 1],
    ['doing', 'Bring, take and give', 'Ask somebody to bring, buy, lend or give back a thing, and say that you can’t.', 1],
    ['when', 'Have you eaten yet?', 'Small words that tell people whether a thing is done, going on or still to come.', 1],
    ['asking', 'Questions', 'Ask who, what, where, when, why and how, and hear what the other person already thinks.', 1],
    ['first', 'The important word first', 'It was me, it wasn’t me, this is my child: ni and kọ́, told with a broken pot.', 1]]],
  ['The story of a word', '', [
    ['heads-together', 'Let’s put our heads together', 'One word, the old story about it, and what it is made of.']]],
];
let n = 0;
const card = ([dir, name, text, done]) => { for (const f of ['index.html', 'thumb.jpg']) if (!fs.existsSync(path.join(HERE, dir, f))) throw new Error(`${dir}/${f} is missing`);
  return `<li><a href="${dir}/"><img src="${dir}/thumb.jpg" alt="" width="560" height="420"${n++ < 3 ? '' : ' loading="lazy"'}><div><b>${name}</b><span>${text}</span>${done ? '' : '<span class="soon">We are still rewriting this one.</span>'}</div></a></li>`; };
fs.writeFileSync(path.join(HERE, 'index.html'), `<!doctype html>
<!-- Made by front.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Yorùbá lessons | Speak Nigeria</title>
<meta name="description" content="Yorùbá lessons with pictures to move and words to hear: greetings, family, the body, feelings, food, numbers and how sentences work.">
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<link rel="preload" href="../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face { font-family: Andika; font-display: block; src: url("../fonts/Andika-Regular-c4d067fb25.woff2") format("woff2"); }
html, body { margin: 0; background: #ebd8ac; color: #211c1b; -webkit-text-size-adjust: 100%; }
body { font: 400 1.0625rem/1.5 Andika, sans-serif; }
main, footer { box-sizing: border-box; max-width: 66rem; margin: 0 auto; padding: 20px 16px; }
h1 { font-weight: 400; font-size: 2rem; line-height: 1.2; margin: 0 0 .3em; }
h2 { font-weight: 400; font-size: 1.5rem; line-height: 1.25; margin: 1.6em 0 .1em; color: #8f241c; }
p { margin: 0 0 .7em; max-width: 40rem; }
ul { list-style: none; margin: 14px 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 14.5rem), 1fr)); gap: 16px; }
li a { display: block; height: 100%; box-sizing: border-box; color: inherit; text-decoration: none; background: #f7ecd0; border: 2px solid #211c1b; border-radius: 6px; overflow: hidden; }
li a:hover b, li a:focus-visible b { text-decoration: underline; text-underline-offset: .2em; }
a:focus-visible { outline: 3px dashed #211c1b; outline-offset: 3px; }
li img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-bottom: 2px solid #211c1b; }
li div { padding: 10px 14px 14px; }
li b { display: block; font-weight: 400; font-size: 1.25rem; line-height: 1.25; margin-bottom: 4px; }
li span { display: block; line-height: 1.4; }
li .soon { margin-top: 6px; font-size: .9375rem; color: #23523a; }
main p a, footer a { color: #8f241c; text-underline-offset: .2em; }
@media (max-width: 34rem) { ul { gap: 12px; } li a { display: grid; grid-template-columns: 7.5rem 1fr; } li img { height: 100%; aspect-ratio: auto; min-height: 6.5rem; border: 0; border-right: 2px solid #211c1b; } }
</style>
</head>
<body>
<main>
<h1>Yorùbá lessons</h1>
<p>Each lesson explains one part of everyday life, or one way of building a sentence. There are pictures to move, and many words to hear from a Yorùbá speaker.</p>
<p>You can take them in any order. If you are new, start with <a href="greetings/">Greetings</a>.</p>
${G.map(([h, p, list]) => `<h2>${h}</h2>\n${p ? `<p>${p}</p>\n` : ''}<ul>\n${list.map(card).join('\n')}\n</ul>`).join('\n')}
</main>
<footer><p>To practise the words, play the <a href="../">Yorùbá games</a>.</p></footer>
</body>
</html>
`);
console.log(n + ' lessons on the front page');
