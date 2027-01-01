// The five runs, and which word comes next. Pure module: the page and the robots use the same one.
//
// What a word is given with, hardest last:   see    every plank in plain sight, and the word written at its heights
//                                            read   dust over the planks, but the word written at its heights
//                                            ear    the first syllable given, seen and written; which way the voice goes from there is for the ear
//                                            blank  nothing given
// By ear the question is only ever the step: up, level or down from the plank before, because that is what the recordings carry for certain
// (tones.js, stepsPlain). How far is not: a drop of three semitones is high to middle in one word and high to low in another. So the clouds
// stand only where the plank could be, one for each way the voice may go, and each way leads to exactly one height. They stand there from the
// first moment and never change (ground, below): a height that is offered and then taken away is a trick.
// The height a word starts at is asked in the last two runs, against the drum, and only of words that start plainly at it. The drum is good for
// that and no more: later in a word the voice has moved, and its middle with it.
// A word that went badly comes straight back one help easier, and once more later as it was. Two bad words running and the next is easier too.
const up = (w) => w.way.includes(1), mixed = (w) => w.way.some((x) => x);
const ear = (w) => w.tones.length > 1 && w.steps, blank = (w) => w.steps && w.begins && w.id !== 'yara_room'; // by ear alone yàrá and ajá are nearly one tune, and one starts low, the other in the middle
const fromMiddle = (w) => w.tones[0] === 'mid', outer = (w) => !w.tones.includes('mid'), two = (w) => w.tones.length === 2;
export const STAGES = [
  { name: 'Up or down', beat: 0.95, words: 13, first: ['ra_buy', 'mu_take', 'mu_to_drink'], teach: true, note: { 6: 'ear' }, level: false, help: (n) => (n < 6 ? 'see' : 'ear'), of: (n) => (w) => two(w) && ear(w) && (n < 6 ? up(w) && !fromMiddle(w) : fromMiddle(w) && mixed(w)) },
  { name: 'Up, down or level', beat: 0.88, words: 13, note: { 1: 'level' }, twins: 8, help: () => 'ear', of: (n) => (w) => two(w) && ear(w) && (n === 1 ? !mixed(w) && outer(w) : n === 3 ? !mixed(w) : n ? true : up(w)) },
  { name: 'Longer words', beat: 0.84, words: 11, note: { 0: 'long' }, help: () => 'ear', of: (n) => (w) => ear(w) && (n ? w.tones.length === (n % 2 ? 2 : 3) : w.tones.length === 3 && mixed(w) && outer(w)) },
  { name: 'Where does it start?', beat: 0.86, words: 13, note: { 0: 'blank' }, help: () => 'blank', of: (n) => (w) => blank(w) && w.tones.length === (n < 4 || !(n % 3) ? 1 : 2) && (n || w.id !== 'lu_beat') }, // its picture is a drum, just when the drum is being talked about
  { name: 'Faster and faster', beat: 0.8, words: 20, note: { 0: 'fast' }, rest: 0.25, known: true, pace: (clean) => 0.8 - 0.0125 * Math.min(clean, 20), help: (n) => (n % 2 ? 'blank' : 'ear'), of: (n) => (w) => (n % 2 ? blank(w) : ear(w)) },
];
const EASIER = { blank: 'ear', ear: 'read', read: 'see', see: 'see' };
// ekun_district is spelled and sounds like the leopard; the other two puzzled a player: a picture that says something else, an English nobody says
// rù and kẹ́rù have the same English, and so do òyìyà and òòyà
const SKIP = ['ekun_district', 'abila_striped', 'wo_o_wear_it', 'ru_carry', 'oyiya_comb'];
/** Which planks the dust hides, and where the clouds of each stand: { hidden, open }, one entry a syllable. Both are settled before the word is said.
 * After a plank that is given, there is one cloud for each way the voice may go. After a plank that is itself hidden, clouds that depended on it would
 * give it away or have to change, so the next is hidden only when low and high are the whole question; otherwise it is given. Now and then it is
 * given anyway, so that being given says nothing. */
