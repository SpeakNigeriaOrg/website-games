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
  river: { ...made(row('The ear of the river.', W('ear'), s('odò', 'river')), 'etídò', 'the riverside'), p: ['{etídò} is the riverside: the ear, or the edge, of the river.'] },
  sea: { ...made(row('The ear of the sea.', W('ear'), s('òkun', 'sea')), 'etíkun', 'the seaside'), p: ['The sea has an ear too. {etíkun} is the seaside.'] }
};

// ---- pictures in which the reader does what the words say. Each one stands by itself with its words under it: nothing waits behind a tab
const again = 'Touch it to do it again';
const M = {
  care: [
    { t: 'Teeth', pic: 'brush', act: 'Bring the brush to his teeth', undo: again, row: sent('465d0445', 'We must brush our teeth twice a day.', ['we', 'must', 'always', 'wash', 'teeth', 'our', 'twice', 'every day']), p: ['In Yorùbá you wash your teeth, {fọ}, just as you wash your feet.'] },
    { t: 'Hair', pic: 'combing', act: 'Pull the comb through his hair', undo: again, row: sent('9e5a34da', 'I combed my hair with a comb.', ['I', 'use', 'comb', 'to comb', 'hair', 'my']), p: ['{òòyà} is the comb, and {ya} is what you do with it.'] },
    { t: 'Feet', pic: 'feet', act: 'Put his feet into the water', undo: again, row: sent('83408788', 'I washed the soles of my feet after playing.', ['I', 'wash', 'soles', 'my', 'after', 'playing']), p: ['{àtẹ́lẹsẹ̀} is the sole, and {àtẹ́lẹwọ́} is the palm. Listen for {ẹsẹ̀}, “foot”, and {ọwọ́}, “hand”, at the end.'] }
  ],
  day: [
    { t: 'Dawn', pic: 'dawn', blank: 1, act: 'Wipe the night off its face', undo: 'Touch it, and it is night again', row: made(row('The face is clear.', face, k('mo_clean', 'clear')), 'ojúmọ́', 'dawn, day'), p: ['{mọ́} is “to be clean”. You can say it of a room: [[Yàrá mi mọ́ gan-an.|ex:0625c53f]] “My room is very clean.” At dawn it is the face of the day that is clean.'] },
    { t: 'The weather', pic: 'weather', act: 'Pull the cloud over the sun', undo: 'Pull the cloud away again', row: row('The weather', face, day), p: ['{ojú ọjọ́}, “the face of the day”, is the weather. In the morning you look at that face and you know what to wear.'] },
    { t: 'The sky', pic: 'sky', act: 'Take the bird up into the sky', undo: 'Touch the bird to do it again', row: sent('67699348', 'The bird flew up into the sky.', ['bird', 'the', 'fly', 'up', 'go', 'to', 'face', 'heaven']), p: ['{ọ̀run} is “heaven”, and what we see of it is its face. So {ojú ọ̀run} is the sky.'] },
    { t: 'Evening', pic: 'dusk', blank: 1, act: 'Let the sun down', undo: 'Touch the sun to bring it back', row: made(row('The face grows soft.', face, k('ro_soft', 'soft')), 'ojúrọ̀', 'evening'), p: ['{rọ̀} is “to be soft”. Rice gets soft in the pot, and in the evening the face of the sky does: the light is not so hard any more.'] }
  ],
  road: [
    { t: 'On the road', pic: 'fall', act: 'Let him run home with the water', undo: 'Touch him to see it again', row: sent('b310d1cb', 'The child fell on the road.', ['child', 'the', 'fell', 'at the face of', 'road']), p: ['{lójú} is “at the face”. The face of a road is the part that you walk on.'] }
  ],
  meet: [
    { t: 'Face to face', pic: 'faces', act: 'Bring his sister to him', undo: 'Touch his sister to do it again', row: made(row('Face touches face.', face, meet, face), 'ojúkojú', 'face to face'), p: ['You are in the same room and not on the phone. That is {ojúkojú}.'] }
  ],
  way: [
    { t: 'On the table', pic: 'book', act: 'Take the book to the table', undo: 'Touch the book to do it again', row: sent('8028d52a', 'He put the book on the table.', ['he', 'carry', 'book', 'the', 'to the head of', 'table']), then: sent('ee6f2df5', 'The book is on the table.', ['book', 'the', 'is', 'at the head of', 'table']), p: ['On its way the word is {sórí}, from {sí}, “to”. When the book lies there it is {lórí}, from {ní}, “at”.'] }
  ],
  luck: [
    { t: 'Congratulations', pic: 'prize', act: 'Give him the prize', undo: again, row: sent('d8291a6b', 'Congratulations!', ['greetings', 'a good head']), p: ['{oríire} is good luck: {orí}, “head”, and {ire}, “good”. So you greet him for his good head.'] }
  ],
  heads: [
    { t: 'Heads together', pic: 'heads', act: 'Put the two heads together', undo: 'Touch his sister to do it again', row: made(row('Use a head to touch a head.', use, W('head'), meet, W('head')), 'foríkorí', 'to think it over together'), p: ['When you put your heads together in English, you think about a problem. {foríkorí} is the same.'] }
  ],
  help: [
    { t: 'At the hand', pic: 'hand', act: 'Bring Mother to help him', undo: 'Touch Mother to do it again', row: sent('c7257e12', 'Please help me.', ['please', 'help', 'me', 'at the hand']), p: ['The basin is too heavy for two hands. When somebody helps you, they help you at the hand.'] },
    { t: 'A baby', pic: 'baby', act: 'Lift the baby into her arms', undo: again, row: sent('9707499d', 'The baby is crying.', ['child', 'of the hand', 'the', 'is', 'crying']), p: ['A baby cannot walk yet, so somebody has to carry it. It is {ọmọ ọwọ́}, “a child of the hand”.'] }
  ],
  use: [
    { t: 'Touch', pic: 'food', act: 'Pull his hand away from the food', undo: again, row: sent('e0f62829', 'Don’t touch the food.', ['don’t', 'use hand', 'touch', 'food', 'the']), p: ['{fọwọ́} is {fi}, “use”, and {ọwọ́}, “hand”. So you say “Don’t use a hand to touch the food”.'] },
    { t: 'On the head', pic: 'pat', act: 'Take the hand off his head', undo: again, row: sent('18acb36c', 'Don’t touch my head.', ['don’t', 'do', 'touch', 'me', 'at', 'head']), p: ['First me, then the part of me, as in “Help me at the hand”.'] }
  ],
  hands: [
    { t: 'Hands up', pic: 'raise', act: 'Pull his hand up', undo: again, row: sent('ed5dea1a', 'The child raised his hand.', ['child', 'the', 'lift', 'hand', 'his', 'up']), p: ['{gbé} is “to lift” or “to carry”. It comes back when we get to {ara}, the body. {rẹ̀} is “his” or “her”.'] },
    { t: 'Turn left', pic: 'left', act: 'Send him to the left', undo: 'Touch him to do it again', row: sent('277d2fbe', 'Please, turn left.', ['please', 'turn', 'to', 'side', 'left']), p: ['{apá òsì} is the left side. {apá} is the word for “arm”, so you can also read it as “the left arm”.'] }
  ],
  work: [
    { t: 'Hands together', pic: 'hands', act: 'Bring his sister to the basin', undo: 'Touch his sister to do it again', row: made(row('Tie hand and hand together.', i_, use, W('hand'), s('so', 'tie'), W('hand'), s('pọ̀', 'together')), 'ìfọwọ́sowọ́pọ̀', 'working together'), p: ['{ìfọwọ́sowọ́pọ̀} looks long, but you know most of it already. {ọwọ́} is in it twice.'] }
  ],
  ear: [
    { t: 'At the ear', pic: 'ear', act: 'Take the old photograph to Grandma', undo: 'Touch the photograph to do it again', row: sent('cb94dd0b', 'This picture reminds me of my childhood.', ['picture', 'this', 'remind', 'me', 'at the ear', 'time', 'childhood', 'my']), p: ['Grandma sees herself as a girl. What reminds you of something reminds you at the ear.'] }
  ],
  mouth: [
    { t: 'At the mouth', pic: 'mouth', act: 'Put Uncle on the chair', undo: 'Touch Uncle to do it again', row: sent('6d063874', 'His behaviour surprised me.', ['behaviour', 'his', 'open', 'me', 'at the mouth']), p: ['Uncle is dancing on a chair. In English your jaw drops. In Yorùbá he opens you at the mouth.'] },
    { t: 'Kiss', pic: 'kiss', act: 'Bring the child to his mother', undo: 'Touch him to do it again', row: line('ọmọ náà fẹnukò ìyá rẹ̀', 'The child kissed his mother.', 'child', 'the', 'kiss', k('iya_mother', 'mother'), 'his'), p: ['{fẹnukò} is made like the word for touching with a hand: use the mouth to touch.'] }
  ],
  back: [
    { t: 'Gossip', pic: 'gossip', act: 'Bring the girl to Mother', undo: 'Touch the girl to do it again', row: row('Gossip', s('ọ̀rọ̀', 'words'), as(W('back'), 'of the back')), p: ['Uncle does not hear what they say about him. Words at somebody’s back are {ọ̀rọ̀ ẹ̀yìn}, “gossip”.'] },
    { t: 'Support', pic: 'push', act: 'Let his sister push him', undo: 'Touch his sister to do it again', row: made(row('Pushing at the back.', s('à', ''), s('tì', 'push'), s('lẹ́yìn', 'at the back')), 'àtìlẹ́yìn', 'support'), p: ['But a good friend can stand at your back too. {tì lẹ́yìn}, “push at the back”, is to support somebody.'] }
  ],
  well: [
    { t: 'Well again', pic: 'healthy', act: 'Help him up', undo: 'Touch him to do it again', row: sent('d2447a76', 'I am feeling well.', ['body', 'my', 'is fit', 'well']), p: ['His body is fit, so he is well. If you are not well, you put {ò}, “not”, in the middle: {Ara mi ò yá.}'] }
  ],
  carry: [
    { t: 'Carry dishes', pic: 'serve', act: 'Give him the dishes', undo: again, row: made(row('One that carries dishes.', a_, as(carry, 'carries'), k('awo_plate', 'dishes')), 'agbáwo', 'a waiter, a waitress'), p: ['Somebody who carries dishes is {agbáwo}, a waiter.'] },
    { t: 'Carry the body', pic: 'strong', act: 'Lift him up', undo: 'Touch him to do it again', row: made(row('What carries the body.', as(a_, 'what'), as(carry, 'carries'), body), 'agbára', 'strength, power'), p: ['And what carries your body? Your strength, {agbára}. It is also the word for electric power, and for the power of a government.'] }
  ],
  lift: [
    { t: 'Off we go', pic: 'rise', act: 'Lift him off the mat', undo: 'Touch him to do it again', row: made(row('Lift the body.', as(carry, 'lift'), body), 'gbéra', 'to set off'), p: ['You lift your body off the mat and go. A plane does this too when it takes off.'] },
    { t: 'Make way', pic: 'aside', act: 'Move Uncle out of the way', undo: 'Touch Uncle to do it again', row: made(row('Shift the body.', s('yẹ̀', 'shift'), body), 'yẹra', 'to make way'), p: ['If somebody is in your way, you can ask them to shift their body: {Ẹ jọ̀ọ́, ẹ yẹra fún mi}, “Please, let me pass”.'] },
    { t: 'Too high', pic: 'proud', act: 'Lift him higher', undo: 'Touch him to do it again', row: made(row('Carrying the body high.', i_, carry, body, s('ga', 'high')), 'ìgbéraga', 'pride, arrogance'), p: ['He carries his body higher than everybody else does. That is what pride looks like.'] }
  ],
  self: [
    { t: 'Clap', pic: 'clap', act: 'Bring his hands together', undo: again, row: line('pàtẹ́wọ́ fún ara yín', 'Clap for yourselves!', k('patewo_clap', 'clap'), k('fun_give', 'for'), body, 'your'), p: ['{ara yín} is “your body”, and that is how you say “yourselves”. {pàtẹ́wọ́} has {ọwọ́} at its end, because you clap with your hands.'] }
  ],
  wall: [
    { t: 'On the wall', pic: 'hang', act: 'Hang up the picture', undo: again, row: line('àwòrán náà wà lára ògiri', 'The picture is on the wall.', k('aworan_picture', 'picture'), 'the', 'is', 'at the body of', 'wall'), p: ['{lára} is “at the body”.'] }
  ],
  step: [
    { t: 'A step', pic: 'step', act: 'Lift his foot', undo: 'Touch his foot to do it again', row: made(row('Lifting the foot.', i_, as(carry, 'lift'), W('foot')), 'ìgbésẹ̀', 'a step'), p: ['You lift one foot and put it down again: that is a step.'] }
  ],
  heart: [
    { t: 'Heart on somebody', pic: 'heart', act: 'Carry his heart to Grandma', undo: 'Touch the heart to do it again', row: made(row('Carry the heart and rest it on somebody.', carry, s('ọkàn', 'heart'), s('lé', 'upon')), 'gbọ́kàn lé', 'to trust somebody'), p: ['If you trust somebody, you carry your heart to them and leave it there.'] }
  ]
};

