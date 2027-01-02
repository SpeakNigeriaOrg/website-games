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
s('rẹ', 'your');
const TOUCH = Object.fromEntries([['head', sent('6bb825ad', 'Put your hand on your head.', ['put', 'hand', 'to', 'head'])], ...['ear', 'nose', 'shoulder', 'chest', 'belly', 'knee'].map((n) => [n, row(`Put your hand on your ${n}.`, s('Fọwọ́', 'put your hand'), s('sórí', 'on'), W(n))])]);
const PLAY = ['nose', 'knee', 'ear', 'belly', 'shoulder', 'chest', 'head'];

// ---- 3. where it hurts
const pain = (n, en) => row(en, W(n), mi, going, s('dùn', 'hurts'), me);
const HURT = {
  head: line('Orí ń fọ́ mi', 'I have a headache.', W('head'), going, 'breaks', { yo: 'mi', en: 'me' }), knee: sent('b4b933f9', 'My knee hurts.', ['knee', 'my', 'now', 'hurts', 'me']), belly: line('Inú ń run mí', 'I have a stomach ache.', inside, going, 'crushes', me),
  foot: pain('foot', 'My foot hurts.'), hand: pain('hand', 'My hand hurts.'), shoulder: pain('shoulder', 'My shoulder hurts.'), ear: pain('ear', 'My ear hurts.'), tooth: pain('tooth', 'My tooth hurts.'), neck: pain('neck', 'My neck hurts.'), back: pain('back', 'My back hurts.')
};

// ---- 4. looking for his shoes: every place he looks has something in it
const SHOES = {
  table: { ...sent('8eeb00ae', 'My book is on the table.', ['book', 'my', 'is', 'at the head', 'table']), p: ['His shoes are not here, only his book. It is {lórí tábìlì}, “at the head of the table”.'] },
  plate: { ...sent('51f55bc5', 'The cup is beside the plate.', ['cup', 'the', 'is', 'at the side', 'plate']), p: ['His shoes are not here either, only his cup. It is {lẹ́gbẹ̀ẹ́ àwo}, “at the side of the plate”.'] },
  door: { ...sent('0697afee', 'The broom is behind the door.', ['broom', 'the', 'is', 'at the back', 'door']), p: ['Here there is only the broom. It is {lẹ́yìn ilẹ̀kùn}, “at the back of the door”.'] },
  bed: { ...sent('95c7c037', 'My shoes are under the bed.', ['shoes', 'my', 'is', 'at', 'bottom', 'bed']), p: ['Here they are! {ìsàlẹ̀}, “the bottom”, is one of the few place words with no part of the body in it.'] }
};
// the same four places, for his shoes. Each sentence is the recorded one about the shoes with the place out of another recorded sentence; what is recorded of it as a word can be heard
const heard = { bàtà: 'bata_shoe', lórí: 'lori_atop', tábìlì: 'tabili_table', àwo: 'awo_plate', ibùsùn: 'ibusun_bed' }, mine = SHOES.bed.words.slice(0, 3), voiced = (w) => { const id = heard[nfc(w.yo).toLowerCase()]; return id ? { ...w, say: K(id) } : w; };
const FIND = Object.fromEntries([['door', 'My shoes are behind the door.', 'behind the door'], ['table', 'My shoes are on the table.', 'on the table'], ['bed', 'My shoes are under the bed.', 'under the bed'], ['plate', 'My shoes are beside the plate.', 'beside the plate']].map(([key, en, says]) => { const place = SHOES[key].words.slice(3); return [key, { en, says, place: place.map((w) => w.yo).join(' '), words: [...mine, ...place].map(voiced), ...(key === 'bed' ? { say: SHOES.bed.say, words: [...mine, ...place] } : {}) }]; }));

// ---- 5. the land: touch a place, and see which part of the body it is named by
const LAND = {
  door: { ...line('ẹnu ọ̀nà', 'The doorway', W('mouth'), 'way'), p: ['{ẹnu ọ̀nà} is the doorway: the mouth of the way in.'] }, road: { ...line('ojú ọ̀nà', 'The road', face, 'way'), p: ['{ojú ọ̀nà} is the road, the part that you walk and drive on. It is the face of the way.'] },
  sky: { ...line('ojú ọ̀run', 'The sky', face, 'heaven'), p: ['{ojú ọ̀run} is the sky: the face of heaven.'] },
  river: { ...made(row('The ear of the river.', W('ear'), s('odò', 'river')), 'etídò', 'the riverside'), p: ['{etídò} is the riverside: the ear, or the edge, of the river.'] },
  sea: { ...made(row('The ear of the sea.', W('ear'), s('òkun', 'sea')), 'etíkun', 'the seaside'), p: ['The sea has an edge as the river does, so it has an ear too: {etíkun}, the seaside.'] }
};

