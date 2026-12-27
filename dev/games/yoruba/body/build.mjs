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

const P = { face: k('oju_eye', 'face'), ear: k('eti_ear', 'edge'), mouth: k('enu_mouth', 'mouth'), body: k('ara_body', 'body'), foot: k('ese_leg', 'foot'), clear: k('mo_clean', 'clear'), soft: k('ro_soft', 'soft'), carry: k('gbe_put', 'carry'), dish: k('awo_plate', 'dish'), day: k('ojo_day', 'day'), a: s('a', ''), i: s('ì', ''), heart: s('ọkàn', 'heart'), upon: s('lé', 'upon'), high: s('ga', 'high'), sweet: s('adùn', 'sweetness'), river: s('odò', 'river'), sea: s('òkun', 'sea'), heaven: s('ọ̀run', 'heaven'), road: s('ọ̀nà', 'road') };
const HISTORY = {
  ojumo: J(s('ojúmọ́', 'dawn'), [P.face, P.clear], [3]), ojuro: J(s('ojúrọ̀', 'evening'), [P.face, P.soft], [3]),
  etido: J(s('etídò', 'riverside'), [P.ear, P.river], [2.5]), etikun: J(s('etíkun', 'seaside'), [P.ear, P.sea], [2.5], { loses: true }),
  agbara: J(s('agbára', 'power, strength'), [P.a, P.carry, P.body], [1, 3.5]), agbawo: J(s('agbáwo', 'waiter'), [P.a, P.carry, P.dish], [1, 3.5], { loses: true }),
  gbera: J(s('gbéra', 'set off'), [P.carry, P.body], [3]), igbese: J(s('ìgbésẹ̀', 'a step'), [P.i, P.carry, P.foot], [1, 4]), igberaga: J(s('ìgbéraga', 'pride, arrogance'), [P.i, P.carry, P.body, P.high], [1, 4, 6]),
  gbokanle: J(s('gbọ́kàn lé', 'trust, rely on'), [P.carry, P.heart, P.upon], [2.5, 6]), gbadun: J(s('gbádùn', 'enjoy'), [P.carry, P.sweet], [2.5])
};
// ---- one picture and one row at a time; the reader changes the moment. pic: a picture in day.js
const MOMENTS = {
  day: [
    { t: 'Dawn', pic: 'dawn', row: row('Dawn. The face is clear.', P.face, P.clear), p: ['{ojúmọ́} is “dawn”, and also “day”. {ojú} is your eye and your whole face. {mọ́} is “clean” or “clear”, the word you use for a clean room: [[Yàrá mi mọ́ gan-an.|ex:0625c53f]] “My room is very clean.” So at dawn the face of the day is clear.'] },
    { t: 'The weather', pic: 'rain', row: row('The weather. The face of the day.', P.face, P.day), p: ['{ojú ọjọ́} is “the weather”. {ọjọ́} means “day”, so when you ask about the weather you ask about the face of the day.'] },
    { t: 'The sky', pic: 'sky', row: sent('67699348', 'The bird flew up into the sky.', ['bird', 'the', 'fly', 'up', 'go', 'to', 'face', 'heaven']), p: ['{ojú ọ̀run} is “the sky”: the face of heaven. You can hear it at the end of this sentence. Lightning crosses it too: [[Mọ̀nàmọ́ná sán ní ojú ọ̀run.|ex:cb58e3eb]] “Lightning flashed across the sky.”'] },
    { t: 'Evening', pic: 'dusk', row: row('Evening. The face grows soft.', P.face, P.soft), p: ['{ojúrọ̀} is “evening”. {rọ̀} means “to be soft”. Rice does it in the pot: [[Ìrẹsì náà ti rọ̀ dáadáa.|ex:ea00e935]] “The rice has softened well.” The sky does it when the sun goes down.'] }
  ],
  help: [
    { t: 'At the hand', pic: 'hand', row: sent('c7257e12', 'Please help me.', ['please', 'help', 'me', 'at the hand']), p: ['{lọ́wọ́} is {ní}, “at”, and {ọwọ́}, “hand”, run together. When somebody helps you, they help you at the hand.'] },
    { t: 'At the mouth', pic: 'mouth', row: sent('6d063874', 'His behaviour surprised me.', ['behaviour', 'his', 'open', 'me', 'at the mouth']), p: ['Your uncle has climbed on a chair to dance, and your mouth falls open. {yà} is “to split open”. What surprises you opens you at the mouth. {rẹ̀} can be “his” or “her”.'] },
    { t: 'At the ear', pic: 'ear', row: sent('cb94dd0b', 'This picture reminds me of my childhood.', ['picture', 'this', 'remind', 'me', 'at the ear', 'time', 'childhood', 'my']), p: ['Grandma has found an old photograph. It reminds her at the ear. The ear is in the word for “remember” as well: [[rántí|kit:ranti_remember]] ends in {etí}.'] }
  ],
  put: [{ pic: 'book', row: sent('76006ca9', 'I put my book on the table.', ['I', 'carry', 'book', 'my', 'to', 'head', 'table']), p: ['English would say “put” here. Yorùbá says that you carried the book to the head of the table, because {orí} is also the top of a thing.'] }],
  carry: [
    { t: 'He carries the dishes', pic: 'waiter', row: { ...row('a waiter, or a waitress', { ...P.a, en: 'one that' }, { ...P.carry, en: 'carries' }, { ...P.dish, en: 'dishes' }), made: s('agbáwo', '').yo }, p: ['A person who carries dishes is {agbáwo}, “a waiter”.'] },
    { t: 'It carries the body', pic: 'strong', row: { ...row('power, strength', { ...P.a, en: 'one that' }, { ...P.carry, en: 'carries' }, { ...P.body, en: 'the body' }), made: s('agbára', '').yo }, p: ['Take the dishes away and put {ara}, “body”, in their place. What carries the body is {agbára}, “power”. It is the strength in your arms, and it is also the word for electric power and for the power of a government.'] }
  ],
  fall: [{ pic: 'fall', row: sent('b310d1cb', 'The child fell on the road.', ['child', 'the', 'fell', 'at the face of', 'road']), p: ['The face is here again. {lójú} is {ní} and {ojú} run together, so he fell “at the face of the road”.'] }]
};
// ---- where it hurts: touch him, and the first board changes
const mine = { yo: learn('mi'), en: 'my' }, ing = { yo: learn('ń'), en: 'is' }, hurts = { yo: learn('dùn'), en: 'hurting' }, me = { yo: learn('mí'), en: 'me' }; X('b4b933f9');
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
  sky: { ...row('The sky', P.face, P.heaven), tell: ['{ojú ọ̀run} is “the sky”: the face of heaven.'] }, river: { ...row('The riverside', P.ear, P.river), tell: ['{etídò} is “the riverside”. {etí} is your ear, and it is also the edge of something.'] }, sea: { ...row('The seaside', P.ear, P.sea), tell: ['{etíkun} is “the seaside”, the edge of the sea. A part of Lagos has a name made the same way: {Etí-Ọ̀sà}, “edge of the lagoon”.'] }
};
s('Etí-Ọ̀sà', ''); s('ẹnu ọ̀nà', ''); s('ojú ọ̀nà', ''); s('ojú ọjọ́', ''); k('ni_at', '');
for (const id of ['0625c53f', 'cb58e3eb', 'ea00e935', '5f1d993d']) { X(id); learn(sentence(id).display); } k('ranti_remember', ''); const VERB = { ...k('ran_lowo_help', 'to help'), of: [{ yo: learn('ràn'), en: '' }, { yo: learn('lọ́wọ́'), en: '' }], who: [{ yo: 'mí', en: 'me', say: 'ex:c7257e12', all: 'help me' }, { yo: learn('ọ́'), en: 'you', say: 'ex:5f1d993d', all: 'help you' }] };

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
const PROVERB = 'Bí ojúmọ́ mọ́ lékèélékèé a yalé ẹlẹ́fun, agbe a yalé aláró, àlùkò a yalé olósùn.'; assert(SOURCE.includes(nfc(PROVERB))); learn(PROVERB);
const HOW = { seam: 'Cloth with a seam is one word that was sewn together from older words. Touch it to lift the cloth, then touch an old word to find out where else on this page it is hiding.' };
const cloths = (...c) => ({ cloths: c }), scene = (name, key) => ({ scene: name, key });
const PAGE = [
  { part: 1, h: 'The day has a face', p: ['He wakes up and looks outside. The first thing he sees has a face. The words you have just learned for the parts of the boy are also the words for the morning, the weather, the road and the door.'] },
  { id: 'day', at: [scene('moments', 'day')], q: 'We painted the face on the sun and the cloud. The words only say that the day and the sky have one. The words for dawn, the weather and evening are not recorded whole yet, so each board says its own word.' },
  { id: 'day-made', h: 'The words for morning and evening', how: 'seam', at: [cloths('ojumo', 'ojuro')], after: ['Both words begin with the face. In the morning it is clear, and in the evening it is soft.'] },
  { id: 'birds', h: 'Where the birds go at dawn', before: ['An old proverb begins with {ojúmọ́}. It is about three birds and three people who sell colours. Touch a bird.'], verse: [PROVERB, 'When day dawns, the cattle egret goes to the house of the chalk seller, the blue touraco to the house of the indigo seller, and the àlùkò to the house of the camwood seller.'], at: [scene('birds')], after: ['Each bird goes straight to its own colour: white chalk, blue indigo, red camwood. People say it about somebody who gets to work without wasting the morning.'], q: 'From Oyekan Owomoyela’s collection, The Good Person.' },
  { id: 'land', h: 'The land has a body too', before: ['Now he goes out to fetch water. Touch the places along his way, and see which part of the body each one is named by.'], at: [scene('land')], more: [cloths('etido', 'etikun')] },

  { part: 2, h: 'Help me at the hand', p: ['The basin is full, and it is too heavy for him. In Yorùbá, when somebody does something to you, you often say which part of you it happens at. You say the person first, and then the part.'] },
  { id: 'help', h: 'Asking for help', before: ['Touch the two planks, or touch one of the people, and watch who goes into the middle.'], at: [scene('verb')], after: ['[[ràn lọ́wọ́|kit:ran_lowo_help]] means “to help”. The person who gets the help goes in the middle, and the hand comes at the end.'] },
  { id: 'where', h: 'At the hand, at the mouth, at the ear', at: [scene('moments', 'help')], after: ['The order is the same in all three: what happens, then {mí}, “me”, then the part of me.'] },

  { part: 3, h: 'What carries the body', p: ['With help, he can carry the water. “To carry” is [[gbé|kit:gbe_put]], and it is one of the most useful words you can learn, because so many other words are made from it.'] },
  { id: 'put', h: 'Carrying something to the head of the table', at: [scene('moments', 'put')] },
  { id: 'power', h: 'A waiter and power', before: ['These two words are made in the same way. Only the last piece is different. Change what is being carried.'], at: [scene('moments', 'carry')], q: 'Wiktionary gives these pieces for both words. It explains the second one as “that which powers the body”. Neither word is recorded yet.' },
  { id: 'gbe-made', h: 'More words with “carry” in them', at: [cloths('agbara', 'gbera', 'igbese', 'igberaga', 'gbokanle', 'gbadun')], after: ['When you set off, {gbéra}, you lift your body. When you take a step, {ìgbésẹ̀}, you lift your foot. Pride, {ìgbéraga}, is carrying your body high. To trust somebody, {gbọ́kàn lé}, is to carry your heart and rest it on them. And when you enjoy something, {gbádùn}, you carry its sweetness.'], q: 'There is another {gbé} that means “to live in a place”. It sounds the same, but it is a different word and is not in any of these.' },

  { part: 4, h: 'When something hurts', p: ['He is nearly home when he trips.'] },
  { id: 'fall', at: [scene('moments', 'fall')] },
  { id: 'hurt', h: 'Where does it hurt?', before: ['Touch the place that hurts, and he will tell you how to say it.'], at: [scene('hurt')], after: ['For most parts you say the part, then {mi}, “my”, and then {ń dùn mí}, “is hurting me”. For the head and the stomach people have their own ways of saying it. {Orí ń fọ́ mi} says that your head is breaking you. For a stomach ache you say {inú}, your inside, and not {ikùn}, your belly.'], q: 'We have a recording of the whole sentence for the knee. The others are made in the same way, and for now you can hear the part of the body in each. The word for “hurt” sounds like the word for “sweet”, but it is a different word.' }
];
const thing = (x) => x.cloths ? `<div class="cloths n${x.cloths.length}">${x.cloths.map((c) => `<div class="look" id="w-${c}" data-scene="seam" data-word="${c}"></div>`).join('')}</div>\n<p class="also answer" aria-live="polite"></p>`
  : x.scene === 'moments' ? ((M) => `<div class="moments" id="m-${x.key}">${M.length > 1 ? `<div class="answer"><div class="tabs">${M.map((m, i) => `<button type="button" aria-pressed="${!i}">${m.t}</button>`).join('')}</div></div>` : ''}<div class="look" data-scene="moments" data-key="${x.key}"></div>
<div class="answer"><div class="tells">${M.map((m, i) => `<div${i ? '' : ' class="on"'}><p class="nojs">${m.t ? m.t + ': ' : ''}${yo(m.row.words.map((w) => w.yo).join(' '))}. ${m.row.en}</p>${ps(m.p)}</div>`).join('')}</div></div></div>`)(MOMENTS[x.key])
  : x.scene === 'land' ? `<div class="look" data-scene="land"></div><div class="answer"><div class="tells" id="land-tells">${Object.entries(LAND).map(([key, l], i) => `<div data-k="${key}"${i ? '' : ' class="on"'}>${ps(l.tell)}</div>`).join('')}</div></div>`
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
const TOC = [['The day has a face:', 'dawn, the weather, the road and the door.'], ['Help me at the hand:', 'what people do to you, and where.'], ['What carries the body:', 'power, a step, pride and trust.'], ['When something hurts:', '“I have a headache”, “my knee hurts” and the rest.']];
const more = `<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<p>If you came for the names, you have them. The rest of this page is about what Yorùbá people do with them. They use the body to talk about the morning, about help, about power and about pain. We follow the boy through one day.</p>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['Names', 'The day', 'Help', 'Carry', 'It hurts'].map((t, i) => `<a href="#${i ? 'part-' + i : 'names'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>`;

