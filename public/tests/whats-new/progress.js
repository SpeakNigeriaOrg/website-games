// What has been done, newest first, and how every lesson page stands. The lab's first page and whats-new/ both read this file.
// tools/progress.mjs --check stops a publish when a lesson page changed and nothing here says so, or when a link here leads nowhere.
// `also` names other pages that the same change touched.
// `at` is when it went online, in Central time. `look` leads to the exact place on the page.
import { media } from '../engine/media.js';
export const CHANGES = [
  { at: '2026-12-27T22:59', page: 'yoruba/in-colour/', also: ['yoruba/creatures/', 'yoruba/doing/', 'yoruba/at-home/', 'yoruba/eating/'], title: 'Colours: a new page', text: 'Three words cover every colour. Pull a cloth along nine pots of dye and watch the word change only twice, because yellow and orange belong to red, and blue, purple and green belong to black. Then ripen a plantain, take a black ram across a river, paint a donkey until it is a zebra, find the red in an egg, keep a white dress away from the palm oil, and solve two riddles. At the end you find the pots without any English.', look: [['The plantain and the ram', 'turn'], ['Dark like a leaf', 'like'], ['Paint the donkey', 'stripe'], ['The red of the egg', 'cook'], ['Two riddles', 'riddles'], ['Find every pot', 'seek']] },
  { at: '2026-12-27T22:32', page: 'yoruba/creatures/', also: ['yoruba/at-home/', 'yoruba/doing/', 'yoruba/counting/', 'yoruba/eating/'], title: 'Animals: a new page', text: 'Many animal names say where the animal lives. Take a dog into the wild, an elephant into the water or a bird to the house, and it turns into another animal while the two words join into its name. Other names say what the animal does: a moth flies into a lamp and puts it out. You can also make a lion roar, drop a cat, wake a lazy boy with a cock, guess who is behind the bush, and work out six names you have never seen.', look: [['The moth', 'job'], ['The lion and the hen', 'say'], ['The falling cat', 'sayings'], ['The riddle', 'alo'], ['Six new names', 'cold']] },
  { at: '2026-12-27T21:48', page: 'yoruba/doing/', also: ['yoruba/at-home/', 'yoruba/eating/', 'yoruba/body/', 'yoruba/actions/'], title: 'Bring, take and give: a new page', text: 'Yorùbá does things verb by verb, in the order in which they happen. A boy takes the shoes, a chair or some books, and then you pull him towards you or send him away: the last verb is the way he goes. Give Father a cap, comb the boy’s hair, and pull the culprit into the picture to see a verb open in the middle. A lorry shows how one small word changes when he leaves and when he arrives. At the end there are six orders without English.', look: [['The bird', 'take'], ['Do it, then give it', 'give'], ['The comb', 'use'], ['Who did it?', 'who'], ['The lorry', 'drive'], ['Verbs with something inside', 'inside'], ['Do what it says', 'orders']] },
  { at: '2026-12-27T21:28', page: 'yoruba/at-home/', also: ['yoruba/body/', 'yoruba/eating/', 'yoruba/greetings/'], title: 'House and home: a new page', text: 'Carry a book around a house with its front wall taken off. On the way the place word begins with s, and when you put the book down the letter turns over into l or n. Bring a visitor to the door, let in a goat that does not say hello, see who lives in six houses, and take Father home. At the end you look for the book in the dark.', look: [['Sit down', 'sit'], ['The goat', 'goat'], ['Is there any water?', 'water'], ['Whose house is it?', 'whose'], ['Lose your hat', 'hat'], ['One dot', 'build'], ['Find the book', 'seek']] },
  { at: '2026-12-27T21:09', page: 'yoruba/eating/', also: ['yoruba/feelings/', 'yoruba/body/', 'yoruba/counting/'], title: 'Food: a new page', text: 'Put yam, water, an orange or an empty plate in front of the boy. The verb changes with what he gets, and then he eats it. In the kitchen you light the fire, keep the pepper out, cover the pot and wait until the rice is cool. A visitor is called to the table, a boy tries to whistle that he is hungry, and at the end there are seven orders to serve.', look: [['In the kitchen', 'cook'], ['Cut the meat', 'cut'], ['The visitor', 'invite'], ['The whistle', 'whistle'], ['What else can you eat?', 'else'], ['Seven orders', 'serve']] },
  { at: '2026-12-27T20:59', page: 'yoruba/counting/', title: 'Numbers: more to do, and a repair', text: 'Sweep two heaps of cowries into one, pull down a branch and find out how many monkeys are watching, and take twenty books off a shelf, or only the twentieth. There is also a rhyme for counting to ten. On a phone the words under the ring ran off the screen. They fit now.', look: [['Sweep up two hundred', 'heap'], ['The monkeys', 'monkey'], ['Twenty books', 'books'], ['The rhyme', 'rhyme']] },
  { at: '2026-12-27T14:47', page: 'yoruba/counting/', also: ['yoruba/numbers/', 'yoruba/family-words/', 'yoruba/to-read/', 'yoruba/body/', 'yoruba/thank-you-2/'], title: 'Numbers: a new page', text: 'Run your finger round a ring of twenty cowries. At fifteen the word turns round and counts back from twenty. Then build the tens out of rings, count the days with today as number one, send a dog to guard two doorways, and turn twenty into forty. All the numbers from 1 to 50 are in a list, and the round ones to 2,000. Also, a lesson page that is opened while a new version is going up no longer falls apart.', look: [['How many?', 'many'], ['Take four off', 'sums'], ['Rings of twenty', 'tens'], ['The dog', 'dog'], ['Count the days', 'days'], ['Which number is it?', 'find']] },
  { at: '2026-12-27T14:27', page: 'yoruba/family-words/', also: ['yoruba/mother-father/', 'yoruba/brother-sister/', 'yoruba/greetings/', 'yoruba/feelings/', 'yoruba/body/'], title: 'Family: a new page', text: 'Yorùbá asks who was born first. Move a light along five children and their names change, put an aunt or uncle together out of three choices, let a bride move in, send the first twin out to look at the world, and find ten people in two families.', look: [['Move the light', 'five'], ['Put somebody together', 'build'], ['A bride moves in', 'moves-in'], ['The twins', 'twins'], ['Who is it?', 'find']] },
  { at: '2026-12-27T14:27', page: 'yoruba/greetings/', also: ['yoruba/how-are-you/', 'yoruba/thank-you-2/', 'yoruba/good-morning/', 'yoruba/body/', 'yoruba/feelings/', 'yoruba/to-read/'], title: 'Greetings: a new page', text: 'Move the sun over a street and greet Grandma, a friend or three people at once. Then see what else Yorùbá greets people for: rain, a load, work, sitting, standing and coming home. At the end there are eight people to greet. Six other lesson pages now lead here.', look: [['Do something to him', 'happens'], ['What are they in the middle of?', 'elders'], ['Slowly and fast', 'join'], ['Wait for the answer', 'answer'], ['Greet them all', 'cold']] },
  { at: '2026-12-27T13:37', page: 'yoruba/to-read/', title: 'To read: a new page about kàwé', text: 'Why does “to read” have a book in it, and when do you leave the book out? Take the book out of a girl’s hands and give her a letter, find the question that belongs to an answer, sort 57 words in four ways, and read eight words you have never been taught.', look: [['What is in her hands', 'hands'], ['Two questions', 'ask'], ['Good work, said apart', 'loose'], ['Sort the words', 'words'], ['Read eight new words', 'cold']] },
  { at: '2026-12-27T13:37', page: 'yoruba/feelings/', title: 'Feelings: a new page', text: 'The boy on the body page has a sister. Put hunger or fear on her, look inside her, turn “fear hits me” round into “I am afraid”, and find out what to say to somebody who is crying.', look: [['Touch a feeling', 'names'], ['Put it on her, then on him', 'visit'], ['Turn the sentence round', 'turn'], ['Dry his tears', 'say']] },
  { at: '2026-12-27T13:37', page: 'yoruba/body/', title: 'Body parts and Feelings lead to each other', text: 'From the boy’s inside you can go to his sister’s, and back again.', look: [['Look inside him', 'feel']] },
  { at: '2026-12-27T11:58', page: 'yoruba/body/', title: 'Body parts: you do what the word says', text: 'You pull, rub or tap in each picture, and what you do is what the word means. When two words make a third, their boards fold together into it.', look: [['The day begins', 'day'], ['Lift with him', 'gbe-made'], ['Put his shoes where the sentence says', 'shoes']] },
  { at: '2026-12-27T11:23', page: 'yoruba/body/', title: 'Body parts: a boy who moves', text: 'He moves each part so that you can see which one it is. Thigh, chest, arm, navel and toe can be touched too, he turns round, and there are close views of his hand and mouth.', look: [['Touch the boy', 'c'], ['Every name on one chart', 'names']] },
  { at: '2026-12-27T11:04', page: 'yoruba/body/', title: 'Body parts: the rest of his day', text: 'Where his shoes are, what goes on inside him and on his face, helping by hand, what carries the body, where it hurts, and the evening with his family.', look: [['Look inside him', 'feel'], ['Help at the hand', 'help'], ['Where it hurts', 'hurt']] },
  { at: '2026-12-26T23:28', page: 'class/', title: 'Class room: carrying the shoes', text: 'A student can carry the shoes to a person, the tap or the tub, by dragging or with two clicks. It still runs only on the computer where we build it.' },
  { at: '2026-12-26T13:36', page: 'yoruba/thank-you-2/', title: 'Thank you: rebuilt around who is speaking', text: 'Saying thank you, greeting people for what they did, giving thanks, what people answer, names and proverbs, and a game at the end.', look: [['Greeting people for what they did', 'part-2'], ['Names', 'names'], ['The game', 'game']] },
  { at: '2026-12-26T08:32', page: 'yoruba/joins-lab/', title: 'Four ways to take a word apart', text: 'Drums for syllables, signboards for separate words, a hinge for words that run together, and a seam for words sewn together long ago.' },
  { at: '2026-12-25T20:00', page: 'yoruba/heads-together/', title: 'Let’s put our heads together', text: 'The old story behind foríkorí as a painted film, and then the word taken apart.' },
];

