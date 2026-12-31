// Writes words.json, index.html and wall.js. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, or in plan/prototypes/body-words.md, which says where
// each form was copied from. All the prose of the page is in this file.
//   node dev/games/yoruba/body/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/body/build.mjs --check    changes nothing; fails if anything is out of date
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { choose } from '../../engine/recording.js';
import { kit, nfc, write } from '../looks/page_kit.mjs';
const { SAY, K, X, k, s, sent, line, row, made, learn, yo, prose, moments, grown, grows, tells, block, known } = kit('body-words.md');
const at = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8')), kitList = read('content.json').words, byId = new Map(kitList.map((w) => [w.id, w])), standins = read('standins.json');

// ---- the wall: the parts of the boy
const WORDS = { // name on this page: [id in the kit, English on this page]
  head: ['ori_head', 'head'], shoulder: ['ejika_shoulder', 'shoulder'], hand: ['owo_hand', 'hand'], belly: ['ikun_stomach', 'belly'], knee: ['orunkun_knee', 'knee'], foot: ['ese_leg', 'foot, leg'],
  hair: ['irun_hair', 'hair'], eye: ['oju_eye', 'eye'], ear: ['eti_ear', 'ear'], nose: ['imu_nose', 'nose'], mouth: ['enu_mouth', 'mouth'], neck: ['orun_neck', 'neck'],
  finger: ['ika_owo_finger', 'finger'], palm: ['atelewo_palm', 'palm'], chest: ['aya_chest', 'chest'], back: ['eyin_back', 'back'],
  tooth: ['eyin_tooth', 'tooth'], lip: ['ete_lip', 'lip'], nail: ['eekanna_nail', 'nail'], thigh: ['itan_thigh', 'thigh'], navel: ['idodo_navel', 'navel'], body: ['ara_body', 'body']
};
const words = {};
for (const [n, [id, en]] of Object.entries(WORDS)) {
  const w = byId.get(id), r = choose(id, 'hear', kitList, standins); assert(w && r && !r.standIn, `${id}: no recording of its own`);
  assert(fs.existsSync(at('../../content/' + w.audio)), w.audio); for (const p of en.split(', ')) assert(w.gloss.includes(p), `${id}: the kit says "${w.gloss}", not "${p}"`);
  words[n] = { id, display: w.display, en, audio: '../../content/' + w.audio, seconds: w.durationS }; learn(w.display);
}
const W = (n, en) => ({ yo: learn(words[n].display), en: en ?? words[n].en.split(', ')[0], say: K(words[n].id) }), as = (w, en) => ({ ...w, en });
const mi = k('mi_my', 'my'), me = s('mí', 'me'), going = k('n_is', 'now'), at_ = k('ni_at', 'at'), to_ = k('si_toward', 'to'), use = k('fi_to_use_something_to_do_something_else', 'use'), carry = k('gbe_put', 'carry'), meet = k('ko_meet', 'touch'), a_ = s('a', 'one that'), i_ = s('ì', '');
const face = W('eye', 'face'), body = W('body'), day = k('ojo_day', 'day'), inside = s('inú', 'inside');

// ---- 2. put your hand on your head
const TOUCH = Object.fromEntries([['head', sent('6bb825ad', 'Put your hand on your head.', ['put', 'hand', 'to', 'head'])], ...['ear', 'nose', 'shoulder', 'chest', 'belly', 'knee'].map((n) => [n, row(`Put your hand on your ${n}.`, as(use, 'put'), W('hand'), to_, W(n))])]);
const PLAY = ['nose', 'knee', 'ear', 'belly', 'shoulder', 'chest', 'head'];

// ---- 3. where it hurts
const pain = (n, en) => row(en, W(n), mi, going, s('dùn', 'hurts'), me);
const HURT = {
  head: line('Orí ń fọ́ mi', 'I have a headache.', W('head'), going, 'breaks', { yo: 'mi', en: 'me' }), knee: sent('b4b933f9', 'My knee hurts.', ['knee', 'my', 'now', 'hurts', 'me']), belly: line('Inú ń run mí', 'I have a stomach ache.', inside, going, 'crushes', me),
  foot: pain('foot', 'My foot hurts.'), hand: pain('hand', 'My hand hurts.'), shoulder: pain('shoulder', 'My shoulder hurts.'), ear: pain('ear', 'My ear hurts.'), tooth: pain('tooth', 'My tooth hurts.'), neck: pain('neck', 'My neck hurts.'), back: pain('back', 'My back hurts.')
};

// ---- 4. looking for his shoes: every place he looks has something in it
const SHOES = {
  table: { ...sent('8eeb00ae', 'My book is on the table.', ['book', 'my', 'is', 'at the head', 'table']), p: ['No shoes, only his book. It is {lórí tábìlì}, “at the head of the table”.'] },
  plate: { ...sent('51f55bc5', 'The cup is beside the plate.', ['cup', 'the', 'is', 'at the side', 'plate']), p: ['His cup is still here. It is {lẹ́gbẹ̀ẹ́ àwo}, “at the side of the plate”.'] },
  door: { ...sent('0697afee', 'The broom is behind the door.', ['broom', 'the', 'is', 'at the back', 'door']), p: ['Only the broom. It is {lẹ́yìn ilẹ̀kùn}, “at the back of the door”.'] },
  bed: { ...sent('95c7c037', 'My shoes are under the bed.', ['shoes', 'my', 'is', 'at', 'bottom', 'bed']), p: ['Here they are! {ìsàlẹ̀}, “the bottom”, is one of the few place words with no part of the body in it.'] }
};
// the same four places, for his shoes. Each sentence is the recorded one about the shoes with the place out of another recorded sentence; what is recorded of it as a word can be heard
const heard = { bàtà: 'bata_shoe', lórí: 'lori_atop', tábìlì: 'tabili_table', àwo: 'awo_plate', ibùsùn: 'ibusun_bed' }, mine = SHOES.bed.words.slice(0, 3), voiced = (w) => { const id = heard[nfc(w.yo).toLowerCase()]; return id ? { ...w, say: K(id) } : w; };
const FIND = Object.fromEntries([['door', 'My shoes are behind the door.', 'behind the door'], ['table', 'My shoes are on the table.', 'on the table'], ['bed', 'My shoes are under the bed.', 'under the bed'], ['plate', 'My shoes are beside the plate.', 'beside the plate']].map(([key, en, says]) => { const place = SHOES[key].words.slice(3); return [key, { en, says, place: place.map((w) => w.yo).join(' '), words: [...mine, ...place].map(voiced), ...(key === 'bed' ? { say: SHOES.bed.say, words: [...mine, ...place] } : {}) }]; }));