// ---- the top of the page
const y = (n) => yo(words[n].display), a = (n) => `<a lang="yo" data-k="${n}" href="${words[n].audio}">${words[n].display}</a>`, bare = (n) => words[n].display.normalize('NFD').replace(/\p{M}/gu, '');
const list = (L) => L.map((n) => `${words[n].en.split(', ')[0]} is ${a(n)}`).join(', ').replace(/, (?=[^,]*$)/, ', and '), cap = (t) => t[0].toUpperCase() + t.slice(1);
const all = LIST.flatMap((l) => l.slice(1)).map((x) => (typeof x === 'string' ? words[x] : { display: x.yo, en: x.en }));
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'body/', title = 'Parts of the body in Yorùbá', desc = `${all.length} parts of the body in Yorùbá and English: head is ${words.head.display}, hand is ${words.hand.display}. Hear them, see where they are, and learn to say what hurts.`;
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: all.map((w) => w.display), learningResourceType: 'interactive picture', isAccessibleForFree: true,
  hasPart: Object.values(words).map((w) => ({ '@type': 'AudioObject', name: w.display, inLanguage: 'yo', encodingFormat: 'audio/mpeg', contentUrl: new URL(w.audio, url).href })) },
{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Parts of the body', item: url }] }];
const btn = (n, i = 0) => `<button type="button" data-n="${n}${i || ''}" data-w="${n}"${i ? ' tabindex="-1" aria-hidden="true"' : ''} hidden><span>${cap(words[n].en)}</span></button>`;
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
${['head', 'belly', 'knee', 'foot', 'hand', 'shoulder', 'hair', 'eye', 'ear', 'nose', 'mouth', 'neck'].map((n) => btn(n)).join('\n')}
${btn('hand', 2)}
${btn('shoulder', 2)}
</div>
${names}
${more}
</main>
<footer><a href="../thank-you-2/">Thank you in Yorùbá</a> <a href="../brother-sister/">Brother or sister in Yorùbá</a> <a href="../../">All the games</a></footer>
<script src="wall.js" defer></script>
${['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((f) => `<script src="${f.startsWith('..') ? f : '../thank-you/' + f}.js" defer></script>`).join('\n')}
<script src="day.js" type="module"></script>
</body>
</html>
`;
// the wall's own scripts in one box, so that their paint does not run into the paint of ../looks/
const wall = '// Made by build.mjs out of brush, hand, rig, kids, child, letters, ../brother-sister/first, lend and page. Change it there.\n(() => {\n' + ['brush', 'hand', 'rig', 'kids', 'child', 'letters', '../brother-sister/first', 'lend', 'page'].map((f) => fs.readFileSync(at(f + '.js'), 'utf8')).join('\n') + '\n})();\n';
const files = { 'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', words, history: HISTORY, say: SAY, moments: Object.fromEntries(Object.entries(MOMENTS).map(([key, l]) => [key, l.map(({ p, ...m }) => m)])), hurt: HURT, land: Object.fromEntries(Object.entries(LAND).map(([key, { tell, ...l }]) => [key, l])), verb: VERB, chart: Object.fromEntries(LIST.flatMap((l) => l.slice(1)).filter((x) => typeof x !== 'string').map((x) => [x.en, x.yo])) }, null, 1) + '\n', 'index.html': html, 'wall.js': wall };
for (const [f, t] of Object.entries(files)) { const u = at(f); if (process.argv.includes('--check')) assert.equal(fs.existsSync(u) ? fs.readFileSync(u, 'utf8') : '', t, `${f} is out of date: node dev/games/yoruba/body/build.mjs`); else fs.writeFileSync(u, t); }
console.log(`${all.length} names, ${Object.keys(words).length} of them recorded; ${known.size} written forms looked up; ${Object.keys(SAY).length} sounds under the wall`);