// The lesson pages in the order I am working through them. state: done (rebuilt; still being improved), now, or small (the first short version).
export const STATES = { now: 'Being built now', done: 'Rebuilt', small: 'First short version' };
export const PAGES = [
  { href: 'yoruba/in-colour/', name: 'Colours', state: 'done', text: 'Three words for all of them, colours that change, stripes, a kitchen and two riddles.' },
  { href: 'yoruba/creatures/', name: 'Animals', state: 'done', text: 'Where they live and what they do, both in their names. Then sayings, a riddle and a story.' },
  { href: 'yoruba/doing/', name: 'Bring, take and give', state: 'done', text: 'Verbs that come one after the other, verbs that open, and six orders.' },
  { href: 'yoruba/at-home/', name: 'House and home', state: 'done', text: 'In, on, under and outside, a visitor, a goat, and whose house it is.' },
  { href: 'yoruba/eating/', name: 'Food', state: 'done', text: 'A table with eight things on it, a kitchen, a visitor, and seven orders.' },
  { href: 'yoruba/counting/', name: 'Numbers', state: 'done', text: 'A ring of twenty cowries, the tens, the days, and a list to 50.' },
  { href: 'yoruba/family-words/', name: 'Family', state: 'done', text: 'Two families, and what you call everybody in them.' },
  { href: 'yoruba/greetings/', name: 'Greetings', state: 'done', text: 'Good morning to good night, and a greeting for whatever somebody is in the middle of.' },
  { href: 'yoruba/to-read/', name: 'To read: kà or kàwé?', state: 'done', text: 'Read, eat, write, wash: many Yorùbá verbs have the usual thing in their hands, and let go of it when you name another.' },
  { href: 'yoruba/feelings/', name: 'Feelings', state: 'done', text: 'One girl’s day: hungry, scared, sad, glad and loved. It leads back and forth to the body page.' },
  { href: 'yoruba/body/', name: 'Body parts', state: 'done', text: 'One boy’s day, from waking to the evening with his family.' },
  { href: 'yoruba/thank-you-2/', name: 'Thank you', state: 'done', text: 'Many ways to thank people, and what they answer.' },
  { href: 'yoruba/heads-together/', name: 'Let’s put our heads together', state: 'done', text: 'One word, its story and its pieces.' },
  { href: 'yoruba/how-are-you/', img: 'yoruba/how-are-you/thumb.jpg', name: 'Meeting somebody new', state: 'small', text: 'Four recorded lines at a door. The new Greetings page covers much more.' },
  { href: 'yoruba/good-morning/', name: 'Morning and night', state: 'small', text: 'Three sentences about morning and night.' },
  { href: 'yoruba/mother-father/', img: 'yoruba/mother-father/tile.jpg', name: 'Mother or father?', state: 'small', text: 'Two parents and a new cap. The new Family page covers much more.' },
  { href: 'yoruba/brother-sister/', name: 'Brother or sister?', state: 'small', text: 'Four children in the order they were born.' },
  { href: 'yoruba/numbers/', img: 'yoruba/numbers/tile.jpg', name: 'Counting', state: 'small', text: 'Six eggs and two turkeys.' },
  { href: 'yoruba/food/', name: 'Food and eat', state: 'small', text: 'Six dishes and one eater.' },
  { href: 'yoruba/home/', name: 'House, door, water', state: 'small', text: 'Ten things in a house. The new House and home page covers much more.' },
  { href: 'yoruba/actions/', img: 'yoruba/actions/tile.jpg', name: 'Come, go, sit and eat', state: 'small', text: 'Touch a word and the boy does it. The new page about bringing and giving goes much further.' },
  { href: 'yoruba/animals/', img: 'yoruba/animals/tile.jpg', name: 'Animals', state: 'small', text: 'Four animals at a yard wall.' },
  { href: 'yoruba/colours/', img: 'yoruba/colours/tile.jpg', name: 'Colours', state: 'small', text: 'A zebra and four tins.' },
];