// ---- words that grow out of older ones: [the new word, its original words, which old letter each new letter was, what to notice, where a tone went]
const eye = as(W('eye'), 'eye'), head = W('head'), ear = W('ear'), hand = W('hand'), use_ = use;
const HISTORY = {
  eyinju: grown(s('ẹyinjú', 'eyeball'), [s('ẹyin', 'egg'), eye], [0, 1, 2, 3, 5, 6], 'The eyeball is “the egg of the eye”.'),
  omoleti: grown(s('ọmọlétí', 'eardrum'), [s('ọmọ', 'child'), at_, ear], [0, 1, 2, 3, 5, 6, 7], 'The eardrum is “the child in the ear”.', { 4: 4 }),
  agbari: grown(s('agbárí', 'skull'), [s('igbá', 'calabash'), head], [0, 1, 2, 3, 5, 6], 'The skull is “the calabash of the head”. A calabash is a round, hard gourd that is used as a bowl.'),
  irungbon: grown(s('irùngbọ̀n', 'beard'), [W('hair'), s('àgbọ̀n', 'chin')], [0, 1, 2, 3, 5, 6, 7, 8], 'The beard is “the hair of the chin”.', { 2: 4 }),
  lori: grown(k('lori_atop', 'on'), [at_, head], [0, 2, 3, 4], '{orí} is your head, and it is also the top of a thing. Here the n of {ní} turns into an l.', { 1: 1 }),
  leyin: grown(s('lẹ́yìn', 'behind'), [at_, W('back')], [0, 2, 3, 4, 5], '{ẹ̀yìn} is your back, and the back of a door or a house.', { 1: 1 }),
  ninu: grown(k('ninu_inside', 'in'), [at_, inside], [0, 1, 3, 4], '{inú} is your inside. A room, a cup and a box have one too.'),
  niwaju: grown(s('níwájú', 'in front of'), [at_, s('iwájú', 'front')], [0, 1, 3, 4, 5, 6], 'At the end of {iwájú}, “front”, you can see {ojú}. Your front is where your face is.'),
  ranti: grown(k('ranti_remember', 'remember'), [k('ran_send', 'remind'), ear], [0, 1, 2, 4, 5], 'To remember is “to remind the ear”.'),
  ojulumo: grown(s('ojúlùmọ̀', 'somebody you know'), [face, s('ní', 'have'), i_, k('mo_know', 'know')], [0, 1, 2, 3, 5, 6, 7], 'You know this person’s face.'),
  gbajumo: grown(s('gbajúmọ̀', 'famous person'), [k('gba_to_take', 'receive'), face, k('mo_know', 'know')], [0, 1, 2, 4, 5, 6, 7], 'Everybody knows this person’s face.'),
  ilera: grown(s('ìlera', 'health'), [i_, s('le', 'be firm'), body], [0, 1, 2, 4, 5], 'If your body is firm, you are healthy.'),
  oriire: grown(s('oríire', 'good luck'), [head, s('ire', 'good')], [0, 1, 2, 3, 4, 5], 'If your head is good, you are lucky.'),
  pinnu: grown(s('pinnu', 'decide'), [s('pin', 'come to an end'), W('mouth')], [0, 1, 2, 4, 5], 'When the mouth has come to an end, the talking is over and you have decided.'),
  igboya: grown(s('ìgboyà', 'courage'), [i_, s('gbó', 'be emboldened'), W('chest')], [0, 1, 2, 3, 5, 6], 'Courage is in the chest.'),
  // these five are only in the guessing game at the end
  ibose: grown(s('ìbọ̀sẹ̀', 'sock'), [i_, s('bọ̀', 'put on'), W('foot')], [0, 1, 2, 4, 5], ''),
  ibowo: grown(s('ìbọ̀wọ́', 'glove'), [i_, s('bọ̀', 'put on'), hand], [0, 1, 2, 4, 5], ''),
  yeti: grown(s('yẹtí', 'earring'), [s('yẹ', 'adorn'), ear], [0, 1, 3, 4], ''),
  irori: grown(s('ìrọ̀rí', 'pillow'), [i_, k('ro_soft', 'soft'), head], [0, 1, 2, 4, 5], ''),
  etikun: grown(s('etíkun', 'seaside'), [as(W('ear'), 'edge'), s('òkun', 'sea')], [0, 1, 2, 4, 5, 6], ''),
  orikadun: grown(s('oríkádún', 'birthday'), [head, s('ká', 'overcome'), k('odun_year', 'year')], [0, 1, 2, 3, 4, 6, 7, 8], 'Your head has come through another year.')
};

