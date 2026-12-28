// Writes words.json, index.html and wall.js. No Yorùbá is typed without being looked up: a kit word must agree with the kit, a recorded sentence with the sentence, and every
// other form must stand in plan/prototypes/body-words.md, which is copied from Wiktionary, Rowlands and Owomoyela.
//   node dev/games/yoruba/body/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/body/build.mjs --check    changes nothing; fails if anything is out of date
// The outline is plan/prototypes/body-page.md. All the prose of the page is in this file.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { choose, usable } from '../../engine/recording.js';
import { align, parse } from '../thank-you-2/tune.js';
const at = (f) => new URL(f, import.meta.url), nfc = (t) => t.normalize('NFC'), low = (t) => nfc(t).toLowerCase().replace(/[.,!?]/g, ''), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8'));
const kitList = read('content.json').words, kit = new Map(kitList.map((w) => [w.id, w])), standins = read('standins.json'), ex = read('examples.json').examples, times = read('timings.json').sentences, held = read('sentence-links.json').sentences;
const SOURCE = nfc(fs.readFileSync(at('../../../../plan/prototypes/body-words.md'), 'utf8'));

// ---- the wall: the parts of the boy
const WORDS = { // name on this page: [id in the kit, English on this page]
  head: ['ori_head', 'head'], shoulder: ['ejika_shoulder', 'shoulder'], hand: ['owo_hand', 'hand'], belly: ['ikun_stomach', 'belly'], knee: ['orunkun_knee', 'knee'], foot: ['ese_leg', 'foot, leg'],
  hair: ['irun_hair', 'hair'], eye: ['oju_eye', 'eye'], ear: ['eti_ear', 'ear'], nose: ['imu_nose', 'nose'], mouth: ['enu_mouth', 'mouth'], neck: ['orun_neck', 'neck'],
  finger: ['ika_owo_finger', 'finger'], palm: ['atelewo_palm', 'palm'], chest: ['aya_chest', 'chest'], back: ['eyin_back', 'back'],
  tooth: ['eyin_tooth', 'tooth'], lip: ['ete_lip', 'lip'], nail: ['eekanna_nail', 'nail'], thigh: ['itan_thigh', 'thigh'], navel: ['idodo_navel', 'navel'], body: ['ara_body', 'body']
};
const words = {};
for (const [n, [id, en]] of Object.entries(WORDS)) {
  const w = kit.get(id), r = choose(id, 'hear', kitList, standins); assert(w && r && !r.standIn, `${id}: no recording of its own`);
  assert(fs.existsSync(at('../../content/' + w.audio)), w.audio); for (const p of en.split(', ')) assert(w.gloss.includes(p), `${id}: the kit says "${w.gloss}", not "${p}"`);
  words[n] = { id, display: w.display, en, audio: '../../content/' + w.audio, seconds: w.durationS };
}

// ---- sounds for everything under the wall
const SAY = {}, put = (k, v) => { SAY[k] = v; return k; }, sentence = (id) => { const e = ex.find((x) => x.id.startsWith(id)); assert(e?.releaseOk && !e.captureFault && !e.checks.length && !held[e.id]?.hold, id + ' is held back or not released'); return e; };
const K = (id) => { const w = kit.get(id); assert(usable(w), id + ' has no usable recording'); return put('kit:' + id, { yo: nfc(w.display), audio: w.audio }); };
const X = (id) => { const e = sentence(id); return put('ex:' + id, { yo: nfc(e.display), en: e.gloss, audio: e.audio, at: times[e.id].map((x) => x[0]), end: times[e.id].at(-1)[1] }); };
// ---- forms
const known = new Set(), learn = (yo) => { for (const x of low(yo).split(/\s+/)) known.add(x); return nfc(yo); };
/** a word of the kit, with its sound */
const k = (id, en, yo) => { const w = kit.get(id); assert(w, id); if (yo) assert.equal(low(yo), low(w.display)); return { yo: learn(yo ?? w.display), en, ...(usable(w) ? { say: K(id) } : {}) }; };
/** a form out of the sources file; it has no recording */
const s = (yo, en, o = {}) => { yo = nfc(yo); assert(new RegExp(`(?<![\\p{L}\\p{M}])${low(yo)}(?![\\p{L}\\p{M}])`, 'u').test(low(SOURCE)), yo + ' is not in body-words.md'); return { yo: learn(yo), en, ...o }; };
/** the words of a recorded sentence, each with its English */
const sent = (id, en, gloss) => { const e = sentence(id), t = nfc(e.display).replace(/[.,!?]/g, '').split(' '); assert.equal(t.length, gloss.length, e.display); return { en, words: t.map((yo, i) => ({ yo: learn(yo), en: gloss[i] })), say: X(id) }; };
const row = (en, ...w) => ({ en, words: w });
/** a word and the older words under it. seam: after how many letters the stitching runs; a half is a letter that two vowels became. loses: Wiktionary's word has not kept every mark of its pieces */
const J = (whole, of, seam, o = {}) => { if (!o.loses) align(parse(whole.yo).flatMap((x) => x.letters), of.flatMap((p) => parse(p.yo).flatMap((x) => x.letters))); return { ...whole, kind: 'seam', of, seam }; };

