import { analytics } from './analytics.js';
import { after } from './learner.js';
import { may } from './roles.js';
import { media } from './media.js';
// Shared engine for the dev games. Plain ES module, no build step.
//
// Conventions every game gets from here (games plan, "Interaction ground rules"):
// - sound starts with one big tap (browsers block audio before a gesture);
// - one replay button, bottom-left, always; it replays the current prompt and pauses motion;
// - input is locked while a prompt plays (the ear pulses), and unlocks when it ends;
// - if the child does nothing, the prompt replays after 6 s, and once more; then the game waits quietly for a touch (a line
//   repeated for ever is nagging). A ghost hand can demonstrate;
// - every right first answer fills a place, and a missed item returns two items later (Queue, below). What a learner KNOWS is judged more
//   strictly, in the record nobody sees (learner.js): after a miss, right twice with another item in between.

const BASE = new URL('..', import.meta.url).href; // dev/games/
/** The folder this page is in: the game's name (personal bests, dev warnings). */
const GAME = new URL('.', location.href).pathname.split('/').filter(Boolean).pop() || 'games';
/** The dev server: lock-budget warnings and the ?pace= experiment are for whoever is building, never for a child. */
const DEV = ['localhost', '127.0.0.1'].includes(location.hostname);
const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)');
/** True when the device asks for less motion. animate() and confetti() honour it; a game that moves things by its own
 * loop should ask too. */
export const reducedMotion = () => !!calm?.matches;

// A long press is a game action (Do It!'s "hold it", dragging in Errand and Sort), never the phone's own menu: Android
// Chrome opens "open image in new tab / preview image" on a held picture unless contextmenu is cancelled (iOS's
// callout is stopped by -webkit-touch-callout in engine.css).
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------------------------------------------------------- content

/** Words a child cannot tell apart from their pictures: the same thing by two names (two words for TV, broom, radio),
 * pictures that look alike (banana and plantain, pencil and pen), or nearly the same act (sọ say, sọ̀rọ̀ talk). Two of a
 * group in one round would make a right answer look wrong (2026-11-21: keep each pair out of the same round). Grandma's
 * Errand keeps its own wider APART list as well.
 * A thing and the act done with it are not grouped once their pictures differ (2026-11-22): òyìyà is a comb, yà a
 * boy combing his hair; ìgbálẹ̀ is the broom alone, gbá a woman sweeping. They are a compound and its building block
 * (òyìyà from yà, ìgbálẹ̀ from gbá + ilẹ̀), which Put It Together must show side by side. Likewise the official TV
 * word ẹ̀rọ amóhùnmáwòrán (a TV) and amóhùnmáwòrán (a glass box holding pictures and sound), its building block;
 * and the official radio word ẹ̀rọ asọ̀rọ̀mágbèsì (a radio) and asọ̀rọ̀mágbèsì (a glass box of sound).
 * ọwọ̀, the dialect word for broom, is out of the kit (owner, 2026-11-22), so it needs no group. */
export const SAME_MEANING = [
  ['redio_radio', 'ero_asoromagbesi_radio'], ['so_say', 'soro_talk'],
  ['ogede_banana', 'ogede_agbagba_plantain'], ['gege_pencil', 'kalamu_pen'], ['e_you', 'e_you_underdot_high'],
];

/** One word of each SAME_MEANING group per session: the one the path step teaches or reviews, else one at random, so
 * free play still meets every name across sessions. */
export function oneOfEachSameMeaning(words, wanted = [...path.focus, ...path.review]) {
  const drop = new Set();
  for (const group of SAME_MEANING) {
    const present = group.filter((id) => words.some((w) => w.id === id));
    if (present.length < 2) continue;
    const keep = present.find((id) => wanted.includes(id)) ?? pick(present);
    for (const id of present) if (id !== keep) drop.add(id);
  }
  return words.filter((w) => !drop.has(w.id));
}

/** The kit is 675 KB of JSON and every game needs it before its first prompt. createShell() starts the download while
 * the start button is still showing, so the tap does not wait for it; loadContent() takes that copy once. */
let warmKit = null;
const kitText = () => fetch(BASE + 'content/content.json').then((r) => { if (!r.ok) throw new Error('content.json ' + r.status); return r.text(); });
/** voices: 'single' for games that compare pitch or join clips across words (one person per round: Femi,
 * who recorded the most); 'any' (default) for meaning games, which may use Tolani where Femi has no usable take.
 * allow: roles this game is made for, e.g. ['grammar'] (roles.js); a general game gets only words that can be a prompt.
 * props: ids of things a game draws on its set and never asks for (Do It!'s banana). They come back in content.props, whatever
 * the filters below do to the words that may be asked: a prop is a picture, and no choice of words may leave the set bare. */
export async function loadContent({ voices = 'any', allow = [], props = [] } = {}) {
  const warm = warmKit; warmKit = null;
  const content = JSON.parse(await (warm ? warm.catch(kitText) : kitText()));
  // words the kit itself cannot say, from the bank of recordings (content/more.json, tools/bank/): only those the address asks for, and never where one speaker's tune is compared
  const extra = [...path.focus, ...path.review], lacks = (id) => { const w = content.words.find((x) => x.id === id); return !w?.audio || w.inclusion?.path === 'excluded'; };
  if (voices !== 'single' && extra.some(lacks)) {
    const more = (await fetch(BASE + 'content/more.json').then((r) => (r.ok ? r.json() : { words: [] })).catch(() => ({ words: [] }))).words.filter((w) => extra.includes(w.id) && lacks(w.id)), ids = new Set(more.map((w) => w.id));
    content.words = [...content.words.filter((w) => !ids.has(w.id)), ...more];
  }
  content.props = Object.fromEntries(content.words.filter((w) => props.includes(w.id)).map((w) => [w.id, w]));
  for (const w of content.words) {
    w.audio = w.audio && media(BASE + 'content/' + w.audio);
    w.slow = w.slow && media(BASE + 'content/' + w.slow);
    w.image = w.image && media(new URL(w.image, BASE + 'content/').href);
    for (const s of w.syllables) s.audio = media(BASE + 'content/' + s.audio);
  }
  // ?gates (or ?gates=<profile>) keeps only recordings the inclusion gates include for that profile
  // (scripts/computeGates.mjs; default profile "words"). Off by default while the thresholds are being
  // calibrated: enforcing them today leaves some games without enough words.
  // Opened from the learning path, the path's lenient profiles apply (pathTone for single-voice games).
  const gate = path.active ? (voices === 'single' ? 'pathTone' : 'path') : new URLSearchParams(location.search).get('gates');
  // A kit built before a profile existed carries no decisions for it: keep its words rather than drop them all.
  const profile = gate === null ? null : gate || 'words';
  if (profile && content.words.some((w) => w.inclusion?.[profile])) content.words = content.words.filter((w) => !w.inclusion || w.inclusion[profile] === 'included');
  if (voices === 'single') content.words = content.words.filter((w) => (w.person ?? 'Femi') === 'Femi');
  // On the path, a sound stone (the game's, or its mode's, fit job is 'sound': it plays syllable clips and asks the
  // child to hear them) uses only words whose tones are clear (toneClear below), never the lenient profile's rest:
  // the round is smaller rather than filled with unclear words. Meaning games keep the lenient profile.
  if (path.active && await isSoundStone()) content.words = content.words.filter(toneClear);
  if (path.bundle) { const { bundleOf } = await import('../bundle/bundles.js'), art = bundleOf(path.bundle)?.art ?? {}; for (const w of content.words) if (art[w.id]) { w.image = media(`${BASE}bundle/art/${art[w.id]}.webp`); w.imageCheck = null; } } // a trail has its own painted pictures
  // Grammar words, echo pronouns, halves of split verbs, affixes, names and letters, and any word the dictionary labels
  // dated or obsolete, are not prompts, foils or fillers in these games: teaching them needs a game built for them.
  content.words = content.words.filter((w) => may(w, 'prompt', allow).ok);
  content.words = oneOfEachSameMeaning(content.words);
  content.byId = Object.fromEntries(content.words.map((w) => [w.id, w]));
  // from a topic's page: the older level has its own painted pictures (topics/topics.js)
  if (path.topic) { const [t, l] = path.topic.split('-'), art = await import('../topics/topics.js').then((m) => m.TOPICS[t]?.levels[l]?.art ?? {}).catch(() => ({})); for (const [id, p] of Object.entries(art)) if (content.byId[id]) content.byId[id].image = media(new URL(`../slides/art/${p}.webp`, import.meta.url).href); }
  if (SHOW) { kitNow = content.byId; classWords ??= fetch(BASE + 'weekly/words.json').then((r) => r.json()).then((d) => new Map(d.weeks.flatMap((w) => w.words).filter((x) => x.kit).reverse().map((x) => [x.kit, x]))).catch(() => new Map()); await classWords; }
  return content;
}

