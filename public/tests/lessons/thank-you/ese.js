// The respectful thank you has no recording of its own yet, but it is said in two recorded sentences. Until there is a real take of it, the page plays it cut out of one of them
// and says so. The moment the kit has a take that may be played (usable() in engine/recording.js: a stitched stand-in is never in the kit's own list), the page plays that and the mark is gone:
// at once from words.json when build.mjs has been run again, and otherwise because the kit itself is asked, quietly, after the page has loaded.
import { btn, el } from './ui.js';
import { say } from './sound.js';
import { usable } from '../../engine/recording.js';
let W = null; const all = new Set();
export const bind = (words) => { W = words; };
/** { audio, cut }: what to play for it. */ export const ese = () => (W.ese.audio ? { audio: W.ese.audio } : { audio: W.waiting.audio, cut: W.waiting.cuts.ese });
export const sayEse = (o = {}) => { const { audio, cut } = ese(); return say(audio, { cut, ...o }); };
/** The button, and the mark for as long as it is true. */
export function eseSound(before) {
  const box = el('span', { class: 'ese' }), fill = () => box.replaceChildren(btn('hear', { onclick: () => { before?.(); sayEse(); } }, 'Hear it'), ...(W.ese.audio ? [] : [el('span', { class: 'mute' }, 'cut from a sentence for now')]));
  all.add(fill); fill(); return box;
}
/** A real take has come. */ export function arrived(audio) { W.ese.audio = audio; for (const f of all) f(); }
export async function ask() {
  if (W.ese.audio) return false;
  try { const kit = await (await fetch(new URL('../../content/content.json', import.meta.url))).json(), w = kit.words.find((x) => x.id === 'e_se_thank_you'); if (!usable(w)) return false; arrived(w.audio); return true; } catch { return false; } // no answer: the sentence goes on doing the work
}