const P = { face: k('oju_eye', 'face'), ear: k('eti_ear', 'edge'), mouth: k('enu_mouth', 'mouth'), body: k('ara_body', 'body'), foot: k('ese_leg', 'foot'), clear: k('mo_clean', 'clear'), soft: k('ro_soft', 'soft'), carry: k('gbe_put', 'carry'), dish: k('awo_plate', 'dish'), day: k('ojo_day', 'day'), a: s('a', ''), i: s('ì', ''), heart: s('ọkàn', 'heart'), upon: s('lé', 'upon'), high: s('ga', 'high'), sweet: s('adùn', 'sweetness'), river: s('odò', 'river'), sea: s('òkun', 'sea'), heaven: s('ọ̀run', 'heaven'), road: s('ọ̀nà', 'road'), at: k('ni_at', 'at'), head: k('ori_head', 'head'), inside: s('inú', 'inside'), behind: k('eyin_back', 'back'), know: k('mo_know', 'know'), touch: k('ko_meet', 'touches'), use: k('fi_to_use_something_to_do_something_else', 'use'), hand: k('owo_hand', 'hand'), tie: s('so', 'tie'), together: s('pọ̀', 'together'), shame: s('tì', 'to have shame'), anger: s('bí', 'to anger') };
const SPOIL = '{bà} and {jẹ́} belong together. They mean “to spoil”, and the inside has gone in between them.';
const HISTORY = {
  ojumo: J(s('ojúmọ́', 'dawn'), [P.face, P.clear], [3]), ojuro: J(s('ojúrọ̀', 'evening'), [P.face, P.soft], [3]),
  etido: J(s('etídò', 'riverside'), [P.ear, P.river], [2.5]), etikun: J(s('etíkun', 'seaside'), [P.ear, P.sea], [2.5], { loses: true }),
  agbara: J(s('agbára', 'power, strength'), [P.a, P.carry, P.body], [1, 3.5]), agbawo: J(s('agbáwo', 'waiter'), [P.a, P.carry, P.dish], [1, 3.5], { loses: true }),
  gbera: J(s('gbéra', 'set off'), [P.carry, P.body], [3]), igbese: J(s('ìgbésẹ̀', 'a step'), [P.i, P.carry, P.foot], [1, 4]), igberaga: J(s('ìgbéraga', 'pride, arrogance'), [P.i, P.carry, P.body, P.high], [1, 4, 6]),
  gbokanle: J(s('gbọ́kàn lé', 'trust, rely on'), [P.carry, P.heart, P.upon], [2.5, 6]), gbadun: J(s('gbádùn', 'enjoy'), [P.carry, P.sweet], [2.5]),
  lori: J(k('lori_atop', 'on, on top of'), [P.at, P.head], [1.5], { loses: true }), ninu: J(k('ninu_inside', 'in, inside'), [P.at, P.inside], [1.5], { loses: true }), leyin: J(s('lẹ́yìn', 'behind, after'), [P.at, P.behind], [1.5], { loses: true }),
  ibinu: J(s('ìbínú', 'anger'), [P.i, P.anger, P.inside], [1, 2.5], { loses: true }), ibanuje: J(s('ìbànújẹ́', 'sadness'), [P.i, { yo: learn('bà'), en: 'spoil', note: SPOIL }, P.inside, { yo: learn('jẹ́'), en: 'spoil', note: SPOIL }], [1, 2.5, 5], { loses: true }),
  ojuti: J(s('ojútì', 'shame'), [P.face, P.shame], [3], { loses: true }), imolara: J(s('ìmọ̀lára', 'feeling'), [P.i, P.know, P.at, P.body], [1, 3, 4.5], { loses: true }),
  ojulumo: J(s('ojúlùmọ̀', 'somebody you know'), [P.face, { yo: learn('ní'), en: 'have' }, P.i, P.know], [3, 4, 5], { loses: true }), gbajumo: J(s('gbajúmọ̀', 'a famous person'), [{ yo: learn('gbà'), en: 'receive' }, P.face, P.know], [2.5, 5], { loses: true })
};
const mine = { yo: learn('mi'), en: 'my' }, ing = { yo: learn('ń'), en: 'is' }, hurts = { yo: learn('dùn'), en: 'hurting' }, me = { yo: learn('mí'), en: 'me' };
for (const f of ['inú mi dùn', 'inú bí mi', 'inú mi bàjẹ́', 'ojú tì mí']) assert(low(SOURCE).includes(nfc(f)), f);
// ---- one picture and one row at a time, in which the reader does what the word says. pic: a picture in day.js; act: what to do, written under it; undo: what to do afterwards;
// made, is: the word that the boards become; then: the sentence that is true afterwards; shut: nothing is written until the reader has looked; whole: it begins as the made word;
// takes, blank: the board that goes and the board that comes; next, back: the picture that follows by itself
const made = (r, form, is) => ({ ...r, made: s(form, '').yo, is });
const MOMENTS = {
  day: [
    { t: 'Dawn', pic: 'dawn', blank: 1, act: 'Wipe the night off its face', undo: 'Touch it, and it is night again', row: made(row('The face is clear.', P.face, P.clear), 'ojúmọ́', 'dawn'), p: ['{ojú} is your eye and your whole face. {mọ́} is “clean” or “clear”, the word you use for a clean room: [[Yàrá mi mọ́ gan-an.|ex:0625c53f]] “My room is very clean.” When the night has been wiped off the face of the day, it is {ojúmọ́}, “dawn”. {ojúmọ́} can also mean “day”.'] },
    { t: 'The weather', pic: 'weather', act: 'Pull the cloud over the sun', undo: 'Pull the cloud away again', row: row('The weather: the face of the day.', P.face, P.day), p: ['The sun shines, the rain falls, and it is the same face. {ọjọ́} means “day”, and {ojú ọjọ́}, “the face of the day”, is the weather.'] },
    { t: 'The sky', pic: 'sky', act: 'Take the bird up into the sky', undo: 'Touch the bird to do it again', row: sent('67699348', 'The bird flew up into the sky.', ['bird', 'the', 'fly', 'up', 'go', 'to', 'face', 'heaven']), p: ['{ojú ọ̀run} is “the sky”: the face of heaven. Lightning crosses it too: [[Mọ̀nàmọ́ná sán ní ojú ọ̀run.|ex:cb58e3eb]] “Lightning flashed across the sky.”'] },
    { t: 'Evening', pic: 'dusk', blank: 1, act: 'Let the sun down', undo: 'Touch the sun to bring it back', row: made(row('The face grows soft.', P.face, P.soft), 'ojúrọ̀', 'evening'), p: ['{rọ̀} means “to be soft”. Rice does it in the pot: [[Ìrẹsì náà ti rọ̀ dáadáa.|ex:ea00e935]] “The rice has softened well.” In the evening it is the face of the day that becomes soft, and the two words together, {ojú} and {rọ̀}, make {ojúrọ̀}, “evening”.'] }
  ],
  help: [
    { t: 'At the hand', pic: 'hand', act: 'Bring Mother to help him', undo: 'Touch Mother to do it again', row: sent('c7257e12', 'Please help me.', ['please', 'help', 'me', 'at the hand']), p: ['The basin was too heavy for one pair of hands. {lọ́wọ́} is {ní}, “at”, and {ọwọ́}, “hand”, run together. When somebody helps you, they help you at the hand.'] },
    { t: 'At the mouth', pic: 'mouth', act: 'Put Uncle on the chair', undo: 'Touch Uncle to do it again', row: sent('6d063874', 'His behaviour surprised me.', ['behaviour', 'his', 'open', 'me', 'at the mouth']), p: ['Your uncle is dancing on a chair, and the boy’s mouth falls open. {yà} is “to split open”. So the sentence says that his behaviour split me open at the mouth. {rẹ̀} can be “his” or “her”.'] },
    { t: 'At the ear', pic: 'ear', act: 'Take the old photograph to Grandma', undo: 'Touch the photograph to do it again', row: sent('cb94dd0b', 'This picture reminds me of my childhood.', ['picture', 'this', 'remind', 'me', 'at the ear', 'time', 'childhood', 'my']), p: ['Grandma sees herself as a girl. The picture reminds her at the ear. The ear is in the word for “remember” as well: [[rántí|kit:ranti_remember]] ends in {etí}.'] }
  ],
  there: [
    { t: 'On the table', pic: 'book', act: 'Take the book to the table', undo: 'Touch the book to do it again', row: sent('8028d52a', 'He put the book on the table.', ['he', 'carry', 'book', 'the', 'to the head of', 'table']), then: sent('ee6f2df5', 'The book is on the table.', ['book', 'the', 'is', 'at the head of', 'table']), p: ['While the book is moving, the word is {sórí}: {sí}, “to”, and {orí}, “head”. When it lies there, the word is {lórí}: {ní}, “at”, and {orí}. {Ó} can be “he” or “she”.'] },
    { t: 'Into the cup', pic: 'pour', act: 'Tip the jug', undo: 'Touch the jug to do it again', row: sent('710fcc2a', 'He poured water into the cup.', ['he', 'pour', 'water', 'to the inside', 'cup']), p: ['The water is on its way in, so the word begins with {sí} again: {sí} and {inú}, “inside”, make {sínú}.'] },
    { t: 'Inside the room', pic: 'in', act: 'Slide the door open', undo: 'Touch the door to do it again', row: sent('b7eadad9', 'The teacher is in the classroom.', ['teacher', 'is', 'at the inside', 'classroom']), p: ['She was in there all the time. Nothing is moving, so the word begins with {ní}: {ní} and {inú} make {nínú}. {inú} is your own inside, and the inside of a room or a cup as well.'] }
  ],
  feel: [
    { t: 'The basin is broken', pic: 'broken', shut: 1, act: 'Pull the curtain and look inside him', undo: 'Touch it to close the curtain', row: row('I am sad.', P.inside, mine, { yo: learn('bàjẹ́'), en: 'is spoilt' }), p: ['{bàjẹ́} is what happens to food that has gone bad and to a thing that is broken. It has happened to the basin, and now it has happened to his inside.'] },
    { t: 'His sister laughs', pic: 'laughs', shut: 1, act: 'Pull the curtain and look inside him', undo: 'Touch it to close the curtain', row: row('I am angry.', P.inside, { ...P.anger, en: 'angers' }, { yo: 'mi', en: 'me' }), p: ['When you are angry, it is your inside that does it to you. {bí} is only used this way together with {inú}.'] },
    { t: 'Everybody looks at him', pic: 'looks', shut: 1, act: 'Pull the curtain and look inside him', undo: 'Touch it to close the curtain', row: row('I am ashamed.', P.face, { yo: P.shame.yo, en: 'shames' }, me), p: ['His inside is quiet, because this sentence is not about {inú}. For shame, Yorùbá uses the face, {ojú}. You can say it when you are only shy, too.'] },
    { t: 'Mother has an orange', pic: 'orange', shut: 1, act: 'Pull the curtain and look inside him', undo: 'Touch it to close the curtain', row: row('I am happy.', P.inside, mine, { yo: learn('dùn'), en: 'is sweet' }), p: ['An orange is sweet, and so is his inside. {dùn} is the word for both.'] }
  ],
  meet: [
    { t: 'Face to face', pic: 'faces', act: 'Bring his sister to him', undo: 'Touch his sister to do it again', row: made(row('The two faces meet.', P.face, P.touch, P.face), 'ojúkojú', 'face to face'), p: ['Two faces meet, and that is {ojúkojú}. A meeting where everybody is in the same room, and not on the phone, is {ojúkojú}.'] },
    { t: 'Heads together', pic: 'heads', act: 'Put the two heads together', undo: 'Touch his sister to do it again', row: made(row('They use a head to touch a head.', P.use, P.head, P.touch, P.head), 'foríkorí', 'to talk a problem over'), p: ['{foríkorí} is what people do when they think about a problem together.'] },
    { t: 'Hands together', pic: 'hands', act: 'Bring his sister to the basin', undo: 'Touch his sister to do it again', row: made(row('A hand is tied to a hand, together.', P.i, { ...P.use, en: 'put' }, P.hand, P.tie, P.hand, P.together), 'ìfọwọ́sowọ́pọ̀', 'working together'), p: ['One pair of hands could not lift the basin. Two pairs can. {ìfọwọ́sowọ́pọ̀} is a long word, but you know most of it already.'] },
    { t: 'A heart to rest', pic: 'heart', act: 'Carry his heart to Grandma', undo: 'Touch the heart to do it again', row: made(row('He carries his heart and rests it on her.', P.carry, P.heart, P.upon), 'gbọ́kàn lé', 'to trust somebody'), p: ['Here is {gbé}, “carry”, once more. To trust somebody is to carry your heart to them and rest it there.'] }
  ],
  carry: [
    { pic: 'waiter', whole: 1, takes: 2, next: 1, act: 'Take the dishes away from him', row: made(row('One that carries dishes.', { ...P.a, en: 'one that' }, { ...P.carry, en: 'carries' }, { ...P.dish, en: 'dishes' }), 'agbáwo', 'a waiter, or a waitress'), p: ['A person who carries dishes is {agbáwo}, “a waiter”.'] },
    { pic: 'strong', blank: 2, back: 0, act: 'Now lift his body in their place', undo: 'Touch him to give the dishes back', row: made(row('One that carries the body.', { ...P.a, en: 'one that' }, { ...P.carry, en: 'carries' }, { ...P.body, en: 'the body' }), 'agbára', 'power, strength'), p: ['Where the dishes were, there is now {ara}, “body”. What carries the body is {agbára}, “power”. It is the strength in your arms, and it is also the word for electric power and for the power of a government.'] }
  ],
  lift: [
    { t: 'His foot', pic: 'step', act: 'Lift his foot', undo: 'Touch his foot to do it again', row: made(row('Carrying the foot.', P.i, P.carry, P.foot), 'ìgbésẹ̀', 'a step'), p: ['You lift a foot and put it down in front of you, and that is {ìgbésẹ̀}, “a step”.'] },
    { t: 'His body', pic: 'rise', act: 'Lift him off the mat', undo: 'Touch him to do it again', row: made(row('Carry the body.', P.carry, P.body), 'gbéra', 'to set off'), p: ['He is lying on his mat, and it is time to go. You lift your body and you go: that is {gbéra}, “to set off”.'] },
    { t: 'His body, too high', pic: 'proud', act: 'Lift him higher', undo: 'Touch him to do it again', row: made(row('Carrying the body high.', P.i, P.carry, P.body, P.high), 'ìgbéraga', 'pride, arrogance'), p: ['Add {ga}, “high”, and he has gone too far. {ìgbéraga} is “pride”: he carries his body higher than other people do.'] },
    { t: 'Something sweet', pic: 'sweet', act: 'Give him the orange', undo: 'Touch it to do it again', row: made(row('Carry the sweetness.', P.carry, P.sweet), 'gbádùn', 'to enjoy'), p: ['{adùn} is “sweetness”. When you enjoy something, {gbádùn}, you carry its sweetness.'] }
  ],
  fall: [{ pic: 'fall', act: 'Let him run home with the water', undo: 'Touch him to see it again', row: sent('b310d1cb', 'The child fell on the road.', ['child', 'the', 'fell', 'at the face of', 'road']), p: ['Here is {ojú}, “face”, again. {lójú} is {ní} and {ojú} run together, so he fell “at the face of the road”.'] }]
};
// ---- where it hurts: touch him, and the first board changes
X('b4b933f9');
for (const f of ['orí ń fọ́ mi', 'inú ń run mí', 'orúnkún mi ń dùn mí']) assert(low(SOURCE).includes(nfc(f)), f);
const pain = (n, en) => { const w = words[n]; assert.equal(kit.get(w.id).display, w.display); return { part: n, ...row(en, { yo: learn(w.display), en: w.en.split(', ')[0], say: K(w.id) }, mine, ing, hurts, me) }; };
const HURT = {
  knee: { part: 'knee', ...sent('b4b933f9', 'My knee hurts.', ['knee', 'my', 'is', 'hurting', 'me']) },
  head: { part: 'head', ...row('I have a headache.', { ...k('ori_head', 'head') }, ing, { yo: learn('fọ́'), en: 'breaking' }, { yo: 'mi', en: 'me' }) }, belly: { part: 'belly', ...row('I have a stomach ache.', s('Inú', 'inside'), ing, { yo: learn('run'), en: 'aching' }, me) },
  foot: pain('foot', 'My foot hurts.'), hand: pain('hand', 'My hand hurts.'), shoulder: pain('shoulder', 'My shoulder hurts.'), ear: pain('ear', 'My ear hurts.'), tooth: pain('tooth', 'My tooth hurts.'), neck: pain('neck', 'My neck hurts.'), back: pain('back', 'My back hurts.')
};
// ---- the land: touch a place, and see which part of the body it is named by
const LAND = {
  door: { ...row('The doorway', P.mouth, P.road), tell: ['{ẹnu ọ̀nà} is “the doorway”: the mouth of the way in.'] }, road: { ...row('The road', P.face, P.road), tell: ['{ojú ọ̀nà} is “the road”, the part you walk and drive on. It is the face of the way.'] },
  sky: { ...row('The sky', P.face, P.heaven), tell: ['{ojú ọ̀run} is “the sky”: the face of heaven.'] }, river: { ...made(row('The ear of the river.', P.ear, P.river), 'etídò', 'the riverside'), tell: ['{etídò} is “the riverside”. {etí} is your ear, and it is also the edge of something.'] }, sea: { ...made(row('The ear of the sea.', P.ear, P.sea), 'etíkun', 'the seaside'), tell: ['{etíkun} is “the seaside”, the edge of the sea. A part of Lagos has a name made the same way: {Etí-Ọ̀sà}, “edge of the lagoon”.'] }
};
// ---- looking for his shoes: every place he looks has something in it
const SHOES = {
  table: { ...sent('8eeb00ae', 'My book is on the table.', ['book', 'my', 'is', 'at the head of', 'table']), tell: ['No shoes here, only his book. It is {lórí tábìlì}, “at the head of the table”.'] },
  plate: { ...sent('51f55bc5', 'The cup is beside the plate.', ['cup', 'the', 'is', 'at the side of', 'plate']), tell: ['His cup from last night is here. It is {lẹ́gbẹ̀ẹ́ àwo}. {ẹ̀gbẹ́} is the side of a thing, and your own side too.'] },
  door: { ...sent('0697afee', 'The broom is behind the door.', ['broom', 'the', 'is', 'at the back of', 'door']), tell: ['Behind the door there is only the broom. It is {lẹ́yìn ilẹ̀kùn}, “at the back of the door”. {ẹ̀yìn} is your back.'] },
  bed: { ...sent('95c7c037', 'My shoes are under the bed.', ['shoes', 'my', 'is', 'at', 'bottom', 'bed']), tell: ['Here they are! Under the bed is {ìsàlẹ̀}, “the bottom”. That word has the ground in it, {ilẹ̀}, and not a part of the body. Most place words use the body, but not every one.'] }
};
// the same four places, for his shoes. Each sentence is the recorded one about the shoes with the place out of another recorded sentence; what is recorded of it as a word can be heard
const heard = { bàtà: 'bata_shoe', lórí: 'lori_atop', tábìlì: 'tabili_table', àwo: 'awo_plate', ibùsùn: 'ibusun_bed' }, mineShoes = SHOES.bed.words.slice(0, 3), voiced = (w) => { const id = heard[low(w.yo)]; return id ? { ...w, say: K(id) } : w; };
const FIND = Object.fromEntries([['door', 'My shoes are behind the door.', 'behind the door'], ['table', 'My shoes are on the table.', 'on the table'], ['bed', 'My shoes are under the bed.', 'under the bed'], ['plate', 'My shoes are beside the plate.', 'beside the plate']].map(([key, en, says]) => { const place = SHOES[key].words.slice(3); return [key, { en, says, place: place.map((w) => w.yo).join(' '), words: [...mineShoes, ...place].map(voiced), ...(key === 'bed' ? { say: SHOES.bed.say, words: [...mineShoes, ...place] } : {}) }]; }));
s('ẹ̀gbẹ́', ''); s('ìsàlẹ̀', ''); s('ilẹ̀', ''); s('sí', ''); s('àtìlẹ́yìn', ''); s('ọlọ́pàá-inú', ''); s('sórí', ''); s('sínú', '');
s('Etí-Ọ̀sà', ''); s('ẹnu ọ̀nà', ''); s('ojú ọ̀nà', ''); s('ojú ọjọ́', ''); k('ni_at', '');
for (const id of ['0625c53f', 'cb58e3eb', 'ea00e935', '5f1d993d', '76006ca9']) { X(id); learn(sentence(id).display); } k('ranti_remember', ''); s('ọmọlétí', ''); const VERB = { ...k('ran_lowo_help', 'to help'), of: [{ yo: learn('ràn'), en: '' }, { yo: learn('lọ́wọ́'), en: '' }], who: [{ yo: 'mí', en: 'me', say: 'ex:c7257e12', all: 'help me' }, { yo: learn('ọ́'), en: 'you', say: 'ex:5f1d993d', all: 'help you' }] };

