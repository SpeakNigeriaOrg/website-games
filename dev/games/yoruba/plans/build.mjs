// Writes words.json and index.html. No Yorùbá is typed without being looked up: in the kit, in a recorded sentence, in content/spoken.json (tools/spoken), or in plan/prototypes/plans-forms.md,
// which says where each form was copied from. All the prose of the page is in this file. The clock is in ../telling-time/, the days and weeks are in ../days/.
//   node dev/games/yoruba/plans/build.mjs            run it after every kit rebuild and after every tools/spoken/build.mjs
//   node dev/games/yoruba/plans/build.mjs --check    changes nothing; fails if anything is out of date
import assert from 'node:assert';
import fs from 'node:fs';
import { write, kit } from '../looks/page_kit.mjs';
const { SAY, s, slr, line, prose, moments, joined, grows, plain, block, known } = kit('plans-forms.md');
// ---- sentences of OpenSLR 86. One that tools/spoken does not have yet stands on the page without its sound, and gets it as soon as it is there
const SPOKEN = new Map(JSON.parse(fs.readFileSync(new URL('../../content/spoken.json', import.meta.url), 'utf8')).sentences.map((x) => [x.id, x.yo])), waiting = new Set(), there = (id) => SPOKEN.has(id) || (waiting.add(id), false);
/** boards: our spelling (the printed text has slips), and the recording of the whole sentence */
const heard = (id, yo, en, ...gloss) => { const r = line(yo, en, ...gloss); return there(id) ? { ...r, say: slr(id, SPOKEN.get(id).replace(/[.,!?]/g, ' ').trim().split(/\s+/).map(() => '')).say } : r; };
/** the same in the prose */
/** a long sentence on fewer boards: words that belong together share one. parts: 'Yorùbá=English', in the order of the sentence */
const boards = (r, ...parts) => { const words = parts.map((p) => { const [yo, en] = p.split('='); return { yo, en }; }); assert.equal(words.map((w) => w.yo).join(' ').normalize('NFC'), r.words.map((w) => w.yo).join(' ').normalize('NFC')); return { ...r, words }; };
const v = (yo, id) => (there(id) ? `[[${yo}|slr:${id}]]` : `{${yo}}`);
/** one sentence, or several, that volunteers recorded. what: a full subject, 'The sentence about …' */
const by1 = (what) => `${what} was recorded by a volunteer for OpenSLR 86 (Google, CC BY-SA 4.0), and the translation is ours.`, by2 = (what) => `${what} were recorded by volunteers for OpenSLR 86 (Google, CC BY-SA 4.0), and the translations are ours.`;
const again = 'Touch it to do it again', one = (t, pic, act, row, p, o = {}) => ({ t, pic, act, undo: again, row, p, ...o });
const M = {
  plan: [one('', 'plan', 'Pull the sun up', line('Mo máa wà ní àgbègbè Tinúbú', 'I will be in the Tinúbú area', 'I', 'will', 'be', 'in', 'area', 'Tinúbú'), [], { then: line('ní agogo mẹ́wa ọ̀la', 'at ten o’clock tomorrow.', 'at', 'clock', 'ten', 'of tomorrow') })],
  ask: [one('', 'ask', 'Pick up the phone', line('Ẹ jọ̀wọ́ ṣé mo lè bá Ṣadé sọ̀rọ̀', 'Please may I speak to Ṣadé?', 'you', 'please', 'is it that', 'I', 'can', 'with', 'Ṣadé', 'speak'), [])],
  gone: [
    one('Ṣadé is out', 'goneher', 'Let Ṣadé go out', line('Ó ti jáde', 'She has gone out.', 'she', 'has', 'gone out'), ['A mother says this about her daughter. She is older than Ṣadé, so she can say {ó}, “she”.']),
    one('Father is out', 'gonehim', 'Let Father go out', line('Bàbá mi ò sí nílé', 'My father is not at home.', 'father', 'my', 'not', 'is', 'at home'), ['If you answer the phone and the call is for your father, do not say {ó} about him. Name him, as here. You can also say {Wọ́n ti jáde}, because <a href="../family-words/#part-3">{wọ́n} is the respectful “he” or “she”</a>.'])
  ],
  dying: [one('', 'dying', 'Pull the battery down', line('Fóònù mi ti fẹ́ kú nísìnyí', 'My phone is about to die.', 'phone', 'my', 'has', 'want', 'die', 'now'), [], { then: line('Màá pè yín padà o', 'I will call you back.', 'I will', 'call', 'you', 'back', '') })],
  eight: [
    one('You read it out', 'dial8', 'Press the key', line('ẹẹ́jọ', 'eight, as a digit', 'eight'), ['You say one digit after another, as when you count aloud. For this the number begins with a long vowel: {ẹẹ́jọ}.']),
    one('It says how many', 'price8', 'Lay down the money', line('náírà mẹ́jọ', 'eight naira', 'naira', 'eight'), ['A price says how many naira, so the number stands behind a thing. For this it begins with {m}: {mẹ́jọ}. Hardly anything costs eight naira now, but in eight thousand, {ẹgbẹ̀rún mẹ́jọ náírà}, you hear the same {mẹ́jọ}.']),
    one('It says which one', 'house8', 'Walk him to the eighth house', line('ojúlé kẹjọ', 'house number eight', 'house', 'eighth'), ['House number eight is the eighth house in the row. For this the number begins with {k}: {kẹjọ}. In an address you say {Mò ń gbé ní ojúlé kẹjọ}, “I live at number eight.”'])
  ],
  when: [
    one('At the weekend', 'weekend', 'Pull the ring to the weekend', line('Ṣé wàá wá kí mi ní òpin ọ̀sẹ̀', 'Will you come and visit me at the weekend?', 'is it that', 'you will', 'come', 'greet', 'me', 'at', 'end', 'week'), ['{òpin ọ̀sẹ̀} is “the end of the week”, which is Saturday and Sunday.']),
    one('Next week', 'nextweek', 'Pull the ring down one week', line('Mo máa wá wò ẹ́ ní ọ̀sẹ̀ tó ń bọ̀', 'I will come and see you next week.', 'I', 'will', 'come', 'look at', 'you', 'in', 'week', 'that', 'is', 'coming'), ['{tó ń bọ̀} is “that is coming”. Last week has gone, so it is {ọ̀sẹ̀ tó lọ}, “the week that went”.'])
  ],
  hour: [one('', 'two', 'Send your question', line('Aago mélòó ni kí n wá', 'What time should I come?', 'clock', 'how many', 'is', 'that', 'I', 'come'), [], { then: line('Màá máa retí rẹ o', 'I will be expecting you.', 'I will', 'be', 'expecting', 'you', '') })],
  cancel: [one('', 'cancel', 'Cross it out', line('Ìpàdé kò ní lè wáyé mọ́ lọ́la', 'The meeting can’t take place tomorrow after all.', 'meeting', 'not', 'will', 'can', 'happen', 'any more', 'tomorrow'), [])],
  road: [one('', 'road', 'Pull the bus to Ìbàdàn', boards(heard('03034_00293147965', 'Ìrìn àjò láti Èkó sí Ìbàdàn tó wákàtí méjì ààbọ̀', 'The journey from Lagos to Ìbàdàn takes two and a half hours.', 'going', 'journey', 'from', 'Lagos', 'to', 'Ìbàdàn', 'reaches', 'hour', 'two', 'half'), 'Ìrìn àjò=the journey', 'láti Èkó sí Ìbàdàn=from Lagos to Ìbàdàn', 'tó=reaches', 'wákàtí=hour', 'méjì=two', 'ààbọ̀=half'), [])],
  left: [one('', 'left', 'Cross off the days that are over', line('Ọjọ́ mẹ́wàá ni ó kù', 'Ten days are left.', 'day', 'ten', 'is', 'it', 'remains'), [])],
  where: [one('', 'where', 'Pull the bus to the stop', heard('07508_00210712895', 'Ibo ni ọkọ̀ yìí ń lọ', 'Where is this bus going?', 'where', 'is', 'vehicle', 'this', 'is', 'going'), [])],
  fill: [one('', 'fill', 'Bring the passengers', boards(line('Ó tó agogo mẹ́jọ ààbọ̀ kí ọkọ̀ wa tó kún', 'It was half past eight before our bus was full.', 'it', 'reached', 'clock', 'eight', 'half', 'that', 'vehicle', 'our', 'first', 'filled'), 'Ó tó=it reached', 'agogo=clock', 'mẹ́jọ ààbọ̀=half past eight', 'kí=that', 'ọkọ̀ wa=our vehicle', 'tó=first', 'kún=filled'), [])],
  shop: [one('', 'shop', 'Push the shutter up', line('Aago wo ni ilé ìtajà oògùn máa ṣí lọ́la', 'What time will the chemist’s open tomorrow?', 'clock', 'which', 'is', 'house', 'of selling', 'medicine', 'will', 'open', 'tomorrow'), [])],
  late: [
    one('Wait for me', 'wait', 'Call Ṣadé', line('Jọ̀wọ́ dúró dè mí', 'Please wait for me.', 'please', 'stand', 'for', 'me'), ['{dúró} alone is “stand still” or “stop”. With {dè} it is “wait for”, so a person has to follow: {dúró dè mí}, “wait for me”.']),
    one('Hurry', 'hurry', 'Pull them along', heard('08784_00184067496', 'Ẹ ṣe kíákíá kí a má bàa pẹ́ dé', 'Hurry, so that we do not get there late.', 'you', 'do', 'quickly', 'that', 'we', 'not', 'happen to', 'be late', 'arrive'), ['{pẹ́} is “to take a long time”, and {pẹ́ dé} is “to arrive late”. What you want to prevent stands after {kí … má bàa}, “so that … not”.'])
  ],
  sorry: [one('', 'sorry', 'Bring him to Ṣadé', line('Má bínú pé mo dá ẹ dúró', 'Sorry I kept you waiting.', 'do not', 'be angry', 'that', 'I', 'made', 'you', 'stand'), [])],
  tailor: [one('', 'tailor', 'Pull the days along', heard('08784_00832364943', 'A máa ṣe tán kí oṣù tó parí', 'We will be finished before the month ends.', 'we', 'will', 'do', 'finish', 'that', 'month', 'first', 'ends'), [])],
  fortnight: [one('', 'fortnight', 'Pull the ring down two weeks', line('ọ̀sẹ̀ méjì sí òní', 'two weeks from today', 'week', 'two', 'to', 'today'), [])]
};
const HISTORY = { ibudoko: joined(s('ibùdókọ̀', 'bus stop, bus station'), [s('ibùdó', 'station'), s('ọkọ̀', 'vehicle')], 'The first vowel of {ọkọ̀} drops out, and the “ó” of {ibùdó} keeps its high tone.') };
// ---- a number that is dictated, one word at a time
const DIGIT = [['oókan', 'kan', 'kìíní'], ['eéjì', 'méjì', 'kejì'], ['ẹẹ́ta', 'mẹ́ta', 'kẹta'], ['ẹẹ́rin', 'mẹ́rin', 'kẹrin'], ['aárùn-ún', 'márùn-ún', 'karùn-ún'], ['ẹẹ́fà', 'mẹ́fà', 'kẹfà'], ['eéje', 'méje', 'keje'], ['ẹẹ́jọ', 'mẹ́jọ', 'kẹjọ'], ['ẹẹ́sàn-án', 'mẹ́sàn-án', 'kẹsàn-án']].map((l) => l.map((yo) => s(yo, '').yo));
const NUMBERS = ['273', '2738744', '6951834'];
const digits = `<div class="names three"><table><thead><tr><th></th><th>In a phone number</th><th>How many</th><th>Which one</th></tr></thead><tbody>
${DIGIT.map((l, i) => `<tr><td>${i + 1}</td>${l.map((yo) => `<td>${prose(`{${yo}}`)}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>`;
const look = (scene, attrs = '') => `<div class="look" data-scene="${scene}" ${attrs}></div>`;
// ---- practice: a talk in five steps. In each, one answer fits. no: why an answer does not fit
const TALK = [
  { pic: 'two', heard: 'Ṣé wàá wá kí mi ní òpin ọ̀sẹ̀?', ask: 'Ṣadé calls you. Say yes, and ask when to come.', of: [['Ó dára. Aago mélòó ni kí n wá?', 'All right. What time should I come?', 1], ['Mi ò lè dé mọ́ lónìí.', 'I can’t come today after all.'], ['Ó ti jáde.', 'She has gone out.']] },
  { pic: 'clock', heard: 'Ní aago márùn-ún ààbọ̀ ìrọ̀lẹ́. Màá máa retí rẹ o.', ask: 'When does she expect you?', of: [['5:30 in the morning', 'For the morning she would say {àárọ̀}.'], ['5:30 in the evening', 'At half past five in the evening. I will be expecting you.', 1], ['in five and a half hours', 'For a length of time she would say {wákàtí}.']], en: 1 },
  { pic: 'where', ask: 'It is the weekend. You are at the bus stop, and a bus comes. Find out whether it is the right one.', of: [['Ṣé Ṣadé wà nílé?', 'Is Ṣadé at home?'], ['Kí ni ó kù?', 'What is left?'], ['Ibo ni ọkọ̀ yìí ń lọ?', 'Where is this bus going?', 1]] },
  { pic: 'wait', ask: 'The bus took a long time to fill, and now it is already twenty past five. Call Ṣadé, and ask her to wait.', of: [['Màá máa dúró dè ẹ́.', 'I will be waiting for you.'], ['Jọ̀wọ́ dúró dè mí.', 'Please wait for me.', 1], ['Má bínú.', 'Don’t be angry.']] },
  { pic: 'sorry', ask: 'You arrive at six. What do you say first?', of: [['Má bínú pé mo dá ẹ dúró.', 'Sorry I kept you waiting.', 1], ['Wákàtí mélòó?', 'How many hours?'], ['Mo máa pè ẹ́ láìpẹ́.', 'I will call you soon.']] }
].map((t) => ({ pic: t.pic, ...(t.heard ? { heard: s(t.heard, '').yo } : {}), ask: t.ask, en: !!t.en, of: t.of.map(([a, b, ok]) => ({ t: t.en ? a : s(a, '').yo, say: b.replace(/[{}]/g, ''), ok: !!ok })) }));
const talk = `<div class="moments" id="m-talk">${look('talk')}<div class="answer talked"><p class="heard" id="talk-heard" lang="yo"></p><p id="talk-ask" aria-live="polite"></p><div class="picks" id="talk-picks"></div><p id="talk-says" aria-live="polite"></p><button type="button" class="next" id="talk-next" hidden>Next</button></div></div>`;
const PAGE = [
  { part: 1, h: 'On the phone', p: ['You want to meet your friend Ṣadé, so you call her at home. Somebody older picks up the phone. You need two things: a polite way to ask for Ṣadé, and the words for what you may hear back.'] },
  { id: 'ask', at: [moments('ask', M.ask)], after: ['{Ẹ jọ̀wọ́} is “please” to somebody older. To a friend you say only {jọ̀wọ́}.', '“To speak to somebody” is {bá … sọ̀rọ̀}, word for word “to speak with” them. The person stands in the middle, so you can put any name there. If you want your wife, you say {Ẹ jọ̀wọ́, ṣé mo lè bá ìyàwó mi sọ̀rọ̀?} <a href="../doing/#part-4">{bá} is also in “help me do it”.</a>', 'If the other person does not know your voice, they want to know who is calling. Say your name with {ni}, “it is”: {Kúnlé ni.} “It is Kúnlé.”'], q: 'The polite question on the phone is from the MENYO-20k collection, where a man asks for his wife. We have put Ṣadé in her place.' },
  { id: 'gone', h: 'Not at home', before: ['Perhaps the person you want is not there. What you hear then depends on who is out, because people speak of a parent with more respect than of a child.'], at: [moments('gone', M.gone)], after: ['Here somebody asks whether a person is at home and gets the answer: [[Ṣé ó wà nílé? Rárá, kò sí nílé.|ex:9dcaf2b0]] “Is he at home? No, he is not at home.” “To be at home” is {wà nílé}. For “not at home”, {wà} changes to {sí}: {kò sí nílé}.', `The person on the phone may also tell you when to try again: ${v('Ẹ̀gbọ́n mi ò sí nílé o, ẹ padà wá nírọ̀lẹ́.', '03034_01401678267')} “My older brother is not at home, come back in the evening.”`], q: 'The mother who says that her daughter has gone out is in the textbook Yorùbá Yé Mi. ' + by1('The sentence about the older brother who is not at home') },
  { id: 'back', h: 'I will call you back', before: ['While you are still talking to her mother, your battery runs out. Say so before the phone goes off, and promise to call again.'], at: [moments('dying', M.dying)], after: ['{fẹ́} is “to want”, and {ti fẹ́} says that something is about to happen. You can use it for other things that are nearly there: {Ṣé o ti fẹ́ ṣe tán?} “Are you nearly finished?”', '“To call back” is {pè … padà}, with the person in the middle again. {yín} is “you” for somebody older. To a friend you say {Màá pè ẹ́ padà}.', 'If you call later and nobody answers, your friend may ask you the next day: ' + v('Kí ló dé tò ń pè mí lánàá?', '03397_01872041694') + ' “Why were you calling me yesterday?” You can explain it with this sentence: [[Iná ti tán lórí ẹ̀rọ ìbánisọ̀rọ̀ mi.|slr:00295_00444601186]] “My phone is out of charge.” {ẹ̀rọ ìbánisọ̀rọ̀} is the longer word for a phone, “machine for talking to people”, and you will need it for the phone number.'], q: '“My phone is about to die” is from Wiktionary. ' + by2('The question about yesterday’s call and the sentence about the phone that is out of charge') },

  { part: 2, h: 'Give a phone number', p: ['To reach Ṣadé herself, you need her own number. To a friend you say {Kí ni nọ́ńbà ẹ̀rọ ìbánisọ̀rọ̀ rẹ?} “What is your phone number?” To somebody older you say {yín} in place of {rẹ}.', 'Every number in Yorùbá has more than one form, and the job of the number decides which form you use. Here is eight in three jobs.'] },
  { id: 'eight', at: [moments('eight', M.eight)], after: ['The other numbers change in the same way. Only “one” does not follow the pattern.'], more: [digits], q: 'Most of these forms are in the Yorùbá course of the University of Georgia and in Wiktionary. <a href="../counting/">The lesson about numbers goes on from ten.</a>' },
  { id: 'dial', h: 'Practice: type the number', before: ['Somebody gives you a number, and you type it. Read each word and press its key.'], at: [look('dial', 'role="group" aria-label="A phone with nine keys"'), '<div class="answer"><p class="says" id="dial-says" aria-live="polite"></p><button type="button" class="next" id="dial-next" hidden>Next number</button></div>'], after: ['When you give your own number, begin with {nọ́ńbà mi ni}, “my number is”: {nọ́ńbà mi ni eéjì, eéje, ẹẹ́ta}, “my number is two, seven, three”.'], q: 'The second number, 273 8744, is from a conversation in the Yorùbá course of the University of Georgia, in which Bísí gives a friend her new number. We made up the other two.' },

  { part: 3, h: 'When shall we meet?', p: ['Now you can call Ṣadé herself. First the two of you agree on the day, and after that on the hour.'] },
  { id: 'when', at: [moments('when', M.when)], after: [`For last week, listen to this: ${v('Ẹ̀gbọ́n mi ti ṣe ìgbéyàwó ní ọ̀sẹ̀ tó lọ.', '09334_01949099296')} “My older sister got married last week.” <a href="../days/#part-6">The names of the days are in the lesson about days</a>, and so is <a href="../days/#meet">“Let us meet on Friday”</a>.`, 'If you do not want to press somebody, begin with {tí o bá ráyè}, “if you have time”: {tí o bá ráyè, wá kí mi nílé}, “if you have time, come and visit me at home”. {ráyè} is “to have time”. If you have none, you say {Mi ò ráyè.} “I have no time.”'], q: 'The question about the weekend is from the textbook Yorùbá Yé Mi, and “I will come and see you next week” is from the Yorùbá course of the University of Georgia. ' + by1('The sentence about the sister’s wedding') },
  { id: 'hour', h: 'What time should I come?', before: ['You have agreed on the day, so you ask for the hour. Ṣadé tells you, and then she says that she will be expecting you.'], at: [moments('hour', M.hour)], after: ['{kí n wá} is “that I should come”. You can put other verbs in the place of {wá}. With {pè ẹ́}, “call you”, the question is {Aago mélòó ni kí n pè ẹ́?} “What time should I call you?”', 'The answer is an hour and a part of the day: {Ní aago márùn-ún ààbọ̀ ìrọ̀lẹ́.} “At half past five in the evening.” <a href="../telling-time/">You can learn to read the clock in the lesson about the time.</a>', `If you are not meeting at home, you also need the place. This sentence begins with it: ${v('Sùúrùlérè ni ibi tí a ó ti ṣe ìpàdé ọ̀sẹ̀ tó ń bọ̀.', '01523_02042697707')} “Sùúrùlérè is where we will hold next week’s meeting.”`], q: 'The conversation about what time to come is from the textbook Yorùbá Yé Mi. ' + by1('The sentence about the meeting in Sùúrùlérè') },
  { id: 'cancel', h: 'It is not happening', before: ['Sometimes a plan falls through. Then you have to tell the others that there will be no meeting.'], at: [moments('cancel', M.cancel)], after: ['{mọ́} after a “no” is “any more”. It tells people that there was a plan and that it has changed. If the meeting goes on without you, you need it too: [[Mi ò lè dé mọ́ lónìí, torí àwọn ọ̀rẹ́ méjì yìí ti bá mi jà.|slr:08784_00500830446]] “I can’t come today after all, because these two friends have quarrelled with me.”', 'In your own sentence, keep {Mi ò lè dé mọ́ lónìí} and put your own reason after {torí}, “because”.'], q: 'The sentence about the meeting that can’t take place is from InjongoIntent, a collection of requests to phone assistants. ' + by1('The sentence about the two friends who have quarrelled') },

  { part: 4, h: 'How long does it take?', p: ['Suppose that Ṣadé lives in Ìbàdàn and you are in Lagos. To be there on time, you have to know how long the journey takes.'] },
  { id: 'road', at: [moments('road', M.road)], after: ['{tó} is “to reach” or “to be as much as”: the journey is as much as two and a half hours.', '“Two o’clock” and “two hours” are different words in Yorùbá. {aago} is the clock, so {aago méjì} is a point in the day, “two o’clock”. {wákàtí} is an hour that goes by, so {wákàtí méjì} is a length of time, “two hours”. The questions differ in the same way. If you want to know when something begins, ask {Aago mélòó?} If you want to know how long it lasts, ask {Wákàtí mélòó?}', `You can also give somebody a length of time: ${v('Wákàtí kan ni mo fún ẹ láti dé ibí.', '06136_01392507828')} “I give you one hour to get here.”`, 'For something short you need {ìṣẹ́jú}, “minute”. A man is in a hurry and asks a friend to fry two eggs for him. She says {Kò ní gbà ju ìṣẹ́jú mẹ́wàá lọ.} “It won’t take more than ten minutes.”'], q: 'The conversation about the eggs is from the Yorùbá course of the University of Georgia. ' + by2('The sentence about the journey to Ìbàdàn and the one about having an hour to get here') },
  { id: 'left', h: 'How much is left?', before: ['If the day of the journey is still to come, you count the days until then. What you need is the verb {kù}, “to remain”.'], at: [moments('left', M.left)], after: [`You can add what has to be done in that time: ${v('Ọjọ́ mẹ́wa ni ó kù kí a kásẹ̀ gbogbo ètò nílẹ̀.', '07508_00903578071')} “Ten days are left for us to finish all the arrangements.”`, 'The same verb tells you how near you are to the end of anything. Somebody who is nearly ready says {Ó ku díẹ̀.} “A little is left.” The clock uses it as well: {Aago mẹ́rin ku ìṣẹ́jú mẹ́wàá} is “ten to four”, because <a href="../telling-time/#clock">ten minutes are left until four</a>.', 'Listen to the tone when you say these. At the end of a sentence {kù} is low. If the amount comes after it, it is said in the middle of your voice: {ku díẹ̀}.', `One thing that people count the days to is a holiday: ${v('Ọ̀la ni ìsimi ọlọ́jọ́ gbọọrọ máa bẹ̀rẹ̀.', '04310_00972463444')} “The long holiday begins tomorrow.” A holiday is {ìsimi} or {ìsinmi}, “rest”.`], q: by2('The sentence about the ten days and the one about the long holiday') },

  { part: 5, h: 'Take the bus', p: ['The day has come, and you are at the bus stop. Several buses stop there. Before you get into one, ask where it is going.'] },
  { id: 'where', at: [moments('where', M.where)], after: ['You will hear the name of a place as the answer. If it is the right one, get in.', `A bus that takes passengers is {ọkọ̀ akérò}, “a vehicle that carries passengers”: ${v('Ọkọ̀ akérò ni mo wọ̀.', '09697_00729852212')} “I took a passenger bus.” The passengers themselves are called {àwọn akérò} here: [[Àwọn akérò ń dúró ní ibùdó ọkọ̀.|ex:ba92e610]] “The passengers are waiting at the bus stop.”`, 'The speaker says {ibùdó} and {ọkọ̀} as two words. They are also written as one:'], more: [grows(HISTORY, 'ibudoko')], q: by2('The question about where the bus is going and the sentence “I took a passenger bus”') },
  { id: 'fill', h: 'It leaves when it is full', before: ['You may also want to ask what time the bus leaves. But many buses have no fixed time, because the driver waits until every seat is taken. Adéyínká, a man in a textbook, came to the station at Ọjọ́ta in Lagos at half past six in the morning. His bus had room for nine people. Fill it, and watch the clock.'], at: [moments('fill', M.fill)], after: ['So he waited for two hours. If you are at such a station, it helps more to know whether the bus is filling up. {kún} is “to become full”, and {ọkọ̀ ti kún} is “the bus is full”. With {ṣé} in front it becomes a question: {Ṣé ọkọ̀ ti kún?} “Is the bus full?”', 'Once the bus was full, Adéyínká and the others paid: {Lẹ́yìn tí ọkọ̀ ti kún, agbèrò gba owó ọkọ̀ lọ́wọ́ gbogbo wa.} “After the bus had filled, the {agbèrò} took the fare from all of us.” The {agbèrò} is the man who calls the passengers into the bus. They arrived in Ifẹ̀ at half past one in the afternoon.', `The fare is {owó ọkọ̀}, “vehicle money”. Other payments are named in the same way, with {owó} and then what the money is for. {owó ilé}, “house money”, is rent. {owó oṣù}, “month money”, is a salary: ${v('Mò ń jáde lọ sí ibi iṣẹ́ láti lọ gba owó oṣù.', '02121_00334458563')} “I am going out to work to collect my salary.”`], q: 'The story of Adéyínká’s journey is from the Yorùbá course of the University of Georgia. ' + by1('The sentence about the salary') },
  { id: 'shop', h: 'What time does it open?', before: ['A shop does have fixed hours. Suppose that you need medicine for the journey, and the chemist’s is closed.'], at: [moments('shop', M.shop)], after: ['{Aago wo?} is “which hour?”. {ilé ìtajà} is a shop, “a house for selling”, and what it sells comes after it. {oògùn} is medicine.', 'You can leave out {lọ́la} or put another day in its place.'], q: 'The question about the chemist’s is from InjongoIntent, a collection of requests to phone assistants.' },

  { part: 6, h: 'I am late', p: ['Your bus also took a long time to fill, so you will not be there on time. Ṣadé is already waiting. First ask her to wait for you, and then hurry.'] },
  { id: 'late', at: [moments('late', M.late)], after: ['The answer you hope for is this one: [[Màá máa dúró dè ẹ́ ní ẹ̀bá ọ̀nà.|slr:09697_01082644369]] “I will be waiting for you by the road.”', 'You can warn somebody before you are late: {Mo máa pẹ́ tí n kò bá ṣe kíákíá.} “I’ll be late if I don’t hurry.” If you are speaking of somebody else who will soon be there, you use the same {pẹ́}: ' + v('Bàbá yín ò ní pẹ́ dé o.', '03034_00063417513') + ' “Your father will not be long.”', 'You need {kí … má bàa} for anything that you want to prevent. At home it can be mosquitoes: [[Ti fèrèsé náà kí ẹ̀fọn má bàa wọlé.|slr:03034_00023157117]] “Shut the window so that mosquitoes do not come in.”'], q: '“Please wait for me” is from the FSI Yoruba Basic Course, and “I’ll be late if I don’t hurry” is from the Yorùbá course of the University of Georgia. ' + by2('The sentences about hurrying, waiting by the road, the father who will not be long and the mosquitoes') },
  { id: 'sorry', h: 'Sorry I kept you waiting', before: ['You arrive, and Ṣadé has been standing there for a long time. Speak first.'], at: [moments('sorry', M.sorry)], after: ['{Má bínú} is “don’t be angry”, and people say it for “sorry”. After {pé} you say what you are sorry for. {dá ẹ dúró} is “made you stand”, with the same {dúró} as in {dúró dè mí}.', 'If your aunt was waiting, you say {Ẹ má bínú pé mo dá yín dúró.} Afterwards thank her: [[Kúulé, ẹ ṣé fún bí ẹ ṣe dúró dè mí.|ex:ab91a955]] “Greetings, thank you for waiting for me.”'], q: '“Sorry I kept you waiting” is from the MENYO-20k collection.' },

  { part: 7, h: 'By when?', p: ['Ṣadé has a wedding to go to, and a dress is being made for her. She does not need an hour from the tailors, but she does need to know by when it will be ready.'] },
  { id: 'before', at: [moments('tailor', M.tailor)], after: ['{kí … tó …} is “before”. Between the two words stands what must not have happened yet. You had it at the bus station, where Adéyínká waited {kí ọkọ̀ wa tó kún}, “before our bus was full”. <a href="../telling-time/#order">There is more about it in the lesson about the time</a>.', `So you can name a limit without knowing the date. For rain it is ${v('Ẹ ò ká aṣọ wọlé kí òjò tó bẹ̀rẹ̀.', '07508_01766218068')} “You did not bring the clothes in before the rain began.”`, 'If the tailors need longer, they may ask you: [[Ẹ fún mi ní àsìkò díẹ̀ sí i.|slr:07049_01031676807]] “Give me a little more time.”'], q: by2('The sentences about the end of the month, the clothes in the rain and a little more time') },
  { id: 'fortnight', h: 'Two weeks from today', before: ['The wedding itself has a day. If you and Ṣadé both know what today is, you can count from there.'], at: [moments('fortnight', M.fortnight)], after: [`{sí òní} is “to today”. For “in two weeks”, {ní} goes in front: ${v('Àwọn Àbẹ̀gbé yóò tó dé láti Ísírẹ́lì ní ọ̀sẹ̀ méjì sí òní.', '07505_00414690798')} “The Àbẹ̀gbés will be back from Israel two weeks from today.”`, 'With another number you get another day. {ọ̀sẹ̀ kan sí òní} is one week from today.'], q: by1('The sentence about the Àbẹ̀gbés') },

  { part: 8, h: 'Practice: arrange a meeting', p: ['Ṣadé calls you again, and this time you do everything yourself, from the invitation to the moment when you meet. Choose what you say.'] },
  { id: 'talk', at: [talk], q: 'Ṣadé’s invitation and the hour she gives are from two conversations in the textbook Yorùbá Yé Mi. We have put them together with other sentences of this lesson.' }
];
const TOC = [['On the phone.', 'Ask politely for somebody, say that a person is not at home, and promise to call back.'], ['Give a phone number.', 'Say your number digit by digit, and see how it differs from a price and a house number.'], ['When shall we meet?', 'Invite somebody for the weekend or next week, ask what time to come, and cancel a meeting.'], ['How long does it take?', 'Say how many hours a journey takes, and how many days are left.'], ['Take the bus.', 'Ask where a bus is going and whether it is full, and what time a shop opens.'], ['I am late.', 'Ask a friend to wait, tell others to hurry, and say sorry when you arrive.'], ['By when?', 'Say that something will be ready before the month ends, or two weeks from today.'], ['Practice: arrange a meeting.', 'Accept an invitation, take the bus, and say the right thing when you are late.']], NAV = ['Phone', 'Number', 'When', 'How long', 'Bus', 'Late', 'By when', 'Practice'];
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'plans/', title = 'Making plans in Yorùbá: when, how long, and running late';
const desc = 'Aago mélòó ni kí n wá? What time should I come? Call a friend, give your phone number, agree on a day, take the bus, and say sorry when you are late.'.normalize('NFC');
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: ['wákàtí', 'ọ̀sẹ̀', 'dúró dè', 'pẹ́', 'kù', 'nọ́ńbà'].map((x) => x.normalize('NFC')), learningResourceType: 'interactive picture', isAccessibleForFree: true }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Making plans', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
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
${['../brother-sister/', '../thank-you-2/'].map((d) => `<link rel="stylesheet" href="${d}page.css">`).join('\n')}
<link rel="stylesheet" href="../looks/looks.css">
<link rel="stylesheet" href="../body/page.css">
<link rel="stylesheet" href="../feelings/page.css">
<link rel="stylesheet" href="../greetings/page.css">
<link rel="stylesheet" href="../looks/opening.css">
<link rel="stylesheet" href="page.css">
<link rel="stylesheet" href="../looks/wide.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer ask">
<p class="aloud">${prose('{Aago mélòó ni kí n wá?}')}</p>
<p>What time should I come?</p>
</section>
<div class="first-wall" id="plan">${moments('plan', M.plan)}</div>
<div class="answer quick"><p>${prose('When two people want to meet, each of them has to know the place, the hour and the day. This one sentence has all three: ' + v('Mo máa wà ní àgbègbè Tinúbú ní agogo mẹ́wa ọ̀la.', '07505_00093022612') + ' The place is {Tinúbú}, a part of Lagos. The hour is {agogo mẹ́wa}, ten o’clock, and the day is {ọ̀la}, tomorrow. {mẹ́wa} is a shorter way of saying {mẹ́wàá}, “ten”.')}</p>
<p>${prose('But a good deal can happen before you meet. Here you call a friend, agree on a time, wait for a bus, and arrive late.')}</p><p class="quiet">${by1('The sentence about Tinúbú')}</p></div>
<section class="part" id="more">
<div class="answer opening"><h2>What else is on this page</h2>
<ol>
${TOC.map(([a, b], i) => `<li><b>${i + 1}</b> <a href="#part-${i + 1}">${a}</a> ${b}</li>`).join('\n')}
</ol></div>
${PAGE.map(block).join('\n')}
</section>
<nav class="where" aria-label="Parts of this page">${['All', ...NAV].map((t, i) => `<a href="#${i ? 'part-' + i : 'more'}"><b>${i || '·'}</b> <span>${t}</span></a>`).join('')}</nav>
</main>
<footer><a href="../telling-time/">What time is it? Telling the time in Yorùbá</a> <a href="../days/">Which day? Meeting somebody in Yorùbá</a> <a href="../when/">When something happens, in Yorùbá</a> <a href="../counting/">Numbers in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../feelings/puppets', ...['brush', 'cloth', 'letters', 'hand', '../thank-you-2/letters', 'heads', 'people', '../thank-you-2/folk'].map((x) => (x.startsWith('..') ? x : '../thank-you/' + x)), '../family-words/kin'].map((x) => `<script src="${x}.js" defer></script>`).join('\n')}
<script src="page.js" type="module"></script>
</body>
</html>
`;
const open = ({ p, ...o }) => o;
write(import.meta.url, {
  'words.json': JSON.stringify({ note: 'Made by build.mjs. Do not edit.', history: plain(HISTORY), say: SAY, digits: DIGIT.map((l) => l[0]), numbers: NUMBERS, talk: TALK, moments: Object.fromEntries(Object.entries(M).map(([key, l]) => [key, l.map(open)])) }, null, 1) + '\n',
  'index.html': html
}, 'dev/games/yoruba/plans/build.mjs');
console.log(`${known.size} written forms looked up, ${Object.keys(SAY).length} sounds`);
if (waiting.size) console.log(`no sound yet, add to tools/spoken/src.mjs: ${[...waiting].join(' ')}`);
