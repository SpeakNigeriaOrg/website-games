// Greetings: the forms this lesson shows, and where each is used. The written review sheet is
// plan/prototypes/greetings-content-sheet.md; a form is changed HERE and nowhere else (clips.json is generated from this
// file by clips.mjs). No fluent speaker has reviewed any of it yet.
//
// Sources, as cited in the sheet: [C] COERLL "Yorùbá Yé Mi" chapter 1 as quoted in plan/groundwork/narrative-models.md
// 5.1; [W] English Wiktionary's kú greetings as listed in plan/groundwork/building-blocks.md; [K] the content kit.

/** How a child greets ONE friend or a younger child. A speaker should decide this in one place (the sheet, question 7).
 *  'mixed' (the default): the plain greeting with no pronoun where kú and the block are written as one word
 *          ("káàárọ̀": the textbook's form to an equal [C]), and o where they are written apart ("o kú iṣẹ́").
 *          Only the two written-apart forms are then produced by rule.
 *  'o':    o everywhere ("o káàárọ̀"): fully regular, but the six fused forms with o are attested in no source we hold.
 *  'bare': no pronoun anywhere ("kú iṣẹ́"). */
export const PEER = 'mixed';

/** The blocks that can follow kú. `fused` is the greeting as written once kú and the block have met. */
export const OCC = [
  { id: 'aaro', block: 'àárọ̀', fused: 'káàárọ̀', en: 'morning', hours: [6, 12] },
  { id: 'osan', block: 'ọ̀sán', fused: 'káàsán', en: 'afternoon', hours: [12, 16.5] },
  { id: 'irole', block: 'ìrọ̀lẹ́', fused: 'kúùrọ̀lẹ́', en: 'early evening', hours: [16.5, 19] },
  { id: 'ale', block: 'alẹ́', fused: 'káalẹ́', en: 'night', hours: [19, 22] },
  { id: 'abo', block: 'àbọ̀', fused: 'káàbọ̀', en: 'arriving: said to the one who has just come in' },
  { id: 'ile', block: 'ilé', fused: 'kúulé', en: 'home: said to the people who stayed in', kit: 'ile_home' },
  { id: 'ise', block: 'iṣẹ́', fused: 'kú iṣẹ́', en: 'work: said to someone who is working', late: true },
  { id: 'odun', block: 'ọdún', fused: 'kú ọdún', en: 'a festival or the turning year', kit: 'odun_year', late: true },
];
export const occ = (id) => OCC.find((o) => o.id === id);
export const TIMES = OCC.filter((o) => o.hours);
/** The day the sun travels, in hours. Bands are soft: sources differ by an hour (see the sheet). */
export const DAY = [6, 22];
export const bandAt = (hour) => TIMES.find((o) => hour >= o.hours[0] && hour < o.hours[1]) ?? TIMES.at(-1);

/** Who is greeted. `pron` is the block; `elder` asks for the family's posture; n is how many people stand there. */
export const WHO = [
  { id: 'elder', pron: 'e', elder: true, n: 1, en: 'someone older' },
  { id: 'elders', pron: 'e', elder: true, n: 2, en: 'older people' },
  { id: 'friends', pron: 'e', elder: false, n: 2, en: 'more than one friend' },
  { id: 'friend', pron: 'o', elder: false, n: 1, en: 'one friend' },
  { id: 'little', pron: 'o', elder: false, n: 1, en: 'a younger child' },
];
export const PRON = { e: { text: 'ẹ', kit: 'e_you' }, o: { text: 'o', kit: 'o_you' } };

/** Is the pronoun block written (and said) in this greeting? ẹ always; o by the PEER style above. */
export const saysPron = (pron, occId) => pron === 'e' || PEER === 'o' || (PEER === 'mixed' && occ(occId).fused.includes(' '));
/** The greeting as written. */
export function greeting(pron, occId) {
  const f = occ(occId).fused;
  return saysPron(pron, occId) ? `${PRON[pron].text} ${f}` : f;
}
export const clipOf = (pron, occId) => `${pron}-${occId}`;

/** What an older person answers a child: the same greeting with no ẹ [C]. */
export const REPLIES = {
  're-aaro': 'Káàárọ̀', 're-osan': 'Káàsán', 're-ale': 'Káalẹ́', 're-abo': 'Káàbọ̀', 're-ile': 'Kúulé',
  're-omo-mi': 'ọmọ mi', 're-o-se': 'O ṣé',
};
export const REPLY_KIT = { 're-omo-mi': 'omo_mi_my_baby', 're-o-se': 'o_se_thank_you' };