// ---- every part, with its English. A string is a word of the wall's list above; the others are out of the sources file and have no recording yet
const N = (yo, en, note) => ({ ...s(yo, en), note });
const LIST = [
  ['The head and the face', 'head', 'hair', 'eye', N('ìpéǹpéjú', 'eyebrow'), 'ear', 'nose', N('ẹ̀rẹ̀kẹ́', 'cheek'), 'mouth', 'lip', 'tooth', N('ahọ́n', 'tongue'), N('àgbọ̀n', 'chin'), N('irùngbọ̀n', 'beard', 'hair of the chin')],
  ['From the neck to the waist', 'neck', N('ọ̀fun', 'throat'), 'shoulder', 'chest', 'back', 'belly', 'navel', N('ìbàdí', 'waist, hip')],
  ['The arm and the hand', N('apá', 'arm'), N('ìgúnpá', 'elbow', 'the point of the arm'), 'hand', 'palm', 'finger', 'nail'],
  ['The leg and the foot', 'foot', 'thigh', 'knee', N('ojúgun', 'shin', 'the face of the bone'), N('gìgísẹ̀', 'heel'), { yo: k('atelese_sole', '').yo, en: 'sole' }, N('ìkasẹ̀', 'toe', 'the finger of the foot')],
  ['The whole body, and inside it', 'body', N('awọ', 'skin'), N('eegun', 'bone'), N('ẹ̀jẹ̀', 'blood'), N('ọkàn', 'heart'), N('ọpọlọ', 'brain'), N('agbárí', 'skull', 'the calabash of the head'), N('ẹyinjú', 'eyeball', 'the egg of the eye'), N('ọmọlétí', 'eardrum', 'the child in the ear')],
  ['Left and right', N('ọwọ́ ọ̀tún', 'right hand'), N('ọwọ́ òsì', 'left hand'), N('ọwọ́ àlàáfíà', 'left hand', 'the hand of peace')]
];

