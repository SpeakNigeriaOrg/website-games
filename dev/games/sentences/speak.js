// The speaking turn: hear a whole sentence with its words lighting, hold the button and say it, hear the two voices one after the other.
// Not scored, and it records nothing in the learner's memory: nothing in this page can judge a pronunciation or a tone, so it does not
// pretend to. The learner compares by ear. Without a microphone the same turn goes on aloud: hear it, say it, hear it again.
import { audio, el, onTap, shuffle } from '../engine/engine.js';
import { renderSentence } from '../engine/sentences.js';
import { begin, canRecord, playVoice, refused, stopVoice } from './mic.js';

const LONGEST = 7; // words, when the page chooses; a sentence the learner opened may be longer
const HOLD = 'Hold and say it';
/** Whole sentences with no open question about their text or sound, that this learner can mostly follow (engine/coverage.js, ask). */
export const sayable = (S, id, memory) => { const e = S.sentence(id); return e.kind === 'sentence' && !e.checks.length && !!S.spanOf(id, 0) && S.coverage(id, memory).ask; };
export const toSay = (S, memory) => shuffle(S.all().filter((id) => S.sentence(id).words.length <= LONGEST && sayable(S, id, memory))).sort((a, b) => Math.ceil(S.sentence(a).words.length / 2) - Math.ceil(S.sentence(b).words.length / 2)); // short ones first

let silent = false; // no microphone, or refused: known for the rest of the visit
const MIC = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M23 13q9-8 18 0l1 20q-9 11-20 0z" fill="#ece4d0" stroke="#211c1b" stroke-width="4" stroke-linejoin="round"/><path d="M24 20h17M23 27h19M14 30q2 18 18 18t18-18M32 48v10M20 58h25" fill="none" stroke="#211c1b" stroke-width="4.5" stroke-linecap="round"/></svg>';
const MOUTH = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M5 31q12-17 21-14l6 4 6-4q10-2 21 14-12 19-27 19T5 31z" fill="#a33a2a" stroke="#211c1b" stroke-width="4" stroke-linejoin="round"/><path d="M14 31q18-8 36 0-18 14-36 0z" fill="#ece4d0" stroke="#211c1b" stroke-width="3.5" stroke-linejoin="round"/></svg>';