/** A word whose recorded tones are clearly its written tones: the tone model heard the written tones (no high/low
 * swap) and is at least 0.9 sure of every syllable. The bar for tone stones and for sound stones on the path.
 * pWritten is the tone model's own confidence, not yet validated against listeners: a provisional bar, not a
 * measurement of what a child hears. Same rule as path/build.mjs toneClear (Node cannot import this file). */
export const toneClear = (w) => {
  const t = w?.tone, l = t?.learner;
  return !!l && l.matchesWritten === true && l.highLowSwaps === 0 && (t.perSyllable ?? []).every((s) => s.pWritten >= 0.9);
};
/** True when this page is a game opened from the path in a mode whose job is 'sound' (its fit.js says so). */
async function isSoundStone() {
  try {
    const m = await import(new URL('fit.js', location.href).href);
    const mode = m.modes?.find((x) => x.mode === params.get('mode')) ?? m.modes?.[0];
    return (mode ?? m.fit).job === 'sound';
  } catch { return false; }
}

// ---------------------------------------------------------------- learning path
//
// The path page (dev/games/path/) opens a game as <game>/?path=<step id>&focus=<ids>&review=<ids>&level=<n>.
// focus: the unit's words this step is about; review: words from earlier units to mix back in; level: 1 (first
// meeting: fewest choices, shortest round) to 3. A game asks path.choose(candidates, n) for its words: focus
// words it can use first, then review words, then (only to make up the number) the game's own choice. The
// round's finale offers the way back to the path, which records the step as done.
const params = new URLSearchParams(location.search);
const ids = (k) => (params.get(k) || '').split(',').filter(Boolean);
export const path = {
  active: params.has('path'),
  step: params.get('path'),
  focus: ids('focus'),
  review: ids('review'),
  /** Tone pairs for a tone stone: words that differ only in tone, as [a, b] ("pairs=a~b,c~d"). */
  pairs: ids('pairs').map((p) => p.split('~')).filter((p) => p.length === 2),
  /** 1, 2 or 3; games without a path use their own full difficulty (3). */
  level: Math.min(3, Math.max(1, Number(params.get('level')) || (params.has('path') ? 1 : 3))),
  /** Opened from a topic page (topics/): then only words of the topic's own kind may make up the number. */
  topic: params.get('topic'),
  /** What a game may add to the words of a topic: every word of the same kind as they are (the animals for some animals), and the game's own list only where there are fewer than four of them. Elsewhere the game's own list. ids in, ids out */
  kin(words, own, usable = () => true) {
    if (!this.topic || !this.focus.length) return own; const kinds = new Set(words.filter((w) => this.focus.includes(w.id)).map((w) => w.category)), l = words.filter((w) => kinds.has(w.category) && usable(w)).map((w) => w.id); return l.length >= 4 ? l : [...l, ...own];
  },
  /** By level: a value from [level1, level2, level3]. */
  pickLevel(values) { return values[this.level - 1]; },
  /** Up to n words from candidates: focus first, then review (recently missed first), then the rest in the order given
   * (or by memory). */
  choose(candidates, n = candidates.length, rest = null) {
    if (!this.active) return (rest ?? candidates).slice(0, n);
    const by = (list) => list.map((id) => candidates.find((w) => w.id === id)).filter(Boolean);
    const out = [...shuffle(by(this.focus))];
    // review: a word the child missed the last time it was asked comes first (memory), the rest in any order
    const m = memory.read();
    const review = shuffle(by(this.review)).sort((a, b) => (m[b.id]?.missed ? 1 : 0) - (m[a.id]?.missed ? 1 : 0));
    for (const w of review) if (out.length < n && !out.includes(w)) out.push(w);
    const fill = rest ?? candidates, kin = this.topic ? new Set(out.map((w) => w.category)) : null; // a topic is made up with words of its own kind before any other
    for (const w of kin ? [...fill.filter((w) => kin.has(w.category)), ...fill] : fill) if (out.length < n && !out.includes(w)) out.push(w);
    return out.slice(0, n);
  },
  /** Words of this step a game can actually use (for the path page's check and for tests). */
  usable(candidates) { return candidates.filter((w) => this.focus.includes(w.id) || this.review.includes(w.id)); },
  /** Opened from the village (village/), which chooses by the learner model and keeps no list of finished steps. */
  village: params.get('from') === 'village',
  /** ?gaps: a word may be shown here although a piece of it has no recording that may be played. The piece is written, marked "not recorded yet", and nothing is
   * played in its place. ?only: nothing but the words named in focus and review is asked or offered as a wrong answer, and they come in the order given.
   * A game that does not know a switch ignores it; without them every game chooses as it always has. */
  gaps: params.has('gaps'), only: params.has('only'),
  /** ?gentle (every step of a word trail): for the few places that keep their own count and end every turn with the right thing done (the kitchen, the yard, the
   * bricks): the place is filled then, although there was a mistake on the way. */
  gentle: params.has('gentle'),
  /** What the trail that opened this page has to say about its words (bundle/step.js), or null. */
  trail() { return this.bundle ? import('../bundle/step.js').then((m) => m.stepOf(this.bundle, this.step)) : Promise.resolve(null); },
  /** Opened as a step of a word trail (bundle/): its id. trail.js, loaded below, hears what happens here through three events that are sent
   * wherever a page was opened from: 'trail:done' (a round, lesson or film was finished), 'trail:met' (a word was heard or answered:
   * { id, right, kind }) and 'trail:heard' (a recording began). */
  bundle: params.get('bundle'),
  /** Opened from the page of weekly games (weekly/): the week's number, or null. What is done is kept there. */
  week: params.get('week'),
  /** Opened from a topic's page (topics/): "animals-1", the topic and the level. What is done is kept there. */
  topic: params.get('topic'),
  /** The page that opened this one, to go back to. */
  get back() { return this.bundle ? { href: `${BASE}bundle/?b=${encodeURIComponent(this.bundle)}`, name: 'Back to the trail' } : this.village ? { href: BASE + 'village/', name: 'Back to the village' } : this.week !== null ? { href: `${BASE}weekly/?w=${encodeURIComponent(this.week)}`, name: 'Back to this week’s games' } : this.topic ? { href: `${BASE}topics/?t=${encodeURIComponent(this.topic.split('-')[0])}&l=${encodeURIComponent(this.topic.split('-')[1] ?? 1)}`, name: 'Back to the topic' } : { href: BASE + 'path/', name: 'Back to the path' }; },
  done(stars = 3) {
    dispatchEvent(new CustomEvent('trail:done'));
    if (this.bundle) return;
    if (!this.active || this.village) return;
    try {
      const k = this.week !== null ? 'yo-weekly-v1' : this.topic ? 'yo-topics-v1' : 'yo-path-progress-v1', m = JSON.parse(localStorage.getItem(k) || '{}');
      m[this.step] = { stars: Math.max(stars, m[this.step]?.stars ?? 0), t: Date.now() };
      localStorage.setItem(k, JSON.stringify(m));
    } catch {}
  },
};