// ---- the page's text. {form} is Yorùbá that the page has looked up; [[form|sound]] can be heard as well
const yo = (t) => `<span lang="yo">${t}</span>`, link = (t, key) => { assert(SAY[key], 'no such sound: ' + key); assert.equal(low(t), low(SAY[key].yo)); return `<a lang="yo" data-say="${key}" href="../../content/${SAY[key].audio}">${nfc(t)}</a>`; };
const prose = (t) => nfc(t).replace(/\[\[(.+?)\|(.+?)\]\]/g, (_, a, key) => link(a, key)).replace(/\{(.+?)\}/g, (_, a) => { for (const x of low(a).split(' ')) assert(known.has(x), `${a}: ${x} was never looked up`); return yo(a); });
const ps = (l) => (l ?? []).map((t) => `<p>${prose(t)}</p>`).join('\n'), quiet = (t) => (t ? `<p class="quiet">${prose(t)}</p>` : '');
const SAYING = Object.fromEntries(Object.entries({ child: 'Ọ̀rọ̀ lọmọ etí ńjẹ.', elder: 'Inú burúkú làgbà ńní, àgbà kì í ní ojú burúkú.', ear: 'Etí, gbọ́ èkejì kí o tó dájọ́.' }).map(([key, t]) => { assert(SOURCE.includes(nfc(t)), t); learn(t); return [key, t]; }));
const PROVERB = 'Bí ojúmọ́ mọ́ lékèélékèé a yalé ẹlẹ́fun, agbe a yalé aláró, àlùkò a yalé olósùn.'; assert(SOURCE.includes(nfc(PROVERB))); learn(PROVERB);
const CLAUSE = PROVERB.replace(/^Bí ojúmọ́ mọ́ /, '').replace('.', '').split(', '), BIRDS = [['lékèélékèé', 'cattle egret', '#f4efe2', 'chalk', '#f4efe2'], ['agbe', 'blue touraco', '#2f5f9c', 'indigo', '#1f3170'], ['àlùkò', 'purple bird', '#7c3a5e', 'camwood', '#9c3a22']].map(([yo, en, col, sells, sold], i) => { yo = nfc(yo); assert(CLAUSE[i].startsWith(yo + ' a yalé '), CLAUSE[i]); return { yo, en, col, sells, sold, clause: CLAUSE[i], says: `The ${en} goes to the house of the ${sells} seller.` }; });
const HOW = { seam: 'Cloth with a seam is one word that was sewn together from older words. Touch it to lift the cloth, then touch an old word to find out where else on this page it is hiding.' };
const cloths = (...c) => ({ cloths: c }), scene = (name, key) => ({ scene: name, key });
const PAGE = [
  { part: 1, h: 'The day has a face', p: ['He wakes up and looks outside. The first thing he sees has a face. The words you have just learned for the parts of the boy are also the words for the morning, the weather, the road and the door.'] },
  { id: 'day', at: [scene('moments', 'day')], after: ['Every one of these times has its own greeting. <a href="../greetings/">Move the sun over a street and greet the people in it.</a>'], q: 'We painted the face. The words only say that the day and the sky have one. {ojúmọ́}, {ojú ọjọ́} and {ojúrọ̀} are not recorded whole yet, so you hear the words they are made of.' },
  { id: 'birds', h: 'Where the birds go at dawn', before: ['An old proverb begins with {ojúmọ́}. It is about three birds and three people who sell colours. The day has dawned, so take each bird where it wants to go.'], verse: [PROVERB, 'When day dawns, the cattle egret goes to the house of the chalk seller, the blue touraco to the house of the indigo seller, and the àlùkò to the house of the camwood seller.'], at: [scene('birds')], after: ['Each bird goes straight to its own colour: white chalk, blue indigo, red camwood. People say it about somebody who gets to work without wasting the morning.'], q: 'From Oyekan Owomoyela’s collection, The Good Person. The proverb is not recorded yet.' },
  { id: 'land', h: 'The land has a body too', before: ['From the door he can see all the way to the sea. Touch a place, and see which part of the body it is named by.'], at: [scene('land')] },

  { part: 2, h: 'Where are his shoes?', p: ['He has to go out for water, but he cannot find his shoes. To say where something is, Yorùbá uses the body again: a table has a head, a door has a back, and a room has an inside.'] },
  { id: 'shoes', h: 'Help him look', before: ['Touch the places where his shoes could be.'], at: [scene('shoes')] },
  { id: 'find', h: 'Now without the English', before: ['He does not want to look for his shoes again, so he writes down where he keeps them. Read what he has written, and put them there.'], at: [scene('find')], q: 'We made these sentences out of the recorded ones above. Only the one about the bed is recorded whole.' },
  { id: 'there', h: 'Already there, or on the way', before: ['There is one word for a thing that is moving to a place, and another for when it is there. Move the book, and watch the word change.'], at: [scene('moments', 'there')], after: ['So you only need the part of the body and two small words: {ní} for being there, and {sí} for going there.'] },
  { id: 'place-made', h: 'What the place words are made of', how: 'seam', at: [cloths('lori', 'ninu', 'leyin')], after: ['{lẹ́yìn} is used for time as well. What comes after something is at its back. And {àtìlẹ́yìn}, “support”, has {lẹ́yìn} in it: somebody who supports you is behind you.'], q: 'These words were built out of words for the body. That does not mean that people think of a head every time they say {lórí}.' },

  { part: 3, h: 'Help me at the hand', p: ['With his shoes on, he goes to fetch the water. Now the basin is full, and it is too heavy for him. In Yorùbá, when somebody does something to you, you often say which part of you it happens at. You say the person first, and then the part.'] },
  { id: 'help', h: 'Asking for help', before: ['Touch the two planks, or touch one of the people, and watch who goes into the middle.'], at: [scene('verb')], after: ['[[ràn lọ́wọ́|kit:ran_lowo_help]] means “to help”. The person who gets the help goes in the middle, and the hand comes at the end.'] },
  { id: 'where', h: 'At the hand, at the mouth, at the ear', at: [scene('moments', 'help')], after: ['The order is the same in all three: what happens, then {mí}, “me”, then the part of me. <a href="../feelings/#done">It is the same when somebody makes you happy or sad.</a>'] },
  { id: 'child', h: 'The child in the ear', before: ['Your eardrum is {ọmọlétí}, “the child in the ear”. An old proverb says what that child eats.'], verse: [SAYING.child, 'Words are what the child of the ear eats.'], after: ['Oyekan Owomoyela, who collected it, says it is about people who behave badly and have to listen to a scolding.'], q: 'From The Good Person. Putting the proverb and the eardrum side by side is our own idea.' },

  { part: 4, h: 'What carries the body', p: ['With help, he can carry the water. “To carry” is [[gbé|kit:gbe_put]], and it is one of the most useful words you can learn, because so many other words are made from it.'] },
  { id: 'put', h: 'Carrying something to the head of the table', before: ['[[Mo gbé ìwé mi sí orí tábìlì.|ex:76006ca9]] “I put my book on the table.” English says “put” here. Yorùbá says that you carried the book to the head of the table, because {orí} is also the top of a thing.'] },
  { id: 'power', h: 'A waiter and power', before: ['Two words, made in the same way. Only what is being carried is different.'], at: [scene('moments', 'carry')], q: 'Wiktionary gives these pieces for both words. It explains the second one as “that which powers the body”. Neither word is recorded yet.' },
  { id: 'gbe-made', h: 'What else can you lift?', before: ['Lift his foot, or his body, or something sweet, and see which word you have made.'], at: [scene('moments', 'lift')], q: 'The pieces are from Wiktionary, and none of the four words is recorded whole yet. There is another {gbé} that means “to live in a place”. It sounds the same, but it is a different word and is not in any of these.' },

  { part: 5, h: 'When something hurts', p: ['He is nearly home when he trips.'] },
  { id: 'fall', at: [scene('moments', 'fall')] },
  { id: 'hurt', h: 'Where does it hurt?', before: ['Touch the place that hurts, and he will tell you how to say it.'], at: [scene('hurt')], after: ['For most parts you say the part, then {mi}, “my”, and then {ń dùn mí}, “is hurting me”. For the head and the stomach people have their own ways of saying it. {Orí ń fọ́ mi} says that your head is breaking you. For a stomach ache you say {inú}, your inside, and not {ikùn}, your belly.'], q: 'We have a recording of the whole sentence for the knee. The others are made in the same way, and for now you can hear the part of the body in each. The word for “hurt” sounds like the word for “sweet”, but it is a different word.' },

  { part: 6, h: 'Your inside and your face', p: ['The knee will get better, but the water is gone and the basin is cracked. How does he feel? In Yorùbá, most feelings happen in your inside, {inú}. Other people can only see your face, {ojú}.'] },
  { id: 'feel', h: 'Look inside him', before: ['You can see his face. Can you tell how he is inside? Behind the round curtain is his inside.'], at: [scene('moments', 'feel')], q: 'These sentences are from two textbooks, by E. C. Rowlands and the University of Texas. They are not recorded yet.', after: ['His sister has a whole day of this: hungry, thirsty, scared, shy, glad and in love. <a href="../feelings/#inside">Look inside her</a>, or <a href="../feelings/">hear how to say how you feel</a>.'] },
  { id: 'elder', h: 'Grandma keeps her face', before: ['Grandma comes out and sees the basin. Touch one of the round pictures to change what they both feel inside, and look at the two faces.'], verse: [SAYING.elder, 'An elder may have an unpleasant inside, but an elder does not have an unpleasant face.'], at: [scene('elder')], after: ['His face shows everything. Hers does not. The proverb asks an elder to keep a bad feeling inside, and not to let it reach the face.', 'And when nobody else can see what you did, there is {ọlọ́pàá-inú}, your conscience. It means “the police officer inside”.'], q: 'The proverb is from Owomoyela’s collection. The picture is our own.' },
  { id: 'feel-made', h: 'The names of the feelings', at: [cloths('ibanuje', 'imolara')], after: ['Sadness, {ìbànújẹ́}, has the inside in the middle of it. Anger is {ìbínú}, with the inside at the end, and shame is {ojútì}, with the face at the beginning. The word for any feeling, {ìmọ̀lára}, is something you know in your body.'] },

  { part: 7, h: 'One another', p: ['Evening comes, and the family sits down to find out what happened. His sister says that he was running. He says that it was the stone.'] },
  { id: 'other-side', h: 'Hear the other side', before: ['Before anybody decides, there is a proverb for the ear.'], verse: [SAYING.ear, 'Ear, hear the other side before you judge.'], q: 'From The Good Person, by Oyekan Owomoyela.' },
  { id: 'meet', h: 'Bringing people together', before: ['When people meet, the word says which part of them meets. Bring them together yourself.'], at: [scene('moments', 'meet')], q: 'None of these four words is recorded whole yet, so you hear the pieces that we have.' },
  { id: 'know-made', h: 'A face you know', at: [cloths('ojulumo', 'gbajumo')], after: ['{ojúlùmọ̀} is somebody whose face you know, and {gbajúmọ̀} is somebody whose face everybody knows. {mọ̀}, “to know”, is the same word that is in {ìmọ̀lára}, “feeling”. It is not the {mọ́} of the morning, which means “clear”: listen for the last tone.'] },
  { id: 'night', h: 'The end of the day', before: ['They decide that it was the stone, and that he was also running. Outside it is {ojúrọ̀}, and the face of the day is growing soft.', '{orí} has one more meaning, and it is an important one. It is also your spirit and your destiny. That is why the old story about {foríkorí} is about more than two heads. <a href="../heads-together/">Read the story of the two heads.</a>'] }
];
const thing = (x) => x.cloths ? `<div class="cloths n${x.cloths.length}">${x.cloths.map((c) => `<div class="look" id="w-${c}" data-scene="seam" data-word="${c}"></div>`).join('')}</div>\n<p class="also answer" aria-live="polite"></p>`
  : x.scene === 'moments' ? ((M) => `<div class="moments" id="m-${x.key}">${M.length > 1 ? `<div class="answer"><div class="tabs">${M.map((m, i) => `<button type="button" aria-pressed="${!i}">${m.t}</button>`).join('')}</div></div>` : ''}<div class="look" data-scene="moments" data-key="${x.key}"></div>
<div class="answer"><div class="tells">${M.map((m, i) => `<div${i ? '' : ' class="on"'}><p class="nojs">${m.t ? m.t + ': ' : ''}${yo(m.row.words.map((w) => w.yo).join(' '))}. ${m.row.made ? 'Together they are ' + yo(m.row.made) + ', ' + m.row.is + '. ' : ''}${m.row.en}${m.then ? ' ' + yo(m.then.words.map((w) => w.yo).join(' ')) + '. ' + m.then.en : ''}</p>${ps(m.p)}</div>`).join('')}</div></div></div>`)(MOMENTS[x.key])
  : x.scene === 'land' || x.scene === 'shoes' ? `<div class="look" data-scene="${x.scene}"></div><div class="answer"><div class="tells" id="${x.scene}-tells">${Object.entries(x.scene === 'land' ? LAND : SHOES).map(([key, l], i) => `<div data-k="${key}"${i ? '' : ' class="on"'}><p class="nojs">${yo(l.words.map((w) => w.yo).join(' '))}: ${l.en}</p>${ps(l.tell)}</div>`).join('')}</div></div>`
  : x.scene === 'find' ? `<div class="look" data-scene="find"></div><div class="answer find"><p id="find-says" aria-live="polite"></p><button type="button" id="find-next" hidden>Another sentence</button></div><ul class="nojs answer">${Object.values(FIND).map((r) => `<li>${yo(r.words.map((w) => w.yo).join(' '))}: ${r.en}</li>`).join('')}</ul>`
  : `<div class="look" data-scene="${x.scene}"></div>${x.scene === 'hurt' ? `<ul class="nojs answer">${Object.values(HURT).map((r) => `<li>${yo(r.words.map((w) => w.yo).join(' '))}: ${r.en}</li>`).join('')}</ul>` : ''}`;
