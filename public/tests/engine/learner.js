// What this child knows, and what would help most next. Pure module: no page, no storage; Node tests it too
// (tools/learner/simulate.mjs plays invented children through it).
//
// Each word has a memory: `s`, its half-life in days (after s days without meeting it, an even chance of remembering), and
// the time it was last met. A clean answer lengthens the half-life, more so when the word was nearly forgotten; a miss
// shortens it. This is the half-life idea behind most spaced-repetition systems. The constants below are starting
// guesses, not measurements: replace them with fits to real play once there is enough of it.
const DAY = 864e5;
export const FIRST = 0.35, GROW = 1.45, STRETCH = 1.6, SHRINK = 0.45, FLOOR = 0.02, SOON = 10 * 6e4;

/** The half-life of a word's memory; entries from before half-lives were kept are read from their count of clean turns. */
const halfLife = (e) => e.s ?? FIRST * 1.7 ** Math.max(0, (e.clean ?? 0) - 1);
/** The chance the child still knows the word now, 0 to 1. */
export const recall = (e, now) => (e ? 2 ** (-(now - e.t) / DAY / halfLife(e)) : 0);
/** The day a moment falls on, in the child's own time zone, as a count of days. */
const dayOf = (t) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / DAY);
/** How much a right answer proves, 0 to 1: one picked out of n could have been a guess 1 time in n. Something made
 * (a sentence, a tune, a word from its pieces) counts in full, unless the game can say how many ways it could have gone. */
const proof = ({ kind, choices }) => (choices ? 1 - 1 / choices : kind === 'made' ? 1 : 0.5);

/** A word's entry after one more turn. `job` is what kind of game it was met in.
 * turn: { kind, choices, right, game }, where kind is
 *   'shown'   the child heard or saw it and nothing was asked: it is met, and its memory does not change;
 *   'chosen'  picked out of `choices` (2 when nobody says);
 *   'made'    built, drummed, driven.
 * A bare true or false is an old caller: a choice of two.
 * Kept: n turns asked, clean of them right, s the half-life, t the last time ASKED (or first shown), missed, jobs, days (up
 * to five days whose first answer was right), games (up to three where it was answered right), met.
 * owes: after a miss, how many right answers are still wanted before one counts for anything here: two, with another word asked in between (turn.again: it was the last
 * word asked). The player sees nothing of this; on the screen every right answer counts. */
export function after(e, turn, now, job = 'practice') {
  const t = typeof turn === 'object' ? turn : { kind: 'chosen', choices: 2, right: turn };
  if (t.kind === 'shown' || t.choices <= 1) return { ...(e ?? { n: 0, clean: 0, s: FIRST / 3, jobs: {}, days: [] }), met: true, t: e?.t ?? now };
  const right = !!t.right, g = proof(t), was = e?.n ? e : null; // only shown until now: this is the first answer
  // An entry from before days were kept (`old`): its count of right answers says "recognised" at most, and says it for good.
  const old = was && (was.old || (!was.days && was.clean >= 2)) ? { old: true } : {}, before = was?.days ?? [], today = dayOf(now);
  if (was?.owes && right) { const owes = was.owes === 1 && t.again ? 1 : was.owes - 1; if (owes) return { ...was, n: was.n + 1, t: now, missed: true, owes }; }
  const days = right && (!was || dayOf(was.t) !== today) ? [...before, today].slice(-5) : before;
  const games = right && t.game && !was?.games?.includes(t.game) ? [...(was?.games ?? []), t.game].slice(-3) : was?.games;
  const next = { n: (was?.n ?? 0) + 1, clean: (was?.clean ?? 0) + (right ? 1 : 0), missed: !right, ...(right ? {} : { owes: 2 }), t: now, jobs: { ...(was?.jobs ?? {}), ...(right ? { [job]: (was?.jobs?.[job] ?? 0) + 1 } : {}) }, days, ...(games ? { games } : {}), ...old };
  // right again within minutes says little about next week: cramming must not look like knowing
  if (was && right && now - was.t < SOON) return { ...next, s: +(halfLife(was) * 1.05).toFixed(4) };
  const s = !was ? (right ? FIRST * g : FIRST / 3) : right ? halfLife(was) * (1 + (GROW + STRETCH * (1 - recall(was, now)) - 1) * g) : Math.max(FLOOR, halfLife(was) * SHRINK);
  return { ...next, s: +s.toFixed(4) };
}
export const KNOWN = { strength: 3, days: 3, recall: 0.6 };
/** Where a word stands: 'new', 'met' (shown or answered once), 'recognised' (right first answers on two days), 'known' (lasts
 * three days or more, right on three days, and probably still there now), 'slipping' (was known; needs meeting again). */
