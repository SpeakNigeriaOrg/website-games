// The sentence patterns of the 91 classes, written as frames with open slots, and where each one is used: node tools/slides/patterns.mjs            every pattern, the class where it begins, where it returns
//   --check   fails when a pattern is used in fewer than three classes, and names those in only three
//   --left    the sentences that belong to no pattern, so that nothing is overlooked            --class 27    the patterns of one class with what fills the slots
// A pattern is a question and its answer. q, a: frames; {slot} is open. en: the same in English. from: the pattern it grows out of. Order matters: a sentence belongs to the first pattern that fits, so the special ones stand before the general ones.
import { classes } from './ledger.mjs';
const NUM = 'kan|méjì|mẹ́ta|mẹ́rin|márùn-ún|mẹ́fà|méje|mẹ́jọ|mẹ́sàn-án|mẹ́wàá|mọ́kànlá|méjìlá|mẹ́tàlá|mẹ́rìnlá|mẹ́ẹ̀ẹ́dógún|mẹ́rìndínlógún', WHERE = 'lórí|lábẹ́|nínú|lẹ́yìn|níwájú|lọ́wọ́|ní|lára', IS = 'tóbi|kéré|ga|kúrú|mọ́|gbóná|tutù|dùn|rẹwà púpọ̀|rẹwà', COLOUR = 'pupa|dúdú|funfun|ńlá|kékeré';
const SLOT = { 'what was done': 'jó|sọ̀rọ̀|fọ aṣọ|rẹ́rìn-ín|jẹun|kọrin|sùn|ṣubú|kàwé', whose: 'bàbá|ìyá|ẹ̀gbọ́n|àbúrò', owner: 'ìyá|bàbá|ọmọkùnrin|ọmọbìnrin', number: NUM, 'on, under, in': WHERE, 'what it is like': IS, colour: COLOUR, feeling: 'ebi|òǹgbẹ|òtútù|ẹ̀rù|oorun|ooru', 'does what': 'pa|gbẹ|mú|bà|kùn|máa ń mú', 'you, he, we …': 'mò|ò|ó|à|ẹ̀|wọ́n', me: 'mi|ẹ|un|wa|yín|wọn', greeting: 'káàárọ̀|káàsán|káalẹ́|kúrọ̀lẹ́|kúulé|ẹ káàárọ̀|ẹ káàsán|ẹ káalẹ́|ẹ kúrọ̀lẹ́|ẹ kúulé', 'time of day': '(?:láàárọ̀|lọ́sàn-án|lálẹ́|lóru|ní ìrọ̀lẹ́|ní ìdájí|ní ìyálẹ̀ta)' };
export const FRAMES = [
  { id: 'because', a: ['{sentence}, nítorí pé {reason}', 'nítorí pé {reason}'], show: '{sentence}, nítorí pé {reason}.', en: '…, because ….', from: 'feel' },
  { id: 'but', a: ['Mo fẹ́ràn {what I like}, ṣùgbọ́n mi ò fẹ́ràn {what I don’t like}', '{sentence}, ṣùgbọ́n {sentence}'], en: 'I like …, but I don’t like ….', from: 'like' },
  { id: 'when', a: ['Bí mo bá {first}, mo máa ń {then}'], q: ['Bí o bá {first}, kí lo máa ń ṣe', 'Bí o bá {first}, kí lo máa ń mu'], en: 'When I …, I ….', from: 'habit' },
  { id: 'name', q: ['Kí ni orúkọ rẹ', 'Kí ni orúkọ àwọn òbí rẹ', 'Kí ni orúkọ {animal} rẹ'], a: ['Orúkọ {animal} mi ni', 'Orúkọ mi ni {name}', 'Orúkọ àwọn òbí mi ni {name}', 'Orúkọ mi ni', 'Orúkọ àwọn òbí mi ni'], show: 'Orúkọ mi ni {name}.', en: 'My name is ….' },
  { id: 'from', q: ['Níbo lo ti wá', 'Níbo ni {person} ti wá'], a: ['Mo wá láti ìpínlẹ̀ {state}', 'Mo wá láti ìpínlẹ̀', '{person} wá láti ìpínlẹ̀'], show: 'Mo wá láti ìpínlẹ̀ {state}.', en: 'I come from … State.' },
  { id: 'comeback', q: ['Níbo lo ti ń bọ̀'], a: ['Mò ń bọ̀ láti {place}'], en: 'I am coming (back) from ….', from: 'goto' },
  { id: 'puthand', a: ['Fọwọ́ sórí {part of the body}', 'Ẹ fọwọ́ sórí {part of the body}'], mark: '!', en: 'Put your hand on your …!', from: 'order' },
  { id: 'touch', a: ['Fọwọ́ kan nǹkan {colour}', 'Fọwọ́ kan {thing}'], mark: '!', en: 'Touch …!', from: 'puthand' },
  { id: 'hurts', a: ['{part of the body} mi ń dùn mí', '{part of the body} ń dùn mí'], show: '{part of the body} mi ń dùn mí.', en: 'My … hurts.', from: 'ing' },
  { id: 'matter', q: ['Kí ló ń ṣe ẹ́', 'Kí ló dé', '{person}, kí ló dé'], show: 'Kí ló ń ṣe ẹ́? Kí ló dé?', fixed: true, en: 'What is the matter? What happened?' },
  { id: 'feel', a: ['{feeling} ń {does what} mí', '{feeling} ń {does what} mi', '{feeling} pa mí', '{feeling} {does what}'], q: ['Ṣé {feeling} ń {does what} ẹ́', 'Ṣé {feeling} ń {does what} ẹ'], show: '{feeling} ń {does what} mí.', en: 'I am …. (hunger, cold, fear … does something to me)', from: 'hurts' },
  { id: 'inside', a: ['Inú mi {dùn, bàjẹ́}', 'Inú ń bí mi'], q: ['Ṣé inú rẹ dùn'], show: 'Inú mi {dùn, bàjẹ́}.', en: 'I am … (happy, sad).', from: 'feel' },
  { id: 'dont', a: ['Má {action}', 'Ẹ má {action}'], mark: '!', en: 'Don’t …!', from: 'order' },
  { id: 'lets', a: ['Ẹ jẹ́ ká {action}', 'Jẹ́ ká {action}'], mark: '!', en: 'Let us …!', from: 'order' },
  { id: 'liketo', q: ['Kí lo fẹ́ràn láti máa ṣe', 'Ṣé o fẹ́ràn láti máa {action}'], a: ['Mo fẹ́ràn láti máa {action}', 'Mi ò fẹ́ràn láti máa {action}', 'Mo fẹ́ràn láti máa'], show: 'Mo fẹ́ràn láti máa {action}.', en: 'I like to ….', from: 'like' },
  { id: 'and', a: ['Mo fẹ́ {ra, wọ} {thing} àti {another}', 'Mo fẹ́ràn {thing} àti {another} mi', 'Mo fẹ́ràn {thing} àti {another}'], show: 'Mo fẹ́ ra {thing} àti {another}. / Mo fẹ́ràn {thing} àti {another}.', en: 'I want to buy … and ….', from: 'wantdo' },
  { id: 'like', q: ['Ṣé o fẹ́ràn {thing}', 'Kí lo fẹ́ràn', 'Ta lo fẹ́ràn'], a: ['Mo fẹ́ràn {thing}', 'Mi ò fẹ́ràn {thing}', '{person} fẹ́ràn {thing}', 'Mi ò fẹ́ràn'], show: 'Mo fẹ́ràn {thing}. / Mi ò fẹ́ràn {thing}.', en: 'I like / don’t like ….', from: 'want' },
  { id: 'kind', a: ['Mo rí {thing} {colour}', 'Mo fẹ́ {thing} {colour}', 'Mú nǹkan {colour} wá', 'Mo fẹ́ràn {thing} {colour}', '{thing} {colour}'], q: ['{thing} wo lo fẹ́', 'Ṣé o fẹ́ràn {thing} {colour}', 'Èwo lo fẹ́ràn'], show: 'Mo rí {thing} {colour}.', en: 'I see a (red, big …) ….', from: 'see' },
  { id: 'wantdo', q: ['Kí lo fẹ́ {rà, wọ̀, mu}', 'Ṣé o fẹ́ {rà, wọ̀, mu} {thing}', 'Ṣé o fẹ́ ṣeré'], a: ['Mo fẹ́ {ra, wọ, mu} {thing}', 'Mo fẹ́ sọ̀rọ̀', 'Mo fẹ́ ra'], show: 'Mo fẹ́ {ra, wọ, mu} {thing}.', en: 'I want to (buy, put on, drink) ….', from: 'want' },
  { id: 'want', q: ['Kí lo fẹ́', 'Mélòó lo fẹ́'], a: ['Mo fẹ́ {thing}'], en: 'I want ….' },
  { id: 'howmany', q: ['{thing} mélòó lo ní', '{thing} mélòó ni {who} ní', 'Mélòó ni'], a: ['Mo ní {thing} {number}', 'Ó ní {thing} {number}', 'Mi ò ní àbúrò'], show: 'Mo ní {thing} {number}.', en: 'I have (one, two …) ….' },
  { id: 'have', q: ['Ṣé o ní {thing}', 'Kí lo ní'], a: ['Mo ní {thing}', 'Mi ò ní {thing}'], en: 'I have ….', from: 'want' },
  { id: 'goto', q: ['Níbo lò ń lọ'], a: ['Mò ń lọ sí {place}', 'Mò ń lọ sílé'], en: 'I am going to ….', from: 'ing' },
  { id: 'where', q: ['Níbo ni {thing} wà', 'Kí ló wà nínú {place}'], a: ['{thing} wà {on, under, in} {place}', '{thing} wà lọ́wọ́ mi', 'Ó wà {on, under, in} {place}', '{lórí, lábẹ́, nínú, lẹ́yìn, níwájú} {place}'], show: '{thing} wà {on, under, in} {place}.', en: 'The … is (on, under, in) the ….' },
  { id: 'bring', a: ['Mú {thing} wá', 'Ẹ mú {thing} wá', 'Lọ mú {thing} wá {from}'], mark: '!', en: 'Bring …!', from: 'order' },
  { id: 'lost', q: ['{thing} mi dà'], a: ['{thing} rẹ rèé'], show: '{thing} mi dà?', en: 'Where is my …?', from: 'where' },
  { id: 'can', q: ['Ṣé {who} lè {action}', 'Kí lo lè ṣe'], a: ['{who} lè {action}', '{who} kò lè {action}', 'kò lè {action}'], show: '{who} lè {action}.', en: '… can ….', from: 'ing' },
  { id: 'as', a: ['Ẹ {action} bí {animal}'], mark: '!', en: '… like a …!', from: 'order' },
  { id: 'already', q: ['Ṣé o ti {action}'], a: ['Mo ti {action}'], en: 'I have … already.', from: 'bought' },
  { id: 'yesterday', q: ['Kí lo ṣe lánàá', 'Kí lo jẹ lánàá'], a: ['Lánàá, {what happened}'], en: 'Yesterday, ….', from: 'bought' },
  { id: 'habit', q: ['Kí lo máa ń ṣe {time of day}', 'Ìgbà wo lo máa ń {action}', 'Kí lo máa ń ṣe'], a: ['{who} máa ń {action} {time of day}', '{who} máa ń {action}', 'Mo máa ń'], show: '{who} máa ń {action} {time of day}.', en: '… usually … in the (morning …).', from: 'ing' },
  { id: 'will', q: ['Kí lo máa ṣe lọ́la', 'Kí lo máa rà lọ́la'], a: ['Màá {action} lọ́la', '{who} máa {action} lọ́la'], en: 'I will … tomorrow.', from: 'habit' },
  { id: 'born', q: ['Oṣù wo ni wọ́n bí ọ'], a: ['Wọ́n bí {person} ní oṣù {month}', 'Wọ́n bí mi ní oṣù {month}', 'Wọ́n bí mi ní'], show: 'Wọ́n bí mi ní oṣù {month}.', en: 'I was born in ….' },
  { id: 'age', q: ['Ọmọ ọdún mélòó ni ọ́'], a: ['Ọmọ ọdún {number of years} ni mí', 'Ọmọ ọdún ni mí', 'ni mí'], show: 'Ọmọ ọdún {number} ni mí.', en: 'I am … years old.', from: 'howmany' },
  { id: 'price', q: ['Eélòó ni {thing}'], a: ['{big number} náírà'], en: '… naira.', from: 'howmany' },
  { id: 'giveme', a: ['Fún mi ní {thing}', 'Jọ̀ọ́, fún mi ní {thing}', 'Ẹ jọ̀ọ́, ẹ fún mi ní {thing}'], mark: '!', show: 'Fún mi ní {thing}!', en: 'Give me …!', from: 'gave' },
  { id: 'gave', q: ['Kí ni {person} fún ẹ'], a: ['{person} fún {me} ní {thing}', '{person} fún … ní {thing}'], en: '… gave (me, you …) ….', from: 'bought' },
  { id: 'with', a: ['Wá {action} pẹ̀lú mi', '{verb} {thing} pẹ̀lú mi', '{verb} pẹ̀lú mi'], show: 'Wá {action} pẹ̀lú mi!', mark: '!', en: 'Come and … with me!', from: 'order' },
  { id: 'occasion', a: ['Ẹ kú {occasion}'], mark: '!', en: 'a greeting for (the rain, a wedding …)', from: 'greet' },
  { id: 'greet', a: ['Ẹ káàárọ̀, {person}', '{greeting}, {person}', '{greeting}', 'Ẹ {greeting}'], mark: '!', show: 'Ẹ káàárọ̀, {person}!', en: 'Good morning, …!' },
  { id: 'how', q: ['Báwo ni'], a: ['Dáadáa ni'], fixed: true, en: 'How are things? Fine!', from: 'greet' },
  { id: 'chain', a: ['{who} {whose} mi nìyí', '{who} {whose} mi ni'], show: '{who} {whose} mi nìyí.', en: 'This is my father’s older brother (… of my …).', from: 'thisis' },
  { id: 'thisis', q: ['Ta ni yẹn', 'Ta ni ìwọ'], a: ['{person} mi nìyí', '{person} mi ni', 'mi nìyí', 'mi ni'], show: '{person} mi nìyí.', en: 'This is ….', from: 'itis' },
  { id: 'see', q: ['Kí lo rí', 'Kí lo rí lálẹ́'], a: ['Mo rí {thing}'], en: 'I see ….', from: 'want' },
  { id: 'bought', q: ['Kí ni {person} rà'], a: ['{person} ra {thing}', '{person} ra {thing} fún mi'], show: '{person} ra {thing}.', en: '… bought ….', from: 'ing' },
  { id: 'doingwhat', q: ['Kí ni {person} ń {action}', 'Kí lò ń ṣe', 'Kí ni wọ́n ń ṣe', 'Kí ni {who} ń ṣe'], show: 'Kí ni {person} ń {action}?', en: 'What is … doing?', from: 'ing' },
  { id: 'describe', q: ['Ṣé {thing} náà {what it is like}', 'Ṣé {thing} {what it is like}'], a: ['{thing} náà {what it is like}', '{thing} mi {what it is like}', '{thing} {what it is like}', 'kò {what it is like}'], show: '{thing} (náà) {what it is like}.', en: 'The … is (big, clean, hot …).', from: 'itis' },
  { id: 'did', a: ['{mo, ó, a, wọ́n} {what was done}'], show: '{mo, ó, a, wọ́n} {what was done}.', en: 'I, he, we, they … (did it: it is over).', from: 'pronoun' },
  { id: 'wear', q: ['Kí lo wọ̀'], a: ['Mo wọ {clothes}'], en: 'I put on ….', from: 'bought' },
  { id: 'iam', a: ['Mò ń {action}'], en: 'I am ….', from: 'ing' },
  { id: 'pronoun', a: ['{you, he, we …} ń {action}'], en: 'You, he or she, we, you all, they are ….', from: 'iam' },
  { id: 'ing', a: ['{person} ń {action}'], en: '… is ….', from: 'order' },
  { id: 'whose', q: ['{thing} ta ni', '{thing} ta ni èyí'], a: ['Tèmi ni', 'Tìrẹ ni', '{thing} {owner} ni', '{thing} {owner}'], show: '{thing} {owner} ni. / Tèmi ni!', en: 'It is Mother’s …. / It is mine!', from: 'thisis' },
  { id: 'itis', q: ['Kí ni èyí', 'Kí ni yẹn', 'Kí ni'], a: ['{thing} ni', 'Ó dára ni'], en: 'It is ….' },
  { id: 'order', a: ['Ẹ {action}', 'Adé, {action}'], mark: '!', en: '…, everybody!' },
];
/** a short name for each, for lists and links */
export const NAME = { because: 'because', but: 'but', when: 'when I …, I …', name: 'my name is', from: 'where I come from', comeback: 'coming back from', touch: 'touch it!', puthand: 'put your hand on', hurts: 'it hurts', matter: 'what is the matter?', feel: 'hungry, cold, scared', inside: 'happy, sad', dont: 'don’t!', lets: 'let us', liketo: 'I like to (do)', and: 'this and that', like: 'I like', wantdo: 'I want to (do)', want: 'I want', howmany: 'how many', have: 'I have', goto: 'going to', where: 'where it is', bring: 'bring it!', lost: 'where is mine?', can: 'can', as: 'like a frog!', already: 'already done', yesterday: 'yesterday', habit: 'what I usually do', will: 'tomorrow', born: 'born in (month)', age: 'my age', price: 'the price', whose: 'whose it is', gave: 'gave to', giveme: 'give me!', with: 'come … with me', occasion: 'greeting for an occasion', greet: 'greeting for the time of day', how: 'how are things?', thisis: 'who it is', chain: 'my father’s brother', see: 'I see', bought: 'who bought what', doingwhat: 'what is … doing?', describe: 'what it is like', did: 'done and over', wear: 'I put on', iam: 'I am (doing)', pronoun: 'you, he, we, they', ing: 'who is doing what', kind: 'thing and colour', itis: 'it is', order: 'orders' };
/** the small words that make sentences. Game days repeat, so these begin on a teaching day too */
const SMALL = 'ń ni ti sí láti àti ṣùgbọ́n pẹ̀lú lè máa màá wo èwo ìgbà mélòó fún bí nítorí yẹn nìyí lánàá lo ló lò ta kí níbo lórí lábẹ́ nínú lẹ́yìn níwájú sórí dà rèé náà jẹ́ ká mẹ́ta mẹ́rin'.split(' ').map((t) => t.normalize('NFC'));
const PHRASE = ['Bẹ́ẹ̀ni', 'Rárá', 'Mi ò mọ̀', 'Ó yé mi', 'Kò yé mi', 'Ẹ jọ̀ọ́', 'Jọ̀ọ́', 'ẹ tún un sọ', 'Mò ń ronú', 'Pẹ̀lẹ́', 'Ẹ pẹ̀lẹ́', 'O ṣe é', 'Ẹ ṣe é', 'Má bínú', 'Ẹ má bínú', 'Ẹ káàbọ̀', 'Ó rẹ̀ mí', 'Bẹ́ẹ̀ni, jọ̀ọ́', 'Rárá, o ṣe é', 'Ó dàbọ̀', 'ìyá ìyá', 'bàbá bàbá'];
const nfc = (t) => t.normalize('NFC'), low = (t) => nfc(t).toLowerCase(), esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** slots given as a list, {ra, wọ, mu}, may only hold these */
const slotOf = (k) => SLOT[k] ?? (/, /.test(k) && !/…/.test(k) ? k.split(', ').map(nfc).join('|') : null);
/** the frames with their slots cut out, for the pages: ['Mo fẹ́ ', { slot: 'thing' }, '.'] */
export const pieces = (t) => nfc(t).split(/(\{[^}]+\})/).filter(Boolean).map((p) => (p[0] === '{' ? { slot: p.slice(1, -1) } : p));
const compile = (t) => { const names = [], src = low(t).split(/(\{[^}]+\})/).map((p, i) => { if (p[0] !== '{') return esc(p); const k = t.normalize('NFC').split(/(\{[^}]+\})/)[i].slice(1, -1); names.push(k); const s = slotOf(k); return s ? `(${low(s)}|\\[(?:${low(s)})(?: · [^\\]]+)?\\])` : '((?:\\[[^\\]]+\\]|[^\\[\\]])+?)'; }).join(''); return { names, re: new RegExp(`^${src}$`, 'iu') }; };
for (const f of FRAMES) { f.name = NAME[f.id]; if (!f.name) throw new Error('no name for the pattern ' + f.id); f.show ??= (f.a ?? f.q)[0] + (f.plain ? '' : f.a ? f.mark ?? '.' : '?'); f.qs = (f.q ?? []).map((t) => ({ t, ...compile(t) })); f.as = (f.a ?? []).map((t) => ({ t, ...compile(t) })); }
const phrases = new Set(PHRASE.map(low));
/** one line of the ledger, in single sentences */
export const split = (yo) => nfc(yo).split(/(?<=[.!?…])\s+/).map((t) => ({ yo: t.trim(), bare: t.replace(/^[“"]+|[.!?…”"]+$/g, '').replace(/\s+/g, ' ').replace(/^(Bẹ́ẹ̀ni|Rárá|Ha|Ẹ jọ̀ọ́|Jọ̀ọ́|Pẹ̀lẹ́), (?=.)/u, '').trim() })).filter((s) => s.bare);
/** the pattern a sentence belongs to: { f, q: is it the question, fill: [[slot, what stands in it]] } ; 'phrase' for a set phrase */
export function match(bare) { const t = low(bare); if (phrases.has(t)) return 'phrase'; for (const f of FRAMES) for (const [L, q] of [[f.qs, true], [f.as, false]]) for (const c of L) { const m = c.re.exec(t); if (m) return { f, q, t: c.t, fill: c.names.map((n, i) => [n, m[i + 1]]) }; } return null; }
/** ń fọ [aṣọ · bàtà]: every one of them written out */
const spread = (v) => { const m = /^([^[]*)\[([^\]]*)\](.*)$/.exec(v); return m ? m[2].split(' · ').flatMap((w) => spread(m[1] + w + m[3])) : [v]; };
const QUIET = new Set(['song', 'film', 'build', 'spell', 'abc', 'beats']);
/** what the whole class asks or answers together stands in the teacher's note: Everybody asks: “…” */
const asked = (tell) => [...(tell ?? '').matchAll(/(?:\b[Aa]sks?|[Aa]sk everybody|answers?): “([^”]+)”/g)].map((m) => ({ yo: m[1], asked: 1 }));
/** for every class: the patterns in it with what fills their slots, and the sentences that belong to none */
export async function used(C, said0 = []) { C ??= await classes(); return C.map((c) => { const by = new Map(), left = new Set(), said = new Set(); for (const s of c.slides) if (!QUIET.has(s.kind)) for (const l of [...s.lines, ...(said0[c.n - 1]?.slides[s.i - 1]?.say ?? []).map((q) => ({ yo: q[0] })), ...asked(said0[c.n - 1]?.slides[s.i - 1]?.tell)]) if (l.how !== 'word' && l.how !== 'part') for (const one of split(l.yo)) { if (!/ /.test(one.bare)) continue; const m = match(one.bare); if (m === 'phrase') { said.add(one.bare); continue; } if (!m) { left.add(one.bare); continue; }
  const o = by.get(m.f.id) ?? { id: m.f.id, q: new Set(), a: new Set(), fill: {}, slides: new Set(), own: false }; by.set(m.f.id, o); o.slides.add(s.i); if (s.kind !== 'cards' || l.asked) o.own = true; (m.q ? o.q : o.a).add(one.yo); for (const [k, v] of m.fill) { const L = (o.fill[k] ??= new Set()); for (const w of spread(v)) if (!/…|\d/.test(w)) L.add(w); } }
  return { n: c.n, title: c.title, by, left: [...left], said: [...said] }; }); }