const block = (d) => 'part' in d ? `</section>
<section class="part" id="part-${d.part}">
<div class="answer opening"><h2><span class="num">${d.part}</span> <span>${prose(d.h)}</span></h2>
${ps(d.p)}</div>` : `<div class="block" id="${d.id}">
<div class="answer">${d.h ? `<h3>${prose(d.h)}</h3>\n` : ''}${ps(d.before)}${d.how ? `<p class="how"><canvas data-icon="${d.how}" aria-hidden="true"></canvas><span>${HOW[d.how]}</span></p>` : ''}</div>
${d.verse ? `<p class="verse"><span lang="yo">${nfc(d.verse[0])}</span> ${prose(d.verse[1])}</p>\n` : ''}${(d.at ?? []).map(thing).join('\n')}
<div class="answer">${ps(d.after)}</div>${(d.more ?? []).map(thing).join('\n')}${d.q ? `<div class="answer">${quiet(d.q)}</div>` : ''}
</div>`;
const item = (x) => { const w = typeof x === 'string' ? words[x] : x; learn(w.display ?? w.yo); return typeof x === 'string' ? `<li><a lang="yo" data-k="${x}" href="${w.audio}">${w.display}</a> <span>${w.en}</span></li>` : `<li><b lang="yo">${w.yo}</b> <span>${w.en}${w.note ? `<i>${w.note}</i>` : ''}</span></li>`; };
const names = `<section class="part" id="names">
<div class="answer opening"><h2>Parts of the body in Yorùbá and English</h2>
<p>Touch a red word to hear it. The black ones are not recorded yet. The small words underneath say what a name is made of.</p></div>
<div class="look" data-scene="chart"></div>
<div class="names">
${LIST.map(([h, ...l]) => `<div><h3>${h}</h3><ul>\n${l.map(item).join('\n')}\n</ul></div>`).join('\n')}
</div>
<div class="answer"><p>${prose('The foot and the whole leg have one word, {ẹsẹ̀}. The eye and the whole face have one word too, {ojú}. When you say {ojú}, people know from the rest of the sentence which one you mean.')}</p>
<p>${prose('{òsì}, “left”, sounds close to a word for poverty. So people often call the left hand {ọwọ́ àlàáfíà}, “the hand of peace”.')}</p>
${quiet('The words that are not recorded are from Wiktionary, and so is what we say about the left hand.')}</div>
</section>`;
const TOC = [['The day has a face:', 'dawn, the weather, the road and the door.'], ['Where are his shoes?', 'on, in, beside and behind.'], ['Help me at the hand:', 'what people do to you, and where.'], ['What carries the body:', 'power, a step, pride and trust.'], ['When something hurts:', '“I have a headache”, “my knee hurts” and the rest.'], ['Your inside and your face:', 'glad, angry, sad and ashamed.'], ['One another:', 'face to face, heads together, hands together.']];
const more = `<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>Yorùbá uses the same words for much more than the body. They are in the words for the morning and the weather, for where things are, for help, power and pain, for feelings, and for being together. We follow the boy through one day and meet them one by one.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['Names', 'Day', 'Where', 'Help', 'Carry', 'Hurts', 'Inside', 'Us'].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>`;