const SAYING = Object.fromEntries(Object.entries({ seen: ['Bí ojú bá rí, ẹnu a dákẹ́.', 'When the eye has seen it, the mouth keeps quiet.'], child: ['Ọ̀rọ̀ lọmọ etí ńjẹ.', 'Words are what the child of the ear eats.'], elder: ['Inú burúkú làgbà ńní, àgbà kì í ní ojú burúkú.', 'An elder may have a bad inside, but an elder does not have a bad face.'], ear: ['Etí, gbọ́ èkejì kí o tó dájọ́.', 'Ear, hear the other side before you judge.'] }).map(([key, [t, en]]) => { s(t.replace(/ /g, ' '), ''); return [key, [t, en]]; }));
const PROVERB = 'Bí ojúmọ́ mọ́ lékèélékèé a yalé ẹlẹ́fun, agbe a yalé aláró, àlùkò a yalé olósùn.'; s(PROVERB, '');
const CLAUSE = PROVERB.replace(/^Bí ojúmọ́ mọ́ /, '').replace('.', '').split(', '), BIRDS = [['lékèélékèé', 'cattle egret', '#f4efe2', 'chalk', '#f4efe2'], ['agbe', 'blue touraco', '#2f5f9c', 'indigo', '#1f3170'], ['àlùkò', 'purple bird', '#7c3a5e', 'camwood', '#9c3a22']].map(([y, en, col, sells, sold], i) => { y = nfc(y); assert(nfc(CLAUSE[i]).startsWith(y + ' a yalé '), CLAUSE[i]); return { yo: y, en, col, sells, sold, clause: CLAUSE[i], says: `The ${en} goes to the house of the ${sells} seller.` }; });