/** Fills box with one turn. next: () => void, or null; back: () => void. Returns { hear, leave, state }. leave() throws the recording away. */
export function speakTurn({ box, S, id, next, back }) {
  const e = S.sentence(id); let state = 'model', take = null, live = null, held = false, act = 0, gone = false, limit = null;
  const row = renderSentence(id, { pictures: true, onTap: (i) => { if (busy()) return; quiet(); set('ready'); S.playWord(id, i, { onWord: row.light }); } });
  const gloss = el('p', 'gloss'); gloss.lang = 'en'; gloss.textContent = e.gloss;
  const both = el('button', 'both', `<span class="one them"></span><span class="one you">${MOUTH}</span>`); both.type = 'button'; both.setAttribute('aria-label', 'Hear both voices again');
  const hold = el('button', 'hold', `<span class="ring"></span>${MIC}`); hold.type = 'button';
  const told = el('p', 'told-you'); told.setAttribute('role', 'status'); const promise = el('p', 'promise', 'Your recording stays on this page: it is never sent or saved, and it is gone when you move on.');
  const bar = el('div', 'bar'), b = el('button', 'plate back'), n = el('button', 'plate next'); b.type = n.type = 'button'; b.setAttribute('aria-label', 'Back'); n.setAttribute('aria-label', 'Another sentence'); n.disabled = !next; onTap(b, back); onTap(n, () => next?.()); bar.append(b, n);
  box.classList.toggle('long', e.words.length > 6); box.replaceChildren(row, gloss, both, hold, told, promise, bar); box.scrollTop = 0;

  const busy = () => held || state === 'recording';
  const quiet = () => { act++; S.stopSentence(); stopVoice(); audio.stop(); row.light(-1); light(null); };
  const light = (who) => { both.querySelector('.them').classList.toggle('on', who === 'them'); both.querySelector('.you').classList.toggle('on', who === 'you'); };
  const say = (t) => { told.textContent = t; };
  function set(s, text) {
    state = s; box.dataset.state = s; both.classList.toggle('off', !take); both.disabled = !take; promise.hidden = silent; both.hidden = silent;
    hold.setAttribute('aria-label', silent ? 'Say it out loud' : HOLD); say(text ?? (silent ? { model: 'Listen', aloud: 'Say it now' }[s] ?? 'No microphone here. Touch, and say it out loud' : { model: 'Listen', opening: 'Wait', recording: 'Say it now', them: 'Listen', you: 'This is you' }[s] ?? (take ? 'Hold to say it again' : HOLD)));
  }
  const goSilent = () => { silent = true; take = null; hold.querySelector('svg').outerHTML = MOUTH; hold.classList.add('silent'); };

  async function hear() { if (busy()) return; quiet(); const mine = act; set('model'); const ok = await S.playSentence(id, { onWord: row.light }).catch(() => true); if (ok && mine === act && !gone) set('ready'); }
  async function compare() {
    if (!take || busy()) return; quiet(); const mine = act; if (audio.ctx.state !== 'running') await audio.ctx.resume().catch(() => {}); if (mine !== act) return;
    set('them'); light('them'); const ok = await S.playSentence(id, { onWord: row.light }).catch(() => true); if (!ok || mine !== act || gone) return;
    set('you'); light('you'); if (!await playVoice(take) || mine !== act) return; light(null); set('done');
  }
  async function down() {
    if (gone || held || live || state === 'opening') return; quiet(); const mine = act;
    if (silent) { // their turn is as long as the sentence and half again, then the speaker says it once more
      const ms = Math.max(2000, e.durationS * 1500); set('aloud'); hold.style.setProperty('--ms', `${ms}ms`); await new Promise((r) => setTimeout(r, ms)); if (mine === act && !gone) hear(); return;
    }
    held = true; set('opening');
    try {
      const got = await begin(() => held && !gone, (v) => hold.style.setProperty('--loud', v)); if (gone) { got?.drop(); return; }
      if (!got) return set('ready');
      live = got; take = null; set('recording'); limit = setTimeout(up, Math.max(6000, e.durationS * 3000 + 2000)); live.t = performance.now(); if (!held) up();
    } catch { held = false; if (gone) return; goSilent(); set('ready'); }
  }
  async function up() {
    held = false; clearTimeout(limit); if (!live || live.ending) return; const l = live; l.ending = true; const short = performance.now() - l.t < 350;
    if (short) { l.drop(); live = null; return set('ready', 'Keep holding while you say it'); }
    const got = await l.stop().catch(() => null); live = null; if (gone) return; take = got; set('ready', got ? undefined : 'No sound came through. Hold, and say it again'); if (got) compare();
  }
  hold.addEventListener('pointerdown', (ev) => { if (ev.pointerType === 'mouse' && ev.button > 0) return; try { hold.setPointerCapture(ev.pointerId); } catch {} down(); });
  for (const x of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) hold.addEventListener(x, up);
  const key = (ev) => ev.key === ' ' || ev.key === 'Enter';
  hold.addEventListener('keydown', (ev) => { if (key(ev)) { ev.preventDefault(); ev.stopPropagation(); if (!ev.repeat) down(); } }); hold.addEventListener('keyup', (ev) => { if (key(ev)) { ev.preventDefault(); up(); } });
  onTap(both, () => { compare(); });

  if (!canRecord()) goSilent(); if (silent) goSilent(); hear();
  if (!silent) refused().then((no) => { if (no && !gone && !live) { goSilent(); set(state); } });
  /** The page is out of sight: the microphone closes at once and what it had is dropped. */
  const hide = () => { if (!document.hidden) return; held = false; if (live && !live.ending) { clearTimeout(limit); live.drop(); live = null; } quiet(); if (!gone) set('ready'); };
  const leave = () => { gone = true; held = false; clearTimeout(limit); quiet(); live?.drop(); live = take = null; document.removeEventListener('visibilitychange', hide); removeEventListener('pagehide', bye); };
  const bye = () => { live?.drop(); live = take = null; held = false; if (!gone) { quiet(); set('ready'); } };
  document.addEventListener('visibilitychange', hide); addEventListener('pagehide', bye);
  return { id, hear, leave, down, up, get state() { return state; }, get take() { return take; }, get silent() { return silent; }, get open() { return !!live; } };
}