export function state(e, now) {
  if (!e) return 'new';
  const days = e.days?.length ?? 0;
  if (halfLife(e) >= KNOWN.strength && days >= KNOWN.days) return recall(e, now) >= KNOWN.recall ? 'known' : 'slipping';
  return days >= 2 || e.old || (!e.days && e.clean >= 2) ? 'recognised' : 'met';
}
export const shaky = (e, now) => !!e && (e.clean < 2 || recall(e, now) < 0.5);

export const LIMITS = { newWords: 4, shaky: 8, most: 16, review: 5 };
/** Up to three things to do now, the most useful first. Each: { kind, game, mode, job, level, focus, review }.
 *   new    the next few words of the curriculum's order, in a game that shows what they mean, a compound only after its
 *          parts. The more words are shaky, the fewer new ones at a time, and none past a limit, so a child who needs
 *          longer gets longer. (A first version let something new in every third activity whatever happened: simulated
 *          slow learners ended with 70 shaky words and remembered fewer than on the fixed path.) One exception: after a
 *          week away the first visit may meet something new, so coming back is not a wall of old work.
 *   again  the words nearest to being forgotten, in a game that can ask for most of them.
 *   deep   words already understood, met another way: their tune and syllables, or inside whole sentences.
 * `order`: word ids as they should be taught. `fits`: [{ game, mode, job, usable(word), roundSize, maxFocus }].
 * A game whose fit says turn: 'shown' asks nothing: it may teach a new word but is never offered to bring one back, and a word
 * that only such games can use is not counted as shaky, because no turn could ever settle it.
 * `recent`: the last activities, newest last: { game, mode, kind }. */