const GUESS = [['ibose', 'a sock', 'a step', 'a trouser leg'], ['ibowo', 'a handshake', 'a glove', 'a baby'], ['yeti', 'a rumour', 'an ear canal', 'an earring'], ['irori', 'a pillow', 'a bald head', 'a hat'], ['etikun', 'a shell', 'the seaside', 'a boat']].map(([word, ...choices]) => { const right = choices.findIndex((c) => c.includes(HISTORY[word].en)); assert(right >= 0, word); return { word, choices, right }; });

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
  { part: 1, h: 'The names', p: ['When you touch the boy’s foot, you hear {ẹsẹ̀}. His whole leg is {ẹsẹ̀} too. {ojú} is his eye, and it is also his whole face. Which one somebody means, you know from the rest of the sentence.'] },
  { id: 'chart', at: [look('chart')], after: ['Touch a name to hear it. The black ones are not recorded yet. <a href="#names">All the names are in the list at the end.</a>'] },
  { id: 'finger', h: 'The finger of the foot', before: ['“Toe” is easy once you know “finger”: a toe is a finger of the foot. Many small parts are built out of the big ones like this:'], at: [table(['Yorùbá', 'Word by word', 'English'], [['[[ìka ọwọ́|kit:ika_owo_finger]]', 'finger of the hand', 'finger'], ['{ìkasẹ̀}', 'finger of the foot', 'toe'], ['{ọrùn ọwọ́}', 'neck of the hand', 'wrist'], ['{ihò imú}', 'hole of the nose', 'nostril'], ['[[ihò etí|kit:iho_eti_ear_canal]]', 'hole of the ear', 'ear canal']])] },
  { id: 'egg', h: 'The egg of the eye', before: ['English sees a ball in your eye and a drum in your ear: eyeball, eardrum. What does Yorùbá see there?'], at: [grows(HISTORY, 'eyinju', 'omoleti', 'agbari', 'irungbon')] },

  { part: 2, h: 'One sentence for every part', p: ['You can use the names right away. Learn one sentence, change the part in it, and you have a new sentence.'] },
  { id: 'touch', h: 'Put your hand on your head', before: ['Children who sing “Head, shoulders, knees and toes” learn the words by touching. You can do that too. Touch a part of him, and his hand goes there.'], at: [look('touch'), nojs(TOUCH)], after: ['{Fi ọwọ́ sí orí} says only “put hand to head”. There is no “your” in it, because it is clear whose hand and whose head you mean.'] },
  { id: 'play', h: 'Now without the English', before: ['This time you read the sentence first. Where does his hand go? Touch the place on him, and put your own hand there too.'], at: [look('play'), '<div class="answer find"><p id="play-says" aria-live="polite"></p><button type="button" id="play-next" hidden>Another one</button></div>'] },
  { id: 'hurt', h: 'My knee is hurting me', before: ['When something hurts, you say that the part is doing it to you. Touch the place that hurts, and he will tell you.'], at: [look('hurt'), nojs(HURT)], after: ['The head and the stomach have their own verbs. For the other parts you can use {dùn}, “to hurt”:'], more: [table(null, [['{Orí ń fọ́ mi.}<br>I have a headache.', 'Head is breaking me.'], ['{Inú ń run mí.}<br>I have a stomach ache.', 'Inside is crushing me.'], ['[[Orúnkún mi ń dùn mí.|ex:b4b933f9]]<br>My knee hurts.', 'My knee is hurting me.']]), para('You may know another {dùn}, the one that says that an orange is sweet. It sounds the same, but it is a different word.')] },
  { id: 'ill', h: 'What is the matter?', before: ['Sometimes you see that somebody is not well, but not why. Then you ask what is doing it to them. {ṣe} is “to do”, and it comes back in the answer:'], at: [table(null, [['{Kí ló ń ṣe ẹ́?}<br>What is the matter with you?', 'What is doing you?'], ['{Ikọ́ ń ṣe mí.}<br>I have a cough.', 'Cough is doing me.'], ['{Ibà ń ṣe mí.}<br>I have a fever.', 'Fever is doing me.']])], after: ['To somebody who is in pain you say [[pẹ̀lẹ́|kit:pele_sorry]]. <a href="../feelings/#sorry">Yorùbá has two kinds of “sorry”, and this is the kind one.</a> And if it does not get better: [[Mo lọ sí ilé ìwòsàn láti gba oògùn.|ex:0005b2fd]] “I went to the hospital to get medicine.”'] },
  { id: 'care', h: 'Clean and combed', before: ['These three are for the bathroom: teeth, hair and feet.'], at: [cards('care')] },

  { part: 3, h: '{Ojú}, the face: what can be seen', p: ['From here on you meet the parts one at a time. Each of them has a character of its own. When you know it, you can often guess what a new word means.', 'The first two belong together. {ojú}, the face, is what others can see. {inú}, the inside, is what they cannot see.'] },
  { id: 'elder', h: 'Grandma keeps her face', before: ['The basin is broken. Touch a round picture to change what they both feel inside, and look at the two faces.'], at: [look('elder')], after: ['He is a child, and his face shows everything. A proverb asks more of an elder:'], more: [verse('elder')] },
  { id: 'day', h: 'The day has a face', before: ['Not only people have a face. The day shows one too, and it changes from morning to evening.'], at: [cards('day')], after: ['Every time of the day has its own greeting. <a href="../greetings/">Move the sun over a street and greet the people in it.</a>'] },
  { id: 'birds', h: 'Where the birds go at dawn', before: ['An old proverb begins with {ojúmọ́}. It is about people who start their work early and do not waste time on the way. Take each bird to the house of its own colour.'], at: [look('birds')], more: [`<p class="verse"><span lang="yo">${nfc(PROVERB)}</span> When day dawns, the cattle egret goes to the house of the chalk seller, the blue touraco to the house of the indigo seller, and the àlùkò to the house of the camwood seller.</p>`] },
  { id: 'road', h: 'The face of the road', before: ['What do you see of a road? The part that people walk and drive on. That is its face.'], at: [cards('road')], after: ['The market has a face where people buy and sell, and the face of a machete is the side that cuts:'], more: [table(['Yorùbá', 'Word by word', 'English'], [['{ojú ọjà}', 'face of the market', 'market-place'], ['{ojú àdá}', 'face of the machete', 'the sharp edge of a machete'], ['{ojúkòkòrò}', 'eye of an insect', 'greed']])] },
  { id: 'front', h: 'Where your face is', before: ['The small word {ní} is “at”. It often grows together with a part of the body, and then it says where something is.'], at: [grows(HISTORY, 'niwaju')], after: ['[[Mo kọ ewì kan níwájú àwọn akẹ́kọ̀ọ́.|ex:147e0abb]] “I recited a poem in front of the students.”'] },
  { id: 'know-made', h: 'A familiar face', before: ['Once you have met somebody, you know their face. There is a word for such a person, and another one for somebody whose face everybody knows.'], at: [cards('meet'), grows(HISTORY, 'ojulumo', 'gbajumo')] },

  { part: 4, h: '{Inú}, the inside: what cannot be seen', p: ['A box, a cup and a room have an {inú}. You have one too. Your feelings are in there, where nobody can see them.'] },
  { id: 'in', at: [grows(HISTORY, 'ninu')], after: ['[[Olùkọ́ wà nínú kíláàsì.|ex:b7eadad9]] “The teacher is in the classroom.”'] },
  { id: 'feel', h: 'Sweet inside', before: ['When you are happy, sad or angry, you say what your inside is like. The words for “anger” and “sadness” are built from the same pieces.'], at: [table(['Yorùbá', 'Word by word', 'English'], [['{Inú mi dùn.}', 'My inside is sweet.', 'I am happy.'], ['{Inú mi bàjẹ́.}', 'My inside is spoilt.', 'I am sad.'], ['{ìbànújẹ́}', 'spoiling of the inside', 'sadness'], ['{Inú bí mi.}', 'My inside angers me.', 'I am angry.'], ['{ìbínú}', 'angering of the inside', 'anger']])], after: ['<a href="../feelings/">The page about feelings shows what else an inside can do.</a>'] },
  { id: 'police', h: 'The police officer inside', before: ['And what if you did something wrong, and nobody saw it? Somebody inside you did. Your conscience is {ọlọ́pàá-inú}, “the police officer inside”.'] },

  { part: 5, h: '{Orí}, the head: the top, and your luck', p: ['Your head is the top of you. So the top of a table or a tree is its {orí}.', 'Your head also carries your destiny. That is why the words for good luck and for a birthday begin with {orí}.'] },
  { id: 'on', h: 'At the head of the table', at: [grows(HISTORY, 'lori')], after: ['[[Mo rí ọ̀kẹ́rẹ́ kan lórí igi.|ex:1537d26e]] “I saw a squirrel on a tree.” You can also talk {lórí fóònù}: [[Bàbá ń sọ̀rọ̀ lórí fóònù.|ex:cc0a18a6]] “Father is talking on the phone.”'] },
  { id: 'there', h: 'On and onto', before: ['When a book lies on the table, it is {lórí tábìlì}. While somebody is still putting it there, the word begins with another letter.'], at: [cards('way')], after: ['<a href="../at-home/">Carry a book through a whole house, and hear the first letter change.</a>'] },
  { id: 'luck', h: 'A good head', before: ['When you win a prize, people congratulate you on your head.'], at: [cards('luck'), grows(HISTORY, 'oriire', 'orikadun')], after: ['Your age and your taxes are counted by the head, and encouragement makes it swell:'], more: [table(['Yorùbá', 'Word by word', 'English'], [['{ọjọ́ orí}', 'days of the head', 'age'], ['{owó orí}', 'money of the head', 'tax; bride-price'], ['{ìwúrí}', 'swelling of the head', 'encouragement']])] },
  { id: 'heads', h: 'Two heads', before: ['One head is good, but for a hard question you need more than one.'], at: [cards('heads')], after: ['There is an old story about how people talked with their heads before they had words. <a href="../heads-together/">Read the story of the two heads.</a>'] },

  { part: 6, h: '{Ọwọ́}, the hand: what people do for each other', p: ['Hands carry, give, touch and work. When you ask for help, you ask for it at your hand.'] },
  { id: 'help', at: [cards('help')], after: ['In “Help me at the hand” the person comes first, and then the part. To offer help you change only the person: [[Báwo ni mo ṣe lè ràn ọ́ lọ́wọ́?|ex:5f1d993d]] “How can I help you?”', 'The noun is built from the same pieces: [[Ẹ ṣé fún ìrànlọ́wọ́ yín.|ex:554f914f]] “Thank you for your help.”', 'You also give thanks at the hand of the one you thank: [[A dúpẹ́ lọ́wọ́ Ọlọ́run fún ọdún tuntun.|ex:45414134]] “We thank God for the new year.”'] },
  { id: 'use', h: 'Use a hand', before: ['When he put his hand on his head, the sentence began with {fi}, “use”. {fi} and {ọwọ́} together make {fọwọ́}, “use a hand”.'], at: [cards('use')] },
  { id: 'work', h: 'Many hands', before: ['The word for working together has two hands in it, tied to each other.'], at: [cards('work')] },
  { id: 'side', h: 'Hands up, turn left', before: ['When you tell somebody which way to go, you need the word for “arm”. {apá} also means “side”.'], at: [cards('hands')], after: ['{òsì}, “left”, sounds close to {òṣì}, a word for poverty. So people often call the left hand {ọwọ́ àlàáfíà}, “the hand of peace”. The right hand is {ọwọ́ ọ̀tún}.'] },

  { part: 7, h: '{Etí}, the ear: what you hear, and the edge', p: ['Whatever people tell you goes in at the ear. A reminder goes in there too.', '{etí} is also the edge of a thing. You can remember it by looking at a head: the ears are at its edges.'] },
  { id: 'remember', h: 'Reminded at the ear', at: [cards('ear')], after: ['The order is the one you know from “Help me at the hand”. You can also pull somebody by the ear without touching them: {Ó fà mí létí}, “He pulled me by the ear”, says that he gave me a hint.'] },
  { id: 'ranti', before: ['When you remember something by yourself, the ear is in the word too:'], at: [grows(HISTORY, 'ranti')] },
  { id: 'child', h: 'The child of the ear', before: ['Do you remember the child in the ear, the eardrum? A proverb says what it lives on:'], verse: SAYING.child, after: ['People say it about somebody who behaves badly and has to listen to a scolding. And when two people have quarrelled, a proverb speaks to your ear:'], more: [verse('ear')] },
  { id: 'edge', h: 'The edge', before: ['A cloth and a mat have an ear where they end. A part of Lagos is named after the ear of the lagoon.'], at: [table(['Yorùbá', 'Word by word', 'English'], [['{etí aṣọ}', 'ear of the cloth', 'the edge of the cloth'], ['{etí ẹní}', 'ear of the mat', 'the edge of the mat'], ['{Etí-Ọ̀sà}', 'ear of the lagoon', 'Eti-Osa, in Lagos']])] },

  { part: 8, h: '{Ẹnu}, the mouth: speaking, and the way in', p: ['Words come out of your mouth, and food goes in. Most words with {ẹnu} are about one of the two: about speaking, or about an opening.'] },
  { id: 'mouth', at: [cards('mouth')] },
  { id: 'talk', h: 'When the mouth is finished', at: [grows(HISTORY, 'pinnu')], after: ['Somebody who can talk you into anything has a sweet mouth. At an interview, somebody looks for words in yours:'], more: [table(['Yorùbá', 'Word by word', 'English'], [['{Ẹnu rẹ̀ dùn.}', 'His mouth is sweet.', 'He is good at persuading people.'], ['{fọ̀rọ̀ wá lẹ́nu wò}', 'use words to search in the mouth', 'to interview']]), para('But the mouth does not have to tell everything that the eye sees:'), verse('seen')] },
  { id: 'things', h: 'The mouth of the way', before: ['You go into a house through its mouth. A knife has a mouth too, because it bites.'], at: [table(['Yorùbá', 'Word by word', 'English'], [['{ẹnu ọ̀nà}', 'mouth of the way', 'doorway'], ['{Ọ̀bẹ yìí kú lẹ́nu.}', 'This knife has died at the mouth.', 'This knife is blunt.']])] },

  { part: 9, h: '{Ẹ̀yìn}, the back: behind, and after', p: ['What is at your back, you do not see. It may be a thing behind you, something that comes later, or what people do when you are not there.'] },
  { id: 'behind', at: [grows(HISTORY, 'leyin')], after: ['[[Ìgbálẹ̀ náà wà lẹ́yìn ilẹ̀kùn.|ex:0697afee]] “The broom is behind the door.”', '{lẹ́yìn} is “after” as well: [[A rí òṣùmàrè ní òfuurufú lẹ́yìn òjò.|ex:88e8cd1e]] “We saw a rainbow in the sky after the rain.”', '{lẹ́yìn mi}, “at my back”, can also mean “while I was away”.'] },
  { id: 'friends', h: 'Who is at your back?', before: ['Somebody at your back can talk about you, or help you on.'], at: [cards('back')] },

  { part: 10, h: '{Ara}, the body: all of you', p: ['One part can hurt, but when you are well, all of you is well. So when Yorùbá talks about your health, your strength or yourself, the word is {ara}.'] },
  { id: 'well', h: 'Well and healthy', at: [cards('well'), grows(HISTORY, 'ilera')] },
  { id: 'power', h: 'What carries you?', before: ['When he raised his hand, the word was {gbé}, “to lift” or “to carry”. A waiter carries dishes. But what carries your body?'], at: [cards('carry')] },
  { id: 'gbe-made', h: 'What you can do with a body', before: ['Lift it, move it out of the way, or carry it a little too high.'], at: [cards('lift')] },
  { id: 'self', h: 'Yourself', before: ['There is a body in “yourselves” too. Here is a sentence for the end of a game or a lesson:'], at: [cards('self')] },
  { id: 'wall', h: 'The body of the wall', before: ['A picture is not at the head of a wall. It hangs somewhere on its body.'], at: [cards('wall')] },

  { part: 11, h: 'The foot, the heart and the chest', p: ['You walk with {ẹsẹ̀}, the foot, you trust with {ọkàn}, the heart, and you are brave with {àyà}, the chest.'] },
  { id: 'step', at: [cards('step')], after: ['Something that happens at once happens {lẹ́sẹ̀kẹsẹ̀}. The foot is in that word twice.'] },
  { id: 'trust', h: 'Heart and chest', at: [cards('heart'), grows(HISTORY, 'igboya')], after: ['When you have to think hard, you keep your heart together: {pọkàn pọ̀} is “to concentrate”.'] },

  { part: 12, h: 'Now put them together', p: ['You know the parts and what they are like. Here you need several of them at once. First, he cannot find his shoes.'] },
  { id: 'shoes', h: 'Where are his shoes?', before: ['Help him look, and listen for the part of the body in each place.'], at: [told('shoes', SHOES)] },
  { id: 'find', h: 'Now without the English', before: ['He has written down where his shoes are. Read it, and put them there.'], at: ['<div class="look" data-scene="find"></div><div class="answer find"><p id="find-says" aria-live="polite"></p><button type="button" id="find-next" hidden>Another sentence</button></div>', nojs(FIND)] },
  { id: 'land', h: 'Faces, ears and a mouth', before: ['Which part of the body does the river have? Which one the road? Say what you think, and then touch the place.'], at: [told('land', LAND)] },
  { id: 'patterns', h: 'Four patterns to take with you', before: ['A few small words came back again and again. Each of them goes with many parts, so every part that you learn fits into patterns that you know already.'], at: [table(['Pattern', 'With parts of the body'], [['{ní}, at', '{lórí} on<br>{nínú} in<br>{lẹ́yìn} behind'], ['{fi}, use', '{fọwọ́kàn} touch<br>{fẹnukò} kiss<br>{foríkorí} think it over together'], ['{gbé}, lift, carry', '{gbéra} set off<br>{ìgbésẹ̀} a step<br>{gbọ́kàn lé} trust'], ['do something to {mí}, me, at a part', '{ràn mí lọ́wọ́} help me<br>{yà mí lẹ́nu} surprise me<br>{rán mi létí} remind me']])] },
  { id: 'guess', h: 'Words you have never met', before: ['This page has not shown you these words yet. Look at the old words that they are built from. What do you think they mean?'], at: [look('guess'), '<div class="answer find guess"><p id="guess-says" aria-live="polite"></p><div id="guess-choices"></div><button type="button" id="guess-next" hidden>Another word</button></div>', `<ul class="nojs answer">${GUESS.map(({ word }) => `<li>${HISTORY[word].of.filter((o) => o.en).map((o) => `${yo(o.yo)}, ${o.en}`).join(' + ')}: ${yo(HISTORY[word].yo)}, ${HISTORY[word].en}</li>`).join('')}</ul>`], after: ['You can do this with any long Yorùbá word that you meet. Look for a part of the body in it first.'] },

  { part: 13, h: 'All the names in a list', p: ['Touch a red word to hear it. The black ones are not recorded yet. The small words say what a name is made of.'] },
  { id: 'names', at: [list], after: [`People often type them without the marks: ${['head', 'hand', 'foot', 'eye', 'ear', 'mouth'].map((n) => words[n].display.normalize('NFD').replace(/\p{M}/gu, '')).join(', ')}.`], q: 'Where this comes from: the recordings are our own. The other names, and what the words are made of, are from Wiktionary. The market, the knives, the hint, the sweet mouth and the wall are from E. C. Rowlands’ Teach Yourself Yoruba, the cough and the question before it from a course of the University of Wisconsin, and the proverbs from Oyekan Owomoyela’s The Good Person. We made some sentences ourselves after recorded ones: {àwòrán náà wà lára ògiri}, most of those with {fi ọwọ́ sí} and {ń dùn mí}, and three about his shoes. The characters of the parts are our own way to keep the words in order. They help you remember, but they are not rules.' }
];
for (const t of ['òṣì', 'ọwọ́ ọ̀tún', 'ọwọ́ àlàáfíà', 'ọlọ́pàá-inú', 'sórí', 'ara mi ò yá', 'kí ló ń ṣe ẹ́', 'ikọ́ ń ṣe mí', 'ibà ń ṣe mí', 'ojú ọjà', 'ojú àdá', 'ọ̀bẹ yìí kú lẹ́nu', 'ẹnu rẹ̀ dùn', 'fọ̀rọ̀ wá lẹ́nu wò', 'etí aṣọ', 'etí ẹní', 'ó fà mí létí', 'lẹ́yìn mi', 'ojúkòkòrò', 'ìwúrí', 'owó orí', 'ọjọ́ orí', 'lẹ́sẹ̀kẹsẹ̀', 'pọkàn pọ̀', 'ìbínú', 'ìbànújẹ́', 'inú bí mi', 'inú mi dùn', 'inú mi bàjẹ́', 'ẹ jọ̀ọ́, ẹ yẹra fún mi', 'ojú ọjọ́', 'ihò imú', 'ọrùn ọwọ́']) s(t, '');
const TOC = [['The names', 'The finger of the foot, and the egg of the eye.', 'Names'], ['One sentence for every part', 'Put your hand on your head, and say what hurts.', 'Say it'], ['{Ojú}, the face', 'The day, the road and people you know.', '{ojú}'], ['{Inú}, the inside', 'In a room, and in your feelings.', '{inú}'], ['{Orí}, the head', 'On the table, congratulations and birthdays.', '{orí}'], ['{Ọwọ́}, the hand', 'Help, touch and work together.', '{ọwọ́}'], ['{Etí}, the ear', 'Remind, remember, and the edge of things.', '{etí}'], ['{Ẹnu}, the mouth', 'Surprise, decide, and go in at the door.', '{ẹnu}'], ['{Ẹ̀yìn}, the back', 'Behind, after, gossip and support.', '{ẹ̀yìn}'], ['{Ara}, the body', 'Health, strength, pride and yourself.', '{ara}'], ['The foot, the heart and the chest', 'A step, trust and courage.', '{ẹsẹ̀}'], ['Now put them together', 'Find his shoes, and guess words you have never met.', 'Use it'], ['All the names in a list', 'To come back to.', 'List']];
const more = `<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${prose(a)}</a> ${b}</li>`).join('\n')}
</ol></div>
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
<p>${prose('Yorùbá builds many of its words out of other words, and the parts of the body are some of its favourite pieces. If you know {orí}, “head”, you already know a piece of all these:')}</p>
${table(null, [['[[lórí|kit:lori_atop]]', 'at the head', 'on'], ['{ọjọ́ orí}', 'days of the head', 'age'], ['{oríire}', 'good head', 'good luck'], ['{foríkorí}', 'head touching head', 'to think it over together']])}
<p>${prose('Everyday sentences need them too. You ask for help at the hand, you are surprised at the mouth, and you say that your body is well. So each part that you learn helps you with many more words and sentences.')}</p>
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
write(import.meta.url, { 'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', words, history: Object.fromEntries(Object.entries(HISTORY).map(([key, { how, ...w }]) => [key, w])), say: SAY, birds: BIRDS, touch: TOUCH, play: PLAY, find: FIND, guess: GUESS, moments: Object.fromEntries(Object.entries(M).flatMap(([key, l]) => l.map(({ p, ...m }, i) => [`${key}-${i}`, [m]]))), hurt: HURT, land: bare(LAND), shoes: bare(SHOES), chart: Object.fromEntries(LIST.flatMap((l) => l.slice(1)).filter((x) => typeof x !== 'string').map((x) => [x.en, x.yo])) }, null, 1) + '\n', 'index.html': html, 'wall.js': wall }, 'dev/games/yoruba/body/build.mjs');
console.log(`${all.length} names, ${Object.keys(words).length} of them recorded; ${known.size} written forms looked up; ${Object.keys(SAY).length} sounds under the wall`);
