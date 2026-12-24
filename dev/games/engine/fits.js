// Every game's word rules (its fit.js), as the learner model wants them. The rules for whose voice and how clear a tune
// must be are the path builder's (path/build.mjs usableBy).
import { VERB_APART } from '../verbs.js';
import { may } from './roles.js';
const GAMES = ['gangan', 'magic', 'okada', 'baby', 'rally', 'parrot', 'fish', 'house', 'stretchy', 'giant', 'visit', 'yard', 'hungry', 'helper', 'where', 'say', 'sort', 'errand', 'together', 'drum', 'river', 'train'];
// theatre and windows do not report how each word went, so the learner model cannot use them; Do It! is off the path (owner, 2026-11-21).
const clear = (w) => { const l = w?.tone?.learner; return !!l && l.matchesWritten === true && l.highLowSwaps === 0 && (w.tone.perSyllable ?? []).every((s) => s.pWritten >= 0.9); };
const SHORT = { 'rally:sequence': 2 };
// one meaning, two words (or two pictures nobody can tell apart): never both new, and never in one round
export const SAME_MEANING = [['redio_radio', 'ero_asoromagbesi_radio'], ['so_say', 'soro_talk'], ['ogede_banana', 'ogede_agbagba_plantain'], ['gege_pencil', 'kalamu_pen']];
export const SAME = [...SAME_MEANING, ...VERB_APART];
/** Games the word-by-word planner never knew, for the planner on packs: loadFits(byId, { more: true }). */
// sentences: only ever for words already known (its fit says later: true), when the learner can follow enough of a sentence (now()).
const MORE = ['studio', 'family', 'patterns', 'window', 'story', 'sentences'];
/** The story says each of its words once and asks about two, so it teaches none and brings none back: it is offered, as something to enjoy, to a
 * learner who already knows a few of them. How many is a guess. */
const STORY_KNOWN = 4, LATER = { story: (f) => ({ later: true, turn: 'shown', minFocus: STORY_KNOWN, maxFocus: 6, now: (memory) => f.curated.filter((id) => memory[id]?.clean > 0) }) };
/** The first reason this game cannot use this word, as [code, text], or null. The order is the specification's (6.4). */
function refusal(f, w, map) {
  if (!w) return ['kit', 'not in the kit'];
  const role = may(w, 'prompt', f.allow);
  if (!role.ok) return ['role', role.why];
  if (w.inclusion && w.inclusion.path !== 'included') return ['take', 'the recording did not pass its checks'];
  if (f.voices === 'single' && (w.person ?? 'Femi') !== 'Femi') return ['voice', 'recorded in another voice; this game joins or compares clips of one voice'];
  if (f.job === 'sound' && !(clear(w) && w.syllables.length <= (SHORT[key(f)] ?? 9))) return ['tune', clear(w) ? 'too many syllables for this game' : 'the tune of the recording is not clear enough'];
  if (!f.canUse(w, map)) return ['game', f.why?.(w, map) ?? (!w.image ? 'this game does not show it (the word has no picture)' : w.imageCheck ? 'this game does not show it (its picture is in doubt)' : 'this game does not show it')];
  return null;
}
const key = (f) => (f.mode ? `${f.game}:${f.mode}` : f.game);
/** more: also the games in MORE. Each fit gets usable(word), refusal(word), teaches (curriculum nodes it can show, from its ladder), uses (for a
 * node, the only words it may be offered with), reports (nodes whose answers the game itself records) and ladder. */
export async function loadFits(byId, { more = false } = {}) {
  const map = new Map(Object.entries(byId)), out = [];
  for (const g of more ? [...GAMES, ...MORE] : GAMES) out.push(...(await fitsOf(g, map)));
  return out;
}
async function fitsOf(g, map) {
  const m = await import(`../${g}/fit.js`), ladder = m.ladder ?? null;
  const teaches = [...new Set([...(ladder ?? []).filter((r) => !r.waits).flatMap((r) => r.teaches ?? []), ...[m.FRAME, m.STOP?.frame].filter(Boolean)])], reports = [m.FRAME, ...(m.FRAMES ?? [])].filter(Boolean);
  return (m.modes ?? [{}]).map((x) => {
    const f = { ...m.fit, ...LATER[g]?.(m.fit), ...x, game: g, mode: x.mode ?? null, apart: m.APART ?? [], ladder, teaches, uses: m.USES ?? null, reports, ...(m.why ? { why: m.why } : {}) };
    const refuse = (w) => refusal(f, w, map);
    // a sound lap never teaches meaning; Together builds only from known parts, so it is offered as practice, not as a first meeting
    return { ...f, job: g === 'together' ? 'apply' : f.job, refusal: refuse, usable: (w) => !refuse(w) };
  });
}
/** Every game that has a curriculum of its own, with what each rung can use on today's kit:
 * { game: [{ ...rung, usable: [ids], lacks: [{ id, code, why }], ready }] }. ready: nothing is waited for, and it has a word to play. */