// ---- 5. the land: touch a place, and see which part of the body it is named by
const LAND = {
  door: { ...line('ẹnu ọ̀nà', 'The doorway', W('mouth'), 'way'), p: ['{ẹnu ọ̀nà} is the doorway: the mouth of the way in.'] }, road: { ...line('ojú ọ̀nà', 'The road', face, 'way'), p: ['{ojú ọ̀nà} is the road, the part that you walk and drive on. It is the face of the way.'] },
  sky: { ...line('ojú ọ̀run', 'The sky', face, 'heaven'), p: ['{ojú ọ̀run} is the sky: the face of heaven.'] },
  river: { ...made(row('The ear of the river.', W('ear'), s('odò', 'river')), 'etídò', 'the riverside'), p: ['English gives a river a mouth. Yorùbá gives it an ear: {etídò} is the riverside.'] },
  sea: { ...made(row('The ear of the sea.', W('ear'), s('òkun', 'sea')), 'etíkun', 'the seaside'), p: ['The sea has an ear too. {etíkun} is the seaside. And a part of Lagos is called {Etí-Ọ̀sà}, “the edge of the lagoon”.'] }
};

// ---- pictures in which the reader does what the words say. Each one stands by itself with its words under it: nothing waits behind a tab
const again = 'Touch it to do it again';
const M = {
  hands: [
    { t: 'Hands up', pic: 'raise', act: 'Pull his hand up', undo: again, row: sent('ed5dea1a', 'The child raised his hand.', ['child', 'the', 'lift', 'hand', 'his', 'up']), p: ['{gbé} is “to lift” or “to carry”. You will meet it again in part 8. {rẹ̀} is “his” or “her”.'] },
    { t: 'Turn left', pic: 'left', act: 'Send him to the left', undo: 'Touch him to do it again', row: sent('277d2fbe', 'Please, turn left.', ['please', 'turn', 'to', 'side', 'left']), p: ['{apá òsì} is the left side. {apá} is the word for “arm”, so you can also read it as “the left arm”.'] }
  ],
  care: [
    { t: 'Teeth', pic: 'brush', act: 'Bring the brush to his teeth', undo: again, row: sent('465d0445', 'We must brush our teeth twice a day.', ['we', 'must', 'always', 'wash', 'teeth', 'our', 'twice', 'every day']), p: ['In Yorùbá you wash your teeth, {fọ}, just as you wash your feet.'] },
    { t: 'Hair', pic: 'combing', act: 'Pull the comb through his hair', undo: again, row: sent('9e5a34da', 'I combed my hair with a comb.', ['I', 'use', 'comb', 'to comb', 'hair', 'my']), p: ['{òòyà} is the comb, and {ya} is what you do with it.'] },
    { t: 'Feet', pic: 'feet', act: 'Put his feet into the water', undo: again, row: sent('83408788', 'I washed the soles of my feet after playing.', ['I', 'wash', 'soles', 'my', 'after', 'playing']), p: ['{àtẹ́lẹsẹ̀} is the sole, and {àtẹ́lẹwọ́} is the palm. Listen for {ẹsẹ̀}, “foot”, and {ọwọ́}, “hand”, at the end.'] }
  ],
  well: [{ t: 'Well again', pic: 'healthy', act: 'Help him up', undo: 'Touch him to do it again', row: sent('d2447a76', 'I am feeling well.', ['body', 'my', 'is fit', 'well']), p: ['He says that his body is fit. If you are not well, you put {ò}, “not”, in the middle: {Ara mi ò yá.}'] }],
  way: [{ t: 'On the table', pic: 'book', act: 'Take the book to the table', undo: 'Touch the book to do it again', row: sent('8028d52a', 'He put the book on the table.', ['he', 'carry', 'book', 'the', 'to the head of', 'table']), then: sent('ee6f2df5', 'The book is on the table.', ['book', 'the', 'is', 'at the head of', 'table']), p: ['On its way the word is {sórí}, from {sí}, “to”. When the book lies there it is {lórí}, from {ní}, “at”.'] }],
  on: [
    { t: 'On the road', pic: 'fall', act: 'Let him run home with the water', undo: 'Touch him to see it again', row: sent('b310d1cb', 'The child fell on the road.', ['child', 'the', 'fell', 'at the face of', 'road']), p: ['{lójú} is “at the face”. The face of a road is the part that you walk on.'] },
    { t: 'On the wall', pic: 'hang', act: 'Hang up the picture', undo: again, row: line('àwòrán náà wà lára ògiri', 'The picture is on the wall.', k('aworan_picture', 'picture'), 'the', 'is', 'at the body of', 'wall'), p: ['{lára} is “at the body”. A wall has no top that you can put a picture on, but it has a body.'] }
  ],
  day: [
    { t: 'Dawn', pic: 'dawn', blank: 1, act: 'Wipe the night off its face', undo: 'Touch it, and it is night again', row: made(row('The face is clear.', face, k('mo_clean', 'clear')), 'ojúmọ́', 'dawn, day'), p: ['{mọ́} is “to be clean”. You can say it of a room: [[Yàrá mi mọ́ gan-an.|ex:0625c53f]] “My room is very clean.” At dawn it is the face of the day that is clean.'] },
    { t: 'The weather', pic: 'weather', act: 'Pull the cloud over the sun', undo: 'Pull the cloud away again', row: row('The weather', face, day), p: ['{ojú ọjọ́}, “the face of the day”, is the weather. In the morning you look at that face and you know what to wear.'] },
    { t: 'The sky', pic: 'sky', act: 'Take the bird up into the sky', undo: 'Touch the bird to do it again', row: sent('67699348', 'The bird flew up into the sky.', ['bird', 'the', 'fly', 'up', 'go', 'to', 'face', 'heaven']), p: ['{ọ̀run} is “heaven”, and what we see of it is its face. So {ojú ọ̀run} is the sky.'] },
    { t: 'Evening', pic: 'dusk', blank: 1, act: 'Let the sun down', undo: 'Touch the sun to bring it back', row: made(row('The face grows soft.', face, k('ro_soft', 'soft')), 'ojúrọ̀', 'evening'), p: ['{rọ̀} is “to be soft”. Rice gets soft in the pot, and in the evening the face of the sky does: the light is not so hard any more.'] }
  ],
  help: [
    { t: 'At the hand', pic: 'hand', act: 'Bring Mother to help him', undo: 'Touch Mother to do it again', row: sent('c7257e12', 'Please help me.', ['please', 'help', 'me', 'at the hand']), p: ['The basin is too heavy for two hands. When somebody helps you, they help you at the hand.'] },
    { t: 'At the mouth', pic: 'mouth', act: 'Put Uncle on the chair', undo: 'Touch Uncle to do it again', row: sent('6d063874', 'His behaviour surprised me.', ['behaviour', 'his', 'open', 'me', 'at the mouth']), p: ['Uncle is dancing on a chair. In English your jaw drops. In Yorùbá he opens you at the mouth.'] },
    { t: 'At the ear', pic: 'ear', act: 'Take the old photograph to Grandma', undo: 'Touch the photograph to do it again', row: sent('cb94dd0b', 'This picture reminds me of my childhood.', ['picture', 'this', 'remind', 'me', 'at the ear', 'time', 'childhood', 'my']), p: ['Grandma sees herself as a girl. What reminds you of something reminds you at the ear.'] },
    { t: 'On the head', pic: 'pat', act: 'Take the hand off his head', undo: again, row: sent('18acb36c', 'Don’t touch my head.', ['don’t', 'do', 'touch', 'me', 'at', 'head']), p: ['The word order is “Don’t touch me on the head”: first me, then my head.'] }
  ],
  use: [
    { t: 'Touch', pic: 'food', act: 'Pull his hand away from the food', undo: again, row: sent('e0f62829', 'Don’t touch the food.', ['don’t', 'use hand', 'touch', 'food', 'the']), p: ['{fọwọ́} is {fi}, “use”, and {ọwọ́}, “hand”. So you say “Don’t use a hand to touch the food”.'] },
    { t: 'Kiss', pic: 'kiss', act: 'Bring the child to his mother', undo: 'Touch him to do it again', row: line('ọmọ náà fẹnukò ìyá rẹ̀', 'The child kissed his mother.', 'child', 'the', 'kiss', k('iya_mother', 'mother'), 'his'), p: ['{fẹnukò} is made in the same way: use the mouth to touch.'] }
  ],
  meet: [
    { t: 'Face to face', pic: 'faces', act: 'Bring his sister to him', undo: 'Touch his sister to do it again', row: made(row('Face touches face.', face, meet, face), 'ojúkojú', 'face to face'), p: ['You are in the same room and not on the phone. That is {ojúkojú}.'] },
    { t: 'Heads together', pic: 'heads', act: 'Put the two heads together', undo: 'Touch his sister to do it again', row: made(row('Use a head to touch a head.', use, W('head'), meet, W('head')), 'foríkorí', 'to think it over together'), p: ['When you put your heads together in English, you think about a problem. {foríkorí} is the same.'] },
    { t: 'Hands together', pic: 'hands', act: 'Bring his sister to the basin', undo: 'Touch his sister to do it again', row: made(row('Tie hand and hand together.', i_, use, W('hand'), s('so', 'tie'), W('hand'), s('pọ̀', 'together')), 'ìfọwọ́sowọ́pọ̀', 'working together'), p: ['{ìfọwọ́sowọ́pọ̀} looks long, but you know most of it already. {ọwọ́} is in it twice.'] },
    { t: 'Heart on somebody', pic: 'heart', act: 'Carry his heart to Grandma', undo: 'Touch the heart to do it again', row: made(row('Carry the heart and rest it on somebody.', carry, s('ọkàn', 'heart'), s('lé', 'upon')), 'gbọ́kàn lé', 'to trust somebody'), p: ['English does not have this one. If you trust somebody, you carry your heart to them and leave it there.'] }
  ],
  carry: [
    { t: 'Carry dishes', pic: 'serve', act: 'Give him the dishes', undo: again, row: made(row('One that carries dishes.', a_, as(carry, 'carries'), k('awo_plate', 'dishes')), 'agbáwo', 'a waiter, a waitress'), p: ['Somebody who carries dishes is {agbáwo}, a waiter.'] },
    { t: 'Carry the body', pic: 'strong', act: 'Lift him up', undo: 'Touch him to do it again', row: made(row('What carries the body.', as(a_, 'what'), as(carry, 'carries'), body), 'agbára', 'strength, power'), p: ['And what carries your body? Your strength, {agbára}. It is also the word for electric power, and for the power of a government.'] }
  ],
  lift: [
    { t: 'A step', pic: 'step', act: 'Lift his foot', undo: 'Touch his foot to do it again', row: made(row('Lifting the foot.', i_, as(carry, 'lift'), W('foot')), 'ìgbésẹ̀', 'a step'), p: ['You lift one foot and put it down again: that is a step.'] },
    { t: 'Off we go', pic: 'rise', act: 'Lift him off the mat', undo: 'Touch him to do it again', row: made(row('Lift the body.', as(carry, 'lift'), body), 'gbéra', 'to set off'), p: ['You lift your body off the mat and go. A plane does this too when it takes off.'] },
    { t: 'Too high', pic: 'proud', act: 'Lift him higher', undo: 'Touch him to do it again', row: made(row('Carrying the body high.', i_, carry, body, s('ga', 'high')), 'ìgbéraga', 'pride, arrogance'), p: ['In English a proud person looks down on others. Here he carries his body higher than theirs.'] }
  ],
  self: [{ t: 'Clap', pic: 'clap', act: 'Bring his hands together', undo: again, row: line('pàtẹ́wọ́ fún ara yín', 'Clap for yourselves!', k('patewo_clap', 'clap'), k('fun_give', 'for'), body, 'your'), p: ['{ara yín} is “your body”, and that is how you say “yourselves”. {pàtẹ́wọ́} has {ọwọ́} at its end, because you clap with your hands.'] }],
  luck: [{ t: 'Congratulations', pic: 'prize', act: 'Give him the prize', undo: again, row: sent('d8291a6b', 'Congratulations!', ['greetings', 'a good head']), p: ['{oríire} is good luck: {orí}, “head”, and {ire}, “good”. So you greet him for his good head.'] }]
};

