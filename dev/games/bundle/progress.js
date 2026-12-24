// Where a learner is on a word trail, kept in this browser. What they know of each word is not kept here: that is the learner's record
// (engine.js, memory; learner.js), which every game writes and this only reads. Here: which steps were opened and done, and how often a word was missed on the way.
//   { [bundle]: { steps: { [step]: { opened, done, times } }, missed: { [kit id]: n }, last } }     times in milliseconds
export const KEY = 'yo-bundles-v1', WORDS = 'yo-games-memory-v1';
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)) ?? {}; } catch { return {}; } };
export const words = () => get(WORDS);
export const of = (bundle) => ({ steps: {}, missed: {}, ...get(KEY)[bundle] });
function change(bundle, fn) { const all = get(KEY), b = { steps: {}, missed: {}, ...all[bundle] }; fn(b); all[bundle] = b; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {} }
export const opened = (bundle, step) => change(bundle, (b) => { b.steps[step] = { ...b.steps[step], opened: Date.now() }; b.last = step; });
export const done = (bundle, step) => change(bundle, (b) => { const s = b.steps[step] ?? {}; b.steps[step] = { ...s, done: Date.now(), times: (s.times ?? 0) + 1 }; });
export const missed = (bundle, id) => change(bundle, (b) => { b.missed[id] = (b.missed[id] ?? 0) + 1; });
/** After a review: a word got right there is no longer owed. */
export const settled = (bundle, id) => change(bundle, (b) => { delete b.missed[id]; });
export function forget(bundle) { const all = get(KEY); delete all[bundle]; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {} }
/** The step to recommend: the first one not done after the one done last, else the first one skipped. Nothing is ever locked. null: all done. */
export function nextStep(bundle, p = of(bundle.id)) {
  const at = (s) => p.steps[s.id]?.done ?? 0, last = bundle.steps.reduce((k, s, i) => (at(s) > (k < 0 ? 0 : at(bundle.steps[k])) ? i : k), -1);
  return bundle.steps.slice(last + 1).find((s) => !at(s) && !s.optional) ?? bundle.steps.find((s) => !at(s) && !s.optional) ?? null;
}