// ---- pictures in which the reader does what the words say. Each one stands by itself with its words under it: nothing waits behind a tab
const again = 'Touch it to do it again';
const M = {
  care: [
    { t: 'Feet', pic: 'feet', act: 'Put his feet into the water', undo: again, row: sent('83408788', 'I washed the soles of my feet after playing.', ['I', 'wash', 'soles', 'my', 'after', 'playing']), p: ['{àtẹ́lẹsẹ̀}, “sole”, ends in {ẹsẹ̀}, “foot”. In the same way {àtẹ́lẹwọ́}, “palm”, ends in {ọwọ́}, “hand”.'] },
    { t: 'Teeth', pic: 'brush', act: 'Bring the brush to his teeth', undo: again, row: sent('465d0445', 'We must brush our teeth twice a day.', ['we', 'must', 'always', 'wash', 'teeth', 'our', 'twice', 'every day']), p: ['The verb is {fọ}, as it was for the feet. {eyín wa} is “our teeth”.'] },
    { t: 'Hair', pic: 'combing', act: 'Pull the comb through his hair', undo: again, row: sent('9e5a34da', 'I combed my hair with a comb.', ['I', 'use', 'comb', 'to comb', 'hair', 'my']), p: ['This is the different verb: for combing you say {ya}. {irun mi} is “my hair”.'] }
  ],
  day: [
    { t: 'Dawn', pic: 'dawn', blank: 1, act: 'Wipe the night off its face', undo: 'Touch it, and it is night again', row: made(row('The face is clear.', face, k('mo_clean', 'clear')), 'ojúmọ́', 'dawn, day'), p: ['{mọ́} is “to be clean”, as in [[Yàrá mi mọ́ gan-an.|ex:0625c53f]] “My room is very clean.” At dawn the darkness is gone, so the face of the day is clean.'] },
    { t: 'The weather', pic: 'weather', act: 'Pull the cloud over the sun', undo: 'Pull the cloud away again', row: row('The weather', face, day), p: ['Word for word, {ojú ọjọ́} is “the face of the day”. You look at that face in the morning to find out what to wear, so it is the word for the weather.'] },
    { t: 'The sky', pic: 'sky', act: 'Take the bird up into the sky', undo: 'Touch the bird to do it again', row: sent('67699348', 'The bird flew up into the sky.', ['bird', 'the', 'fly', 'up', 'go', 'to', 'face', 'heaven']), p: ['{ọ̀run} is “heaven”. The sky is the part of heaven that we can see, so it is called the face of heaven.'] },
    { t: 'Evening', pic: 'dusk', blank: 1, act: 'Let the sun down', undo: 'Touch the sun to bring it back', row: made(row('The face grows soft.', face, k('ro_soft', 'soft')), 'ojúrọ̀', 'evening'), p: ['{rọ̀} is “to be soft”. In the evening the light gets weaker, so the face of the day is soft.'] }
  ],
  road: [
    { t: 'On the road', pic: 'fall', act: 'Let him run home with the water', undo: 'Touch him to see it again', row: sent('b310d1cb', 'The child fell on the road.', ['child', 'the', 'fell', 'at the face of', 'road']), p: ['{lójú} is “at the face”. The child fell on the part that you walk on, and that part is the face of the road.'] }
  ],
  meet: [
    { t: 'Face to face', pic: 'faces', act: 'Bring his sister to him', undo: 'Touch his sister to do it again', row: made(row('Face touches face.', face, meet, face), 'ojúkojú', 'face to face'), p: ['You use {ojúkojú} when you meet somebody in the same room and do not only talk on the phone.'] }
  ],
  way: [
    { t: 'On the table', pic: 'book', act: 'Take the book to the table', undo: 'Touch the book to do it again', row: sent('8028d52a', 'He put the book on the table.', ['he', 'carry', 'book', 'the', 'to the head of', 'table']), then: sent('ee6f2df5', 'The book is on the table.', ['book', 'the', 'is', 'at the head of', 'table']), p: ['While he puts it there, you say {sórí}, because {sí} is “to”. Once it lies there, you say {lórí}, because {ní} is “at”.'] }
  ],
  luck: [
    { t: 'Congratulations', pic: 'prize', act: 'Give him the prize', undo: again, row: sent('d8291a6b', 'Congratulations!', ['greetings', 'a good head']), p: ['With {kú} you greet him for his {oríire}, his good luck. <a href="../greetings/#part-6">There are greetings like this for good days and for hard ones.</a>'] }
  ],
  heads: [
    { t: 'Heads together', pic: 'heads', act: 'Put the two heads together', undo: 'Touch his sister to do it again', row: made(row('Use a head to touch a head.', use, W('head'), meet, W('head')), 'foríkorí', 'to think it over together'), p: ['You use {foríkorí} when you think about something together with other people.'] }
  ],
  help: [
    { t: 'At the hand', pic: 'hand', act: 'Bring Mother to help him', undo: 'Touch Mother to do it again', row: sent('c7257e12', 'Please help me.', ['please', 'help', 'me', 'at the hand']), p: ['The basin is too heavy for two hands, so he needs hers as well. That is why she helps him “at the hand”.'] },
    { t: 'A baby', pic: 'baby', act: 'Lift the baby into her arms', undo: again, row: sent('9707499d', 'The baby is crying.', ['child', 'of the hand', 'the', 'is', 'crying']), p: ['A baby needs somebody’s hands all the time, because it cannot walk yet. So it is {ọmọ ọwọ́}, “a child of the hand”.'] }
  ],
  use: [
    { t: 'Touch', pic: 'food', act: 'Pull his hand away from the food', undo: again, row: sent('e0f62829', 'Don’t touch the food.', ['don’t', 'use hand', 'touch', 'food', 'the']), p: ['Word for word you say “Don’t use a hand to touch the food”, because {fọwọ́} is “use a hand”.'] },
    { t: 'On the head', pic: 'pat', act: 'Take the hand off his head', undo: again, row: sent('18acb36c', 'Don’t touch my head.', ['don’t', 'do', 'touch', 'me', 'at', 'head']), p: ['The person, {mí}, comes before the part, {orí}, as in “Help me at the hand”.'] }
  ],
  hands: [
    { t: 'Turn left', pic: 'left', act: 'Send him to the left', undo: 'Touch him to do it again', row: sent('277d2fbe', 'Please, turn left.', ['please', 'turn', 'to', 'side', 'left']), p: ['{òsì} is “left”, so {apá òsì} is the left arm and also the left side.'] }
  ],
  work: [
    { t: 'Hands together', pic: 'hands', act: 'Bring his sister to the basin', undo: 'Touch his sister to do it again', row: made(row('Tie hand and hand together.', i_, use, W('hand'), s('so', 'tie'), W('hand'), s('pọ̀', 'together')), 'ìfọwọ́sowọ́pọ̀', 'working together'), p: ['{ọwọ́} is in this word twice, because the hands of two people are tied together.'] }
  ],
  ear: [
    { t: 'At the ear', pic: 'ear', act: 'Take the old photograph to Grandma', undo: 'Touch the photograph to do it again', row: sent('cb94dd0b', 'This picture reminds me of my childhood.', ['picture', 'this', 'remind', 'me', 'at the ear', 'time', 'childhood', 'my']), p: ['Grandma sees herself as a girl. A picture cannot speak, but you still say that it reminds you “at the ear”.'] }
  ],
  mouth: [
    { t: 'At the mouth', pic: 'mouth', act: 'Put Uncle on the chair', undo: 'Touch Uncle to do it again', row: sent('6d063874', 'His behaviour surprised me.', ['behaviour', 'his', 'open', 'me', 'at the mouth']), p: ['Nobody expected Uncle to dance on a chair, so he has “opened them at the mouth”.'] },
    { t: 'Kiss', pic: 'kiss', act: 'Bring the child to his mother', undo: 'Touch him to do it again', row: line('ọmọ náà fẹnukò ìyá rẹ̀', 'The child kissed his mother.', 'child', 'the', 'kiss', k('iya_mother', 'mother'), 'his'), p: ['{fẹnukò} is made with {fi}, “use”, like the word for touching with a hand. Here you use the mouth to touch.'] }
  ],
  back: [
    { t: 'Gossip', pic: 'gossip', act: 'Bring the girl to Mother', undo: 'Touch the girl to do it again', row: row('Gossip', s('ọ̀rọ̀', 'words'), as(W('back'), 'of the back')), p: ['Uncle does not hear what they say about him, because they say it at his back. So gossip is {ọ̀rọ̀ ẹ̀yìn}, “words of the back”.'] },
    { t: 'Support', pic: 'push', act: 'Let his sister push him', undo: 'Touch his sister to do it again', row: made(row('Pushing at the back.', s('à', ''), s('tì', 'push'), s('lẹ́yìn', 'at the back')), 'àtìlẹ́yìn', 'support'), p: ['Somebody who stands behind you can also push you forward. So to support somebody is {tì lẹ́yìn}, “push at the back”, and support is {àtìlẹ́yìn}.'] }
  ],
  well: [
    { t: 'Well again', pic: 'healthy', act: 'Help him up', undo: 'Touch him to do it again', row: sent('d2447a76', 'I am feeling well.', ['body', 'my', 'is fit', 'well']), p: ['{yá} is “to be fit”, so you say that your body is fit. If you are not well, you put {ò}, “not”, before it: {Ara mi ò yá.}'] }
  ],
  carry: [
    { t: 'Hands up', pic: 'raise', act: 'Pull his hand up', undo: again, row: sent('ed5dea1a', 'The child raised his hand.', ['child', 'the', 'lift', 'hand', 'his', 'up']), p: ['Here {gbé} is “to lift”. {rẹ̀} is “his” or “her”.'] },
    { t: 'Carry dishes', pic: 'serve', act: 'Give him the dishes', undo: again, row: made(row('One that carries dishes.', a_, as(carry, 'carries'), k('awo_plate', 'dishes')), 'agbáwo', 'a waiter, a waitress'), p: ['With {a} in front, the verb becomes the one who does it. {àwo} is “dishes”, so {agbáwo} is somebody who carries dishes: a waiter or a waitress.'] },
    { t: 'Carry the body', pic: 'strong', act: 'Lift him up', undo: 'Touch him to do it again', row: made(row('What carries the body.', as(a_, 'what'), as(carry, 'carries'), body), 'agbára', 'strength, power'), p: ['{agbára} is made in the same way: it is what carries the body, and that is strength. It is also the word for electric power, and for the power of a government.'] }
  ],
  lift: [
    { t: 'Off we go', pic: 'rise', act: 'Lift him off the mat', undo: 'Touch him to do it again', row: made(row('Lift the body.', as(carry, 'lift'), body), 'gbéra', 'to set off'), p: ['To set off on a journey, you first have to lift your body off the mat. A plane does this too when it takes off, so you can use {gbéra} for it.'] },
    { t: 'Make way', pic: 'aside', act: 'Move Uncle out of the way', undo: 'Touch Uncle to do it again', row: made(row('Shift the body.', s('yẹ̀', 'shift'), body), 'yẹra', 'to make way'), p: ['If somebody is in your way, you can ask them to shift their body: {Ẹ jọ̀ọ́, ẹ yẹra fún mi}, “Please, let me pass”.'] },
    { t: 'Too high', pic: 'proud', act: 'Lift him higher', undo: 'Touch him to do it again', row: made(row('Carrying the body high.', i_, carry, body, s('ga', 'high')), 'ìgbéraga', 'pride, arrogance'), p: ['A proud person behaves as if he were higher than everybody else. So pride is “carrying the body high”.'] }
  ],
  self: [
    { t: 'Clap', pic: 'clap', act: 'Bring his hands together', undo: again, row: line('pàtẹ́wọ́ fún ara yín', 'Clap for yourselves!', k('patewo_clap', 'clap'), k('fun_give', 'for'), body, 'your'), p: ['{ara yín} is “your body”, and that is how you say “yourselves” when you speak to several people. {pàtẹ́wọ́} has {ọwọ́} at its end, because you clap with your hands.'] }
  ],
  wall: [
    { t: 'On the wall', pic: 'hang', act: 'Hang up the picture', undo: again, row: line('àwòrán náà wà lára ògiri', 'The picture is on the wall.', k('aworan_picture', 'picture'), 'the', 'is', 'at the body of', 'wall'), p: ['{lára} is “at the body”. It is made from {ní} and {ara}, as {lórí} is made from {ní} and {orí}.'] }
  ],
  step: [
    { t: 'A step', pic: 'step', act: 'Lift his foot', undo: 'Touch his foot to do it again', row: made(row('Lifting the foot.', i_, as(carry, 'lift'), W('foot')), 'ìgbésẹ̀', 'a step'), p: ['The first part is the foot. To take a step you lift one foot, so a step is “lifting the foot”, with the {gbé} that you know from {agbára}.'] }
  ],
  heart: [
    { t: 'Heart on somebody', pic: 'heart', act: 'Carry his heart to Grandma', undo: 'Touch the heart to do it again', row: made(row('Carry the heart and rest it on somebody.', carry, s('ọkàn', 'heart'), s('lé', 'upon')), 'gbọ́kàn lé', 'to trust somebody'), p: ['This is {gbé} again. If you trust somebody, you carry your heart to them and leave it there.'] }
  ]
};