// ---- words that grow out of older ones: [the new word, its original words, which old letter each new letter was, what to notice, where a tone went]
const eye = as(W('eye'), 'eye'), head = W('head'), ear = W('ear'), hand = W('hand'), use_ = use;
const HISTORY = {
  eyinju: grown(s('ẹyinjú', 'eyeball'), [s('ẹyin', 'egg'), eye], [0, 1, 2, 3, 5, 6], 'The eyeball is “the egg of the eye”.'),
  omoleti: grown(s('ọmọlétí', 'eardrum'), [s('ọmọ', 'child'), at_, ear], [0, 1, 2, 3, 5, 6, 7], 'The eardrum is “the child in the ear”.', { 4: 4 }),
  agbari: grown(s('agbárí', 'skull'), [s('igbá', 'calabash'), head], [0, 1, 2, 3, 5, 6], 'The skull is “the calabash of the head”. A calabash is a round, hard gourd that is used as a bowl.'),
  irungbon: grown(s('irùngbọ̀n', 'beard'), [W('hair'), s('àgbọ̀n', 'chin')], [0, 1, 2, 3, 5, 6, 7, 8], 'The beard is “the hair of the chin”.', { 2: 4 }),
  lori: grown(k('lori_atop', 'on'), [at_, head], [0, 2, 3, 4], '{orí} is your head, and it is also the top of a thing.', { 1: 1 }),
  leyin: grown(s('lẹ́yìn', 'behind'), [at_, W('back')], [0, 2, 3, 4, 5], '{ẹ̀yìn} is your back, and the back of a door or a house.', { 1: 1 }),
  ninu: grown(k('ninu_inside', 'in'), [at_, inside], [0, 1, 3, 4], '{inú} is your inside. A room, a cup and a box have one too.'),
  niwaju: grown(s('níwájú', 'in front of'), [at_, s('iwájú', 'front')], [0, 1, 3, 4, 5, 6], 'At the end of {iwájú} you can see {ojú}, “face”. Your front is where your face is.'),
  ranti: grown(k('ranti_remember', 'remember'), [k('ran_send', 'remind'), ear], [0, 1, 2, 4, 5], 'To remember is “to remind the ear”.'),
  ojulumo: grown(s('ojúlùmọ̀', 'somebody you know'), [face, s('ní', 'have'), i_, k('mo_know', 'know')], [0, 1, 2, 3, 5, 6, 7], 'You know this person’s face.'),
  gbajumo: grown(s('gbajúmọ̀', 'famous person'), [k('gba_to_take', 'receive'), face, k('mo_know', 'know')], [0, 1, 2, 4, 5, 6, 7], 'Everybody knows this person’s face.'),
  ilera: grown(s('ìlera', 'health'), [i_, s('le', 'be firm'), body], [0, 1, 2, 4, 5], 'If your body is firm, you are healthy.'),
  oriire: grown(s('oríire', 'good luck'), [head, s('ire', 'good')], [0, 1, 2, 3, 4, 5], 'If your head is good, you are lucky.'),
  orikadun: grown(s('oríkádún', 'birthday'), [head, s('ká', 'overcome'), k('odun_year', 'year')], [0, 1, 2, 3, 4, 6, 7, 8], 'Your head has come through another year.')
};

