// The last step of a word trail: its words and its sentences, mixed. What was missed on the way comes first, and twice: alone, and in a sentence that has it.
//   a word      hear it, choose its picture out of three
//   a sentence  hear it, choose the English out of three; one of the wrong ones differs by as little as we have (want to eat, have eaten)
// Nothing is written until it has been answered: the ear is asked, not the eye. A missed one comes back (engine.js, Queue).
// ?bundle=<id>, as every step has it. Without one: the first trail.
import { createShell, loadContent, audio, sfx, memory, progressStrip, finale, shuffle, Queue, el, onTap, realTime, setPace } from '../../engine/engine.js';
import { loadSentences, sentence, playSentence, preloadSentences, stopSentence } from '../../engine/sentences.js';
import { recall } from '../../engine/learner.js';
import { BUNDLES, bundleOf } from '../bundles.js';
import * as progress from '../progress.js';

setPace(1);
const B = bundleOf(new URLSearchParams(location.search).get('bundle')) ?? BUNDLES[0], WORDS = 6, LINES = 3, $ = (id) => document.getElementById(id), askEl = $('ask'), lineEl = $('line'), picks = $('picks');
const G = (window.__game = { finished: false, turn: null, items: [], get clean() { return queue?.clean ?? 0; } });
let content, queue, strip, round = 0;
const apart = (a, b) => B.apart.some((g) => g.includes(a) && g.includes(b)), english = (id) => { const t = sentence(id).gloss.trim(); return t[0].toUpperCase() + t.slice(1) + (/[.?!]$/.test(t) ? '' : '.'); };

/** Missed on the way first, then the longest unmet or least sure; a word never answered counts as unsure. */
function plan() {
  const p = progress.of(B.id), m = memory.read(), now = Date.now(), owed = (id) => (p.missed[id] ?? 0) + (m[id]?.missed ? 1 : 0), sure = (id) => (m[id]?.n ? recall(m[id], now) : 0), ids = shuffle(B.words.filter((id) => content.byId[id])).sort((a, b) => owed(b) - owed(a) || sure(a) - sure(b));
  const n = Math.max(WORDS, Math.min(WORDS + 2, ids.filter(owed).length)), first = ids.slice(0, n), lines = shuffle(B.sentences.filter((s) => sentence(s.ex))).sort((a, b) => owed(b.word) - owed(a.word) || first.includes(a.word) - first.includes(b.word));
  const w = first.map((id) => ({ id, word: id })), s = lines.slice(0, LINES).map((x) => ({ id: x.ex, ex: x.ex, word: x.word })), out = [];
  // two words, then a sentence, and never a sentence straight after its own word
  while (w.length || s.length) { out.push(...w.splice(0, 2)); const k = s.findIndex((x) => x.word !== out.at(-1)?.word); if (s.length) out.push(...s.splice(Math.max(0, k), 1)); }
  return out;
}
function choices(item) {
  if (item.ex) { const all = shuffle(B.sentences.filter((s) => s.ex !== item.ex && sentence(s.ex) && english(s.ex) !== english(item.ex))), near = all.find((s) => s.word === item.word); return shuffle([item.ex, ...[near, ...all.filter((s) => s !== near)].filter(Boolean).slice(0, 2).map((s) => s.ex)]); }
  const l = [item.id], close = (B.near ?? []).find((g) => g.includes(item.id)) ?? []; for (const id of [...shuffle(close), ...shuffle(B.words)]) if (l.length < 3 && content.byId[id] && l.every((x) => x !== id && !apart(x, id))) l.push(id); return shuffle(l);
}
const hear = (item) => (item.ex ? playSentence(item.ex) : audio.play(content.byId[item.id].audio)), hush = () => { stopSentence(); audio.stop(); };
const shell = createShell({ answerable: true, onStart: start, replay: async () => { if (G.turn) { if (G.turn.item.ex) audio.began(); await hear(G.turn.item); } } });
lineEl.addEventListener('click', () => shell.doReplay());

async function ask(item) {
  const list = choices(item), turn = (G.turn = { item, list, right: item.id, open: true, answer: null }); let missed = false; askEl.textContent = item.ex ? 'What does it mean?' : 'Which picture is it?';
  lineEl.textContent = '🔊'; lineEl.className = ''; picks.className = item.ex ? 'lines' : 'pics'; picks.replaceChildren(...list.map((id) => { const b = el('button', 'pick'); b.type = 'button'; b.dataset.choice = id; if (item.ex) b.textContent = english(id); else { const i = el('img'); i.src = content.byId[id].image; i.alt = ''; b.append(i); } return b; }));
  await new Promise((over) => {
    let closing = shell.decision({ options: 3, by: 'meaning' });
    turn.answer = async (id, b) => {
      if (!turn.open || b.classList.contains('no')) return; const right = id === item.id;
      if (!shell.heard()) { if (!right) return void sfx.tick(); queue.lucky(); } // touched before anything could be heard
      closing?.(right); closing = null;
      if (!right) { shell.lock(); hush(); queue.miss(); missed = true; b.classList.add('no'); sfx.soft(); shell.prompt(async () => { await realTime(450); if (item.ex) audio.began(); await hear(item); }, { answerable: true, again: true }); return; }
      turn.open = false; shell.lock(); hush(); b.classList.add('yes'); picks.classList.add('over'); lineEl.className = 'told'; lineEl.textContent = item.ex ? sentence(item.ex).display : content.byId[item.id].display;
      const counts = queue.done(); queue.remember(item.word, { kind: 'chosen', choices: 3 }); if (counts) { strip.add(); sfx.step(queue.clean); progress.settled(B.id, item.word); } else sfx.pop();
      await realTime(260); await Promise.race([hear(item), realTime(5200)]); await realTime(missed ? 1100 : 600); over(); // seen written, and heard once more
    };
    for (const b of picks.children) onTap(b, () => turn.answer(b.dataset.choice, b), { buffer: false });
    shell.prompt(async () => { await realTime(250); if (item.ex) audio.began(); await hear(item); }, { answerable: true });
  });
}
async function play() {
  const mine = ++round, items = (G.items = plan()); G.finished = false; queue = new Queue(items); strip = progressStrip(shell, items.length); preloadSentences(items.filter((i) => i.ex).map((i) => i.ex));
  while (!queue.finished && mine === round) { const item = queue.next(); if (!item) break; await ask(item); }
  G.finished = true; G.turn = null; askEl.textContent = ''; lineEl.className = 'gone'; picks.replaceChildren(); shell.unlock(); shell.clearIdle();
  finale(`<div class="fin">${B.words.slice(0, 8).map((id) => `<img src="${content.byId[id]?.image}" alt="">`).join('')}</div><p class="fin-say">You can follow all of this in Yorùbá now: a girl who is hungry, what she wants, and that she has eaten. Come back in a few days and see how much has stayed.</p>`, () => play(), { best: false });
}
async function start() { content = await loadContent(); await loadSentences(content); play(); }