export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
/** Pace: how much of a written pause or flourish is really spent. Measured 2026-12 (tools/devcheck, FEEL=1): after each tap a child
 * waited a median 4 to 9 s before the next one counted, most of it these pauses. They are now cut here, for every game at once;
 * recordings always play at full length. A first meeting (level 1) keeps more of them. A game timed by hand calls setPace(1). */
let pace = path.active && path.level === 1 ? 0.6 : 0.45;
if (DEV && +params.get('pace') > 0) pace = Math.min(1, +params.get('pace')); // ?pace=0.3 on the dev server: what would a shorter pause cost or buy (tools/devcheck/feel_all.mjs --query=pace=0.3)
export const setPace = (p) => (pace = p);
const paced = (ms) => (ms <= 120 ? ms : Math.max(120, ms * pace)); // short waits are polling or the gap that separates two sounds
export const sleep = (ms) => new Promise((r) => setTimeout(r, paced(ms)));
/** Real time, for waiting out a sound. */
export const realTime = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- audio

const ctx = new (window.AudioContext || window.webkitAudioContext)();
const buffers = new Map();
let current = new Set();

/** One mix for everything the engine plays: recordings, effects and the optional music bed each have a volume of their
 * own, and all three pass through one gentle compressor, so a cheer on top of a word cannot clip. While a recording
 * plays, effects and music step back (the Yorùbá is never the quiet part). A game that builds its own sounds can join
 * with `node.connect(audio.bus.sfx)`; games that still connect to ctx.destination are simply not mixed. */
const bus = (() => {
  const compressor = ctx.createDynamicsCompressor(), master = ctx.createGain(), speech = ctx.createGain(), fx = ctx.createGain(), bed = ctx.createGain();
  compressor.threshold.value = -12; compressor.knee.value = 14; compressor.ratio.value = 2.5; compressor.attack.value = 0.004; compressor.release.value = 0.22;
  speech.connect(master); fx.connect(master); bed.connect(master); master.connect(compressor).connect(ctx.destination);
  return { master, speech, sfx: fx, music: bed, compressor };
})();
const DUCK_SFX = 0.6, DUCK_MUSIC = 0.35; // while a recording plays: about -4 dB and -9 dB
/** When each recording since the last question began (performance.now()): what shell.heard() reads. */
let onsets = [];
let acted = 0; // counts what the engine is asked to do (a sound, a movement, a lock): how onTap knows a handler did something
const duck = (on) => { const t = ctx.currentTime; bus.sfx.gain.setTargetAtTime(on ? DUCK_SFX : 1, t, on ? 0.02 : 0.12); bus.music.gain.setTargetAtTime(on ? DUCK_MUSIC : 1, t, on ? 0.04 : 0.25); };

async function buffer(url) {
  if (!buffers.has(url)) buffers.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)));
  return buffers.get(url);
}

export const audio = {
  ctx,
  /** A recording began now. audio.play() says so itself; a player with its own sources (sentence.js) calls it. */
  began() { onsets.push(performance.now()); dispatchEvent(new CustomEvent('trail:heard')); },
  /** { master, speech, sfx, music, compressor }: gain nodes to connect to, or to turn down (audio.bus.master.gain). */
  bus,
  preload: (urls) => Promise.all(urls.filter(Boolean).map((u) => buffer(u).catch(() => null))),
  /** Play one clip; resolves when it ends (or is stopped). */
  async play(url, { rate = 1, gain = 1 } = {}) {
    acted++;
    if (!url) { audio.began(); return; } // nothing to hear: an answer must not be held back waiting for it
    const buf = await buffer(url);
    audio.began();
    return new Promise((resolve) => {
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      g.gain.value = gain;
      src.buffer = buf;
      src.playbackRate.value = rate;
      src.connect(g).connect(bus.speech);
      const done = () => { current.delete(entry); if (!current.size) duck(false); resolve(); };
      const entry = { src, done };
      current.add(entry);
      duck(true);
      src.onended = done;
      src.start();
    });
  },
  /** Play clips one after another with a gap (ms); `onEach(i)` fires as each starts. */
  async sequence(urls, gap = 250, onEach) {
    for (let i = 0; i < urls.length; i++) {
      onEach?.(i);
      await audio.play(urls[i]);
      if (i < urls.length - 1) await sleep(gap);
    }
  },
  stop() { for (const e of current) { try { e.src.onended = null; e.src.stop(); } catch {} e.done(); } current = new Set(); },
};

// Short synthesised effects, so no game ships a placeholder sound file.
export const sfx = {
  _tone(freq, dur, type = 'sine', vol = 0.18, slide = 0) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(bus.sfx); o.start(t); o.stop(t + dur); acted++;
  },
  _noise(dur, vol = 0.25, from = 2000, to = 300) {
    const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    f.type = 'lowpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    n.buffer = b; n.connect(f).connect(g).connect(bus.sfx); n.start(t); acted++;
  },
  pop() { sfx._tone(520, 0.12, 'sine', 0.2, 1.8); },
  tap() { sfx._tone(880, 0.05, 'triangle', 0.08); },
  splash() { sfx._noise(0.6, 0.3, 3000, 200); sfx._tone(180, 0.25, 'sine', 0.12, 0.5); },
  boing() { sfx._tone(220, 0.35, 'sine', 0.2, 2.2); },
  bump() { sfx._tone(120, 0.18, 'square', 0.08, 0.6); },
  whoosh() { sfx._noise(0.35, 0.18, 800, 4000); },
  drum(pitch = 1) { sfx._tone(110 * pitch, 0.35, 'sine', 0.35, 0.55); sfx._noise(0.06, 0.12, 1500, 400); },
  cheer() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => sfx._tone(f, 0.18, 'triangle', 0.14), i * 90)); },
  win() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => sfx._tone(f, 0.22, 'triangle', 0.14), i * 110)); },
  soft() { sfx._tone(300, 0.2, 'sine', 0.1, 0.8); },
  snore() { sfx._noise(0.9, 0.08, 500, 180); sfx._tone(90, 0.9, 'sine', 0.05, 0.8); },
  /** The nth success in a row: one note of a rising pentatonic scale (n from 0), so a run of right answers climbs. */
  step(n = 0) { const k = Math.max(0, Math.min(14, Math.floor(n))), f = 392 * 2 ** (([0, 2, 4, 7, 9][k % 5] + 12 * Math.floor(k / 5)) / 12); sfx._tone(f, 0.16, 'triangle', 0.15); sfx._tone(f * 2, 0.09, 'sine', 0.05); },
  /** A touch the game could not take yet (input locked): the quietest tick, so the child knows it was felt. */
  tick() { sfx._tone(660, 0.04, 'triangle', 0.05); },
  /** A new personal best: a short fanfare above win(). */
  best() { [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => { sfx._tone(f, 0.26, 'triangle', 0.13); sfx._tone(f / 2, 0.3, 'sine', 0.06); }, 420 + i * 95)); },
};