// ---- words that grow out of older ones: [the new word, its original words, which old letter each new letter was, what to notice, where a tone went]
const eye = as(W('eye'), 'eye'), head = W('head'), ear = W('ear'), hand = W('hand'), use_ = use;
const HISTORY = {
  eyinju: grown(s('ẹyinjú', 'eyeball'), [s('ẹyin', 'egg'), eye], [0, 1, 2, 3, 5, 6], 'The eyeball is “the egg of the eye”.'),
  omoleti: grown(s('ọmọlétí', 'eardrum'), [s('ọmọ', 'child'), at_, ear], [0, 1, 2, 3, 5, 6, 7], 'The eardrum is “the child in the ear”.', { 4: 4 }),
  agbari: grown(s('agbárí', 'skull'), [s('igbá', 'calabash'), head], [0, 1, 2, 3, 5, 6], 'The skull is “the calabash of the head”. A calabash is a round, hard gourd that is used as a bowl.'),
  irungbon: grown(s('irùngbọ̀n', 'beard'), [W('hair'), s('àgbọ̀n', 'chin')], [0, 1, 2, 3, 5, 6, 7, 8], 'The beard is “the hair of the chin”.', { 2: 4 }),
  lori: grown(k('lori_atop', 'on'), [at_, head], [0, 2, 3, 4], '{ní} is “at”, so {lórí} is “at the head”. When {ní} loses its {í} before {orí}, its n turns into an l.', { 1: 1 }),
  leyin: grown(s('lẹ́yìn', 'behind'), [at_, W('back')], [0, 2, 3, 4, 5], 'Doors and houses have a back just as you do, so {lẹ́yìn} is “at the back” of any of them.', { 1: 1 }),
  ninu: grown(k('ninu_inside', 'in'), [at_, inside], [0, 1, 3, 4], 'So “in the room” is “at the inside of the room”.'),
  niwaju: grown(s('níwájú', 'in front of'), [at_, s('iwájú', 'front')], [0, 1, 3, 4, 5, 6], '{iwájú} is “front”, and at the end of it you can see {ojú}.'),
  ranti: grown(k('ranti_remember', 'remember'), [k('ran_send', 'send'), ear], [0, 1, 2, 4, 5], '{rán} is “to send”, so to remember is to send something to your own ear.'),
  ojulumo: grown(s('ojúlùmọ̀', 'somebody you know'), [face, s('ní', 'have'), i_, k('mo_know', 'know')], [0, 1, 2, 3, 5, 6, 7], 'The pieces say that you have knowledge of this face, so it is somebody you know.'),
  gbajumo: grown(s('gbajúmọ̀', 'famous person'), [k('gba_to_take', 'receive'), face, k('mo_know', 'know')], [0, 1, 2, 4, 5, 6, 7], 'This is a face that people know, so it is somebody famous.'),
  ilera: grown(s('ìlera', 'health'), [i_, s('le', 'be firm'), body], [0, 1, 2, 4, 5], '{le} is “to be firm”. If your body is firm, you are healthy.'),
  oriire: grown(s('oríire', 'good luck'), [head, s('ire', 'good')], [0, 1, 2, 3, 4, 5], '{ire} is “good”. If your head is good, you are lucky.'),
  iseju: grown(s('ìṣẹ́jú', 'minute'), [i_, s('ṣẹ́', 'break'), eye], [0, 1, 2, 4, 5], 'A “break of the eye” is a blink. {ìṣẹ́jú} can mean a blink or a minute.'),
  nitori: grown(s('nítorí', 'because'), [at_, s('ti', 'of'), head], [0, 1, 2, 4, 5, 6], 'With {nítorí} you say what is at the head of something: its reason.'),
  pinnu: grown(s('pinnu', 'decide'), [s('pin', 'come to an end'), W('mouth')], [0, 1, 2, 4, 5], '{pin} is “to come to an end”. When the talking has come to an end, you have decided.'),
  igboya: grown(s('ìgboyà', 'courage'), [i_, s('gbó', 'be emboldened'), W('chest')], [0, 1, 2, 3, 5, 6], '{gbó} is “to be mature” and also “to be bold”. So somebody who has courage has a bold chest.'),
  // these four are only in the guessing game at the end
  ibose: grown(s('ìbọ̀sẹ̀', 'sock'), [i_, s('bọ̀', 'put on'), W('foot')], [0, 1, 2, 4, 5], ''),
  ibowo: grown(s('ìbọ̀wọ́', 'glove'), [i_, s('bọ̀', 'put on'), hand], [0, 1, 2, 4, 5], ''),
  yeti: grown(s('yẹtí', 'earring'), [s('yẹ', 'adorn'), ear], [0, 1, 3, 4], ''),
  irori: grown(s('ìrọ̀rí', 'pillow'), [i_, k('ro_soft', 'soft'), head], [0, 1, 2, 4, 5], ''),
  orikadun: grown(s('oríkádún', 'birthday'), [head, s('ká', 'overcome'), k('odun_year', 'year')], [0, 1, 2, 3, 4, 6, 7, 8], '{ká} is “to overcome”. On your birthday your head has come through another year.')
};

const SAYING = Object.fromEntries(Object.entries({ seen: ['Bí ojú bá rí, ẹnu a dákẹ́.', 'When the eye has seen it, the mouth keeps quiet.'], child: ['Ọ̀rọ̀ lọmọ etí ń jẹ.', 'Words are what the child of the ear eats.'], elder: ['Inú burúkú làgbà ń ní, àgbà kì í ní ojú burúkú.', 'An elder may have a bad inside, but an elder does not have a bad face.'], ear: ['Etí, gbọ́ èkejì kí o tó dájọ́.', 'Ear, hear the other side before you judge.'] }).map(([key, [t, en]]) => { s(t.replace(/ /g, ' '), ''); return [key, [t, en]]; }));
const PROVERB = 'Bí ojúmọ́ mọ́ lékèélékèé a yalé ẹlẹ́fun, agbe a yalé aláró, àlùkò a yalé olósùn.'; s(PROVERB, '');
const CLAUSE = PROVERB.replace(/^Bí ojúmọ́ mọ́ /, '').replace('.', '').split(', '), BIRDS = [['lékèélékèé', 'cattle egret', '#f4efe2', 'chalk', '#f4efe2'], ['agbe', 'blue touraco', '#2f5f9c', 'indigo', '#1f3170'], ['àlùkò', 'purple bird', '#7c3a5e', 'camwood', '#9c3a22']].map(([y, en, col, sells, sold], i) => { y = nfc(y); assert(nfc(CLAUSE[i]).startsWith(y + ' a yalé '), CLAUSE[i]); return { yo: y, en, col, sells, sold, clause: CLAUSE[i], says: `The ${en} goes to the house of the ${sells} seller.` }; });

const GUESS = [['ibose', 'a sock', 'a step', 'a trouser leg'], ['ibowo', 'a handshake', 'a glove', 'a baby'], ['yeti', 'a rumour', 'an ear canal', 'an earring'], ['irori', 'a pillow', 'a bald head', 'a hat']].map(([word, ...choices]) => { const right = choices.findIndex((c) => c.includes(HISTORY[word].en)); assert(right >= 0, word); return { word, choices, right }; });