// ---- drawing it. root: the way from the page that shows it to the lab's folder ('' or '../')
const make = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
const pic = (p, root) => { const i = make('img'); i.alt = ''; i.loading = 'lazy'; i.src = media(root + (p?.img ?? (p?.href ? p.href + 'thumb.jpg' : 'art/hero_landing.png'))); i.onerror = () => { i.onerror = null; i.src = media(root + 'art/hero_landing.png'); }; return i; };
const day = (at) => new Date(at.slice(0, 10) + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
export const lastOf = (href) => CHANGES.find((c) => c.page === href)?.at;
// what this browser had seen before today's visit; a visit is over after three hours away
export function seenBefore() {
  try {
    const now = Date.now(), v = JSON.parse(localStorage.getItem('lab-visits') || 'null') ?? { seen: '', at: now, first: true }, fresh = !v.first && now - v.at > 3 * 36e5;
    const before = fresh ? v.top : v.seen; localStorage.setItem('lab-visits', JSON.stringify({ seen: before, top: CHANGES[0].at, at: now })); return before;
  } catch { return ''; }
}
export function changes(box, { root = '', most = Infinity, seen = '' } = {}) {
  for (const c of CHANGES.slice(0, most)) {
    const li = make('li', 'change'), d = make('div'), h = make('h3'), a = make('a', '', c.title), when = make('p', 'when', day(c.at)), page = PAGES.find((p) => p.href === c.page);
    a.href = root + c.page; h.append(a); if (seen && c.at > seen) when.append(make('span', 'newto', 'New to you'));
    d.append(when, h, make('p', '', c.text));
    if (c.look) { const l = make('p', 'look'); for (const [name, id] of c.look) { const x = make('a', '', name); x.href = root + c.page + '#' + id; l.append(x); } d.append(l); }
    li.append(pic(page ?? { href: c.page }, root), d); box.append(li);
  }
}
export function pages(box, { root = '' } = {}) {
  for (const p of PAGES) {
    const li = make('li'), a = make(p.href ? 'a' : 'div', 'standing ' + p.state), d = make('div'), at = p.href && lastOf(p.href); if (p.href) a.href = root + p.href;
    d.append(make('span', 'state', STATES[p.state]), make('b', '', p.name), make('span', 'say', p.text)); if (at) d.append(make('span', 'last', 'Last changed ' + day(at)));
    a.append(pic(p, root), d); li.append(a); box.append(li);
  }
}