/** A soft music bed, synthesised (no file): a slow plucked figure on a pentatonic scale, under everything, stepping
 * further back while a recording plays. OFF unless a game calls music.start(), or the page is opened with ?music.
 * It is a hook, not a score: `notes` are scale steps (null is a rest), one per beat. */
export const music = {
  playing: false,
  level: 0.045,
  start({ bpm = 76, root = 196, notes = [0, 2, 4, null, 2, 4, 7, null, 4, 2, 0, null, -3, 0, 2, null], level } = {}) {
    music.stop();
    if (level !== undefined) music.level = level;
    const beat = 60 / bpm, scale = [0, 2, 4, 7, 9];
    const hz = (n) => root * 2 ** ((scale[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
    let i = 0, at = ctx.currentTime + 0.15;
    const pluck = (f, t) => {
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2.01;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(music.level, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + beat * 1.8);
      o.connect(g); o2.connect(g); g.connect(bus.music); o.start(t); o2.start(t); o.stop(t + beat * 1.9); o2.stop(t + beat * 1.9);
    };
    const fill = () => { if (document.hidden) { at = Math.max(at, ctx.currentTime + 0.15); return; } while (at < ctx.currentTime + 0.6) { const n = notes[i++ % notes.length]; if (n !== null && n !== undefined) pluck(hz(n), at); at += beat; } };
    music.playing = true; music._timer = setInterval(fill, 200); fill();
  },
  stop() { clearInterval(music._timer); music.playing = false; },
};

// ---------------------------------------------------------------- shell

/** Builds the frame every game shares: start overlay, replay button, ear, progress strip.
 *  `opts.onStart()` runs after the first tap; `opts.replay()` is what the replay button plays. */
export function createShell(opts) {
  const root = document.body;
  root.classList.add('game');
  const startEl = el('div', 'start-overlay', `<button class="start-btn" aria-label="Play"><span>▶</span></button>`);
  const replayEl = el('button', 'replay-btn', '<span aria-hidden="true">🔊</span>');
  replayEl.setAttribute('aria-label', 'Hear it again');
  const earEl = el('div', 'ear', '<span aria-hidden="true">👂</span>');
  const progressEl = el('div', 'progress-strip');
  root.append(progressEl, replayEl, earEl, startEl);
  if (opts.first) firstSwitch(startEl);
  // the kit downloads while the start button is showing (see loadContent). A page that never calls loadContent() passes
  // createShell({ kit: false }), or it downloads 675 KB it does not use.
  if (opts.kit !== false) { warmKit ??= kitText(); warmKit.catch(() => {}); }
  // The way back to the games, top-left, on every game (createShell({ home: false }) for a game that has its own).
  // During play the first touch only wakes it (it grows and rings for a moment) and the second one leaves: a child's
  // stray thumb must not end a round. On the start screen and at the finale nothing is in progress, so one touch leaves.
  const homeHref = path.active ? path.back.href : BASE;
  const homeEl = el('button', 'home-btn', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.2 11.4 12 3.6l8.8 7.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.8 10.6V20h4.4v-5h3.6v5h4.4v-9.4" fill="currentColor"/></svg>');
  homeEl.setAttribute('aria-label', path.active ? path.back.name : 'Back to the games');
  if (opts.home !== false) {
    root.append(homeEl);
    let armed = null;
    homeEl.addEventListener('click', (ev) => {
      if (armed || path.bundle || startEl.isConnected || document.querySelector('.finale')) { location.href = homeHref; return; }
      sfx.tap(); homeEl.classList.add('armed');
      if (ev.detail) homeEl.blur(); // touched or clicked, not reached by Tab: Space and Enter stay the game's keys, they must not press this again
      armed = setTimeout(() => { armed = null; homeEl.classList.remove('armed'); }, 2600);
    });
  }

  // A strip a game has moved to the left edge (the 3D games in landscape) would sit under the home button: it is
  // pushed clear. (A centred strip that is too long is kept clear by its max-width in engine.css.)
  const clearHome = () => {
    progressEl.style.marginLeft = '';
    if (!homeEl.isConnected || !progressEl.childElementCount) return;
    const p = progressEl.getBoundingClientRect(), right = homeEl.offsetLeft + homeEl.offsetWidth;
    if (p.width && p.left < right + 2 && p.top < homeEl.offsetTop + homeEl.offsetHeight) progressEl.style.marginLeft = Math.ceil(right + 8 - p.left) + 'px';
  };
  new MutationObserver(clearHome).observe(progressEl, { childList: true });
  addEventListener('resize', clearHome);

  // Lock budget (dev): a lock is the exception. Every stretch of locked input is timed; one over the budget is counted
  // and, on the dev server, written to the console as "[feel] ..." (tools/devcheck/check.mjs sums them up).
  const LOCK_BUDGET = opts.lockBudget ?? 1200;
  const stats = window.__feelLocks = { count: 0, totalMs: 0, longestMs: 0, over: 0, buffered: 0, budgetMs: LOCK_BUDGET, decisions: [], hand: [] };
  let lockedSince = null;
  const lockBegan = () => { lockedSince ??= performance.now(); };
  const lockEnded = () => {
    if (lockedSince === null) return;
    const ms = performance.now() - lockedSince; lockedSince = null;
    stats.count++; stats.totalMs += ms; stats.longestMs = Math.max(stats.longestMs, ms);
    if (ms > LOCK_BUDGET) { stats.over++; if (DEV) console.warn(`[feel] ${GAME}: input locked ${(ms / 1000).toFixed(1)} s (budget ${LOCK_BUDGET / 1000} s)`); }
  };
  // Early touches: a tap on a choice in the last BUFFER ms of a lock is kept and applied the moment input opens
  // (see onTap). Only a lock that ends with unlock() applies it; a prompt that opens input as it starts playing
  // (answerable) throws it away, because that touch was made before the child heard any of the new prompt.
  const BUFFER = opts.buffer === false ? 0 : opts.buffer ?? 300;
  let early = null;
  const watch = new MutationObserver(() => {}); // read synchronously in take(); never left observing

  let locked = true;
  let idleTimer = null;
  let promptToken = 0;
  let idleReplays = 0; // times the prompt was repeated by itself since the last touch or question
  let open = null; // the open prompt now playing: { cut }
  const shell = {
    root, progressEl, homeEl,
    get locked() { return locked; },
    lock() { acted++; if (open) { open.cut = true; open = null; audio.stop(); } locked = true; lockBegan(); earEl.classList.add('listening'); root.classList.add('locked'); shell.clearIdle(); },
    unlock() {
      locked = false; lockEnded(); earEl.classList.remove('listening'); root.classList.remove('locked'); shell.armIdle();
      const b = early; early = null;
      // after the game's own code that follows the unlock (it may set up the turn), and only if input is still open
      if (b && performance.now() - b.t <= BUFFER) setTimeout(() => { if (!locked && b.target.isConnected && b.target.getClientRects().length && !document.querySelector('.finale')) { stats.buffered++; b.handler(b.e); } }, 0);
    },
    /** Called by onTap: hands the touch to the game. If input was locked and the handler let the touch drop (it made
     * no sound, moved nothing and started no prompt through the engine), the touch is ticked and kept for unlock().
     * A handler that does act while input is locked has handled the touch itself and is never called twice. */
    take(target, handler, e, keep = true) {
      const was = locked, before = acted;
      // "let the touch drop" also means it changed nothing on the page: a handler that answers a locked touch with its
      // own class or style change (a shake, a closed panel, a toggle) has handled it and must not be called again
      if (was) watch.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
      const out = handler(e);
      const changed = was && watch.takeRecords().length > 0;
      if (was) watch.disconnect();
      if (was && locked && acted === before && !changed) {
        sfx.tick();
        if (BUFFER && keep) early = { target, handler, t: performance.now(), e: { currentTarget: target, target: e.target ?? target, clientX: e.clientX ?? 0, clientY: e.clientY ?? 0, pointerId: e.pointerId, key: e.key, buffered: true, preventDefault() {}, stopPropagation() {} } };
      }
      return out;
    },
    /** A celebration that does not hold the child up: starts `fn` (confetti, a cheer, a dance) and returns at once, so
     * the next prompt can begin underneath it. Its effects step back by themselves while a recording plays. */
    reward(fn) { Promise.resolve().then(fn).catch((e) => console.error(e)); },
    stats,
    /** The child can answer now. Call when an answer is first possible; call what it returns with whether the answer was right.
     * Read only by the checks in tools/devcheck (real decisions a minute, time with nothing to do, sizes in canvas games).
     * options: how many live answers there are, counting only ones that could be wrong. by: 'meaning', 'sound', 'tone', 'order', or
     * 'none' when the pictures or the layout give the answer away. targets: for a canvas game, a function returning
     * [{ x, y, w, h }], the areas that accept a touch (left, top, width, height on the page). A wrong answer closes the decision and
     * asking again opens a new one; a replay opens none. */
    decision({ options, by = 'meaning', targets = null }) {
      const d = { t: performance.now(), options, by, at: null, right: null, targets };
      stats.decisions.push(d);
      return (right) => { if (d.at === null) { d.at = performance.now(); d.right = !!right; } };
    },
    /** Steering games: does moving the hand matter now? */
    hand(busy) { stats.hand.push({ t: performance.now(), busy: !!busy }); },
    /** A new question begins: what was heard before it does not answer it. shell.prompt() calls this itself, except for a replay. */
    question() { onsets = []; idleReplays = 0; },
    /** Has the child heard enough to answer? True once the nth recording since the question began has sounded for `ms`. An answer
     * given before that can only be luck: play it out, and call queue.lucky(). */
    heard(n = 1, ms = HEARD_MS) { return onsets.length >= n && performance.now() - onsets[n - 1] >= ms; },
    /** Run a prompt with input locked; unlocks afterwards, unless a newer prompt (a replay) has started meanwhile. */
    async prompt(fn, { answerable = false, again = false } = {}) {
      if (!again) shell.question();
      if (answerable) {
        // The child may answer at any moment: a game's answer begins with shell.lock(), which cuts the prompt off here. `fn` is
        // handed live(), false once that has happened, to stop after the recording it was in; so does the value returned.
        const p = (open = { cut: false }); promptToken++; locked = false; lockEnded(); early = null; root.classList.remove('locked'); earEl.classList.add('listening'); shell.clearIdle();
        try { await fn(() => !p.cut); } finally { if (open === p) { open = null; earEl.classList.remove('listening'); shell.armIdle(); } }
        return !p.cut;
      }
      const token = ++promptToken;
      shell.lock();
      try { await fn(); } finally { if (token === promptToken) shell.unlock(); }
    },
    replay: opts.replay,
    /** Idle: after `ms` of no input, call opts.onIdle (default: replay, twice at most until the next touch or question). */
    armIdle(ms = 6000) { shell.clearIdle(); idleTimer = setTimeout(() => { if (locked) return; if (opts.onIdle) opts.onIdle(); else if (idleReplays++ < 2) shell.doReplay(); }, ms); },
    clearIdle() { clearTimeout(idleTimer); },
    // While input is locked something is already playing (a prompt, or the game's own sequence): ignore.
    async doReplay() { if (!shell.replay || locked) return; if (open) { open.cut = true; open = null; } opts.onPause?.(true); audio.stop(); await shell.prompt(shell.replay, { answerable: !!opts.answerable, again: true }); opts.onPause?.(false); },
    touched() { idleReplays = 0; shell.armIdle(); },
  };
  replayEl.addEventListener('click', () => { sfx.tap(); shell.doReplay(); });
  // Keyboard (mouse-and-keyboard play): the game marks its answer elements with data-choice (or sets
  // shell.choices to a function returning them). Two choices: Left and Right pick them directly. More: Left and
  // Right move a highlight, Space or Enter picks. R replays the prompt; Space or Enter starts the game.
  let focus = -1;
  const choiceEls = () => (shell.choices ? shell.choices() : [...root.querySelectorAll('[data-choice]')])
    .filter((e) => e && e.isConnected && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.05 && getComputedStyle(e).pointerEvents !== 'none')
    .sort((a, b) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return Math.abs(p.left - q.left) > 8 ? p.left - q.left : p.top - q.top; });
  const activate = (e) => { shell.touched(); if (e.__tap) e.__tap({ currentTarget: e, target: e, key: true, clientX: 0, clientY: 0 }); else e.click(); };
  addEventListener('keydown', (ev) => {
    if (ev.repeat || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (startEl.isConnected) { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); startEl.querySelector('button').click(); } return; }
    const again = document.querySelector('.finale .again-btn'); // the round is over: Space or Enter plays again
    if (again) { if ((ev.key === ' ' || ev.key === 'Enter') && performance.now() - (again.closest('.finale').__at ?? 0) > 700) { ev.preventDefault(); again.click(); } return; } // not in its first moments: keys still being pressed for the last answer must not skip the celebration
    if (ev.key === 'r' || ev.key === 'R') { sfx.tap(); shell.doReplay(); return; }
    if (locked || !['ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(ev.key)) return;
    const els = choiceEls();
    if (!els.length) return;
    ev.preventDefault();
    root.querySelectorAll('.key-focus').forEach((e) => e.classList.remove('key-focus'));
    if (els.length === 1) { focus = -1; activate(els[0]); return; } // one choice: any of the keys picks it
    if (els.length === 2 && ev.key.startsWith('Arrow')) { focus = -1; activate(els[ev.key === 'ArrowLeft' ? 0 : 1]); return; }
    if (ev.key.startsWith('Arrow')) {
      focus = focus < 0 ? (ev.key === 'ArrowLeft' ? els.length - 1 : 0) : (focus + (ev.key === 'ArrowLeft' ? -1 : 1) + els.length) % els.length;
      els[focus].classList.add('key-focus');
    } else if (focus >= 0 && els[focus]) { const e = els[focus]; focus = -1; activate(e); }
  });
  root.addEventListener('pointerdown', () => shell.touched(), true);
  startEl.querySelector('button').addEventListener('click', async () => {
    await ctx.resume();
    startEl.remove();
    analytics.roundStart();
    roundBegan = performance.now();
    if (params.has('music')) music.start();
    opts.onStart();
  }, { once: true });
  activeShell = shell;
  if (path.bundle) import('./trail.js').catch((e) => console.error(e)); // what this step is for, what to find, and the way back
  return shell;
}
let activeShell = null, roundBegan = null;
/** An answer made before this much of the word has sounded was not made by listening (dev/games/window/ uses the same). */
export const HEARD_MS = 350;

export function el(tag, cls, html = '') {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.innerHTML = html;
  return e;
}

/** A touch on a choice. The handler runs on touch-DOWN: a child's finger rests on the glass for a tenth of a second or
 * more, and waiting for it to lift is a delay they can feel. The engine also answers the touch itself: the target gives
 * a little (a 170 ms squash, skipped under reduced motion), and a touch the game cannot take yet is ticked and kept for
 * the moment input opens (createShell, "early touches").
 * `{ drag: true }` is the old behaviour for something that can also be dragged or scrolled: the handler runs on
 * release, and only if the finger moved under 12 px. `{ feedback: false }` leaves the squash to the game;
 * `{ buffer: false }` never keeps an early touch. */
export function onTap(target, handler, { drag = false, feedback = true, buffer = true } = {}) {
  target.__tap = handler; // the keyboard activates the same handler (see keyboard in createShell)
  const fire = (e) => {
    const out = activeShell ? activeShell.take(target, handler, e, buffer) : handler(e);
    if (feedback && !reducedMotion() && target.isConnected && target.animate) {
      // the `scale` property, not `transform`: it stacks with whatever transform places the element
      const r = target.getBoundingClientRect(), k = Math.min(0.07, 14 / Math.max(1, r.width, r.height));
      target.animate([{ scale: String(1 - k) }, { scale: String(1 + k * 0.4), offset: 0.6 }, { scale: '1' }], { duration: 170, easing: 'ease-out' });
    }
    return out;
  };
  if (!drag) { target.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button > 0) return; fire(e); }); return; }
  let down = null;
  target.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  target.addEventListener('pointerup', (e) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved < 12) fire(e);
  });
}