const SAYING = Object.fromEntries(Object.entries({ child: ['Ọ̀rọ̀ lọmọ etí ńjẹ.', 'Words are what the child of the ear eats.'], elder: ['Inú burúkú làgbà ńní, àgbà kì í ní ojú burúkú.', 'An elder may have a bad inside, but an elder does not have a bad face.'], ear: ['Etí, gbọ́ èkejì kí o tó dájọ́.', 'Ear, hear the other side before you judge.'] }).map(([key, [t, en]]) => { s(t.replace(/ /g, ' '), ''); return [key, [t, en]]; }));
const PROVERB = 'Bí ojúmọ́ mọ́ lékèélékèé a yalé ẹlẹ́fun, agbe a yalé aláró, àlùkò a yalé olósùn.'; s(PROVERB, '');
const CLAUSE = PROVERB.replace(/^Bí ojúmọ́ mọ́ /, '').replace('.', '').split(', '), BIRDS = [['lékèélékèé', 'cattle egret', '#f4efe2', 'chalk', '#f4efe2'], ['agbe', 'blue touraco', '#2f5f9c', 'indigo', '#1f3170'], ['àlùkò', 'purple bird', '#7c3a5e', 'camwood', '#9c3a22']].map(([y, en, col, sells, sold], i) => { y = nfc(y); assert(nfc(CLAUSE[i]).startsWith(y + ' a yalé '), CLAUSE[i]); return { yo: y, en, col, sells, sold, clause: CLAUSE[i], says: `The ${en} goes to the house of the ${sells} seller.` }; });