/** The story: five moments of one day. Each turn is one person (or group) to greet; `foils` are the other balloons.
 *  `say` is what they answer, clip by clip. `intro` is said before the scene waits. */
export const SCENES = [
  { id: 'wake', place: 'home', hour: 7, en: 'Morning. Mum is already up.',
    turns: [{ p: 'mama', who: 'elder', pron: 'e', occ: 'aaro', foils: [['e', 'ale']], say: ['re-aaro', 're-omo-mi'] }] },
  { id: 'school', place: 'school', hour: 8, en: 'At the school gate: a teacher, and your friend.',
    turns: [{ p: 'teacher', who: 'elder', pron: 'e', occ: 'aaro', foils: [['o', 'aaro']], say: ['re-aaro'] },
      { p: 'friend', who: 'friend', pron: 'o', occ: 'aaro', foils: [['e', 'aaro']], say: ['o-aaro'] }] },
  { id: 'visit', place: 'visit', hour: 14, en: 'Afternoon. You arrive at Grandma\u2019s flat.',
    intro: { p: 'grandma', say: ['re-abo', 're-omo-mi'] },
    turns: [{ p: 'grandma', who: 'elder', pron: 'e', occ: 'osan', foils: [['e', 'aaro'], ['o', 'osan']], say: ['re-osan', 're-omo-mi'] },
      { p: 'cousin', who: 'friend', pron: 'o', occ: 'osan', foils: [['e', 'osan']], say: ['o-osan'] }] },
  { id: 'return', place: 'door', hour: 18, en: 'Dad is back from work. You were at home.',
    turns: [{ p: 'baba', who: 'elder', pron: 'e', occ: 'abo', foils: [['e', 'aaro'], ['o', 'abo']], say: ['re-ile', 're-omo-mi'] }] },
  { id: 'party', place: 'party', hour: 20, en: 'Night. A birthday party downstairs.',
    turns: [{ p: 'aunties', who: 'elders', pron: 'e', occ: 'ale', foils: [['o', 'ale'], ['e', 'osan']], say: ['re-ale', 're-omo-mi'] },
      { p: 'pal', who: 'friend', pron: 'o', occ: 'ale', foils: [['e', 'ale']], say: ['o-ale'] },
      { p: 'twins', who: 'friends', pron: 'e', occ: 'ale', foils: [['o', 'ale']], say: ['e-ale'] }] },
];

/** The finale: greetings the lesson never showed, built from blocks. `ok` is a time-of-day greeting that would also be
 *  right at that hour: the person answers it kindly and the round goes on; it is never treated as a mistake. */
export const BUILDS = [
  { id: 'tailor', place: 'tailor', hour: 10, p: 'tailor', who: 'elder', pron: 'e', occ: 'ise', ok: 'aaro', say: ['re-o-se', 're-omo-mi'], en: 'The tailor is hard at work.' },
  { id: 'homework', place: 'study', hour: 15, p: 'cousin', who: 'friend', pron: 'o', occ: 'ise', ok: 'osan', say: [], en: 'Your cousin is doing homework.' },
  { id: 'festival', place: 'festival', hour: 19.5, p: 'crowd', who: 'elders', pron: 'e', occ: 'odun', ok: 'ale', say: [], en: 'The whole street is out for the festival.' },
];

/** English for the grown-up or the reading child. Never on a choice, never while a choice is being made for score. */
export const CAPTIONS = {
  day: ['Drag the sun. The greeting follows the time of day.', 'Four times of day, four greetings.'],
  who: 'Tap the person you want to greet.',
  pick: 'Which greeting fits?',
  ruleE: 'Older than you? Start with *ẹ*.',
  ruleO: PEER === 'o' ? 'One friend, or someone younger: *o*.' : 'One friend, or someone younger: no *ẹ*.',
  ruleOsaid: 'One friend, or someone younger: *o*, not *ẹ*.',
  rulePlural: 'Two people or more: *ẹ* again, even for friends.',
  wrongTime: 'Right person. Look at the light: what time is it?',
  machine: ['Change who. Change what is happening. *kú* stays.', 'Said at speed, *kú* and the next word melt together.'],
  hold: 'Hold the word to pull it apart.',
  build: 'Nobody showed you this one. Build it.',
  alsoOk: 'A fine greeting too. Now greet what they are doing.',
};