/** Each game's best round, kept in the browser: per game, mode and level. With no score from the game, the best is
 * the fastest round (start tap or "again" to the finale); a game that keeps a score passes it to finale() and the
 * highest wins. */
export const best = {
  key: 'yo-best-v1',
  id: () => `${GAME}|${params.get('mode') || ''}|L${path.level}`,
  read() { try { return JSON.parse(localStorage.getItem(best.key) || '{}'); } catch { return {}; } },
  /** Records a finished round; returns { kind: 'time'|'score', value, previous (null the first time), isBest }. */
  record({ score, ms } = {}) {
    const all = best.read(), id = best.id(), old = all[id] ?? {};
    const kind = typeof score === 'number' ? 'score' : 'time', value = kind === 'score' ? score : ms;
    if (typeof value !== 'number' || !isFinite(value) || (kind === 'time' && (value < 1000 || value > 30 * 60000))) return null;
    const previous = kind === 'score' ? old.s ?? null : old.ms ?? null;
    const isBest = previous !== null && (kind === 'score' ? value > previous : value < previous);
    all[id] = { ...old, [kind === 'score' ? 's' : 'ms']: previous === null || isBest ? value : previous, n: (old.n ?? 0) + 1, t: Date.now() };
    try { localStorage.setItem(best.key, JSON.stringify(all)); } catch {}
    return { kind, value, previous, isBest };
  },
};