// ---- every part, with its English. A string is a word of the wall's list above; the others are out of the sources file and have no recording yet
const N = (y, en, note) => ({ ...s(y, en), note });
const LIST = [
  ['The head and the face', 'head', 'hair', 'eye', N('ìpéǹpéjú', 'eyebrow'), 'ear', 'nose', N('ẹ̀rẹ̀kẹ́', 'cheek'), 'mouth', 'lip', 'tooth', N('ahọ́n', 'tongue'), N('àgbọ̀n', 'chin'), N('irùngbọ̀n', 'beard')],
  ['From the neck to the waist', 'neck', N('ọ̀fun', 'throat'), 'shoulder', 'chest', 'back', 'belly', 'navel', N('ìbàdí', 'waist, hip')],
  ['The arm and the hand', N('apá', 'arm'), N('ìgúnpá', 'elbow', 'the point of the arm'), N('ọrùn ọwọ́', 'wrist', 'the neck of the hand'), 'hand', 'palm', 'finger', 'nail'],
  ['The leg and the foot', 'foot', 'thigh', 'knee', N('ojúgun', 'shin', 'the face of the bone'), N('gìgísẹ̀', 'heel'), { yo: k('atelese_sole', '').yo, en: 'sole' }, N('ìkasẹ̀', 'toe', 'the finger of the foot')],
  ['The whole body, and inside it', 'body', N('awọ', 'skin'), N('eegun', 'bone'), N('ẹ̀jẹ̀', 'blood'), N('ọkàn', 'heart'), N('ọpọlọ', 'brain'), N('agbárí', 'skull'), N('ẹyinjú', 'eyeball'), N('ọmọlétí', 'eardrum')],
  ['Left and right', N('ọwọ́ ọ̀tún', 'right hand'), N('ọwọ́ òsì', 'left hand'), N('ọwọ́ àlàáfíà', 'left hand', 'the hand of peace')]
];
const item = (x) => { const w = typeof x === 'string' ? words[x] : x; return typeof x === 'string' ? `<li><a lang="yo" data-k="${x}" href="${w.audio}">${w.display}</a> <span>${w.en}</span></li>` : `<li><b lang="yo">${w.yo}</b> <span>${w.en}${w.note ? `<i>${w.note}</i>` : ''}</span></li>`; };
const list = `<div class="names">
${LIST.map(([h, ...l]) => `<div><h3>${h}</h3><ul>\n${l.map(item).join('\n')}\n</ul></div>`).join('\n')}
</div>`;
const look = (n) => `<div class="look" data-scene="${n}"></div>`, cards = (key) => `<div class="cards${M[key].length === 3 ? ' three' : ''}">${M[key].map((m, i) => `<div class="one">${moments(`${key}-${i}`, [m])}</div>`).join('\n')}</div>`;
const table = (head_, rows) => `<div class="names pairs${rows[0].length === 3 ? ' three' : ''}"><table>${head_ ? `<thead><tr>${head_.map((h) => `<th>${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${prose(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, para = (...l) => `<div class="answer">${l.map((t) => `<p>${prose(t)}</p>`).join('\n')}</div>`;
const verse = (key) => `<p class="verse"><span lang="yo">${nfc(SAYING[key][0])}</span> ${SAYING[key][1]}</p>`, told = (id, L) => look(id) + tells(id + '-tells', Object.entries(L).map(([key, { p, ...r }]) => ({ key, rows: [r], p }))), nojs = (L) => `<ul class="nojs answer">${Object.values(L).map((r) => `<li>${yo(r.words.map((w) => w.yo).join(' '))}: ${r.en}</li>`).join('')}</ul>`;

const PAGE = [
  { part: 1, h: 'One word for two parts', p: ['If you hurt your foot in English, nobody thinks of your knee. In Yorùbá, {ẹsẹ̀} is the foot and the whole leg as well. {ojú} is an eye, and it is the whole face too. Which one somebody means, you know from the rest of the sentence.'] },
  { id: 'chart', at: [look('chart')], after: ['Touch a name to hear it. The black ones are not recorded yet. <a href="#names">All the names are in the list at the end.</a>'] },
  { id: 'finger', h: 'The finger of the foot', before: ['For English a toe is a toe. For Yorùbá it is a finger too, and you say whose finger it is. Other small parts get their names in the same way:'], at: [table(['Yorùbá', 'Word by word', 'English'], [['[[ìka ọwọ́|kit:ika_owo_finger]]', 'finger of the hand', 'finger'], ['{ìkasẹ̀}', 'finger of the foot', 'toe'], ['{ọrùn ọwọ́}', 'neck of the hand', 'wrist'], ['{ihò imú}', 'hole of the nose', 'nostril'], ['[[ihò etí|kit:iho_eti_ear_canal]]', 'hole of the ear', 'ear canal']])] },
  { id: 'egg', h: 'The egg of the eye', before: ['English sees a ball in your eye and a drum in your ear: eyeball, eardrum. What does Yorùbá see there?'], at: [grows(HISTORY, 'eyinju', 'omoleti', 'agbari', 'irungbon')] },
  { id: 'child', before: ['What does the child in the ear live on? A proverb has the answer:'], verse: SAYING.child, after: ['People say it about somebody who behaves badly and has to listen to a scolding.'] },

  { part: 2, h: 'Put your hand on your head', p: ['Children who sing “Head, shoulders, knees and toes” learn the words by touching. You can do that too. Touch a part of him, and his hand goes there.'] },
  { id: 'touch', at: [look('touch'), nojs(TOUCH)], after: ['{Fi ọwọ́ sí orí} says only “put hand to head”. English asks whose hand and whose head. Yorùbá can leave that out, because everybody knows.'] },
  { id: 'play', h: 'Now without the English', before: ['This time you read the sentence first. Where does his hand go? Touch the place on him, and put your own hand there too.'], at: [look('play'), '<div class="answer find"><p id="play-says" aria-live="polite"></p><button type="button" id="play-next" hidden>Another one</button></div>'] },
  { id: 'side', h: 'Hands up, turn left', before: ['In English something can be “on your right hand”, and then the hand is a side. In Yorùbá the arm can be a side: {apá} is “arm” and “side”.'], at: [cards('hands')], after: ['{òsì}, “left”, sounds close to {òṣì}, a word for poverty. So people often call the left hand {ọwọ́ àlàáfíà}, “the hand of peace”. The right hand is {ọwọ́ ọ̀tún}.'] },
  { id: 'care', h: 'Clean and combed', before: ['Your hands do some things for your own body every day.'], at: [cards('care')] },

  { part: 3, h: 'My head is breaking me', p: ['When you have a bad headache, you can say in English that your head is killing you. Then you talk as if your head were doing it to you. In Yorùbá this is the usual way to say that something hurts.'] },
  { id: 'hurt', before: ['Touch the place that hurts, and he will tell you.'], at: [look('hurt'), nojs(HURT)], after: ['The head and the stomach have their own verbs. For the other parts you can use {dùn}, “to hurt”:'], more: [table(null, [['{Orí ń fọ́ mi.}<br>I have a headache.', 'Head is breaking me.'], ['{Inú ń run mí.}<br>I have a stomach ache.', 'Inside is crushing me.'], ['[[Orúnkún mi ń dùn mí.|ex:b4b933f9]]<br>My knee hurts.', 'My knee is hurting me.']]), para('You may know another {dùn}, the one that says that an orange is sweet. It sounds the same, but it is a different word.')] },
  { id: 'ill', h: 'What is the matter?', before: ['Sometimes you see that somebody is not well, but not why. Then you ask what is doing it to them. {ṣe} is “to do”, and it comes back in the answer:'], at: [table(null, [['{Kí ló ń ṣe ẹ́?}<br>What is the matter with you?', 'What is doing you?'], ['{Ikọ́ ń ṣe mí.}<br>I have a cough.', 'Cough is doing me.'], ['{Ibà ń ṣe mí.}<br>I have a fever.', 'Fever is doing me.']])], after: ['To somebody who is in pain you say [[pẹ̀lẹ́|kit:pele_sorry]]. <a href="../feelings/#sorry">Yorùbá has two kinds of “sorry”, and this is the kind one.</a> And if it does not get better: [[Mo lọ sí ilé ìwòsàn láti gba oògùn.|ex:0005b2fd]] “I went to the hospital to get medicine.”'] },
  { id: 'well', h: 'Well again', before: ['One part can hurt, but when you are well, all of you is well. So now the word is {ara}, “body”.'], at: [cards('well')] },

  { part: 4, h: 'The back of the door', p: ['You can still see the side in “beside”, and the head in “ahead”. English once made these words out of parts of the body. Yorùbá has done it with most of its words for where things are.', 'He cannot find his shoes. Help him look.'] },
  { id: 'shoes', at: [told('shoes', SHOES)] },
  { id: 'place-made', h: 'At the head, at the back', before: ['The small word {ní} is “at”. In these words it has grown together with the word after it.'], at: [grows(HISTORY, 'lori', 'leyin', 'ninu', 'niwaju')], after: ['{lẹ́yìn} is also “after”. What comes after something is at its back: [[A rí òṣùmàrè ní òfuurufú lẹ́yìn òjò.|ex:88e8cd1e]] “We saw a rainbow in the sky after the rain.”'] },
  { id: 'find', h: 'Now without the English', before: ['He has written down where his shoes are. Read it, and put them there.'], at: ['<div class="look" data-scene="find"></div><div class="answer find"><p id="find-says" aria-live="polite"></p><button type="button" id="find-next" hidden>Another sentence</button></div>', nojs(FIND)] },
  { id: 'there', h: 'On and onto', before: ['English can say “onto” while something is still on its way, and “on” when it has arrived. But often it says “on” for both: you put the book on the table, and it is on the table. Yorùbá keeps them apart, and you hear it in the first letter.'], at: [cards('way')], after: ['<a href="../at-home/">Carry a book through a whole house, and hear the first letter change.</a>'] },
  { id: 'on', h: 'On the road, on the wall', before: ['A book is on the table, a child falls on the road, and a picture is on the wall. For English it is “on” every time. Yorùbá asks what the place is like. A table has a head. A road has a face, and a wall has a body.'], at: [cards('on')] },

  { part: 5, h: 'The day has a face', p: ['In English a clock has a face, a river has a mouth, and a mountain has a foot. In Yorùbá the day has a face.'] },
  { id: 'day', before: ['It changes from morning to evening.'], at: [cards('day')], after: ['Every time of the day has its own greeting. <a href="../greetings/">Move the sun over a street and greet the people in it.</a>'] },
  { id: 'birds', h: 'Where the birds go at dawn', before: ['An old proverb begins with {ojúmọ́}. It is about people who start their work early and do not waste time on the way. Take each bird to the house of its own colour.'], at: [look('birds')], more: [`<p class="verse"><span lang="yo">${nfc(PROVERB)}</span> When day dawns, the cattle egret goes to the house of the chalk seller, the blue touraco to the house of the indigo seller, and the àlùkò to the house of the camwood seller.</p>`] },
  { id: 'land', h: 'The river has an ear', before: ['The land has parts of a body too. Touch a place, and see which part it is.'], at: [told('land', LAND)] },
  { id: 'things', h: 'A knife has a mouth', before: ['Things that you use every day can have a face or a mouth as well:'], at: [table(['Yorùbá', 'Word by word', 'English'], [['{ojú ọjà}', 'face of the market', 'market-place'], ['{ojú àdá}', 'face of the machete', 'the sharp edge of a machete'], ['{Ọ̀bẹ yìí kú lẹ́nu}', 'This knife has died at the mouth', 'This knife is blunt'], ['{ìdí mọ́tò}', 'bottom of the motor', 'bus stop']])], after: ['So when you meet a part of the body in a new place, ask what it is like there. {ẹnu} is often where something goes in, {etí} is often an edge, and {ojú} is often the side that you see or use.'] },

  { part: 6, h: 'Help me at the hand', p: ['In English you can look somebody in the eye, or pat somebody on the back. You say the person first, and then the part. Yorùbá does this too, and it does it even for “help”, “surprise” and “remind”.'] },
  { id: 'help', at: [cards('help')], after: ['The order is the same in all four: what somebody does, then {mí}, “me”, and then the part of me. To offer help you change only the person: [[Báwo ni mo ṣe lè ràn ọ́ lọ́wọ́?|ex:5f1d993d]] “How can I help you?”', '<a href="../feelings/#done">When somebody makes you happy or sad, they do it at your inside.</a>'] },
  { id: 'remember', h: 'Remembering with the ear', before: ['English keeps memories in the head, or learns things by heart. Yorùbá remembers with the ear.'], at: [grows(HISTORY, 'ranti')] },

  { part: 7, h: 'Use your head', p: ['In English you can hand somebody a cup, elbow your way in, or head a ball. The part of the body becomes a verb. Yorùbá does it by putting {fi}, “use”, in front of the part.'] },
  { id: 'use', at: [cards('use')], after: ['Listen to {fẹnukò} in a longer sentence: [[Ọmọ náà fẹnukò ìyá rẹ̀ kí ó tó lọ sí ilé ẹ̀kọ́.|ex:d5a91f65]] “The child kissed her mother before going to school.”'] },
  { id: 'meet', h: 'When people come together', before: ['Two people can meet face to face, or put their heads together. Some of these words are just like the English ones. Bring the people together yourself.'], at: [cards('meet')], after: ['And if two people have quarrelled, a proverb speaks to your ear:'], more: [verse('ear')] },
  { id: 'know-made', h: 'A familiar face', before: ['In English you can see a familiar face in a crowd, and you mean the whole person. Yorùbá has made a word out of that, and another one for somebody whom everybody knows.'], at: [grows(HISTORY, 'ojulumo', 'gbajumo')] },

  { part: 8, h: 'Carry your body', p: ['“She carries herself well”, you can say in English, and you mean how she stands and walks. She is carrying her body. In Yorùbá, {gbé}, “to carry” or “to lift”, and {ara}, “body”, have become everyday words together.'] },
  { id: 'power', h: 'A waiter and strength', before: ['Somebody carries the dishes. But what carries you?'], at: [cards('carry')] },
  { id: 'gbe-made', h: 'A step, a start, and too much pride', before: ['Now lift something of him, and see which word you get.'], at: [cards('lift')] },
  { id: 'self', h: 'Yourself', before: ['English puts a body into “somebody” and “everybody”. Yorùbá puts one into “yourself”.'], at: [cards('self')] },
  { id: 'health', h: 'Firm and healthy', before: ['When you wish somebody good health, you wish them a firm body.'], at: [grows(HISTORY, 'ilera')] },

  { part: 9, h: 'Your face, your inside and your head', p: ['English knows that a face does not tell you everything: people put on a brave face, and they keep things inside. Yorùbá uses the same two places. {ojú}, the face, is what others see. {inú}, the inside, is what you feel.'] },
  { id: 'elder', h: 'Grandma keeps her face', before: ['The basin is broken. Touch a round picture to change what they both feel, and look at the two faces.'], at: [look('elder')], after: ['He is a child, and his face shows everything. A proverb asks more of an elder:'], more: [verse('elder'), para('And what if nobody saw what you did? Then there is still {ọlọ́pàá-inú}, “the police officer inside”. That is your conscience.', '<a href="../feelings/">What an inside can do when you are happy, sad or angry is on the page about feelings.</a>')] },
  { id: 'luck', h: 'A good head', before: ['In English a good head is one that thinks well. In Yorùbá it is a lucky one. {orí} is also the part of you that carries your destiny, so when something good happens to you, people greet you for your head.'], at: [cards('luck'), grows(HISTORY, 'oriire', 'orikadun')] },
  { id: 'night', after: ['There is an old story about how people talked with their heads before they had words. <a href="../heads-together/">Read the story of the two heads.</a>'] },

  { part: 10, h: 'All the names in a list', p: ['Touch a red word to hear it. The black ones are not recorded yet. The small words say what a name is made of.'] },
  { id: 'names', at: [list], after: [`People often type them without the marks: ${['head', 'hand', 'foot', 'eye', 'ear', 'mouth'].map((n) => words[n].display.normalize('NFD').replace(/\p{M}/gu, '')).join(', ')}.`], q: 'Where this comes from: the recordings are our own. The other names, and what the words are made of, are from Wiktionary. The market, the knives, the bus stop and the wall are from E. C. Rowlands’ Teach Yourself Yoruba, the cough and the question before it from a course of the University of Wisconsin, and the proverbs from Oyekan Owomoyela’s The Good Person. We made some sentences ourselves after recorded ones: {àwòrán náà wà lára ògiri}, most of those with {fi ọwọ́ sí} and {ń dùn mí}, and three about his shoes.' }
];
for (const t of ['òṣì', 'ọwọ́ ọ̀tún', 'ọwọ́ àlàáfíà', 'ọlọ́pàá-inú', 'sórí', 'ara mi ò yá', 'kí ló ń ṣe ẹ́', 'ikọ́ ń ṣe mí', 'ibà ń ṣe mí', 'ojú ọjà', 'ojú àdá', 'ọ̀bẹ yìí kú lẹ́nu', 'ìdí mọ́tò', 'ojú ọjọ́', 'ihò imú', 'ọrùn ọwọ́']) s(t, '');
const TOC = [['One word for two parts', 'And the egg in the eye.', 'Names'], ['Put your hand on your head', 'Hands up, turn left, brush your teeth.', 'Do it'], ['My head is breaking me', 'Say what hurts, and that you are well again.', 'Hurts'], ['The back of the door', 'On, in, behind and beside.', 'Where'], ['The day has a face', 'Dawn, the weather, the road and the river.', 'World'], ['Help me at the hand', 'Help me, surprise me, remind me.', 'Help'], ['Use your head', 'Touch, kiss, and put your heads together.', 'Use'], ['Carry your body', 'Strength, health and pride.', 'Carry'], ['Your face, your inside and your head', 'What you show, what you feel, and good luck.', 'You'], ['All the names in a list', 'To come back to.', 'List']];
const more = `<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where ten" aria-label="Parts of this page">${TOC.map((t, i) => `<a href="#part-${i + 1}"><b>${i + 1}</b> <span>${t[2]}</span></a>`).join('')}</nav>`;

// ---- the top of the page
const cap = (t) => t[0].toUpperCase() + t.slice(1), all = LIST.flatMap((l) => l.slice(1)).map((x) => (typeof x === 'string' ? words[x] : { display: x.yo, en: x.en }));
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'body/', title = 'Parts of the body in Yorùbá', desc = `${all.length} parts of the body in Yorùbá and English: head is ${words.head.display}, hand is ${words.hand.display}. Hear them, see where they are, and learn to say what hurts.`;
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: all.map((w) => w.display), learningResourceType: 'interactive picture', isAccessibleForFree: true,
  hasPart: Object.values(words).map((w) => ({ '@type': 'AudioObject', name: w.display, inLanguage: 'yo', encodingFormat: 'audio/mpeg', contentUrl: new URL(w.audio, url).href })) },
{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Parts of the body', item: url }] }];
const btn = (n, i = 0) => (assert(words[n] || LIST.flat().some((x) => x.en === n), n), `<button type="button" data-n="${n}${i || ''}" data-w="${n}"${i ? ' tabindex="-1" aria-hidden="true"' : ''} hidden><span>${cap(words[n]?.en ?? n)}</span></button>`);
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} and English: head is ${words.head.display}, hand is ${words.hand.display}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<link rel="icon" href="data:,">
<link rel="preload" href="../../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="stylesheet" href="../brother-sister/page.css">
<link rel="stylesheet" href="../thank-you-2/page.css">
<link rel="stylesheet" href="../looks/looks.css">
<link rel="stylesheet" href="page.css">
<link rel="stylesheet" href="../after-the-verb/page.css">
<link rel="stylesheet" href="own.css">
</head>
<body>
<main>
<h1>${title}</h1>
<div class="wall" role="group" aria-label="A boy standing by a wall. Each part of him says its name.">
<canvas id="c" aria-hidden="true"></canvas>
<p class="live" aria-live="polite"></p>
${['head', 'shoulder', 'chest', 'belly', 'navel', 'arm', 'hand', 'thigh', 'knee', 'foot', 'toe', 'hair', 'eyebrow', 'eye', 'ear', 'cheek', 'nose', 'mouth', 'chin', 'neck', 'lip', 'tooth', 'tongue', 'nail', 'finger', 'palm', 'back', 'heel'].map((n) => btn(n)).join('\n')}
${['hand', 'shoulder', 'arm', 'lip'].map((n) => btn(n, 2)).join('\n')}
<button type="button" class="label turn">Turn him round</button>
<button type="button" class="label all">All of him</button>
<button type="button" class="label back" hidden>Go back</button>
</div>
<section class="answer">
<p>${prose('With these words you can tell a child to put a hand on their head, and tell a doctor what hurts. You will also meet them where you do not expect a body at all.')}</p>
<p>${prose('English does this now and then: a clock has a face, a mountain has a foot, and somebody sits at the head of the table. Yorùbá does it all the time. It uses “head” to say that a book is on the table, “back” to say that a broom is behind the door, and “face” to talk about the weather.')}</p>
<p><a href="#names">Here is the list of all ${all.length} names</a>, if that is what you came for.</p>
</section>
${more}
</main>
<footer><a href="../feelings/">Feelings in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../after-the-verb/">Yorùbá verbs made of two words</a> <a href="../thank-you-2/">Thank you in Yorùbá</a> <a href="../brother-sister/">Brother or sister in Yorùbá</a> <a href="../../">All the games</a></footer>
<script src="wall.js" defer></script>
${['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((f) => `<script src="${f.startsWith('..') ? f : '../thank-you/' + f}.js" defer></script>`).join('\n')}
<script src="day.js" type="module"></script>
</body>
</html>
`;
// the wall's own scripts in one box, so that their paint does not run into the paint of ../looks/
const wall = '// Made by build.mjs out of brush, hand, rig, kids, child, letters, ../brother-sister/first, lend and page. Change it there.\n(() => {\n' + ['brush', 'hand', 'rig', 'kids', 'child', 'letters', '../brother-sister/first', 'lend', 'page'].map((f) => fs.readFileSync(at(f + '.js'), 'utf8')).join('\n') + '\n})();\n';
const bare = (L) => Object.fromEntries(Object.entries(L).map(([key, { p, ...l }]) => [key, l]));
write(import.meta.url, { 'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', words, history: Object.fromEntries(Object.entries(HISTORY).map(([key, { how, ...w }]) => [key, w])), say: SAY, birds: BIRDS, touch: TOUCH, play: PLAY, find: FIND, moments: Object.fromEntries(Object.entries(M).flatMap(([key, l]) => l.map(({ p, ...m }, i) => [`${key}-${i}`, [m]]))), hurt: HURT, land: bare(LAND), shoes: bare(SHOES), chart: Object.fromEntries(LIST.flatMap((l) => l.slice(1)).filter((x) => typeof x !== 'string').map((x) => [x.en, x.yo])) }, null, 1) + '\n', 'index.html': html, 'wall.js': wall }, 'dev/games/yoruba/body/build.mjs');
console.log(`${all.length} names, ${Object.keys(words).length} of them recorded; ${known.size} written forms looked up; ${Object.keys(SAY).length} sounds under the wall`);