// ---- the top of the page
const y = (n) => yo(words[n].display), a = (n) => `<a lang="yo" data-k="${n}" href="${words[n].audio}">${words[n].display}</a>`, bare = (n) => words[n].display.normalize('NFD').replace(/\p{M}/gu, '');
const list = (L) => L.map((n) => `${words[n].en.split(', ')[0]} is ${a(n)}`).join(', ').replace(/, (?=[^,]*$)/, ', and '), cap = (t) => t[0].toUpperCase() + t.slice(1);
const all = LIST.flatMap((l) => l.slice(1)).map((x) => (typeof x === 'string' ? words[x] : { display: x.yo, en: x.en }));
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
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer top">
<p>${cap(list(['head', 'hand', 'foot']))}. The word ${y('foot')} is the whole leg as well as the foot.</p>
<p>On the head: ${list(['hair', 'eye', 'ear', 'nose', 'mouth'])}. Under it, ${list(['neck'])}.</p>
<p>People type them without the marks: ${['head', 'hand', 'foot', 'eye', 'ear', 'mouth'].map(bare).join(', ')}.</p>
</section>
<div class="wall" role="group" aria-label="A boy standing by a wall. Each part of him says its name.">
<canvas id="c" aria-hidden="true"></canvas>
<p class="live" aria-live="polite"></p>
${['head', 'shoulder', 'chest', 'belly', 'navel', 'arm', 'hand', 'thigh', 'knee', 'foot', 'toe', 'hair', 'eyebrow', 'eye', 'ear', 'cheek', 'nose', 'mouth', 'chin', 'neck', 'lip', 'tooth', 'tongue', 'nail', 'finger', 'palm', 'back', 'heel'].map((n) => btn(n)).join('\n')}
${['hand', 'shoulder', 'arm', 'lip'].map((n) => btn(n, 2)).join('\n')}
<button type="button" class="label turn">Turn him round</button>
<button type="button" class="label all">All of him</button>
<button type="button" class="label back" hidden>Go back</button>
</div>
${names}
${more}
</main>
<footer><a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../at-home/">House and home in Yorùbá</a> <a href="../eating/">Food in Yorùbá</a> <a href="../family-words/">Family in Yorùbá</a> <a href="../greetings/">Greetings in Yorùbá</a> <a href="../feelings/">Feelings in Yorùbá</a> <a href="../after-the-verb/">The word after the verb in Yorùbá</a> <a href="../thank-you-2/">Thank you in Yorùbá</a> <a href="../brother-sister/">Brother or sister in Yorùbá</a> <a href="../../">All the games</a></footer>
<script src="wall.js" defer></script>
${['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((f) => `<script src="${f.startsWith('..') ? f : '../thank-you/' + f}.js" defer></script>`).join('\n')}
<script src="day.js" type="module"></script>
</body>
</html>
`;
// the wall's own scripts in one box, so that their paint does not run into the paint of ../looks/
const wall = '// Made by build.mjs out of brush, hand, rig, kids, child, letters, ../brother-sister/first, lend and page. Change it there.\n(() => {\n' + ['brush', 'hand', 'rig', 'kids', 'child', 'letters', '../brother-sister/first', 'lend', 'page'].map((f) => fs.readFileSync(at(f + '.js'), 'utf8')).join('\n') + '\n})();\n';
const files = { 'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', words, history: Object.fromEntries(Object.entries(HISTORY).map(([key, w]) => [key, { ...w, of: w.of.map((p) => (p.note ? { ...p, note: p.note.replace(/[{}]/g, '') } : p)) }])), say: SAY, birds: BIRDS, find: FIND, moments: Object.fromEntries(Object.entries(MOMENTS).map(([key, l]) => [key, l.map(({ p, ...m }) => m)])), hurt: HURT, land: Object.fromEntries(Object.entries(LAND).map(([key, { tell, ...l }]) => [key, l])), shoes: Object.fromEntries(Object.entries(SHOES).map(([key, { tell, ...l }]) => [key, l])), verb: VERB, chart: Object.fromEntries(LIST.flatMap((l) => l.slice(1)).filter((x) => typeof x !== 'string').map((x) => [x.en, x.yo])) }, null, 1) + '\n', 'index.html': html, 'wall.js': wall };
for (const [f, t] of Object.entries(files)) { const u = at(f); if (process.argv.includes('--check')) assert.equal(fs.existsSync(u) ? fs.readFileSync(u, 'utf8') : '', t, `${f} is out of date: node dev/games/yoruba/body/build.mjs`); else fs.writeFileSync(u, t); }
console.log(`${all.length} names, ${Object.keys(words).length} of them recorded; ${known.size} written forms looked up; ${Object.keys(SAY).length} sounds under the wall`);
