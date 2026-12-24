// Ask for a word or phrase by its dictionary id and get something to play: the real recording when the kit has one, else a stand-in
// stitched from the kit's clips (content/standins.json, made by tools/kit/standins.mjs), else null. Never write a stand-in's file
// name in a page: when the real recording arrives the file goes, and this answers with the recording instead.
// A recording the kit has ruled out (clipped, said twice, cut into, an old spelling) counts as no recording: see usable().
//   const r = await recordingOf('e_se_thank_you', 'hear');    r && audio.play(r.url)
// Needs no engine, so a plain page can use it:  import('../../engine/recording.js').then((m) => m.recordingOf(id, 'hear'))
import { media } from './media.js';
const KIT = new URL('../content/', import.meta.url).href;

/** What it is wanted for -> whether a stand-in will do. Its pitch at the join is nobody's, so where the tune is the lesson only a
 * recording will: a tone game asks for 'tone' and gets null rather than a stand-in. */
const STAND_IN = { hear: true, meaning: true, tone: false };
export function mayStandIn(use) { if (!Object.hasOwn(STAND_IN, use)) throw new Error(`recordingOf(): say what it is for (${Object.keys(STAND_IN).join(', ')}), not ${use}`); return STAND_IN[use]; }

/** May this kit row's recording be played? The kit decides, not this file: tools/kit/rules.mjs turns the row's gates into `inclusion`, and
 * the two profiles made for learners say 'excluded' when a take must not be used ('path', and 'pathTone' where the tune is the lesson).
 * tools/kit/export_unused.mjs asks the same question the same way. It is the lenient rule: a take that only sounds a little poor (the
 * quality gate) is still playable. word: a row of content.json, or null. */
export const usable = (word, use = 'hear') => !!word?.audio && word.inclusion?.[mayStandIn(use) ? 'path' : 'pathTone'] !== 'excluded';

const files = {}, load = (f) => (files[f] ??= fetch(KIT + f).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); }).catch((e) => { delete files[f]; throw e; }));
/** The choice itself, without fetching (Node tests it). words: kit rows; standins: the registry. A real recording always wins, if it is usable. */
export function choose(id, use, words, standins) {
  const ok = mayStandIn(use), w = words?.find((x) => x.id === id); if (usable(w, use)) return { id, display: w.display, url: media(new URL(w.audio, KIT).href), standIn: false };
  const s = ok && standins?.active.find((x) => x.id === id); return s ? { id, display: s.form, url: media(new URL(s.file, KIT).href), standIn: true } : null;
}
/** -> { id, display, url, standIn } or null. standIn true: count what the child does with it as lesser evidence than with a recording.
 * use: 'hear' (played when touched), 'meaning' (a game asks what it means) or 'tone'. words: content.words, when the page has them already;
 * a word whose only recording is ruled out gives null like one never recorded;
 * without them the small registry is read first and the whole kit only when it has no answer (check_kit.mjs makes sure no stand-in is active for a recorded word). */
export async function recordingOf(id, use, { words = null } = {}) {
  const early = choose(id, use, words, null); if (early) return early;
  const s = mayStandIn(use) ? choose(id, use, null, await load('standins.json')) : null; if (s || words) return s;
  return choose(id, use, (await load('content.json')).words, null);
}