// ---------------------------------------------------------------- turns and progress

/** The rule for what fills a place (plan/spec/game-design.md, section 3): every right first answer does, at once and where it can be seen. A word that was
 * missed comes back, and fills its place the next time it is right. (Until 24 December 2026 a missed word had to be right twice more before it counted.
 * Three people who did not know that saw their right answers change nothing, and took the games for broken.) The stricter rule is kept where nobody sees it, in the
 * learner's record: a word missed there is not taken as known again until it has been right twice, with another in between (learner.js, after).
 * Owed is for a game that keeps its own turns (visit/, pond/): which words were missed and have not been right since. */
export class Owed {
  constructor() { this.words = new Set(); this.last = null; }
  miss(key) { this.words.add(key); this.last = key; }
  /** Right first time: it counts. */
  right(key) { this.words.delete(key); this.last = key; return true; }
  has(key) { return this.words.has(key); }
}

/** Items to play through. A missed item comes back two items later (straight away when nothing else is left): `clean` is how many have been right.
 *   next()        the next item, or null
 *   miss()        the first answer was wrong (once a turn)
 *   lucky()       the first answer was right but proves nothing, because it came before the word was heard (shell.heard()). It fills a place like any other
 *                 right answer, and the word memory is told nothing
 *   shown()       the word was only met this turn, or the hand showed the answer: nothing was asked yet, so it comes back to be asked, and fills no place
 *   done()        the turn is over: true when the item now counts, which is when a strip may be filled
 *   remember(id)  tells the word memory how the first answer went; call it whatever done() said. It leaves out lucky and shown turns
 * key: what makes two items the same word (its id, unless the game says). owed: a finished queue's Owed, to carry on with. */
export class Queue {
  constructor(items, { cleanToWin = items.length, key = (it) => it?.id ?? it, owed = new Owed() } = {}) {
    this.pending = [...items]; this.cleanToWin = cleanToWin; this.clean = 0; this.current = null; this.key = key; this.owed = owed;
    this.missedThisTurn = false; this.luckyThisTurn = false; this.shownThisTurn = false;
    analytics.turns(items.length);
  }
  next() { this.current = this.pending.shift() ?? null; this.missedThisTurn = this.luckyThisTurn = this.shownThisTurn = false; return this.current; }
  miss() { if (this.missedThisTurn) return; analytics.miss(); this.missedThisTurn = true; if (!this.shownThisTurn) this.later(this.current); this.owed.miss(this.key(this.current)); }
  lucky() { if (!this.missedThisTurn) this.luckyThisTurn = true; }
  shown() { if (!this.missedThisTurn && !this.shownThisTurn) { this.shownThisTurn = true; this.later(this.current); } }
  /** The first answer of this turn was right, and could be. */
  get right() { return !this.missedThisTurn && !this.luckyThisTurn && !this.shownThisTurn; }
  /** Call when the turn ends; returns true if the item now counts. */
  done() { if (this.missedThisTurn || this.shownThisTurn) return false; this.owed.right(this.key(this.current)); this.clean++; return true; }
  remember(id, how) { showWord(id); if (!this.luckyThisTurn && !this.shownThisTurn) memory.seen(id, !this.missedThisTurn, how); }
  /** Back two items later, past the next different word when there is one. */
  later(item) { const k = this.key(item), p = this.pending, next = p.findIndex((it) => this.key(it) !== k); p.splice(next < 0 ? p.length : Math.min(p.length, Math.max(2, next + 1)), 0, item); }
  get finished() { return this.clean >= this.cleanToWin || (!this.pending.length && !this.current); }
}