export function plan(args) {
  if (args.packs) return planPacks(args); // on packs, bands and pins (below); without packs, the word-by-word planner as before
  const { memory, order, byId, fits, recent = [], now, clash = () => false, rand = Math.random } = args;
  const playable = new Set(order.filter((id) => fits.some((f) => f.usable(byId[id])))), askable = new Set(order.filter((id) => fits.some((f) => f.turn !== 'shown' && f.usable(byId[id]))));
  const met = order.filter((id) => memory[id] && askable.has(id)), weak = met.filter((id) => shaky(memory[id], now)), offers = [], taken = new Set();
  const { played, choose, level } = chooser({ memory, byId, fits, recent, clash, rand, taken });
  const offer = (kind, pick, lvl, extra = []) => { if (!pick) return; const { f, ids } = pick; taken.add(f.game); offers.push({ kind, game: f.game, mode: f.mode ?? null, job: f.job, level: lvl ?? level(ids), focus: ids, review: fill(extra, f, ids, byId, clash) }); };

  // The best moment to ask is when a word is slipping but not yet gone: asked then, it lasts much longer. Lost words come after,
  // to be met again as if new; safe ones wait.
  const worth = (id) => { const p = recall(memory[id], now); return memory[id].missed ? 0 : p > 0.85 ? 2 + p : Math.abs(p - 0.6); };
  const due = [...met].sort((a, b) => worth(a) - worth(b)), dueNow = due.filter((id) => recall(memory[id], now) < 0.8 || memory[id].missed || memory[id].clean < 2);
  const last = Math.max(0, ...met.map((id) => memory[id].t)), back = met.length > 0 && now - last > 7 * DAY;
  const room = weak.length < LIMITS.shaky / 2 ? LIMITS.newWords : weak.length < LIMITS.shaky ? 3 : weak.length < LIMITS.most && recent.at(-1)?.kind !== 'new' && recent.at(-2)?.kind !== 'new' ? 2 : back ? 2 : 0;
  const taught = playable, ready4 = (id) => (byId[id]?.components ?? []).every((c) => c === id || !taught.has(c) || memory[c]);
  const next = []; for (const id of order) { if (next.length >= room) break; if (!memory[id] && playable.has(id) && ready4(id) && !next.some((q) => clash(q, id, {}))) next.push(id); }
  const mayMeet = next.length > 0;
  const again = () => offer('again', choose(['practice', 'check', 'apply'], dueNow, 2, 5) ?? choose(['practice', 'check', 'teach'], dueNow, 1, 5), undefined, due);
  const fresh = () => offer('new', choose(['teach', 'practice'], next, 2, LIMITS.newWords, true) ?? choose(['teach', 'practice', 'check', 'apply'], next, 1, LIMITS.newWords, true), 1, []);
  const deep = () => {
    const ready = met.filter((id) => memory[id].clean >= 2), count = (id, j) => memory[id].jobs?.[j] ?? 0, by = (j) => [...ready].sort((a, b) => count(a, j) - count(b, j) || recall(memory[a], now) - recall(memory[b], now));
    const kinds = ['sound', 'apply'].sort((a, b) => played.length && recent.at(-1)?.job === a ? 1 : recent.at(-1)?.job === b ? -1 : rand() - 0.5); for (const j of kinds) { const p = choose([j], by(j), 2, 4); if (p) { offer('deep', p, undefined, by(j)); return; } }
  };
  // urgent first: words slipping away, or something new when the old ones are safe
  if (mayMeet && (dueNow.length < 4 || (recent.at(-1) && recent.at(-1).kind !== 'new' && weak.length < LIMITS.shaky))) { fresh(); if (met.length) again(); } else { if (dueNow.length) again(); if (mayMeet) fresh(); }
  if (met.length >= 4) deep();
  // always a real choice for a child who has begun: fill up with another game over other words that would gain from it
  const offered = () => new Set(offers.flatMap((o) => o.focus)); for (let k = 0; k < 2 && offers.length < 3 && met.length > 2; k++) { const rest = due.filter((id) => !offered().has(id)); offer('again', choose(['practice', 'check', 'teach', 'apply'], rest.length > 1 ? rest : due, 1, 5), undefined, due); }
  return offers;
}
/** Up to LIMITS.review words from `extra` that game f can use beside the focus words. */
function fill(extra, f, ids, byId, clash) { const review = []; for (const id of extra) if (review.length < Math.max(0, Math.min(LIMITS.review, (f.roundSize ?? 4) - ids.length)) && !ids.includes(id) && f.usable(byId[id]) && ![...ids, ...review].some((q) => clash(q, id, f))) review.push(id); return review; }
/** What both planners share: which game suits these words best, not lately played, and at what level. */
function chooser({ memory, byId, fits, recent, clash, rand, taken }) {
  const played = recent.slice(-5).map((r) => key(r)), stale = (f) => played.lastIndexOf(key(f)) + 1; // 0: not lately; larger: more lately
  const level = (ids) => { const e = ids.map((id) => memory[id]).filter(Boolean); if (e.length < ids.length || !e.length) return 1; const c = e.reduce((a, x) => a + x.clean, 0) / e.length; return c >= 5 ? 3 : c >= 2 ? 2 : 1; };
  const choose = (jobs, want, need, max, shown = false) => {
    const l = fits.filter((f) => jobs.includes(f.job) && !taken.has(f.game) && (shown || f.turn !== 'shown')).map((f) => {
      const ids = []; for (const id of want) if (ids.length < Math.min(max, f.maxFocus ?? 9) && f.usable(byId[id]) && !ids.some((q) => clash(q, id, f))) ids.push(id);
      return { f, ids, score: ids.length - 0.9 * stale(f) + rand() * 0.6 };
    }).filter((x) => x.ids.length && x.ids.length >= Math.min(need, want.length)); return l.sort((a, b) => b.score - a.score)[0] ?? null;
  };
  return { played, level, choose };
}
export const key = (f) => (f.mode ? `${f.game}:${f.mode}` : f.game);

