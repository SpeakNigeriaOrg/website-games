// What we say in class: short scenes with a teacher and a child, and the moments in which these sentences help (classes 2, 4, 6, 10, 12 and 16).
/** the teacher says q, and the child answers a. pic: what the teacher asks about; act: what the child does with the answer; first: what the child does until then */
export const scene = (q, qEn, a, aEn, act, { pic, first = 'listen', ax = 72, ...more }) => ({ items: [{ who: 'miss', acts: [[0, 'smile'], [500, 'talk'], [2400, 'smile']], size: 70, flip: 1, key: [[0, { x: 17, y: 63 }]] }, { who: 'friend', acts: [[0, first], [2600, act]], size: 60, ...(['think', 'puzzled'].includes(act) || first === 'think' ? { flip: 1 } : {}), key: [[0, { x: 82, y: 70 }]] }, ...(pic ? [{ p: pic, size: 30, key: [[0, { x: 48, y: 70 }]] }] : []),
  { say: q, size: 7.5, key: [[0, { x: 29, y: 10, o: 0, s: .5 }], [450, { o: 0 }], [700, { o: 1, s: 1 }]] }, ...(a ? [{ say: a, size: 7.5, key: [[0, { x: ax, y: 25, o: 0, s: .5 }], [2500, { o: 0 }], [2750, { o: 1, s: 1 }]] }] : [])], sounds: [[550, 'pop'], [2550, 'pop']], end: 3100, say: a, sayEn: aEn, en: `“${qEn}” “${aEn}”`, ...more });
const YES = ['Bẹ́ẹ̀ni', '!'], NO = ['Rárá', '!'], AGAIN = ['Ẹ', 'jọ̀ọ́', ',', 'ẹ', 'tún', 'un', { v: 'sọ' }, '.'], DUNNO = ['Mi', 'ò', { v: 'mọ̀' }, '.'], LOST = ['Kò', { v: 'yé' }, 'mi', '.'], CLEAR = ['Ó', { v: 'yé' }, 'mi', '!'], THINK = ['Mò', 'ń', { v: 'ronú' }, '…'], WHAT = ['Kí', 'ni', 'èyí', '?'];
const isIt = ['Ṣé', { w: 'oluko' }, 'ni', '?'], clear = ['Ṣé', 'ó', { v: 'yé' }, 'yín', '?'];
export const YESNO = { kind: 'film', title: 'The teacher asks. What do we answer?', shots: [
  scene(isIt, 'Is it a teacher?', YES, 'Yes!', 'glad', { pic: 'oluko', tell: 'Say: “Ṣé olùkọ́ ni?” Then nod: “Bẹ́ẹ̀ni!” Everybody nods and says it.' }),
  scene(isIt, 'Is it a teacher?', NO, 'No!', 'shake', { pic: 'akekoo', tell: 'Ask it again, about this picture. Shake your head: “Rárá!” Everybody says it.' })] };
export const SAYAGAIN = { kind: 'film', title: 'The teacher speaks too softly!', shots: [
  scene(['…', '…', '…'], '…', AGAIN, 'Please say it again.', 'talk', { ax: 61, tell: 'Whisper something, so that nobody can hear it. What can we say to a teacher? Say it slowly, three times: “Ẹ jọ̀ọ́, ẹ tún un sọ.”', en: 'Please say it again.' }),
  scene([{ v: 'Jókòó' }, '!'], 'Sit down!', null, '', 'sit', { tell: 'Now say it loudly. He hears it, and he can do it.', say: [{ v: 'Jókòó' }, '!'], sayEn: 'Sit down!', en: 'Sit down!' })] };
export const DONTKNOW = { kind: 'film', title: 'He does not know. What can he say?', shots: [
  scene(WHAT, 'What is this?', DUNNO, 'I don’t know.', 'shrug', { pic: 'irun', tell: 'Ask: “Kí ni èyí?” Then hold out your empty hands: “Mi ò mọ̀.” Tell them: “Not knowing is fine. Say it in Yorùbá, and somebody helps you!”' })] };
export const UNDERSTAND = { kind: 'film', title: 'Do you understand?', shots: [
  scene(clear, 'Do you understand?', LOST, 'I don’t understand.', 'puzzled', { tell: 'First say something very long and very fast. Then ask: “Ṣé ó yé yín?” Scratch your head: “Kò yé mi.” Everybody says it.' }),
  scene(clear, 'Do you understand?', CLEAR, 'I understand!', 'glad', { tell: 'Now say it slowly, with your hands, and ask again: “Ṣé ó yé yín?” Everybody answers: “Ó yé mi!”' })] };
export const THINKING = { kind: 'film', title: 'The teacher asks him. Quick! Or not so quick?', shots: [
  scene(WHAT, 'What is this?', THINK, 'I am thinking…', 'think', { pic: 'igunpa', tell: 'Ask: “Kí ni èyí?” and wait. Put a finger on your chin: “Mò ń ronú…” Everybody does it and says it. Tell them: “When I ask you something, you may say this. Then I wait for you.”' }),
  scene(WHAT, 'What is this?', [{ n: 'Ìgúnpá' }, 'ni', '!'], 'It is an elbow!', 'glad', { pic: 'igunpa', first: 'think', tell: 'He has thought, and now he knows it. Everybody says it.' })] };
const at = (acts, en, right, mean, from, more) => ({ cast: ['friend', 'miss'], acts, en, right, mean, from, ...more });
/** what do you say? for bubble */
export const HELP = { again: at(['listen', 'talk'], 'The teacher speaks too softly. What does he say?', AGAIN, 'Please say it again.', [AGAIN, YES, CLEAR]), lost: at(['puzzled', 'talk'], 'The teacher speaks too fast, and he is lost. What does he say?', LOST, 'I don’t understand.', [LOST, CLEAR, YES]), clear: at(['smile', 'smile'], 'Now it is easy. What does he say?', CLEAR, 'I understand!', [CLEAR, DUNNO, LOST]),
  dunno: at(['shrug', 'smile'], 'He has never seen this. What does he say?', DUNNO, 'I don’t know.', [DUNNO, YES, CLEAR]), think: at(['think', 'smile'], 'He needs a little time. What does he say?', THINK, 'I am thinking…', [THINK, NO, LOST]) };