export const LADDERS = ['magic', 'gangan', 'hungry', 'helper', 'doit', 'blocks', 'family', 'patterns', 'window'];
export async function loadLadders(byId) {
  const map = new Map(Object.entries(byId)), out = {};
  for (const g of LADDERS) { const [f] = await fitsOf(g, map); let below = 0; out[g] = f.ladder.map((r) => { const no = r.words.map((id) => [id, f.refusal(byId[id])]).filter(([, x]) => x); const usable = r.words.filter((id) => !no.some(([n]) => n === id)); below += usable.length; return { ...r, usable, lacks: no.map(([id, [code, why]]) => ({ id, code, why })), ready: !r.waits && (r.words.length ? usable.length > 0 : below > 0) }; }); }
  return out;
}
/** Can this game carry this node now, and if not, why not? game: 'gangan' or 'rally:pictures'. node: a kit id, or a node of the
 * curriculum (curriculum/nodes.json) by id. fits: from loadFits(byId, { more: true }). memory: also ask whether the child is ready.
 * { ok, game, node, code, why, rung?, unmet? }; code is one of: game-unknown, node-unknown, kit, role, take, voice, tune, game, shown (it can
 * show it but asks nothing), later (only for a word already known), waits (a rung is written and something is missing), needs, fillers. */
export function why(game, node, { byId, fits, nodes = {}, memory = null, rungs = {} }) {
  const said = (ok, code, text, extra = {}) => ({ ok, game, node, code, why: text, ...extra }), f = fits.find((x) => key(x) === game) ?? fits.find((x) => x.game === game), n = nodes[node];
  if (!f) return said(false, 'game-unknown', 'no such game, or it keeps no word rules');
  const id = node, rung = (f.ladder ?? []).find((r) => r.words.includes(id) || (r.teaches ?? []).includes(id));
  if (n && !['word', 'chunk'].includes(n.type)) {
    if (!f.teaches.includes(id)) return rung ? said(false, 'waits', `on rung ${rung.rung} of this game, which waits for: ${rung.waits.what}`, { rung: rung.rung }) : said(false, 'game', `no turn of this game is about a ${n.type} like this one`);
    const groups = n.built?.any ?? [], short = groups.filter((g) => g.of.filter((x) => f.usable(byId[x]) && (!f.uses?.[id] || f.uses[id].includes(x))).length < g.min);
    if (short.length) return said(false, 'fillers', `it can use too few of the words this ${n.type} is made with`, { unmet: short.map((g) => ({ min: g.min, of: g.of.filter((x) => !f.usable(byId[x])) })) });
  } else {
    if (!n && !byId[id]) return said(false, 'node-unknown', 'neither a kit word nor a node of the curriculum');
    const no = f.refusal(byId[id]); if (no) { const wait = rung?.waits; return wait ? said(false, 'waits', `on rung ${rung.rung} of this game, which waits for: ${wait.what}`, { rung: rung.rung, also: no[1] }) : said(false, no[0], no[1]); }
  }
  if (memory && n) { const miss = (n.built?.needs ?? []).filter((x) => !memory[x]?.n), groups = (n.built?.any ?? []).filter((g) => g.of.filter((x) => memory[x]?.n).length < g.min); if (miss.length || groups.length) return said(false, 'needs', 'the child has not met what it is made of', { unmet: [...miss, ...groups] }); }
  if (f.later) return said(true, 'later', 'only once the word is known, and in a sentence the learner can mostly follow');
  return f.turn === 'shown' ? said(true, 'shown', 'it can show this, but asks nothing, so it never counts as knowing') : said(true, null, null, rung ? { rung: rung.rung } : {});
}
export const clash = (a, b, f) => a !== b && [...SAME, ...(f?.apart ?? [])].some((p) => p.includes(a) && p.includes(b));