// ---------------------------------------------------------------- on packs (plan/spec/words-and-curriculum.md, 3.5 to 3.8 and 6.5)
/** By age: new things in a sitting, the highest level offered, the level of a first meeting. No band: what a visitor gets, with
 * nothing assumed. The numbers are the specification's guesses; none has been tried on a child, and the ages were nobody's decision. So a
 * band does nothing until a parent chooses one: without it nothing is held back and nothing is asked. */
export const BANDS = { A: { fresh: 2, top: 2, start: 1 }, B: { fresh: 4, top: 3, start: 1 }, C: { fresh: 5, top: 3, start: 2 }, D: { fresh: 6, top: 3, start: 2 }, none: { fresh: 4, top: 3, start: 1 } };
/** A pause this long ends a sitting. */
export const SITTING = 45 * 6e4;
const WORDLIKE = new Set(['word', 'chunk']);
/** Has the child met this? A word: asked about at least once (being shown is not enough to build on). Anything else: any turn. */
const has = (memory, id) => !!memory[id] && (memory[id].n > 0 || id.includes(':'));
const groupsShort = (groups, memory) => (groups ?? []).filter((g) => g.of.filter((id) => has(memory, id)).length < g.min);
/** What a node still waits for: ids, and groups { min, of } with too few met. Empty: it may be taught. */
export const unmet = (node, memory) => [...(node?.built.needs ?? []).filter((id) => !has(memory, id)), ...groupsShort(node?.built.any, memory)];
export const isOpen = (pack, memory) => pack.state !== 'waiting' && pack.state !== 'hidden' && !groupsShort(pack.opens, memory).length;
/** A pack's items in the order they can be taught, with the words it pulls in from other packs just before what needs them.
 * Pulled words include enough of an opening condition's words to meet it, so a pack asked for by a parent can always be started. */
export function layOut(pack, nodes, memory, band = 'none') {
  const out = [], fits = (id) => nodes[id] && (!BANDS[band] || band === 'none' || nodes[id].bands.includes(band));
  const add = (id, trail = []) => { if (out.includes(id) || trail.includes(id) || !fits(id)) return; for (const x of nodes[id].built.needs ?? []) if (!has(memory, x)) add(x, [...trail, id]); out.push(id); };
  const top = (groups) => { for (const g of groups ?? []) { let n = g.of.filter((id) => has(memory, id) || out.includes(id)).length; for (const id of [...g.of].sort((a, b) => pack.live.includes(b) - pack.live.includes(a))) { if (n >= g.min) break; if (!out.includes(id) && !has(memory, id) && nodes[id]?.built.ready) { add(id); n++; } } } };
  top(pack.opens); for (const id of pack.live) { if (!WORDLIKE.has(nodes[id]?.type) && fits(id)) continue; add(id); } // words first, then what is made of them
  for (const id of pack.live) if (nodes[id] && !WORDLIKE.has(nodes[id].type) && fits(id)) { top(nodes[id].built.any); add(id); }
  return { items: out, pulls: out.filter((id) => !pack.live.includes(id) && !has(memory, id)) };
}
/** For a parent who pins a pack: can it start now, and which words from elsewhere come first? */
export function pinReport(pack, nodes, memory, band) {
  if (pack.state === 'waiting' || pack.state === 'hidden') return { ok: false, open: false, pulls: [], left: pack.left, why: pack.state === 'waiting' ? 'waits for recordings' : 'too few of its words can be taught yet' };
  const { items, pulls } = layOut(pack, nodes, memory, band); return { ok: items.length > 0, open: isOpen(pack, memory), pulls, left: pack.left, toLearn: items.filter((id) => !memory[id]).length };
}
/** A finished activity: what was practised without being a kit word (a frame, a tune, a family) is met. Games report words themselves;
 * Sticker Studio reports its frame too, and then its answers stand. Returns only the entries that change. */
export const finish = (memory, offer, now) => Object.fromEntries((offer.nodes ?? []).filter((id) => !memory[id]).map((id) => [id, after(null, { kind: 'shown' }, now)]));
/** A rung is passed when all its words that can be taught have been answered, and eight in ten of them right on two days. (The
 * specification asks for 8 of the last 10 turns; no game keeps its last ten turns yet, so days stand in for them.) */