// ---- what each part gives: what it is used for, three words for the opening picture, and the collection at the end of its chapter [the words, word by word, English]
const ex = (t, id) => `[[${t}|ex:${id}]]`, kw = (t, id) => `[[${t}|kit:${id}]]`;
const GIVES = {
  face: { yo: 'ojú', en: 'the face, the eye', use: 'It is used for what you can see: the day, a road, a person whom you know.', three: [['ìṣẹ́jú', 'minute'], ['ojúmọ́', 'day'], ['níwájú', 'in front of']],
    words: [['{ojúmọ́}', 'the face is clear', 'dawn, day'], ['{lójoojúmọ́}', 'at day after day', 'every day'], ['{ìṣẹ́jú}', 'a break of the eye', 'minute'], ['{níwájú}', 'at the front', 'in front of'], ['{ojúkojú}', 'face touching face', 'face to face'], ['{ojúlùmọ̀}', 'a face that you know', 'somebody you know'], ['{gbajúmọ̀}', 'a face that is known', 'famous person'], ['{ojúde}', 'face of the outside', 'town square'], ['{ìpọ́njú}', 'reddening of the eyes', 'distress'], ['{ojúkòkòrò}', 'eye of an insect', 'greed']],
    phrases: [['{ojú ọjọ́}', 'face of the day', 'weather'], ['{ojú ọ̀run}', 'face of heaven', 'sky'], ['{ojú ọ̀nà}', 'face of the way', 'road'], ['{ojú ọjà}', 'face of the market', 'market-place']],
    says: [[ex('Ó yẹ kí o mu omi lójoojúmọ́.', '3c74ac1d'), 'You should drink water every day.'], [ex('Mọ̀nàmọ́ná sán ní ojú ọ̀run.', 'cb58e3eb'), 'Lightning flashed across the sky.']] },
  inside: { yo: 'inú', en: 'the inside', use: 'It is used for what you cannot see: the inside of a thing, and what a person feels.', three: [['nínú', 'in'], ['ìbínú', 'anger'], ['ìbànújẹ́', 'sadness']],
    words: [[kw('nínú', 'ninu_inside'), 'at the inside', 'in'], [kw('sínú', 'sinu_into'), 'to the inside', 'into'], ['{ìbínú}', 'angering of the inside', 'anger'], ['{ìbànújẹ́}', 'spoiling of the inside', 'sadness'], ['{ọlọ́pàá-inú}', 'police officer of the inside', 'conscience'], ['{ominú}', 'water of the inside', 'doubt'], ['{arínúróde}', 'one who sees the inside and the outside', 'the all-seeing one, God']],
    phrases: [['{Inú mi dùn.}', 'My inside is sweet.', 'I am happy.'], ['{Inú mi bàjẹ́.}', 'My inside is spoilt.', 'I am sad.'], ['{Inú bí mi.}', 'My inside angers me.', 'I am angry.']],
    says: [[ex('Mo rí ehoro kan nínú igbó.', '733a49a1'), 'I saw a rabbit in the forest.'], [ex('Ó da omi sínú ife.', '710fcc2a'), 'He poured water into the cup.']] },
  head: { yo: 'orí', en: 'the head', use: 'It is used for the top of a thing, for a reason, and for a person’s luck and destiny.', three: [['lórí', 'on'], ['nítorí', 'because'], ['oríire', 'good luck']],
    words: [[kw('lórí', 'lori_atop'), 'at the head', 'on'], ['{sórí}', 'to the head', 'onto'], ['{nítorí}', 'at the head of', 'because'], ['{oríire}', 'good head', 'good luck'], ['{oríkádún}', 'the head has come through the year', 'birthday'], ['{foríkorí}', 'head touching head', 'to think it over together'], ['{ìwúrí}', 'swelling of the head', 'encouragement'], ['{oríta}', 'head and outside', 'crossroads'], ['{orísun}', 'head of the flow', 'spring, source'], ['{orílẹ̀-èdè}', 'head, land and language', 'country']],
    phrases: [['{ọjọ́ orí}', 'days of the head', 'age'], ['{owó orí}', 'money of the head', 'tax; bride-price']],
    says: [[ex('Mo jókòó sórí àga.', '7671e05a'), 'I sat down on the chair.'], [ex('Ọmọ náà ń rín ẹ̀rín nítorí pé ó gbọ́ àwàdà.', '47cfd9a3'), 'The child is laughing because she heard a joke.']] },
  hand: { yo: 'ọwọ́', en: 'the hand', use: 'It is used for what people do, often for each other.', three: [['ìrànlọ́wọ́', 'help'], ['fọwọ́kàn', 'touch'], ['ọmọ ọwọ́', 'baby']],
    words: [['{ìrànlọ́wọ́}', 'help at the hand', 'help'], [kw('fọwọ́kàn', 'fowokan_touch'), 'touch with the hand', 'to touch'], ['{ìfọwọ́sowọ́pọ̀}', 'hand tied to hand', 'working together'], [kw('pàtẹ́wọ́', 'patewo_clap'), 'bring the palms together', 'to clap'], [kw('àtẹ́lẹwọ́', 'atelewo_palm'), 'flat of the hand', 'palm']],
    phrases: [[kw('ràn lọ́wọ́', 'ran_lowo_help'), 'help at the hand', 'to help'], ['{ọmọ ọwọ́}', 'child of the hand', 'baby'], ['{ọwọ́ ọ̀tún}', 'right hand', 'right side'], ['{ọwọ́ òsì}', 'left hand', 'left side']],
    says: [[ex('Má fọwọ́ kàn án, ó lè bàjẹ́.', '2ad44fca'), 'Don’t touch it, it may break.'], [ex('Àpamọ́wọ́ náà lẹ́wà gan-an.', 'c9d3a403'), 'The handbag is very beautiful.']] },
  ear: { yo: 'etí', en: 'the ear', use: 'It is used for what you hear and remember, and for the edge of a thing.', three: [['rántí', 'remember'], ['etídò', 'riverside'], ['etíkun', 'seaside']],
    words: [[kw('rántí', 'ranti_remember'), 'send to the ear', 'to remember'], ['{ọmọlétí}', 'child in the ear', 'eardrum'], ['{etídò}', 'edge of the river', 'riverside'], ['{etíkun}', 'edge of the sea', 'seaside']],
    phrases: [['{rán létí}', 'send at the ear', 'to remind'], ['{fà létí}', 'pull at the ear', 'to give a hint'], ['{fọ́ létí}', 'break at the ear', 'to slap'], ['{etí aṣọ}', 'ear of the cloth', 'edge of the cloth'], ['{abetí ajá}', 'like a dog’s ears', 'a cap with two flaps']],
    says: [[ex('Àwòrán yìí rán mi létí ìgbà èwe mi.', 'cb94dd0b'), 'This picture reminds me of my childhood.']] },
  mouth: { yo: 'ẹnu', en: 'the mouth', use: 'It is used for talking, and for an opening or an edge.', three: [['pinnu', 'decide'], ['fẹnukò', 'kiss'], ['ẹnu ọ̀nà', 'doorway']],
    words: [['{pinnu}', 'the mouth comes to an end', 'to decide'], ['{ìpinnu}', 'the mouth’s coming to an end', 'decision'], ['{fẹnukò}', 'touch with the mouth', 'to kiss'], ['{ìjánu}', 'something for the mouth', 'bridle; brake']],
    phrases: [['{yà lẹ́nu}', 'open at the mouth', 'to surprise'], ['{ẹnu ọ̀nà}', 'mouth of the way', 'doorway'], ['{fọ̀rọ̀ wá lẹ́nu wò}', 'use words to search in the mouth', 'to interview'], ['{Ẹnu rẹ̀ dùn.}', 'His mouth is sweet.', 'He is good at persuading people.']],
    says: [[ex('Ìhùwàsí rẹ̀ yà mí lẹ́nu.', '6d063874'), 'His behaviour surprised me.']] },
  back: { yo: 'ẹ̀yìn', en: 'the back', use: 'It is used for what is behind you, what comes later, and what happens when you are not there.', three: [['lẹ́yìn', 'behind, after'], ['àtìlẹ́yìn', 'support'], ['ọ̀rọ̀ ẹ̀yìn', 'gossip']],
    words: [['{lẹ́yìn}', 'at the back', 'behind; after'], ['{àtìlẹ́yìn}', 'pushing at the back', 'support'], ['{àbígbẹ̀yìn}', 'the one born last', 'lastborn']],
    phrases: [['{tì lẹ́yìn}', 'push at the back', 'to support'], ['{ọ̀rọ̀ ẹ̀yìn}', 'words of the back', 'gossip'], ['{lẹ́yìn mi}', 'at my back', 'behind me; while I was away']],
    says: [[ex('Màmá fọ póò lẹ́yìn tí ọmọ lò ó.', '3f396f3c'), 'Mummy washed the potty after the child had used it.']] },
  body: { yo: 'ara', en: 'the body', use: 'It is used for a person as a whole: health, strength, and “yourself”.', three: [['ìlera', 'health'], ['agbára', 'strength'], ['rọra', 'be careful']],
    words: [['{ìlera}', 'firm body', 'health'], ['{agbára}', 'what carries the body', 'strength, power'], ['{rọra}', 'soften the body', 'to be careful'], ['{gbéra}', 'lift the body', 'to set off'], ['{gbaradì}', 'carry the body ahead of time', 'to prepare'], ['{yẹra}', 'shift the body', 'to make way'], ['{ìgbéraga}', 'carrying the body high', 'pride'], ['{ìpalára}', 'damage to the body', 'injury'], ['{ìmọ̀lára}', 'knowing in the body', 'feeling'], ['{lára}', 'at the body', 'on (a wall)']],
    phrases: [['{eré ìdárayá}', 'play that makes the body well', 'sport'], ['{Ara mi ò yá.}', 'My body is not fit.', 'I am not well.'], ['{fún ara yín}', 'for your body', 'for yourselves']],
    says: [[ex('Ẹkùn jẹ́ ẹranko tó lágbára.', 'f36094d5'), 'A leopard is a strong animal.']] },
  foot: { yo: 'ẹsẹ̀', en: 'the foot', use: 'It is used for moving and for time. The heart and the chest are in this chapter too.', three: [['ìgbésẹ̀', 'step'], ['lẹ́sẹ̀kẹsẹ̀', 'at once'], ['péjú pésẹ̀', 'come together']],
    words: [['{ìgbésẹ̀}', 'lifting the foot', 'a step'], ['{lẹ́sẹ̀kẹsẹ̀}', 'at foot and foot', 'at once'], ['{ìgboyà}', 'bold chest', 'courage']],
    phrases: [['{gbẹ́sẹ̀ lé}', 'put the foot on', 'to ban, to seize'], ['{péjú pésẹ̀}', 'gather face and foot', 'to come together in a crowd'], ['{gbọ́kàn lé}', 'carry the heart and rest it on', 'to trust'], ['{pọkàn pọ̀}', 'put the heart together', 'to concentrate']], says: [] }
};
const CHAPTER = Object.keys(GIVES), given = CHAPTER.reduce((n, k_) => n + GIVES[k_].words.length + GIVES[k_].phrases.length, 0);
for (const g of Object.values(GIVES)) for (const [y] of g.three) s(y, '');
const OPEN = Object.fromEntries(CHAPTER.map((k_) => [k_, { en: `Three words with “${GIVES[k_].en.split(', ')[0].replace('the ', '')}”`, words: GIVES[k_].three.map(([y, en]) => s(y, en)) }]));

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
const gives = (key) => { const g = GIVES[key], rows = (h, l) => (l.length ? `<tr><th colspan="3">${h}</th></tr>` + l.map((r_) => `<tr>${r_.map((c) => `<td>${prose(c)}</td>`).join('')}</tr>`).join('') : ''); return `<div class="names pairs three gives"><table><tbody>${rows('Words', g.words)}${rows('Phrases', g.phrases)}</tbody></table></div>` + (g.says.length ? `<div class="answer says"><h4>Sentences</h4>${g.says.map(([y, en]) => `<p>${prose(y)} “${en}”</p>`).join('')}</div>` : ''); };
const verse = (key) => `<p class="verse"><span lang="yo">${nfc(SAYING[key][0])}</span> ${SAYING[key][1]}</p>`, told = (id, L) => look(id) + tells(id + '-tells', Object.entries(L).map(([key, { p, ...r }]) => ({ key, rows: [r], p }))), nojs = (L) => `<ul class="nojs answer">${Object.values(L).map((r) => `<li>${yo(r.words.map((w) => w.yo).join(' '))}: ${r.en}</li>`).join('')}</ul>`;