/** the classes of each pattern, from the first one in which the children use it: a sentence that only stands under a new word is not yet teaching the pattern */
export const spread91 = (U) => FRAMES.map((f) => { const first = U.find((u) => u.by.get(f.id)?.own)?.n; return { f, at: first ? U.filter((u) => u.n >= first && u.by.has(f.id)).map((u) => u.n) : [] }; }).sort((a, b) => (a.at[0] ?? 99) - (b.at[0] ?? 99));
if (import.meta.url === `file://${process.argv[1]}`) { const fs = await import('node:fs'), U = await used(null, JSON.parse(fs.readFileSync(new URL('../../dev/games/teachers/course/plan.json', import.meta.url))).classes), a = process.argv;
  if (a.includes('--check')) { const P = spread91(U), few = P.filter((p) => p.at.length < 3), three = P.filter((p) => p.at.length === 3), say = (l) => l.map((p) => `${p.f.name} (${p.at.join(', ')})`).join('; '); if (three.length) console.log('Patterns used in only three classes:', say(three)); const day = JSON.parse(fs.readFileSync(new URL('../../dev/games/teachers/course/plan.json', import.meta.url))).classes.map((c) => c.day), late = P.filter((p) => p.at.length && day[p.at[0] - 1] !== 'standard'); if (late.length) { console.log('First used on a game or conversation day; teach it on a teaching day before:', say(late.map((p) => ({ ...p, at: p.at.slice(0, 1) })))); process.exit(1); }
    const PL = JSON.parse(fs.readFileSync(new URL('../../dev/games/teachers/course/plan.json', import.meta.url))).classes, on = await classes(), met = {}; for (const c of PL) for (const [i, q] of c.slides.entries()) if (on[c.n - 1].slides[i].kind !== 'song') for (const t of [...on[c.n - 1].slides[i].lines.map((l) => l.yo), ...q.say.map((l) => l[0]), ...[...`${q.lead ?? ''} ${q.tell ?? ''}`.matchAll(/“([^”]+)”/g)].map((m) => m[1])]) for (const w of nfc(t).toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? []) met[w] ??= c; const small = SMALL.filter((w) => met[w] && met[w].day !== 'standard'); if (small.length) { console.log('Small words first met on a game or conversation day:', small.map((w) => `${w} (${met[w].n})`).join(', ')); process.exit(1); }
    if (few.length) { console.log('Too few classes, bring them back:', say(few)); process.exit(1); } console.log('every pattern is used in three classes or more'); }
  else if (a.includes('--left')) { let n = 0; for (const u of U) if (u.left.length) { n += u.left.length; console.log(u.n, u.left.join(' | ')); } console.log(n, 'sentences belong to no pattern;', U.reduce((s, u) => s + [...u.by.values()].reduce((z, o) => z + o.q.size + o.a.size, 0), 0), 'do'); }
  else if (a.includes('--class')) { const u = U[a[a.indexOf('--class') + 1] - 1]; for (const o of u.by.values()) console.log(o.id, [...o.q].slice(0, 3).join(' / '), '→', [...o.a].slice(0, 3).join(' / '), JSON.stringify(Object.fromEntries(Object.entries(o.fill).map(([k, v]) => [k, [...v]])))); }
  else for (const { f, at } of spread91(U)) console.log(String(at[0]).padStart(3), f.id.padEnd(10), f.show.padEnd(44), at.length, '|', at.join(' ')); }