export function ground(tones, help, level = true, rnd = Math.random) {
  const H = { low: -1, mid: 0, high: 1 }, all = [-1, 0, 1], hidden = [], open = [];
  tones.forEach((t, i) => {
    const me = H[t], was = H[tones[i - 1]]; let hide = help === 'see' ? false : help === 'ear' ? i > 0 || tones.length === 1 : true, at = all;
    if (hide && i && help !== 'read') {
      if (hidden[i - 1]) { at = [-1, 1]; if (!was || !me || rnd() < 0.3) hide = false; }
      else if (was && !me) hide = false; // from high or low to the middle is given too, so that after an outer plank there are only ever two clouds, and staying is always the same key
      else at = !was ? (level ? all : [-1, 1]) : [-1, 1];
    }
    hidden.push(hide); open.push(at);
  });
  return { hidden, open };
}
const small = new Set(['to', 'a', 'an', 'the', 'of', 'or', 'and', 'in', 'for', 'something', 'act', 'very', 'you']);
const sense = (w) => w.gloss.toLowerCase().split(/[;(]/)[0].split(/[^a-z']+/).filter((x) => x && !small.has(x)).map((x) => x.replace(/(ing|e)$/, ''));

/** next(run) for Run. rnd: a random source, so a robot's run can be repeated. */
export function plan(stage, words, { rnd = Math.random, lately = [], known = new Set(), show = null } = {}) { // show: is this word still to be shown first, with a ring round the right pad? Then it comes back three words later without one // known: ids answered right by ear before; any other word waits for its answer as long as it takes, and these for two seconds; only the last run does not wait for them. // lately: ids run lately, once for each time; the least met come first
  const used = new Map(), queue = [], history = []; let n = 0, bad = 0, clean = 0, twins = false;
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const said = (w) => history.some((h) => h === w || sense(h).some((x) => sense(w).includes(x))); // no meaning under two words in one run, and a word again only when its way of going has no other
  function fresh() { // turn about between the ways a voice can go, so the commonest one (up) is never the safe guess
    const last = history.slice(-4), fits = words.filter((w) => !SKIP.includes(w.id) && stage.of(n)(w) && !last.includes(w)), g = new Map();
    for (const w of fits) { const k = w.way.length ? w.way.join() : w.tones[0]; g.set(k, [...(g.get(k) ?? []), w]); }
    const k = shuffle([...g.keys()]).sort((a, b) => !g.get(a).some((w) => !said(w)) - !g.get(b).some((w) => !said(w)) || (used.get(a) ?? 0) - (used.get(b) ?? 0))[0]; used.set(k, (used.get(k) ?? 0) + 1); const l = shuffle(g.get(k)); return l.filter((w) => !said(w)).sort((a, b) => (stage.known ? known.has(b.id) - known.has(a.id) : 0) || lately.filter((i) => i === a.id).length - lately.filter((i) => i === b.id).length)[0] ?? l[0];
  }
  const next = () => {
    const again = queue.findIndex((q) => q.again); if (n >= stage.words - (show ? 2 : 0) && again < 0 && (n >= stage.words || !queue.length)) return null; let help = stage.help(n), w = null, back = false, note = stage.note?.[n];
    let due = note ? -1 : queue.findIndex((q) => q.at <= n); if (due < 0 && !note && n >= stage.words - 2) due = again; if (due >= 0) // (a word that comes back waits for a word there is something to say about)
      { const q = queue.splice(due, 1)[0]; ({ word: w, help } = q); back = !q.again; }
    else if (stage.first?.[n]) w = words.find((x) => x.id === stage.first[n]);
    else if (stage.twins && !twins && n >= stage.twins) { const a = shuffle(words.filter((x) => x.twin))[0], b = a && words.find((x) => x.id === a.twin); twins = true; if (a) { w = a; help = 'read'; note = 'twin'; queue.push({ word: b, at: n + 1, help: 'read' }, { word: shuffle([a, b])[0], at: n + 2, help: 'blank' }); } }
    w ??= fresh(); if (bad >= 2 && !back) { help = EASIER[help]; bad = 0; }
    n++; history.push(w); const shown = !!show?.(w); return { word: w, help, back, note, shown, wait: help === 'see' ? 0 : shown || help === 'read' || !known.has(w.id) ? Infinity : stage.known ? 0 : 2, familiar: known.has(w.id), beat: stage.pace?.(clean) ?? stage.beat, rest2: stage.rest, ...ground(w.tones, help, stage.level !== false, rnd) };
  };
  /** Tell the plan how a word went. Run asks for the next word only after this. */
  next.went = (it) => { if (it.shown) { if (!it.missed || n < stage.words) queue.push({ word: it.word, help: it.help, at: n + 2, again: true }); return; } if (!it.missed && !it.late) clean++; const poor = it.missed + it.late, much = poor && poor * 2 >= it.decks.filter((d) => d.dusty || it.help === 'see').length; bad = much ? bad + 1 : 0; if (much && !it.back && !queue.some((q) => q.word === it.word)) queue.push({ word: it.word, help: EASIER[it.help], at: n }, { word: it.word, help: it.help, at: n + 4 }); };
  return next;
}
/** How much slower than the run's own pace this player is given: 1 is full pace. It never gets ahead of what they have just shown: a word done
 * in step with the street moving earns a little, a late or missed one gives back three times as much. Where the street waited, only the ear was asked,
 * so a miss there changes nothing. */
export const EASE = { first: 1.4, most: 2.1 };
/** The easing a word is run at. Where the street waits for the answer there is no need to crawl towards it. */
export const easeFor = (ease, n) => (n.wait === Infinity ? Math.min(ease, 1.15) : ease);
export function easeAfter(ease, it) {
  const mine = it.decks.filter((d) => !d.given), poor = mine.filter((d) => d.state !== 'step'), clock = mine.filter((d) => !d.waited);
  if (!mine.length) return ease; const k = poor.some((d) => !d.waited) ? 1.15 : it.familiar && mine.some((d) => d.waited > 0.8) ? 1.05 : poor.length ? 1 : clock.length === mine.length ? 0.955 : 0.985;
  return Math.min(EASE.most, Math.max(1, ease * k));
}
/** Stars are for planks in step and nothing else. */
export const STARS = [0.6, 0.78, 0.9];
export const starsFor = (steps, total) => STARS.filter((s) => steps >= Math.ceil(s * total)).length;
/** How many more in step the next star would have taken, or 0. */
export const short = (steps, total) => { const s = STARS[starsFor(steps, total)]; return s ? Math.ceil(s * total) - steps : 0; };
