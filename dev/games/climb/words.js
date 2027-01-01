// Which words are climbed, in what order, and what stands beside each right step. Pure module: the page, the robots and the check script read it.
// The words, their syllables and the syllables' clips are the cloth stall's (stack/words.js), which copies every form from the kit; nothing here is typed.
import { pool as stall, bare, plain, apart } from '../stack/words.js';
export { bare, plain, apart };

const nfd = (t) => t.normalize('NFD').toLowerCase(), TONES = /[\u0300\u0301\u0304]/g;
const tone = (t) => (/\u0300/.test(nfd(t)) ? 0 : /\u0301/.test(nfd(t)) ? 2 : 1), letters = (t) => nfd(t).replace(TONES, ''); // letters keep their dots
const vowel = (t) => bare(t).replace(/^[^aeiou]+(?=[aeiou])/, ''), head = (t) => letters(t).slice(0, letters(t).length - nfd(t).replace(TONES, '').replace(/^[^aeiou]+(?=[aeiou])/, '').length);

/** How two pieces with the same letters differ: 'dot' (another vowel: the plainest to hear), 'far' (high against low), 'near' (the middle tone against either). */
export const twinKind = (a, b) => (letters(a) !== letters(b) ? 'dot' : Math.abs(tone(a) - tone(b)) === 2 ? 'far' : 'near');