export const passed = (rung, memory, now) => { const l = rung.usable; return l.every((id) => has(memory, id)) && l.filter((id) => !['new', 'met'].includes(state(memory[id], now))).length >= 0.8 * l.length; };

/** Up to three doors. Each: { door, kind, game, mode, job, level, focus, review, pack, strand, nodes, fresh, pulls }.
 *   keep    go on with the pack in hand; when it is used up, the next one. Words slipping away in any pack come first, as before.
 *   other   an open pack of the strand touched longest ago, so nobody ends up with nouns alone: the first in the packs' own order that
 *           still has three new things (the order is the curriculum's: tools/curriculum/source.mjs says what it optimises).
 *   today   the pack a parent pinned; else, now and then, known words in our recorded sentences or in the story; else the words nearest to being forgotten.
 * With no history: the pack a page or a parent asked for, else the three first packs.
 * nodes: { id: node }. packs: curriculum/packs.js. pinned: a pack's id. band: A to D. visit: { pack, word }, from a link.
 * only: a game's name: every offer is that game, by its own ladder (ladders, from engine/fits.js loadLadders) if it has one.
 * recent: the last activities: { game, mode, kind, pack, strand, fresh: [ids], at }. */
function planPacks({ memory, nodes, packs, byId, fits, recent = [], now, clash = () => false, rand = Math.random, band = 'none', pinned = null, visit = null, only = null, ladders = {}, first = ['morning', 'yard-animals', 'kind-words'] }) {
  const rule = BANDS[band] ?? BANDS.none, offers = [], taken = new Set(), pack = Object.fromEntries(packs.map((p) => [p.id, p]));
  // games only for words already known (What People Say, the story) stand apart: they are never a way to meet a word or to bring one back
  const later = only ? [] : fits.filter((f) => f.later); fits = fits.filter((f) => f.steered !== false && !f.later && (!only || f.game === only)); if (!fits.length) return [];
  const { played, choose, level } = chooser({ memory, byId, fits, recent, clash, rand, taken }), asks = (id) => fits.some((f) => f.turn !== 'shown' && f.usable(byId[id]));
  const met = Object.keys(memory).filter((id) => byId[id] && asks(id)), weak = met.filter((id) => shaky(memory[id], now)), pull = (id) => recall(memory[id], now);
  const worth = (id) => (memory[id].missed ? 0 : pull(id) > 0.85 ? 2 + pull(id) : Math.abs(pull(id) - 0.6)), slipping = (id) => pull(id) < 0.8 || memory[id].missed || memory[id].clean < 2;
  const due = [...met].sort((a, b) => worth(a) - worth(b)), dueNow = due.filter(slipping);
  // how many new things: the band's number for a sitting, and fewer (or none) while old ones are shaky, exactly as in the older planner
  const back = met.length > 0 && now - Math.max(...met.map((id) => memory[id].t)) > 7 * DAY, notNew = recent.at(-1)?.kind !== 'new' && recent.at(-2)?.kind !== 'new';
  const calm = weak.length < LIMITS.shaky / 2 ? 9 : weak.length < LIMITS.shaky ? 3 : weak.length < LIMITS.most && notNew ? 2 : back ? 2 : 0;
  let used = 0, t = now; for (const r of [...recent].reverse()) { if (t - (r.at ?? 0) > SITTING) break; used += r.fresh?.length ?? 0; t = r.at; }
  const room = Math.max(0, Math.min(calm, rule.fresh - used));
  const laid = (p) => layOut(p, nodes, memory, band).items, may = (id) => !memory[id] && !unmet(nodes[id], memory).length, unseen = (p) => laid(p).filter((id) => !memory[id]);
  const cap = (n) => Math.min(rule.top, n), push = (door, kind, p, pick, lvl, extra, more = {}) => {
    if (!pick) return false; const { f, ids } = pick; taken.add(f.game);
    offers.push({ door, kind, game: f.game, mode: f.mode ?? null, job: f.job, level: cap(lvl ?? level(ids)), focus: ids, review: fill(extra, f, ids, byId, clash), pack: p?.id ?? null, strand: p?.strand ?? null, nodes: [], fresh: ids.filter((id) => !memory[id]), ...more }); return true;
  };
  const apart = (a, b) => nodes[a]?.apart.includes(b) || clash(a, b, {});
  /** May this game be offered this node with this word? Some teach a pattern with a few words only (fits.js, uses). */
  const suits = (f, node, id) => f.usable(byId[id]) && (!f.uses?.[node] || f.uses[node].includes(id));
  /** The patterns this game teaches in the same lesson, with the same words: they are met, and come back, together ("want to" beside "have done"). */
  const lesson = (f, p, node) => [node, ...(p && f.uses?.[node] ? p.items.filter((x) => x !== node && f.uses[x]?.join() === f.uses[node].join() && (memory[node] ? memory[x] : may(x))) : [])];
  const TEACH = ['teach', 'practice'], ASK = ['practice', 'check', 'apply', 'teach'], ALL = [...ASK, 'sound'];
  /** Something new from this pack: a batch of words, or one frame, tune or family with words the child has met. */
  const fresh = (door, p, items = laid(p), n = room) => {
    if (n < 1) return false; const pulls = p && !only ? layOut(p, nodes, memory, band).pulls : [], next = [];
    for (const id of items) if (WORDLIKE.has(nodes[id].type) && byId[id] && may(id) && next.length < n && !next.some((q) => apart(q, id))) next.push(id);
    const big = items.find((id) => !WORDLIKE.has(nodes[id].type) && may(id));
    if (big) { const node = nodes[big], words = [...new Set([...(node.built.needs ?? []), ...(node.built.any ?? []).flatMap((g) => g.of.filter((id) => has(memory, id)).sort((a, b) => worth(a) - worth(b)).slice(0, Math.max(g.min, 2))), ...(node.members ?? []).filter((id) => has(memory, id))])].filter((id) => has(memory, id));
      const l = fits.filter((f) => f.teaches?.includes(big) && !taken.has(f.game)).map((f) => ({ f, ids: words.filter((id) => suits(f, big, id)).slice(0, 5), score: rand() })).filter((x) => x.ids.length).sort((a, b) => b.score - a.score);
      if (l[0]) { const all = lesson(l[0].f, p, big); if (push(door, 'new', p, l[0], undefined, due, { nodes: all, fresh: all, pulls })) return true; } }
    // a frame's own game may teach its words even where no first game shows them
    const own = p ? fits.filter((f) => p.live.some((id) => f.teaches?.includes(id))).map((f) => f.job) : [];
    return push(door, 'new', p, choose(TEACH, next, 2, n, true) ?? choose(TEACH, next, 1, n, true) ?? choose([...TEACH, 'check', 'apply', ...own], next, 1, n), rule.start, [], { pulls });
  };
  /** Words met before, the ones that need it most first. */
  const again = (door, p, list, extra = due) => list.length > 0 && push(door, 'again', p, choose(ASK, list, 2, 5) ?? choose(ALL, list, 1, 5), undefined, extra);
  /** A pattern met before, not yet firm or slipping, back in a game that records how it went. */
  const loose = (p) => p.items.filter((id) => !WORDLIKE.has(nodes[id]?.type) && memory[id] && (shaky(memory[id], now) || pull(id) < 0.8) && fits.some((f) => f.reports?.includes(id))).sort((a, b) => pull(a) - pull(b));
  const drill = (door, p) => { for (const node of loose(p)) { const l = fits.filter((f) => f.reports?.includes(node) && f.teaches.includes(node) && !taken.has(f.game)).map((f) => ({ f, ids: due.filter((id) => memory[id].n > 0 && suits(f, node, id)).slice(0, 4), score: rand() - 0.5 * played.slice(-3).filter((k) => k === key(f)).length })).filter((x) => x.ids.length).sort((a, b) => b.score - a.score); if (l[0] && push(door, 'deep', p, l[0], undefined, [], { nodes: lesson(l[0].f, p, node) })) return true; }
    return false; };
  /** The pack's own kind of practice: a tune pack is drummed, a sentence pack is built, any other pack is asked for. */
  const practise = (door, p) => { if (p.strand === 'sentences' && drill(door, p)) return true; const jobs = p.strand === 'sound' ? ['sound'] : p.strand === 'sentences' || p.strand === 'building' ? ['apply'] : ASK, mine = p.strand === 'sound' || p.strand === 'sentences' ? [...new Set([...laid(p), ...p.items.flatMap((id) => [...(nodes[id]?.built.any ?? []).flatMap((g) => g.of), ...(nodes[id]?.words ?? [])])])] : laid(p);
    const list = due.filter((id) => mine.includes(id) && memory[id].clean > 0), about = p.items.filter((id) => memory[id] && !WORDLIKE.has(nodes[id]?.type)); return push(door, 'deep', p, choose(jobs, list, 2, 4) ?? choose(ALL, list, 1, 4), undefined, list, { nodes: about }); };
  const ripe = (p) => p.strand === 'sentences' && p.live.some((id) => !WORDLIKE.has(nodes[id].type) && may(id)); // a new pattern whose words are all there
  // The sitting's number is a guide, not a wall: a door that would otherwise be empty may still open two new things.
  // A pattern is firm after right answers on different days, so it comes back before the strand's next new thing, turn about.
  const serve = (door, p) => { if (p.strand === 'sentences' && recent.findLast((r) => r.strand === 'sentences')?.kind === 'new' && !ripe(p) && drill(door, p)) return true; const own = dueNow.filter((id) => p.live.includes(id)); return fresh(door, p) || (['words', 'talk', 'actions'].includes(p.strand) ? again(door, p, own) || practise(door, p) : practise(door, p) || again(door, p, own)) || fresh(door, p, undefined, Math.min(2, calm)); };

  if (only) {
    // One game, by its own ladder: the lowest rung not passed. A word whose parts have not been met is passed over, never offered.
    const rungs = (ladders[only] ?? []).filter((r) => r.ready && r.words.length).map((r) => ({ ...r, usable: r.usable.filter((id) => !unmet(nodes[id], memory).length) })), rung = rungs.find((r) => !passed(r, memory, now));
    const list = rung ? rung.usable : packs.filter((p) => p.state !== 'waiting').flatMap((p) => p.live).filter((id, i, l) => byId[id] && l.indexOf(id) === i && !unmet(nodes[id], memory).length && fits.some((f) => f.usable(byId[id])));
    const next = []; for (const id of list) if (!memory[id] && next.length < room && !next.some((q) => apart(q, id))) next.push(id);
    const any = fits.map((f) => f.job), extra = { rung: rung?.rung ?? null }, big = rung?.teaches?.find((id) => nodes[id] && may(id));
    const play = (kind, ids, lvl, rest) => { const pick = choose(any, ids, 1, 5, true); if (!pick) return false; const nodes_ = big && kind !== 'new' ? [big] : []; push('keep', kind, null, pick, lvl, rest, { ...extra, nodes: nodes_, ...(nodes_.length ? { fresh: [big] } : {}) }); return true; };
    if (next.length && (dueNow.length < 4 || recent.at(-1)?.kind !== 'new')) play('new', next, rule.start, due); else play('again', dueNow.length ? dueNow : due, undefined, due) || play('new', next, rule.start, due); return offers;
  }

  if (visit && !recent.some((r) => r.visit)) {
    // From a page: the word they looked for comes first, two pictures to choose from, in the game that can go on with the most of its pack.
    const p = pack[visit.pack] ?? packs.find((x) => x.live.includes(visit.word)) ?? pack[first[0]], word = p.live.includes(visit.word) ? visit.word : null;
    const list = [word, ...laid(p).filter((id) => id !== word && WORDLIKE.has(nodes[id].type) && !unmet(nodes[id], memory).length)].filter(Boolean), clear = []; for (const id of list) if (!clear.some((q) => apart(q, id))) clear.push(id);
    const able = fits.filter((f) => !word || f.usable(byId[word])), pick = [[TEACH, false], [ASK, false], [ALL, true]].map(([jobs, shown]) => chooser({ memory, byId, fits: able, recent, clash, rand, taken }).choose(jobs, clear, 1, 4, shown)).find(Boolean);
    push('keep', 'new', p, pick, 1, [], { visit: true, pulls: [] }); if (offers.length) return offers;
  }
  const start = [visit?.pack, pinned, ...first].filter((id, i, l) => pack[id] && l.indexOf(id) === i && !['waiting', 'hidden'].includes(pack[id].state));
  if (!met.length && !recent.length) { for (const id of start.slice(0, 3)) fresh(offers.length === 0 ? 'keep' : id === pinned ? 'today' : 'other', pack[id]); return offers; }

  // ---- keep going
  const open = packs.filter((p) => isOpen(p, memory)), left = (p) => unseen(p).filter((id) => !unmet(nodes[id], memory).length).length, share = (p) => p.live.filter((id) => memory[id]).length / p.live.length;
  const touched = (s) => recent.findLastIndex((r) => r.strand === s), last = [...recent].reverse().find((r) => pack[r.pack]), had = last ? pack[last.pack] : null;
  // A pack used up: next, the strand the child has used least of (some strands have few packs, and would be gone in a week if every
  // strand took its turn), and in it the pack most nearly finished.
  const spent = {}; for (const st of new Set(open.map((p) => p.strand))) { const l = [...new Set(packs.filter((p) => p.strand === st && !['waiting', 'hidden'].includes(p.state)).flatMap((p) => p.live))]; spent[st] = l.filter((id) => memory[id]).length / l.length; }
  const nextPack = () => [...open].filter((p) => left(p)).sort((a, b) => spent[a.strand] - spent[b.strand] || share(b) - share(a) || packs.indexOf(a) - packs.indexOf(b))[0];
  const now_ = had && (left(had) || !nextPack()) ? had : nextPack() ?? had ?? open[0], urgent = dueNow.length >= 4 && !(recent.at(-1) && recent.at(-1).kind !== 'new' && weak.length < LIMITS.shaky);
  const byPack = (p) => [...dueNow].sort((a, b) => (p.live.includes(b) - p.live.includes(a)) * 0.25 + worth(a) - worth(b));
  (!urgent && fresh('keep', now_)) || again('keep', now_, byPack(now_)) || serve('keep', now_);
  // ---- something else: the strand not touched for longest
  const strands = [...new Set(open.map((p) => p.strand))].filter((s) => s !== now_.strand).sort((a, b) => touched(a) - touched(b) || rand() - 0.5), shaken = open.filter((p) => p.strand === 'sentences' && loose(p).length);
  if ((shaken.length || open.some(ripe)) && strands.includes('sentences') && recent.length - 1 - touched('sentences') >= 3) strands.unshift('sentences'); // not left to its turn: there are few patterns and everything is built with them
  for (const s of [...strands, now_.strand]) { const l = open.filter((p) => p.strand === s && p !== now_).sort((a, b) => ripe(b) - ripe(a) || shaken.includes(b) - shaken.includes(a) || Math.min(3, left(b)) - Math.min(3, left(a)) || packs.indexOf(a) - packs.indexOf(b)); if (l.some((p) => serve('other', p))) break; }
  // ---- today
  const pin = pack[pinned]; if (pin && !['waiting', 'hidden'].includes(pin.state) && pin !== now_ && (left(pin) || dueNow.some((id) => pin.live.includes(id)))) serve('today', pin);
  // Words already known, met again in real speech: where the learner can follow enough of a sentence, and not twice in a sitting. The page with
  // questions comes first. The one without has no end, so the village never hears it was played: it is only sometimes offered.
  if (offers.length < 3 && dueNow.length < LIMITS.shaky) for (const f of later) { if (played.some((k) => k === key(f)) || (f.job === 'explore' && rand() > 0.34)) continue; const l = f.now(memory, now).filter((id) => byId[id] && f.usable(byId[id])).sort((a, b) => pull(a) - pull(b)); if (l.length >= f.minFocus) { push('today', 'deep', null, { f, ids: l.slice(0, f.maxFocus) }, undefined, []); break; } }
  if (offers.length < 3) { const seen = new Set(offers.flatMap((o) => o.focus)), rest = due.filter((id) => !seen.has(id)); again('today', null, rest.length > 1 ? rest : due); }
  // still a door short (one game holds all there is to ask, say): another pack, in the packs' order
  if (offers.length < 3) for (const p of open) if (!offers.some((o) => o.pack === p.id) && serve('other', p)) break;
  return offers;
}