/** Show me first: the first time a word comes up, its answer has a ring round it, so nobody needs to know it yet; it comes back later in the same round with no ring.
 * So one game teaches a word and then asks it. A switch on the start screen (createShell({ first: true })) turns it on or off, and the choice is kept on this device.
 * From a topic's page it is on unless somebody has turned it off; ?first=1 or ?first=0 decides for one visit.
 *   first.ask(ids, where)   the answer can be given now. ids: the word, or the list of words the answer needs. where(): the element to ring, or { x, y, w, h } on the page for a
 *                           drawn thing, or null for a moment when there is nothing to point at. Returns true when it is being shown: then the turn asked nothing, so call
 *                           queue.shown(), which brings it back. Call it again within a turn for the next step (the next carriage): the ring moves on
 *   first.end(met = true)   the turn is over, or the ring should go. met: the answer was given, so next time it is asked
 *   first.showing           the ring is up */
const KEEP_FIRST = 'yo-show-first-v1', givenFirst = new Set(), note = (what, ids) => { if (DEV) (window.__firstLog ??= []).push([what, ids.join('+')]); }; let firstNow = null, ringEl = null;
const keptFirst = () => { try { return localStorage.getItem(KEEP_FIRST); } catch { return null; } };
function ringFrame() {
  if (!firstNow) { ringEl?.classList.remove('on'); return; } requestAnimationFrame(ringFrame);
  let r = null; try { r = firstNow.where(); } catch { /* it has gone */ } if (r instanceof Element) { const b = r.isConnected ? r.getBoundingClientRect() : null; r = b && { x: b.left, y: b.top, w: b.width, h: b.height }; }
  ringEl ??= document.body.appendChild(el('div', 'first-ring', '<i aria-hidden="true">👆</i>')); const ok = r && r.w > 0 && !document.querySelector('.finale'); ringEl.classList.toggle('on', !!ok); if (!ok) return; if (DEV) firstNow.seen ??= (note('ring', firstNow.ids), true);
  Object.assign(ringEl.style, { transform: `translate(${r.x - 7}px, ${r.y - 7}px)`, width: r.w + 14 + 'px', height: r.h + 14 + 'px' });
}
export const first = {
  get on() { const q = params.get('first'); return q !== null ? q !== '0' : (keptFirst() ?? (path.topic ? '1' : '0')) === '1'; },
  set on(v) { params.delete('first'); try { localStorage.setItem(KEEP_FIRST, v ? '1' : '0'); } catch { /* this visit only */ params.set('first', v ? '1' : '0'); } },
  ask(ids, where) {
    const list = [ids].flat().filter(Boolean); if (!first.on || !list.some((id) => !givenFirst.has(id))) { firstNow = null; note('asked', list); return false; }
    note('shown', list); const going = !!firstNow; firstNow = { ids: list, where }; if (!going) requestAnimationFrame(ringFrame); return true;
  },
  end(met = true) { if (firstNow && met) { note('met', firstNow.ids); for (const id of firstNow.ids) givenFirst.add(id); } firstNow = null; },
  get showing() { return !!firstNow; },
};
/** The switch, on the start screen. */
function firstSwitch(box) {
  const b = el('button', 'first-switch', '<i aria-hidden="true"></i><span><b>Show me first</b><small></small></span>'); b.type = 'button'; b.setAttribute('role', 'switch');
  const draw = () => { b.setAttribute('aria-checked', first.on); b.querySelector('small').textContent = first.on ? 'New words have a ring round the answer. Then they come back without it.' : 'Off: you are asked from the start.'; };
  b.addEventListener('click', () => { first.on = !first.on; sfx.tap(); draw(); }); draw(); box.append(b);
}

/** Per-player memory in the browser: when each word was last met, how often answered cleanly, and whether the last
 * turn was missed (the path puts those review words first). */
/** ?show (the weekly games): many games here are played by ear alone and never write a word down. With it, the word and its meaning are written on the screen
 * as soon as its turn is over, never before, and the end of the round lists them all, to touch and hear. Spelling and English are the classes' own. */