export function pool(content, parts, inventory) {
  const p = stall(content, parts, inventory), rows = Object.fromEntries(content.words.map((w) => [w.id, w]));
  const words = p.words.filter((w) => w.pieces.every((t) => p.sounds.has(t))).map((w) => {
    const n = rows[w.id].naturalSyllables, sure = rows[w.id].tone?.learner?.matchesWritten === true; // sure: the kit's own check hears the written tones in this recording. Only then may tone alone tell right from wrong
    const twins = w.pieces.map((t) => (p.like.get(t) ?? []).map((o) => ({ text: o, kind: twinKind(t, o) })).filter((o) => o.kind === 'dot' || sure));
    
    // a shorter word that can be heard whole inside this one, where the dictionary itself says it is there and may be taught
    const row = parts.words.find((r) => r.id === w.id), flat = (t) => t.normalize('NFC').toLowerCase(), within = row?.breakdown === 'teach' ? row.parts.flatMap((q) => { const c = q.role === 'word' && q.counts && row.components?.find((k) => k.id === q.id); return c && !c.bound && c.display && flat(w.display) !== flat(c.display) && flat(w.display).includes(flat(c.display)) ? [{ display: c.display, gloss: String(c.gloss).split(/[;(,]/)[0].trim() }] : []; }).sort((a, b) => b.display.length - a.display.length)[0] ?? null : null;
    return { ...w, within, sure, twins, clips: w.pieces.map((t, i) => { const c = rows[w.id].syllables[i]; return c?.audio && !c.flags?.length ? c.audio : p.sounds.get(t); }), secs: (n?.at(-1)?.endS ?? rows[w.id].durationS) - w.start };
  });
  return { words, sounds: p.sounds, all: [...p.sounds.keys()] };
}

/** The first climb's words: short, everyday, a picture nobody mistakes, and syllables that sound nothing alike. */
const FIRST = ['aja_dog', 'fila_hat', 'keru_carry_load'];
// The climb gets harder by the word, n from 0.
//   written   the letters are on the card from the start (the bottom of the tower: match what you read, and hear it as you land on it)
//   part      only the first syllable is; after that the voice is the only thing that knows the way
//   ear       nothing is, until you have landed on it
// It gets there slowly: the first dozen words can be read off the card. No step ever has the same letters as the one beside it: telling those apart by a dot or a tone
// is a listening exercise of its own (SHARP below), chosen on the start card.
const L_ = (give, len, twin = 0, kinds = [], wide = 2, near = false) => ({ give, len, twin, kinds, wide, near });
const LEVEL = (n) => (n < 6 ? L_('written', 2) : n < 12 ? L_('part', 2) : n < 18 ? L_('ear', 2) : n < 28 ? L_('ear', 3) : n < 40 ? L_('ear', 3, 0, [], 2.3, true) : n < 60 ? L_('ear', 4, 0, [], 2.6, true) : L_('ear', 4, 0, [], 3, true));
// Listen closely: words already met or not, the steps of a fork have the same letters wherever the language has such a pair: the dot and high against low first, then the middle tone too.
// The first few show the letters on the card, so that the marks are seen and heard together before the ear has to do it alone.
const SHARP = (n) => (n < 4 ? L_('written', 2, 1, ['dot', 'far']) : n < 12 ? L_('ear', 2, 1, ['dot', 'far']) : n < 24 ? L_('ear', 3, 1, ['dot', 'far']) : L_('ear', 3, 1, ['dot', 'far', 'near'], 2.5));
export const level = LEVEL;
// The weekly games (weekly/) ask for a gentler climb. ease 1: the letters stay on the card much longer, and no step ever has the same letters as the one beside it.
// ease 2: late in the climb a step may differ by the dot under a letter. Never by the tone alone.
const GENTLE = (n, ease) => ({ give: n < 6 ? 'written' : n < 12 ? 'part' : 'ear', len: n < 8 ? 2 : 3, twin: ease > 1 && n >= 14 ? .4 : 0, kinds: ease > 1 && n >= 14 ? ['dot'] : [], wide: 2 });

/** next(n) -> { word, give, fresh, rows: [[{ text, ok }]] }. met: id -> how many times it has been climbed to the top, kept from climb to climb.
 * A word met for the first time (fresh) has nothing alike beside its steps: any ear can work it out, and its letters are shown as it is climbed.
 * The next time, steps that sound a little like it stand beside them (with sharp, steps with the same letters, from the start). A climb begins with old friends, so that knowing them buys height; one that went wrong comes back four words later. */
export function planner(pool, { rand = Math.random, lesson = false, met = {}, first = [], ease = 0, sharp = false } = {}) {
  const used = [], back = [], count = { ...met }; const any = (a) => a[Math.floor(rand() * a.length)], shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function beside(w, i, L) { // what stands next to syllable i
    const t = w.pieces[i], want = Math.floor(L.wide) + (rand() < L.wide % 1 ? 1 : 0) - 1, out = [], add = (o) => { if (o && o !== t && !out.includes(o)) out.push(o); };
    const tw = shuffle(w.twins[i].filter((q) => L.kinds.includes(q.kind))).map((q) => q.text); while (tw.length && out.length < want && rand() < L.twin) add(tw.pop());
    const like = pool.all.filter((o) => o !== t && !!head(o) === !!head(t) && o.length < 6 && bare(o) !== bare(t));
    const near = like.filter((o) => (letters(o).endsWith(vowel(t)) && tone(o) === tone(t)) || head(o) === head(t)), far = like.filter((o) => vowel(o)[0] !== vowel(t)[0] && (head(o) !== head(t) || !head(t)));
    for (let k = 0; out.length < want && k < 40; k++) add(any((L.near || L.kinds.length) && near.length ? near : far.length ? far : like)); // one letter away once the ear is all there is; before that, nothing alike
    return out;
  }
  const next = (n) => {
    const base = sharp ? SHARP(n) : ease ? GENTLE(n, ease) : LEVEL(n); let L = base, w = null, again = false; const due = back.findIndex((b) => b.at <= n); if (due >= 0) { w = back.splice(due, 1)[0].word; again = true; }
    // words asked for by the page that opened this one (weekly/) come before any other, twice each, and may be a syllable longer
    if (!w && first.length) w = shuffle(pool.words.filter((q) => first.includes(q.id) && !used.slice(-2).includes(q) && q.pieces.length <= L.len + 1)).map((q) => [used.filter((u) => u === q).length, q]).filter(([k]) => k < 2).sort((a, b) => a[0] - b[0] || a[1].pieces.length - b[1].pieces.length)[0]?.[1] ?? null;
    if (!w && lesson && FIRST[n] && !count[FIRST[n]]) w = pool.words.find((q) => q.id === FIRST[n]);
    if (!w) {
      const last = used.slice(-4), ok = pool.words.filter((q) => q.pieces.length <= L.len && !last.includes(q) && (!sharp || q.twins.some((t) => t.some((o) => L.kinds.includes(o.kind))))), old = ok.filter((q) => count[q.id]), fresh = ok.filter((q) => !count[q.id]);
      const from = old.length && (!fresh.length || rand() < (used.length < 8 ? (lesson ? .4 : .85) : .5)) ? old : fresh; w = shuffle(from).sort((a, b) => (count[a.id] ?? 0) - (count[b.id] ?? 0) || used.lastIndexOf(a) - used.lastIndexOf(b))[0] ?? any(pool.words);
    }
    const times = count[w.id] ?? 0, fresh = !times; if (fresh && !sharp) L = { ...L, twin: 0, kinds: [], near: false, wide: 2 }; else if (times === 1) L = { ...L, wide: Math.min(L.wide, 2) };
    used.push(w); return { word: w, n, again, fresh, give: L.give, rows: w.pieces.map((t, i) => shuffle([{ text: t, ok: true }, ...beside(w, i, L).map((o) => ({ text: o, ok: false }))])) };
  };
  next.done = (w) => { count[w.id] = (count[w.id] ?? 0) + 1; };
  next.again = (w, n) => { if (!back.some((b) => b.word === w)) back.push({ word: w, at: n + 3 }); }; // its steps had a ring round them: it comes back soon without
  next.missed = (w, n) => { if (!back.some((b) => b.word === w)) back.push({ word: w, at: n + 4 }); };
  return next;
}