const PAGE = [
  { part: 1, h: 'The names', p: ['Start with the names on these two pictures. Two of them cover more than one English word: {ẹsẹ̀} is the foot or the whole leg, and {ojú} is the eye or the whole face. The rest of the sentence tells you which one somebody means.'] },
  { id: 'chart', at: [look('chart')], after: ['Touch a name to hear it. The black ones are not recorded yet. <a href="#names">All the names are in the list at the end.</a>'] },
  { id: 'finger', h: 'The finger of the foot', before: ['Many smaller parts are not on the pictures, because you can name them with words that you have just learned. A toe, for example, is a finger of the foot. So if you know “finger” and “foot”, you also know “toe”.'], at: [table(['Yorùbá', 'Word by word', 'English'], [['[[ìka ọwọ́|kit:ika_owo_finger]]', 'finger of the hand', 'finger'], ['{ìkasẹ̀}', 'finger of the foot', 'toe'], ['{ọrùn ọwọ́}', 'neck of the hand', 'wrist'], ['{ihò imú}', 'hole of the nose', 'nostril'], ['[[ihò etí|kit:iho_eti_ear_canal]]', 'hole of the ear', 'ear canal']])] },
  { id: 'egg', h: 'The egg of the eye', before: ['In those names you can still see both words. In others the two old words have grown into one, and some letters were lost on the way. It helps to know how that happens, because a great many Yorùbá words are made like this.'], at: [grows(HISTORY, 'eyinju', 'omoleti', 'agbari', 'irungbon')] },

  { part: 2, h: 'One sentence for every part', p: ['With the names you can already say three useful things: put your hand on it, wash it, and say that it hurts. Each of these sentences works with nearly any part of the body, so you learn the sentence once and then change only the part.'] },
  { id: 'touch', h: 'Put your hand on your head', before: ['The first sentence is good for a game with children, and also for practising by yourself. Touch a part of him, and he puts his hand there. Only the last word changes.', 'The sentence about the head is recorded slowly, so you hear every word by itself. The others are written the way people say them, with some of the words joined.'], at: [look('touch'), nojs(TOUCH)], after: ['The joined words come from the slow sentence. In {Fi ọwọ́ sí orí} you hear {fi}, {ọwọ́}, {sí} and {orí} one after the other. When people speak, <a href="../joining/#idea">{fi} and {ọwọ́} run together</a>, and so do {sí} and {orí}: {Fọwọ́ sórí}.', '{sórí} then means “on”, so you can name any part after it: {Fọwọ́ sórí imú}, put your hand on your nose.', 'There is no “your” in any of these sentences, because it is clear whose hand and whose nose you mean. You can add {rẹ}, “your”, if you like.'] },
  { id: 'play', h: 'Now without the English', before: ['Now only the Yorùbá sentence tells you what to do. Read it and touch the right place on him. Put your own hand there too, so that you remember the word with your body as well.'], at: [look('play'), '<div class="answer find"><p id="play-says" aria-live="polite"></p><button type="button" id="play-next" hidden>Another one</button></div>'] },
  { id: 'care', h: 'I washed my face', before: ['The second sentence is “I washed my …”. Its verb is {fọ}, as in {Mo fọ ojú mi}, “I washed my face”. You use the same verb for your teeth, because in Yorùbá you “wash” them. For combing your hair you need a different verb.'], at: [cards('care')] },
  { id: 'hurt', h: 'My knee is hurting me', before: ['The third sentence is the one you need at the doctor’s: “My … hurts”. In Yorùbá you say that the part is hurting you, so “me”, {mí}, comes at the end. <a href="../feelings/#visit">Hunger, cold and fear do something to you in the same way.</a> Touch the place that hurts, and he will tell you. <a href="../unwell/#where">In the lesson for somebody who is ill you can also say since when it has hurt.</a>'], at: [look('hurt'), nojs(HURT)], after: ['For most parts the verb is {dùn}, “to hurt”. But the head and the stomach have verbs of their own, and these say what kind of pain it is:'], more: [table(null, [['{Orí ń fọ́ mi.}<br>I have a headache.', 'Head is breaking me.'], ['{Inú ń run mí.}<br>I have a stomach ache.', 'Inside is crushing me.'], ['[[Orúnkún mi ń dùn mí.|ex:b4b933f9]]<br>My knee hurts.', 'My knee is hurting me.']]), para('You may be surprised by {dùn} here, if you have heard it about an orange that is sweet. It sounds the same, but it is a different word.')] },
  { id: 'ill', h: 'What is the matter?', before: ['A cough or a fever is not in one part of the body, so you cannot say it with “My … hurts”. Instead you say that the cough is “doing” you. The verb is {ṣe}, “to do”, and you need it for the question too, when you want to ask somebody what is wrong:'], at: [table(null, [['{Kí ló ń ṣe ẹ́?}<br>What is the matter with you?', 'What is doing you?'], ['{Ikọ́ ń ṣe mí.}<br>I have a cough.', 'Cough is doing me.'], ['{Ibà ń ṣe mí.}<br>I have a fever.', 'Fever is doing me.']])], after: ['When somebody has told you that, you say [[pẹ̀lẹ́|kit:pele_sorry]], because it is the word for somebody who is in pain. <a href="../feelings/#sorry">Yorùbá has two kinds of “sorry”, and the other one is for something that you did wrong.</a>', 'If it does not get better, you may need a hospital: [[Mo lọ sí ilé ìwòsàn láti gba oògùn.|ex:0005b2fd]] “I went to the hospital to get medicine.” <a href="../unwell/#part-4">What you say and hear at the doctor’s is in the lesson for somebody who is ill.</a>'] },

  { part: 3, h: 'What each part gives you', p: ['So far you have used the names to talk about a body. But most of the time you will meet them inside other words, where nobody is talking about a body at all. “Because” has {orí}, “head”, in it. “Minute” has {ojú}, “eye”, and “help” has {ọwọ́}, “hand”.', `That is why the next nine chapters take one part at a time and show you what is built from it, ${given} words and phrases in all. They are words for time, places, feelings, health and much else. Each chapter starts with what the part is used for, because that helps you to guess new words by yourself, and it ends with a list of all its words.`] },
  { id: 'open', before: ['Choose where you want to begin. Touch a part of him to see what it is used for and three of the words that it gives you.'], at: [look('open'), `<div class="answer"><div class="tells" id="open-tells">${CHAPTER.map((k_, i) => `<div data-k="${k_}"${k_ === 'head' ? ' class="on"' : ''}><p>{Y${k_}} is ${GIVES[k_].en}. ${GIVES[k_].use} <a href="#part-${i + 4}">Go to the chapter: ${GIVES[k_].words.length + GIVES[k_].phrases.length} words and phrases</a></p></div>`.replace(`{Y${k_}}`, yo(GIVES[k_].yo))).join('')}</div></div>`] },

  { part: 4, h: '{Ojú}, the face: what can be seen', p: ['{ojú} is the eye and the face, so it is used for what you can see: the day, the weather, the surface of a road, and the people whom you recognise. What you cannot see belongs to {inú}, the inside, which has the next chapter.'] },
  { id: 'elder', h: 'Grandma keeps her face', before: ['The difference between the face and the inside is easiest to see in a person. The basin is broken, so the boy and Grandma are both angry inside. But look at their faces: who shows it? Touch one of the round pictures to give them another feeling.'], at: [look('elder')], after: ['His face shows what he feels, because he is still a child. Grandma feels the same, but she does not let her face show it. A proverb expects this of an elder:'], more: [verse('elder')] },
  { id: 'day', h: 'The day has a face', before: ['The sky has a face as well, because everybody can see it. It looks different at dawn, in the rain and in the evening, and that is where the words for these times come from.'], at: [cards('day')], after: ['People look at the sky before they greet, too, because every time of the day has its own greeting. <a href="../greetings/">In the lesson about greetings you can move the sun over a street and greet the people in it.</a>'] },
  { id: 'minute', h: 'Every day, every minute', before: ['Since {ojúmọ́} is a day that you can see, people count with it. “Every day” is {lójoojúmọ́}: [[Ó yẹ kí o mu omi lójoojúmọ́.|ex:3c74ac1d]] “You should drink water every day.”', 'The word for a minute, which you need for <a href="../telling-time/#clock">telling the time</a>, has {ojú} in it for a different reason. Here it is the eye, because a blink is a very short time:'], at: [grows(HISTORY, 'iseju')] },
  { id: 'birds', h: 'Where the birds go at dawn', before: ['With {ojúmọ́} you can understand the beginning of an old proverb: {Bí ojúmọ́ mọ́}, “When day dawns”. It is about people who start work early and go straight to it, and it compares them with three birds.', 'At dawn each bird flies to the house of a seller. You can tell which house it is, because <a href="../in-colour/#part-6">each bird has the colour of what its seller sells</a>. Take each bird to the house of its own colour.'], at: [look('birds')], more: [`<p class="verse"><span lang="yo">${nfc(PROVERB)}</span> When day dawns, the cattle egret goes to the house of the chalk seller, the blue touraco to the house of the indigo seller, and the àlùkò to the house of the camwood seller.</p>`] },
  { id: 'road', h: 'The face of the road', before: ['What you can see of a thing on the ground is its surface, so that is its face. You need this word to say that somebody fell on the road.'], at: [cards('road')], after: ['Other things have a face too, and it is always the part that matters most for using them. The face of a market is the place where people buy and sell. The face of a machete is the side that cuts. But in the last word of this list {ojú} is an eye, because the word for greed is “the eye of an insect”:'], more: [table(['Yorùbá', 'Word by word', 'English'], [['{ojú ọjà}', 'face of the market', 'market-place'], ['{ojú àdá}', 'face of the machete', 'the sharp edge of a machete'], ['{ojúkòkòrò}', 'eye of an insect', 'greed']])] },
  { id: 'front', h: 'Where your face is', before: ['The side of you where your face is, is your front. So {ojú} is also in the word for “in front of”. That word begins with {ní}, “at”, and you will see {ní} in other words for places too.'], at: [grows(HISTORY, 'niwaju')], after: ['This is how you use it: [[Mo kọ ewì kan níwájú àwọn akẹ́kọ̀ọ́.|ex:147e0abb]] “I recited a poem in front of the students.”'] },
  { id: 'know-made', h: 'A familiar face', before: ['You recognise people by their faces. That is why {ojú} is in the words for meeting somebody in person, for somebody you know, and for somebody whom everybody knows.'], at: [cards('meet'), grows(HISTORY, 'ojulumo', 'gbajumo')] },

  { id: 'gives-face', h: 'Collection: {ojú}', before: ['Words and phrases with this part of the body:'], at: [gives('face')] },

  { part: 5, h: '{Inú}, the inside: what cannot be seen', p: ['{inú} is the inside of a box, a cup or a room. It is also the inside of a person, where nobody can see the feelings. That is why you need {inú} to say that you are happy or sad.'] },
  { id: 'in', before: ['Begin with the inside of a thing, because it gives you the word for “in”. {ní}, “at”, stands in front of it, as it did in “in front of”:'], at: [grows(HISTORY, 'ninu')], after: ['[[Olùkọ́ wà nínú kíláàsì.|ex:b7eadad9]] “The teacher is in the classroom.”'] },
  { id: 'feel', h: 'Sweet inside', before: ['For a feeling you say what your inside is like: it is sweet, or it is spoilt. The words for “sadness” and “anger” are made from the same pieces as these sentences. Once you know the sentences, you can recognise those words too.'], at: [table(['Yorùbá', 'Word by word', 'English'], [['{Inú mi dùn.}', 'My inside is sweet.', 'I am happy.'], ['{Inú mi bàjẹ́.}', 'My inside is spoilt.', 'I am sad.'], ['{ìbànújẹ́}', 'spoiling of the inside', 'sadness'], ['{Inú bí mi.}', 'My inside angers me.', 'I am angry.'], ['{ìbínú}', 'angering of the inside', 'anger']])], after: ['These are not the only feelings that are said with {inú}. <a href="../feelings/">You can learn more of them in the lesson about feelings.</a>'] },
  { id: 'police', h: 'The police officer inside', before: ['Your thoughts are inside you as well, and so is the voice that tells you when you have done something wrong. Nobody else can hear it, but it watches you as the police would. So your conscience is {ọlọ́pàá-inú}, “the police officer inside”.'] },

  { id: 'gives-inside', h: 'Collection: {inú}', before: ['Words and phrases with this part of the body:'], at: [gives('inside')] },

  { part: 6, h: '{Orí}, the head: the top, and your luck', p: ['Your head is at the top of you, so the top of a table or a tree is its {orí}. That gives you the word for “on”. But {orí} is also more than a place, because in Yorùbá thought your head carries your destiny. That is why it is in the words for good luck and for a birthday.'] },
  { id: 'on', h: 'At the head of the table', before: ['“On” is made like “in”, with {ní} in front. Only the first letter is different:'], at: [grows(HISTORY, 'lori')], after: ['You use it for the top of anything: [[Mo rí ọ̀kẹ́rẹ́ kan lórí igi.|ex:1537d26e]] “I saw a squirrel on a tree.” As in English, you can also talk “on” the phone: [[Bàbá ń sọ̀rọ̀ lórí fóònù.|ex:cc0a18a6]] “Father is talking on the phone.”'] },
  { id: 'there', h: 'On and onto', before: ['{lórí} is for a thing that is already at the top. If the thing is still on its way there, the word begins with another letter. Put the book on the table and compare the two:'], at: [cards('way')], after: ['This difference goes through all the words for places. <a href="../at-home/#part-2">In the lesson about the house you can carry a book from room to room and hear the first letter change.</a>'] },
  { id: 'because', h: 'Because', before: ['You can also say of a reason that it stands at the head of what follows from it. So {orí} is in the word for “because” too.'], at: [grows(HISTORY, 'nitori')], after: ['In a sentence the reason follows {nítorí}: [[Ọmọ náà ń rín ẹ̀rín nítorí pé ó gbọ́ àwàdà.|ex:47cfd9a3]] “The child is laughing because she heard a joke.”'] },
  { id: 'luck', h: 'A good head', before: ['The other use of {orí} is the head that carries your destiny. When something good happens to you, your head has done well for you, so people congratulate you on it.'], at: [cards('luck'), grows(HISTORY, 'oriire', 'orikadun')], after: ['Because so much depends on the head, {orí} can also stand for the whole person, as in the words for age and tax:'], more: [table(['Yorùbá', 'Word by word', 'English'], [['{ọjọ́ orí}', 'days of the head', 'age'], ['{owó orí}', 'money of the head', 'tax; bride-price']])] },
  { id: 'heads', h: 'Two heads', before: ['People also think with their heads, so the last word is about thinking. It is easy to remember from English, because in both languages people put their heads together.'], at: [cards('heads')], after: ['An old story tells how people talked with their heads before they had words. <a href="../heads-together/">Read the story of the two heads.</a>'] },

  { id: 'gives-head', h: 'Collection: {orí}', before: ['Words and phrases with this part of the body:'], at: [gives('head')] },

  { part: 7, h: '{Ọwọ́}, the hand: what people do for each other', p: ['{ọwọ́} is used for what people do with their hands, and very often for what they do for each other. You can see that in the sentence which you will probably need first: to ask for help, you say “Help me at the hand”.'] },
  { id: 'help', at: [cards('help')], after: ['In “Help me at the hand” the person comes first and then the part, and the part has {ní} in front of it. <a href="../after-the-verb/#part-4">That is a rule: whatever comes second after a verb gets {ní}.</a>', 'So if you want to offer help, you change only the person: [[Báwo ni mo ṣe lè ràn ọ́ lọ́wọ́?|ex:5f1d993d]] “How can I help you?” And when you thank somebody for help, you need the noun, which is built from the same pieces: [[Ẹ ṣé fún ìrànlọ́wọ́ yín.|ex:554f914f]] “Thank you for your help.”', 'You even give thanks at the hand of the one you thank: [[A dúpẹ́ lọ́wọ́ Ọlọ́run fún ọdún tuntun.|ex:45414134]] “We thank God for the new year.”'] },
  { id: 'use', h: 'Don’t touch', before: ['If somebody is about to touch something hot or something that can break, you say “Don’t touch”. You will need this most often with children. Its verb, {fọwọ́}, is the one from “Put your hand on your head”: {fi}, “use”, and {ọwọ́}. <a href="../doing/#part-2">With {fi} you can name any other tool too, for example a cloth or a comb.</a>'], at: [cards('use')] },
  { id: 'work', h: 'Many hands', before: ['When many people help each other with the same job, their hands belong together. The Yorùbá word for working together says that the hands are tied to each other.'], at: [cards('work')] },
  { id: 'side', h: 'Turn left', before: ['Your arms help you to give directions as well, because you have one on each side. So {apá}, “arm”, is also the word for “side”, and to send somebody to the left you say “to the left arm”.'], at: [cards('hands')], after: ['The right hand is {ọwọ́ ọ̀tún}. For the left hand there is a second name, because {òsì}, “left”, sounds close to {òṣì}, a word for poverty. So that they do not have to say anything like it, people often call the left hand {ọwọ́ àlàáfíà}, “the hand of peace”.'] },

  { id: 'gives-hand', h: 'Collection: {ọwọ́}', before: ['Words and phrases with this part of the body:'], at: [gives('hand')] },

  { part: 8, h: '{Etí}, the ear: what you hear, and the edge', p: ['{etí} is used for what you hear, and because people remember what they have heard, it is also used for remembering. It has a second use as well. Your ears are at the edges of your head, so {etí} is also the edge of a thing.'] },
  { id: 'remember', h: 'Reminded at the ear', before: ['Somebody who reminds you of something says it into your ear. So “Remind me” is made like “Help me at the hand”, but with the ear.'], at: [cards('ear')], after: ['If somebody does not want to say a thing openly, they only pull you by the ear. This is how you say that somebody gave you a hint: {Ó fà mí létí}, “He pulled me by the ear”.'] },
  { id: 'ranti', before: ['You can also remember something by yourself. The word for that is made from the same two pieces, but now nobody else is in it:'], at: [grows(HISTORY, 'ranti')] },
  { id: 'child', h: 'The child of the ear', before: ['An ear should listen, so elders speak about the ear when somebody does not. In the names of the small parts you met the eardrum, the child in the ear. This proverb says what that child eats:'], verse: SAYING.child, after: ['People say it about somebody who behaves badly and has to listen to a scolding, because words are all that this child gets. Another proverb is for somebody who has to settle a quarrel. It tells the ear to listen to both sides:'], more: [verse('ear')] },
  { id: 'edge', h: 'The edge', before: ['Your ears are at the edges of your head. So when people say {etí} about a thing, such as a cloth or a mat, they mean its edge.'], at: [table(['Yorùbá', 'Word by word', 'English'], [['{etí aṣọ}', 'ear of the cloth', 'the edge of the cloth'], ['{etí ẹní}', 'ear of the mat', 'the edge of the mat'], ['{Etí-Ọ̀sà}', 'ear of the lagoon', 'Eti-Osa, in Lagos']])] },

  { id: 'gives-ear', h: 'Collection: {etí}', before: ['Words and phrases with this part of the body:'], at: [gives('ear')] },

  { part: 9, h: '{Ẹnu}, the mouth: speaking, and the way in', p: ['{ẹnu} is used in three ways. It is your own mouth. Because you speak with your mouth, it also stands for talking. And because a mouth is an opening, it is the opening or the edge of a thing.'] },
  { id: 'mouth', before: ['With your own mouth you show that you are surprised, because it falls open. You also kiss with it. Both sentences have {ẹnu} in the verb.'], at: [cards('mouth')] },
  { id: 'talk', h: 'When the mouth is finished', before: ['When {ẹnu} stands for talking, it can tell you that the talking is over. Once everybody has finished, you can decide, and that is how the word for “decide” is made:'], at: [grows(HISTORY, 'pinnu')], after: ['You can also use {ẹnu} to say how somebody talks, or to say that somebody is made to talk, as in an interview:'], more: [table(['Yorùbá', 'Word by word', 'English'], [['{Ẹnu rẹ̀ dùn.}', 'His mouth is sweet.', 'He is good at persuading people.'], ['{fọ̀rọ̀ wá lẹ́nu wò}', 'use words to search in the mouth', 'to interview']]), para('But sometimes it is wiser to say nothing. A proverb tells you that you do not have to talk about everything you see:'), verse('seen')] },
  { id: 'things', h: 'The mouth of the way', before: ['The third use is for things. You go into a house by its doorway, so the doorway is its mouth. A knife has a mouth too, and that is the edge that cuts.'], at: [table(['Yorùbá', 'Word by word', 'English'], [['{ẹnu ọ̀nà}', 'mouth of the way', 'doorway'], ['{Ọ̀bẹ yìí kú lẹ́nu.}', 'This knife has died at the mouth.', 'This knife is blunt.']])] },

  { id: 'gives-mouth', h: 'Collection: {ẹnu}', before: ['Words and phrases with this part of the body:'], at: [gives('mouth')] },

  { part: 10, h: '{Ẹ̀yìn}, the back: behind, and after', p: ['{ẹ̀yìn} is your back, so it is used for what is behind you. What is behind you can also come later than you, or happen when you are not there to see it. So {ẹ̀yìn} is used for these as well.'] },
  { id: 'behind', before: ['“Behind” is made in the same way as “on”, and here too {ní} begins with an l:'], at: [grows(HISTORY, 'leyin')], after: ['For a place it is “behind”: [[Ìgbálẹ̀ náà wà lẹ́yìn ilẹ̀kùn.|ex:0697afee]] “The broom is behind the door.”', 'For a time it is “after”: [[A rí òṣùmàrè ní òfuurufú lẹ́yìn òjò.|ex:88e8cd1e]] “We saw a rainbow in the sky after the rain.”', 'With a person it can mean that the person was not there. {lẹ́yìn mi}, “at my back”, can also mean “while I was away”.'] },
  { id: 'friends', h: 'Who is at your back?', before: ['You cannot see what people do at your back, so it may be bad for you or good for you. Yorùbá has a word for each.'], at: [cards('back')] },

  { id: 'gives-back', h: 'Collection: {ẹ̀yìn}', before: ['Words and phrases with this part of the body:'], at: [gives('back')] },

  { part: 11, h: '{Ara}, the body: all of you', p: ['Each part of the body has given you its own words. For things that concern all of you, such as your health, your strength or yourself, Yorùbá uses the word for the whole body, {ara}.'] },
  { id: 'well', h: 'Well and healthy', before: ['If somebody asks how you are after an illness, you answer with {ara}, because one part may have hurt, but now all of you is well. The word for “health” has {ara} in it too.'], at: [cards('well'), grows(HISTORY, 'ilera')] },
  { id: 'power', h: 'What carries the body', before: ['A healthy body is strong, and the word for “strength” has {ara} in it as well. To understand it you need the verb {gbé}, “to lift” or “to carry”. You can lift a hand or carry dishes, so see first how {gbé} works there:'], at: [cards('carry')] },
  { id: 'gbe-made', h: 'What you can do with a body', before: ['You can lift or move your own body too. People lift it to set off, they shift it to make way for somebody, and proud people carry it high. Yorùbá has a word for each of these.'], at: [cards('lift')] },
  { id: 'self', h: 'Yourself', before: ['Because {ara} is all of a person, you also need it to say “myself” or “yourselves”. You can use this sentence at the end of a game or a lesson, when everybody has done well:'], at: [cards('self')] },
  { id: 'wall', h: 'The body of the wall', before: ['Things have an {ara} too. You need it when something is on a wall. {lórí}, “at the head”, would put the picture on top of the wall, so you say that it is “at the body of the wall”.'], at: [cards('wall')] },

  { id: 'gives-body', h: 'Collection: {ara}', before: ['Words and phrases with this part of the body:'], at: [gives('body')] },

  { part: 12, h: 'The foot, the heart and the chest', p: ['These three parts are in fewer words, so they share one chapter. But you will often need the words themselves: a step, at once, trust and courage.'] },
  { id: 'step', at: [cards('step')], after: ['If something has to happen at once, there is no time for a second step. The word is {lẹ́sẹ̀kẹsẹ̀}, and the foot is in it twice: “at foot and foot”.'] },
  { id: 'trust', h: 'Heart and chest', before: ['The heart and the chest are for what you feel about other people and about danger. To trust somebody you need your heart, {ọkàn}, and to be brave you need your chest, {àyà}.'], at: [cards('heart'), grows(HISTORY, 'igboya')], after: ['You also need your heart to think hard. It must not run off in different directions, so you put it together: {pọkàn pọ̀} is “to concentrate”.'] },

  { id: 'gives-foot', h: 'Collection: the foot, the heart and the chest', before: ['Words and phrases with this part of the body:'], at: [gives('foot')] },

  { part: 13, h: 'Now put them together', p: ['You now know what each part is used for. Here you can use that in three ways: to find his shoes with the words for places, to see the parts of the body in a landscape, and to work out words that nobody has explained to you.'] },
  { id: 'shoes', h: 'Where are his shoes?', before: ['He cannot find his shoes, so help him look. For three of the four places you will hear a part of the body, because the words for places are made from them.'], at: [told('shoes', SHOES)] },
  { id: 'find', h: 'Now without the English', before: ['Now it is the other way round: he has written down where his shoes are, and you put them there. Read to the end of the sentence, because the place comes last.'], at: ['<div class="look" data-scene="find"></div><div class="answer find"><p id="find-says" aria-live="polite"></p><button type="button" id="find-next" hidden>Another sentence</button></div>', nojs(FIND)] },
  { id: 'land', h: 'Faces, ears and a mouth', before: ['A landscape has parts of the body too. Before you touch a place, say which part you think it has. Remember what each part is used for: an {ojú} can be seen, an {etí} is an edge, and an {ẹnu} is an opening.'], at: [told('land', LAND)] },
  { id: 'patterns', h: 'Four patterns', before: ['Four small words came back again and again, each time with another part of the body. If you know them, you can often work out a word that you have never heard.'], at: [table(['Pattern', 'With parts of the body'], [['{ní}, at', '{lórí} on<br>{nínú} in<br>{lẹ́yìn} behind'], ['{fi}, use', '{fọwọ́kàn} touch<br>{fẹnukò} kiss<br>{foríkorí} think it over together'], ['{gbé}, lift, carry', '{gbéra} set off<br>{ìgbésẹ̀} a step<br>{gbọ́kàn lé} trust'], ['do something to {mí}, me, at a part', '{ràn mí lọ́wọ́} help me<br>{yà mí lẹ́nu} surprise me<br>{rán mi létí} remind me']])] },
  { id: 'guess', h: 'Words you have never met', before: ['Try this with four words that were not in any chapter. Look at the old words that each one is built from, and choose what you think it means.'], at: [look('guess'), '<div class="answer find guess"><p id="guess-says" aria-live="polite"></p><div id="guess-choices"></div><button type="button" id="guess-next" hidden>Another word</button></div>', `<ul class="nojs answer">${GUESS.map(({ word }) => `<li>${HISTORY[word].of.filter((o) => o.en).map((o) => `${yo(o.yo)}, ${o.en}`).join(' + ')}: ${yo(HISTORY[word].yo)}, ${HISTORY[word].en}</li>`).join('')}</ul>`], after: ['You can do this with any long Yorùbá word that you meet. Look for a part of the body in it first, and then ask what that part is used for.'] },

  { part: 14, h: 'All the names in a list', p: ['Here are all the names once more, so that you can look one up quickly. Touch a red word to hear it. The black ones are not recorded yet. The small words say what a name is made of.'] },
  { id: 'names', at: [list], after: [`People often type them without the marks: ${['head', 'hand', 'foot', 'eye', 'ear', 'mouth'].map((n) => words[n].display.normalize('NFD').replace(/\p{M}/gu, '')).join(', ')}.`], q: 'Where this comes from: the recordings are our own. The other names, and what the words are made of, are from Wiktionary. The market, the knives, the hint, the sweet mouth and the wall are from E. C. Rowlands’ Teach Yourself Yoruba, the cough and the question before it from a course of the University of Wisconsin, and the proverbs from Oyekan Owomoyela’s The Good Person. We made some sentences ourselves after recorded ones: {àwòrán náà wà lára ògiri}, most of those with {fi ọwọ́ sí} and {ń dùn mí}, and three about his shoes. What we say about the use of each part, for example that {ojú} is for things that you can see, is our own way to keep the words in order. It is not a rule.' }
];
for (const t of ['òṣì', 'ọwọ́ ọ̀tún', 'ọwọ́ àlàáfíà', 'ọlọ́pàá-inú', 'sórí', 'ara mi ò yá', 'kí ló ń ṣe ẹ́', 'ikọ́ ń ṣe mí', 'ibà ń ṣe mí', 'ojú ọjà', 'ojú àdá', 'ọ̀bẹ yìí kú lẹ́nu', 'ẹnu rẹ̀ dùn', 'fọ̀rọ̀ wá lẹ́nu wò', 'etí aṣọ', 'etí ẹní', 'ó fà mí létí', 'lẹ́yìn mi', 'ojúkòkòrò', 'ìwúrí', 'owó orí', 'ọjọ́ orí', 'lẹ́sẹ̀kẹsẹ̀', 'pọkàn pọ̀', 'ìbínú', 'ìbànújẹ́', 'inú bí mi', 'inú mi dùn', 'inú mi bàjẹ́', 'ẹ jọ̀ọ́, ẹ yẹra fún mi', 'ojú ọjọ́', 'ihò imú', 'ọrùn ọwọ́']) s(t, '');
const TOC = [['The names', 'The finger of the foot, and the egg of the eye.', 'Names'], ['One sentence for every part', 'Put your hand on it, wash it, and say that it hurts.', 'Say it'], ['What each part gives you', 'Touch a part to see which words are built from it.', 'Key'], ['{Ojú}, the face', 'The day, the road and people you know.', '{ojú}'], ['{Inú}, the inside', 'In a room, and in your feelings.', '{inú}'], ['{Orí}, the head', 'On the table, congratulations and birthdays.', '{orí}'], ['{Ọwọ́}, the hand', 'Help me, don’t touch, turn left.', '{ọwọ́}'], ['{Etí}, the ear', 'Remind, remember, and the edge of things.', '{etí}'], ['{Ẹnu}, the mouth', 'Surprise, decide, and go in at the door.', '{ẹnu}'], ['{Ẹ̀yìn}, the back', 'Behind, after, gossip and support.', '{ẹ̀yìn}'], ['{Ara}, the body', 'Health, strength, pride and yourself.', '{ara}'], ['The foot, the heart and the chest', 'A step, trust and courage.', '{ẹsẹ̀}'], ['Now put them together', 'Find his shoes, and guess words you have never met.', 'Use it'], ['All the names in a list', 'To come back to.', 'List']];
const more = `<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
${[['First the names, and three sentences', 0, 2], ['The main section', 2, 12], ['Then try it out', 12, 14]].map(([h, a_, z]) => `<h3>${h}</h3>\n<ol>\n${TOC.slice(a_, z).map(([a, b], i) => `<li${a_ === 2 && i ? ' class="sub"' : ''}><b>${a_ + i + 1}</b> <a href="#part-${a_ + i + 1}">${prose(a)}</a> ${b}</li>`).join('\n')}\n</ol>`).join('\n')}</div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where many" aria-label="Parts of this page">${TOC.map((t, i) => `<a href="#part-${i + 1}"><b>${i + 1}</b> <span>${prose(t[2])}</span></a>`).join('')}</nav>`;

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
<link rel="stylesheet" href="../looks/wide.css">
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
<p>${prose('{orí} is “head”. You will also find it in these words, although nobody is talking about a head there:')}</p>
${table(null, [['[[lórí|kit:lori_atop]]', 'at the head', 'on'], ['{ọjọ́ orí}', 'days of the head', 'age'], ['{oríire}', 'good head', 'good luck'], ['{foríkorí}', 'head touching head', 'to think it over together']])}
<p>${prose('Many Yorùbá words are built from parts of the body in this way. So it pays to learn the parts well: when you meet a new word, you will often recognise a piece of it. You also need them in everyday sentences, for example to ask for help or to say that you are well.')}</p>
<p><a href="#names">See all ${all.length} names in one list.</a></p>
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
write(import.meta.url, { 'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', words, history: Object.fromEntries(Object.entries(HISTORY).map(([key, { how, ...w }]) => [key, w])), say: SAY, birds: BIRDS, touch: TOUCH, play: PLAY, find: FIND, open: OPEN, guess: GUESS, moments: Object.fromEntries(Object.entries(M).flatMap(([key, l]) => l.map(({ p, ...m }, i) => [`${key}-${i}`, [m]]))), hurt: HURT, land: bare(LAND), shoes: bare(SHOES), chart: Object.fromEntries(LIST.flatMap((l) => l.slice(1)).filter((x) => typeof x !== 'string').map((x) => [x.en, x.yo])) }, null, 1) + '\n', 'index.html': html, 'wall.js': wall }, 'dev/games/yoruba/body/build.mjs');
console.log(`${all.length} names, ${Object.keys(words).length} of them recorded; ${known.size} written forms looked up; ${Object.keys(SAY).length} sounds under the wall`);