const SHOW = params.has('show'), shownWords = new Map(); let kitNow = {}, classWords = null, cardEl = null, cardT = 0;
export async function showWord(id) {
  const w = SHOW && kitNow[id]; if (!w) return; const c = (await classWords)?.get(id), o = { yo: c?.yo ?? w.display, en: c?.en ?? (w.gloss ?? '').split(/[;(,.]/)[0].trim().replace(/^To /, 'to '), audio: w.audio, image: w.image };
  shownWords.set(id, o); cardEl ??= document.body.appendChild(el('div', 'word-card')); cardEl.setAttribute('role', 'status'); cardEl.replaceChildren(Object.assign(el('b'), { lang: 'yo', textContent: o.yo }), Object.assign(el('span'), { textContent: o.en }));
  cardEl.classList.add('on'); clearTimeout(cardT); cardT = setTimeout(() => cardEl.classList.remove('on'), 4200);
}
/** The words of the round, for its last card. */
function shownList() {
  if (!shownWords.size) return null; const d = el('div', 'word-list'); for (const o of shownWords.values()) { const b = el('button', 'word-tile'); b.type = 'button'; if (o.image) b.append(Object.assign(el('img'), { src: o.image, alt: '' })); b.append(Object.assign(el('b'), { lang: 'yo', textContent: o.yo }), Object.assign(el('span'), { textContent: o.en })); b.addEventListener('click', () => { audio.stop(); audio.play(o.audio); }); d.append(b); }
  shownWords.clear(); cardEl?.classList.remove('on'); return d;
}

export const memory = {
  key: 'yo-games-memory-v1',
  read() { try { return JSON.parse(localStorage.getItem(this.key) || '{}'); } catch { return {}; } },
  write(m) { try { localStorage.setItem(this.key, JSON.stringify(m)); } catch {} },
  /** One turn with a word. kind says what the child did (learner.js): 'shown' (heard or saw it, nothing was asked: `right` is
   * not read), 'chosen' (picked it out of `choices`) or 'made' (built, drummed or drove it). A call that does not say is
   * read as a choice of two, the cautious reading. */
  seen(id, right, { kind = 'chosen', choices = kind === 'chosen' ? 2 : undefined } = {}) {
    showWord(id);
    const m = this.read(), again = !!m[id]?.n && Object.entries(m).every(([k, e]) => k === id || !e.n || e.t <= m[id].t); // straight after itself: no other word was asked in between
    m[id] = after(m[id], { kind, choices, right, again, game: GAME }, Date.now(), params.get('job') || 'practice'); this.write(m); dispatchEvent(new CustomEvent('trail:met', { detail: { id, right: !!right, kind } }));
  },
  /** Words due for review first (met before, longest ago), then the rest shuffled. */
  order(words) {
    const m = this.read();
    const met = words.filter((w) => m[w.id]).sort((a, b) => m[a.id].t - m[b.id].t);
    return [...met.slice(0, 2), ...shuffle(words.filter((w) => !met.slice(0, 2).includes(w)))];
  },
};

/** A row of slots that fill with stars (or anything) for clean turns. */
export function progressStrip(shell, total, icon = '⭐') {
  shell.progressEl.innerHTML = '';
  const slots = Array.from({ length: total }, () => shell.progressEl.appendChild(el('span', 'slot')));
  let n = 0;
  return {
    add(html = icon) { if (n < total) { slots[n].innerHTML = html; slots[n].classList.add('filled'); n++; } return n; },
    get count() { return n; },
  };
}

// ---------------------------------------------------------------- feedback

/** Runs a Web Animation, then releases it. Its end state is kept only where it differs from the element's own
 * style: that property is written inline. (Left running with fill: forwards, a finished animation overrode every
 * later style change - River's frog stayed invisible after a splash. Writing every end value inline instead left
 * e.g. transform: scale(1) after a bounce, which beat the game's later pose classes - the giant's collapse, the
 * parrot's tilt.) With fill: 'none' nothing is kept. Resolves when the animation ends; a cancelled one resolves too. */
export function animate(target, keyframes, options) {
  const o = { duration: 400, easing: 'ease-out', fill: 'forwards', ...options };
  // Reduced motion: anything that moves, turns or grows takes the same time (the game's sounds still line up) but
  // holds its first frame and lands on its last one, with nothing in between. Fades and colour changes play as written.
  acted++;
  if (reducedMotion() && MOVES.test((Array.isArray(keyframes) ? keyframes : [keyframes]).flatMap((k) => Object.keys(k ?? {})).join(' '))) o.easing = 'steps(1, end)';
  const a = target.animate(keyframes, { ...o, duration: Math.max(Math.min(o.duration, 180), o.duration * (0.35 + 0.65 * pace)) }); // movement keeps a little more of its time than a pause does
  return a.finished.then(() => {
    if (options?.fill === 'none') { a.cancel(); return; }
    const props = Object.keys(a.effect.getKeyframes().at(-1) ?? {}).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p));
    const css = (p) => p.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    const end = Object.fromEntries(props.map((p) => [p, getComputedStyle(target).getPropertyValue(css(p))]));
    a.cancel();
    for (const p of props) if (getComputedStyle(target).getPropertyValue(css(p)) !== end[p]) target.style.setProperty(css(p), end[p]);
  }, () => {});
}

const MOVES = /transform|translate|rotate|scale|left|top|right|bottom|width|height|margin|inset|offset(Path|Distance)/;

export function confetti(x, y, n = 28) {
  const colors = ['#f2b33d', '#e4572e', '#29a36a', '#3f7cd9', '#b05ad6'];
  if (reducedMotion()) n = Math.min(n, 12); // a few pieces that appear where they will lie and fade: no flight
  for (let i = 0; i < n; i++) {
    const p = el('div', 'confetti');
    p.style.background = colors[i % colors.length];
    p.style.left = x + 'px'; p.style.top = y + 'px';
    document.body.appendChild(p);
    const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 140;
    if (reducedMotion()) {
      p.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d * 0.7}px) rotate(${Math.random() * 180}deg)`;
      p.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1100 }).finished.then(() => p.remove());
      continue;
    }
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 120}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
    { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.4,1)' }).finished.then(() => p.remove());
  }
}

export const centre = (node) => { const r = node.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

/** A ghost hand that hovers over targets in turn (never singling out an answer), or taps one (after misses). */
export const ghost = {
  async hoverEach(nodes, ms = 700, live = () => true) { // live: as handed to an answerable prompt; the hand goes once the child has acted
    const hand = document.body.appendChild(el('div', 'ghost-hand', '👆'));
    for (const n of nodes) { if (!live()) break; const c = centre(n); hand.style.left = c.x + 'px'; hand.style.top = c.y + 'px'; await sleep(ms); }
    hand.remove();
  },
  async tap(node) {
    const hand = document.body.appendChild(el('div', 'ghost-hand', '👆'));
    const c = centre(node);
    hand.style.left = c.x + 'px'; hand.style.top = c.y + 40 + 'px';
    await animate(hand, [{ transform: 'translate(-50%,0) scale(1)' }, { transform: 'translate(-50%,-40px) scale(1)' }, { transform: 'translate(-50%,-40px) scale(.85)' }, { transform: 'translate(-50%,-40px) scale(1)' }], { duration: 1100 });
    hand.remove();
  },
};

const clock = (ms) => { const sec = Math.round(ms / 1000); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };

/** End-of-round screen: a big celebration and a "play again" button, shown at once (nothing here makes the child wait).
 * It also keeps the child's best round for this game, mode and level (`best`), shows this round beside it, and makes a
 * small fuss when the best is beaten. `opts.score`: a number where higher is better (seeds, a streak); without it the
 * best is the fastest round. `opts.best: false` shows and stores nothing. Returns the overlay element. */
export function finale(html, onAgain, opts = {}) {
  sfx.win();
  path.done();
  analytics.complete();
  const run = opts.best === false ? null : best.record({ score: opts.score, ms: roundBegan === null ? undefined : performance.now() - roundBegan });
  const show = (v) => (run.kind === 'score' ? String(v) : clock(v));
  const record = !run ? '' : `<div class="finale-best${run.isBest ? ' new' : ''}" aria-label="${run.isBest ? 'New best' : 'This round'}">` +
    `<span class="fb-now"><i aria-hidden="true">${run.kind === 'score' ? '⭐' : '⏱'}</i>${show(run.value)}</span>` +
    (run.previous === null ? '' : `<span class="fb-best"><i aria-hidden="true">🏆</i>${show(run.isBest ? run.value : run.previous)}</span>`) +
    (run.isBest ? '<span class="fb-ribbon" aria-hidden="true">🎉</span>' : '') + '</div>';
  const back = path.active ? `<a class="path-btn" href="${path.back.href}${path.back.href.includes('?') ? '&' : '?'}done=${encodeURIComponent(path.step)}" aria-label="${path.back.name}">➜</a>` : '';
  const o = document.body.appendChild(el('div', 'finale', `<div class="finale-card">${html}${record}<div class="finale-btns"><button class="again-btn" aria-label="Play again">↻</button>${back}</div></div>`));
  const list = shownList(); if (list) o.querySelector('.finale-btns').before(list);
  o.__at = performance.now();
  confetti(innerWidth / 2, innerHeight / 3, 60);
  if (run?.isBest) { sfx.best(); setTimeout(() => { if (o.isConnected) confetti(innerWidth / 2, innerHeight / 2, 40); }, 450); }
  o.querySelector('.again-btn').addEventListener('click', () => { o.remove(); analytics.roundStart(); roundBegan = performance.now(); onAgain(); });
  return o;
}
