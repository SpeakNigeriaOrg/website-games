// The text of "How the course works". {…} in the text is filled in by teach.mjs, so class numbers stay right when a class changes.
/** what is said, in which class for the first time */
const STEPS = [[7, 'Ìyá ń kọrin.', 'Mother is singing.', 'a person, and what they do'], [17, 'Bàbá ra rédíò.', 'Father bought a radio.', 'one more thing: what he bought'], [19, 'Ìyá ń fọ aṣọ.', 'Mother is washing clothes.', 'both together'], [21, 'Oúnjẹ mi wà nínú abọ́.', 'My food is in the bowl.', 'where it is'], [30, 'Ṣé àdán lè fò?', 'Can the bat fly?', 'what somebody is able to do, as a question'], [34, 'Mo fẹ́ràn ajá, ṣùgbọ́n mi ò fẹ́ràn ejò.', 'I like dogs, but I don’t like snakes.', 'two sentences they know, joined'], [47, 'Mò ń jẹun, nítorí pé ebi ń pa mí.', 'I am eating, because I am hungry.', 'two sentences, and a reason']];
export const WHY = ({ cls, all, W, checked }) => {
  const verbs = (n) => new Set(all.slice(0, n).flatMap((c) => c.words).filter((id) => W[id].k === 'v')).size, y = (n, yo) => { checked(n, `*${yo}*`, 'why.mjs'); return `<b lang="yo">${yo}</b>`; };
  return `<p class="top"><a href="../">The curriculum at a glance</a> <a href="../../guide/">How to teach a live class</a></p>
<h1>How the course works</h1>
<p>The children learn words together with the sentences that use them. When they learn the names of animals, for example, they also learn to say ${y(33, 'Mo fẹ́ràn ajá')}, I like dogs. In this way they can talk to each other from the start, and every week they can say a little more.</p>

<h2>They talk to each other from the first week</h2>
<p>In ${cls(1)} the children learn to say their name. In ${cls(2)} they ask each other: ${y(2, 'Kí ni orúkọ rẹ?')} From then on, almost every class has a slide on which two children talk to each other.</p>
<p>So that they can do this, a new sentence is taught together with its question. When they learn to say ${y(12, 'Mo ní ojú méjì')}, I have two eyes, they learn to ask ${y(12, 'Ojú mélòó lo ní?')}, how many eyes do you have?, on the same day.</p>

<h2>Verbs come early</h2>
<p>The first class teaches ${y(1, 'wá')}, ${y(1, 'jókòó')}, ${y(1, 'dìde')} and ${y(1, 'lọ')}. The children know their names by then, so they can call each other: ${y(1, 'Adé, wá!')} They hear the word, they move, and you can see who has understood.</p>
<p>After eight classes they know ${verbs(8)} verbs. With verbs they can make sentences from the nouns they know: ${y(7, 'Ìyá ń kọrin')}, Mother is singing. Three people and four verbs already make twelve sentences, and in ${cls(7)} the children make them by pulling pictures. The most common verbs, such as ${y(5, 'jẹun')}, eat, come back all year.</p>

<h2>New sentences build on ones they know</h2>
<p>A new kind of sentence adds or changes one thing in a sentence that the children already use. For example:</p>
<table class="steps"><tr><th>Class</th><th>They say</th><th>What is new</th></tr>${STEPS.map(([n, yo, en, what]) => { checked(n, `*${yo}*`, 'why.mjs'); return `<tr><td><a href="../class/?n=${n}">${n}</a></td><td><b lang="yo">${yo}</b><br>${en}</td><td>${what}</td></tr>`; }).join('')}</table>
<p>The other words in a new sentence are ones they know. In ${cls(25)} the children ask each other whether they have a book or a watch. Two classes later the same question has animals in it. They know the question by then, so only the names of the animals are new.</p>

<h2>First they see it, then they find it, then they say it</h2>
<p>Most teaching days go the same way. You say a word and they repeat it. They touch it when they hear it. They pull pictures and watch a sentence change. Only then does one child ask another one. If a child is silent on the last slide, go back one step instead of explaining more.</p>
<p>The next class is usually a game with the same words. A month has four teaching days, three game days and one conversation day. On a conversation day the children use what they have learned, and no new kind of sentence begins.</p>

<h2>Long words are taken apart when the parts are known</h2>
<p>In ${cls(5)} they learn ${y(5, 'ọwọ́')}, hand, and in ${cls(7)} ${y(7, 'ọrùn')}, neck. So in ${cls(9)} you can ask them: the hand has a neck, where is it? ${y(9, 'ọrùn ọwọ́')} is the wrist. The children guess first, and every guess is welcome. The slide shows the letters moving, because sometimes a letter is lost or a tone goes to its neighbour.</p>

<h2>Sentences that work differently from English</h2>
<p>${y(13, 'Ebi ń pa mí')} means “I am hungry”, but the Yorùbá sentence says that hunger does something to me. Do not translate it word by word. In ${cls(13)} the children see hunger, thirst, cold and sleep come to a girl, one after another, and say what each one does to her. You do not need to explain the grammar. In ${cls(67)} they say that they are hot with the same kind of sentence.</p>
<p>The same is true of ${y(55, 'ó')}, which is both he and she, of ${y(57, 'ìwé mi')}, where “my” comes last, and of the three words for colours. Each of these has a class in which pictures show how it works.</p>

<h2>Tone is heard and sung, and never marked wrong</h2>
<p>The marks are always written, and in some places the letters stand higher and lower like notes. The children sing them, and a drum plays them. They are not tested on tone. Children pick up the tune by hearing it often, and a child who is afraid of a wrong tone talks less. When a tone is wrong, say the sentence again yourself, correctly, and go on.</p>

<h2>The children learn the pronunciation from you</h2>
<p>There is no recorded Yorùbá on the slides apart from the welcome song. The children hear every word from you, and they can ask you to say it again: ${y(4, 'Ẹ jọ̀ọ́, ẹ tún un sọ')} comes in ${cls(4)} for that reason. At home they hear other voices in the weekly games, often with words that you will teach a few days later.</p>`; };
