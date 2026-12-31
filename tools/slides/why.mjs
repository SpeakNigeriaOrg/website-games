// The text of "Why the classes come in this order", and the line above each month of the year. {…} in the text is filled in by teach.mjs, so class numbers stay right when a class changes.
export const MONTHS = [
  ['Who I am, and my face', 'Kí ni orúkọ rẹ?', 'What is your name?'],
  ['My body, and how I feel', 'Ebi ń pa mí.', 'I am hungry.'],
  ['At home', 'Ṣíbí wà lórí tábìlì.', 'The spoon is on the table.'],
  ['Going to school, and animals', 'Ṣé àdán lè fò?', 'Can the bat fly?'],
  ['What I like, colours and greetings', 'Mo fẹ́ràn ajá, ṣùgbọ́n mi ò fẹ́ràn ejò.', 'I like dogs, but I don’t like snakes.'],
  ['Letters and words; now and yesterday', 'Mò ń jẹun, nítorí pé ebi ń pa mí.', 'I am eating, because I am hungry.'],
  ['My family', 'Mo ní àbúrò méjì.', 'I have two younger brothers or sisters.'],
  ['Mine and yours, kind words, and play', 'Jọ̀ọ́, wá jó pẹ̀lú mi!', 'Please, come and dance with me!'],
  ['The day, the year and my birthday', 'Kí ni o máa ṣe lọ́la?', 'What will you do tomorrow?'],
  ['Good days, hard days, and numbers', 'Ọmọ ọdún mẹ́jọ ni mí.', 'I am eight years old.'],
  ['Food and the market', 'Mo fẹ́ ra àgbàdo àti ilá.', 'I want to buy maize and okra.'],
  ['Riddles, and what I can say', 'Mo lè sọ Yorùbá!', 'I can speak Yorùbá!'],
];
/** what is said, in which class for the first time */
const STEPS = [[7, 'Ìyá ń kọrin.', 'Mother is singing.', 'a person, and what they do'], [17, 'Bàbá ra rédíò.', 'Father bought a radio.', 'one more thing: what he bought'], [19, 'Ìyá ń fọ aṣọ.', 'Mother is washing clothes.', 'both together'], [21, 'Oúnjẹ mi wà nínú abọ́.', 'My food is in the bowl.', 'where it is'], [30, 'Ṣé àdán lè fò?', 'Can the bat fly?', 'what somebody is able to do, as a question'], [34, 'Mo fẹ́ràn ajá, ṣùgbọ́n mi ò fẹ́ràn ejò.', 'I like dogs, but I don’t like snakes.', 'two sentences they know, joined'], [47, 'Mò ń jẹun, nítorí pé ebi ń pa mí.', 'I am eating, because I am hungry.', 'two sentences, and a reason']];
export const WHY = ({ cls, first, star, all, W, joins, count, checked, words }) => {
  const verbs = (n) => new Set(all.slice(0, n).flatMap((c) => c.words).filter((id) => W[id].k === 'v')).size, y = (n, yo) => { checked(n, `*${yo}*`, 'why.mjs'); return `<b lang="yo">${yo}</b>`; }, f = (id) => cls(first(id)), returns = (yo) => words.find((w) => w[0].normalize('NFC') === yo.normalize('NFC'))[2].length;
  return `<p class="top"><a href="../">The year on one page</a> <a href="../../guide/">How to teach a live class</a></p>
<h1>Why the classes come in this order</h1>
<p>A child who learns twenty names of animals can point at pictures. A child who knows five animals and can say ${y(33, 'Mo fẹ́ràn ajá')}, I like dogs, can tell you something about themselves. The 91 classes are put in order so that the children have something to say to each other every week. This page explains how, with examples. At the end are the things we are not sure of, and there we need your help.</p>

<h2>They talk to each other from the first week</h2>
<p>In ${cls(1)} the children learn to say their name. In ${cls(2)} they ask each other: ${y(2, 'Kí ni orúkọ rẹ?')} You have taught it, and now they use it without you. In the course there are ${count('friends')} slides on which one child asks and another one answers.</p>
<p>That is why a new sentence comes with its question. When they learn to say ${y(12, 'Mo ní ojú méjì')}, I have two eyes, they learn to ask ${y(12, 'Ojú mélòó ni o ní?')}, how many eyes do you have?, on the same day. An answer without a question can only be repeated after the teacher.</p>

<h2>Verbs come early</h2>
<p>The first class teaches ${y(1, 'wá')}, ${y(1, 'jókòó')}, ${y(1, 'dìde')} and ${y(1, 'lọ')}. The children know their names by then, so they can call each other: ${y(1, 'Adé, wá!')} They hear the word, they move, and you can see who has understood.</p>
<p>After eight classes they know ${verbs(8)} verbs. With a verb, a word like “mother” becomes a sentence: ${y(7, 'Ìyá ń kọrin')}, Mother is singing. Three people and four verbs already make twelve sentences, and in ${cls(7)} the children make them by pulling pictures. The most common verbs then come back all year: ${y(5, 'jẹun')}, eat, is used in ${returns('jẹun')} of the 91 classes.</p>

<h2>Each sentence grows out of one they know</h2>
<p>A new kind of sentence changes one thing in an old one. Here is how one line grows:</p>
<table class="steps"><tr><th>Class</th><th>They say</th><th>What is new</th></tr>${STEPS.map(([n, yo, en, what]) => { checked(n, `*${yo}*`, 'why.mjs'); return `<tr><td><a href="../class/?n=${n}">${n}</a></td><td><b lang="yo">${yo}</b><br>${en}</td><td>${what}</td></tr>`; }).join('')}</table>
<p>The words around the new part are old ones. In ${cls(25)} the children ask each other whether they have a book or a watch. Two classes later the same question has animals in it. The question is easy by then, so they can think about the animals.</p>

<h2>First they see it, then they find it, then they say it</h2>
<p>Most teaching days go the same way. You say a word and they repeat it. They touch it when they hear it. They pull pictures and watch a sentence change. Only then does one child ask another one. If a child is silent on the last slide, go back one step instead of explaining more.</p>
<p>The next class is usually a game with the same words. A month has four teaching days, three game days and one conversation day. On a conversation day nothing is new, so everybody can use what they have.</p>

<h2>Long words are taken apart when the parts are known</h2>
<p>In ${cls(5)} they learn ${y(5, 'ọwọ́')}, hand, and in ${cls(7)} ${y(7, 'ọrùn')}, neck. So in ${cls(9)} you can ask them: the hand has a neck, where is it? ${y(9, 'ọrùn ọwọ́')} is the wrist. The children guess first, and every guess is welcome. We hope they begin to look inside other words by themselves. There are ${joins} such words in the course. The slide shows the letters moving, because sometimes a letter is lost or a tone goes to its neighbour.</p>

<h2>Sentences that work differently from English</h2>
<p>${y(13, 'Ebi ń pa mí')} means “I am hungry”, but in Yorùbá hunger does something to me. If you translate it word by word, it sounds strange. In ${cls(13)} the children see hunger, thirst, cold and sleep come to a girl, one after another, and say what each one does to her. They need no grammar for that. In ${cls(67)} heat comes in the same way, and they can already say it.</p>
<p>The same is true of ${y(55, 'ó')}, which is both he and she, of ${y(57, 'ìwé mi')}, where “my” comes last, and of the three words for colours. Each has a class in which the children can see it before anybody names it.</p>

<h2>Tone is heard and sung, and never marked wrong</h2>
<p>The marks are always written, and in some places the letters stand higher and lower like notes. The children sing them, and a drum plays them. They are not tested on tone. We think children pick up the tune by hearing it often, and that a child who is afraid of a wrong tone will talk less. When a tone is wrong, say the sentence again yourself, correctly, and go on.</p>

<h2>The voice is yours</h2>
<p>There is no recorded Yorùbá on the slides apart from the welcome song. The children learn how it sounds from you, and they can ask you to say it again: ${y(4, 'Ẹ jọ̀ọ́, ẹ tún un sọ')} comes in ${cls(4)} for that reason. At home they hear other voices in the weekly games, often with words that you will teach a few days later.</p>

<h2>What we are not sure of</h2>
<p>We made these choices, and teaching will show which of them are wrong. Please tell us what happened in your class, with its number and the number of the slide.</p>
<ul>
<li><b>Greetings for the time of day come in ${f('how')}.</b> One well-known course for adults spends its first five units on greetings. We begin with names and movement, because children can use them at once. Is ${f('how')} too late?</li>
<li><b>The parts of the body fill most of classes 5 to 12.</b> They let the children move and touch. Are there too many words for one part after another?</li>
<li><b>The alphabet comes in ${cls(41)}.</b> The children see written words from the first day. Would the letters help earlier, or would they get in the way?</li>
<li><b>The Yorùbá names of the months are in ${cls(69)}.</b> Do your families use them?</li>
<li><b>Big numbers are in ${cls(79)}.</b> They show how the counting works. Is that a pleasure at eight, or too hard?</li>
<li><b>Some words come only once or twice.</b> You can see which ones under <a href="../find/">Where does it come back?</a> Which of them did the children forget, and miss?</li>
<li><b>Is it how you would say it?</b> There is <a href="../../../speaker-check/">a list of sentences we would like a fluent speaker to check</a>.</li>
<li><b>Would you lend us your voice?</b> There is <a href="../../../recording-list/">a list of the words that still need a recording</a>, with the most useful ones first.</li>
</ul>`; };
