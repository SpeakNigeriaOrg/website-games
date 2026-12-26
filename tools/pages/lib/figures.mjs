// The small live figures of an answer page: the HTML each starts from. What they do when touched is in dev/games/learn/_figures/<kind>.js, how they look in <kind>.css.
// A section of a spec's "story" names one:  { "k": …, "h": …, "p": […], "fig": { "kind": "who", … }, "touch": what to do with it, "hint": …, "after": […] }
//   who     { people: [{ pic, label, say, why }] }   pic: a portrait of _figures/people/; say: a kit id, or the name of one of the spec's cuts
//   tune    {}                                        the drawing of the headline's tune, its syllables to be touched, and Play slowly
//   line    { say: the start of a recorded sentence's id, words: [{ at: [first, last], en }] }   the sentence word by word, lit as it is said
//   pick    { label, picks: [{ label, say, words } or { label?, whole: ref, mark, bits: [{ yo: ref, en }], en, note }] }   one chosen, one shown
//   open    { whole: ref, parts: [ids], steps: ["", …], labels: { id: … } }   the headline, or another whole, opened by the dictionary's own decomposition; a line for each step
//   marks   { words: [kit ids], labels: { id: … } }   words that are the same plain letters
// Nothing here is Yorùbá: every form and every sound comes from the kit through what build.mjs passes in (c). Without scripts a page shows .fig-plain instead.
import { esc, nfc, plain } from './yo.mjs';

const yo = (s, tag = 'b') => `<${tag} class="yo" lang="yo">${esc(s)}</${tag}>`;
/** The attributes by which _page.js plays something: its address and, where only a stretch of it is the word, that stretch. */
const sound = (it) => `data-a="${it.a}"${it.clip ? ` data-c="${it.clip.join(',')}"` : ''}`;
const native = (it) => `<audio controls preload="none" src="${it.a}${it.clip ? `#t=${it.clip.join(',')}` : ''}"></audio>`;
const need = (it, what) => { if (!it.a) throw new Error(`${what}: ${it.d} has no recording that may be played (${it.why})`); return it; };
const plainList = (rows) => `<ul class="fig-plain">${rows.map(([it, text]) => `<li>${yo(it.d)} ${text}${native(it)}</li>`).join('')}</ul>`;

/** A recorded sentence, word by word. f: { say, words: [{ at: [first, last], en }] } */
function sentenceWindow(f, c) {
  const e = c.sentence(f.say), W = f.words.map((w) => ({ ...w, d: e.tokens.slice(w.at[0], w.at[1] + 1).join(' '), from: e.times[w.at[0]][0], to: e.times[w.at[1]][1] })), id = 'line-' + e.id.slice(0, 8);
  if (W[0].at[0] !== 0 || W.at(-1).at[1] !== e.tokens.length - 1 || W.some((w, i) => i && w.at[0] !== W[i - 1].at[1] + 1)) throw new Error(`line: every word of ${e.d} needs its meaning`);
  return { sound: `${sound(e)} data-m="${id}"`, html: `<div class="words" id="${id}" data-timed="1" data-seg="${W.map((w) => [w.from, w.to, 0, 0, 0].join(',')).join(';')}">${W.map((w) => `<span class="sb">${yo(w.d)}<small>${esc(w.en)}</small></span>`).join('')}</div><p class="en">${esc(e.g)}</p><button class="play sm" ${sound(e)} data-m="${id}">Hear it</button>`,
    plain: `<div class="fig-plain"><p>${yo(e.d)}<br>${esc(e.g)}<br>${W.map((w) => `${yo(w.d)} ${esc(w.en)}`).join(' · ')}</p>${native(e)}</div>` };
}
/** A phrase or a name and what it is made of. f: { whole: ref, mark: the letters to colour, bits: [{ yo: ref, en }], en, note } */
function madeWindow(f, c) {
  const x = c.ref(f.whole), k = f.mark ? x.d.indexOf(nfc(f.mark)) : -1; if (f.mark && k < 0) throw new Error(`pick: "${f.mark}" is not in ${x.d}`);
  const whole = k < 0 ? esc(x.d) : `${esc(x.d.slice(0, k))}<i class="mk">${esc(nfc(f.mark))}</i>${esc(x.d.slice(k + nfc(f.mark).length))}`, bits = (f.bits || []).map((b) => ({ ...b, x: c.ref(b.yo) })), note = f.note ? `<p>${c.prose(f.note)}</p>` : '';
  return { sound: x.a ? sound(x) : '', html: `<p class="whole-word yo" lang="yo">${whole}</p>${bits.length ? `<div class="made">${bits.map(({ x: b, en }) => { const t = `${esc(b.d)}<small>${esc(en)}</small>`; return b.a ? `<button class="piece yo" lang="yo" ${sound(b)}>${t}</button>` : `<span class="piece yo" lang="yo">${t}</span>`; }).join('')}</div>` : ''}<p>${esc(f.en)}</p>${note}${x.a ? `<button class="play sm" ${sound(x)}>Hear it</button>` : `<p class="from">${esc(c.from(x))}</p>`}`,
    plain: `<div class="fig-plain"><p>${yo(x.d)} ${esc(f.en)}<br>${bits.map((b) => `${yo(b.x.d)} ${esc(b.en)}`).join(' + ')}</p>${x.a ? native(x) : ''}</div>` };
}

export const FIGURES = {
  who(f, c) {
    const P = f.people.map((p) => ({ ...p, it: need(c.say(p.say), 'who') })), pic = (p, face) => `${c.learn}_figures/people/${p.pic}-${face}.webp`, groups = [...new Set(P.map((p) => p.say))];
    const phrase = (it) => { const [first, ...rest] = it.d.split(' '); return `<span class="yo" lang="yo"><i>${esc(first)}</i> ${esc(rest.join(' '))}</span>`; };
    return `<div class="fig fig-who"><div class="faces" role="group" aria-label="Who are you thanking?">${P.map((p, i) => `<button class="face" ${sound(p.it)} aria-pressed="${!i}"><img src="${pic(p, i ? 'smile' : 'joy')}" data-smile="${pic(p, 'smile')}" data-joy="${pic(p, 'joy')}" alt="" width="96" height="96">${esc(p.label)}</button>`).join('')}</div>
<div class="stack" aria-live="polite">${P.map((p, i) => `<div data-form="${esc(p.it.d)}"${i ? '' : ' class="show"'}><div class="big-say">${phrase(p.it)}<button class="play sm" ${sound(p.it)}>Hear it</button></div><p>${c.prose(p.why)}</p></div>`).join('')}</div></div>
${plainList(groups.map((g) => { const of = P.filter((p) => p.say === g); return [of[0].it, `to ${of.map((p) => esc(p.label)).join(', ')}`]; }))}`;
  },
  tune(f, c) {
    const H = c.headline; if (!H.slow) throw new Error('tune: the headline has no slow take');
    return `${c.tune(H, 'tune', true)}<button class="play alt" data-seq="${H.slow.join('|')}">Play slowly</button>`;
  },
  line: (f, c) => { const w = sentenceWindow(f, c); return `<div class="fig fig-line">${w.html}</div>\n${w.plain}`; },
  pick(f, c) {
    const V = f.picks.map((p) => (p.say ? sentenceWindow(p, c) : madeWindow(p, c)));
    return `<div class="fig fig-pick fig-line"><div class="chips" role="group" aria-label="${esc(f.label)}">${f.picks.map((p, i) => { const x = p.whole && c.ref(p.whole), a = V[i].sound; return `<button class="chip${p.label ? '' : ' yo'}"${p.label ? '' : ' lang="yo"'} aria-pressed="${!i}"${a ? ` ${a}` : ''}>${esc(p.label ?? x.d)}</button>`; }).join('')}</div>
<div class="stack" aria-live="polite">${V.map((v, i) => `<div${i ? '' : ' class="show"'}>${v.html}</div>`).join('')}</div></div>
${V.map((v) => v.plain).join('')}`;
  },
  open(f, c) {
    const top = f.whole ?? c.headline.id, kids = (id) => (id === top && f.parts) || (c.parts(id)?.components?.map((k) => k.id) ?? []), it = (id) => c.ref(id), rows = [[top]]; // each step opens the last piece that can be opened
    for (;;) { const row = rows.at(-1), k = row.findLastIndex((id) => kids(id).length); if (k < 0) break; rows.push([...row.slice(0, k), ...kids(row[k]), ...row.slice(k + 1)]); }
    if (rows.length !== f.steps.length) throw new Error(`open: ${rows.length} steps in the dictionary, ${f.steps.length} lines in the spec`);
    /** What is heard when a step is reached: the new piece that has pieces of its own, or else the first new piece that is recorded. */
    const reached = (i) => { const fresh = rows[i].filter((id) => !rows[i - 1]?.includes(id)).map(it); return fresh.findLast((x) => x.a && kids(x.id).length) ?? fresh.find((x) => x.a); }, heard = (x) => (x ? sound(x) : '');
    const button = (i) => { const to = (i + 1) % rows.length; return `<button class="play alt sm${reached(to) ? '' : ' mute'}" data-to="${to}" ${heard(reached(to))}>${to ? (i ? 'Open it further' : 'Open it up') : 'Close it up'}</button>`; };
    const bit = (row, i) => (id) => {
      const x = it(id), one = row.length === 1, text = one ? esc(x.d) : `${esc(x.d)}<small>${esc(f.labels[id] ?? x.g)}</small>`, more = kids(id).length && i + 1 < rows.length;
      return more ? `<button class="bit yo${one ? ' whole' : ''}" lang="yo" data-to="${i + 1}" ${heard(reached(i + 1))}>${text}</button>` : x.a ? `<button class="bit yo" lang="yo" ${sound(x)}>${text}</button>` : `<span class="bit yo" lang="yo">${text}</span>`;
    };
    return `<div class="fig fig-open"><div class="stack" aria-live="polite">${rows.map((row, i) => `<div${i ? '' : ' class="show"'}><div class="row-in">${row.map(bit(row, i)).join('')}</div><p>${c.prose(f.steps[i])}</p>${button(i)}</div>`).join('')}</div></div>
${plainList([...new Set(rows.slice(1).flat())].map(it).filter((x) => x.a).map((x) => [x, esc(f.labels[x.id] ?? x.g)]))}`;
  },
  marks(f, c) {
    const W = f.words.map((id) => need(c.get(id), 'marks')), cells = W.map((w) => nfc(w.d.replace(/\s/g, '')).match(/\P{M}\p{M}*/gu)), letters = [...plain(W[0].d.replace(/\s/g, ''))];
    if (cells.some((l) => l.map(plain).join('') !== letters.join(''))) throw new Error('marks: not the same letters: ' + f.words);
    const gapAfter = (w) => { const n = w.d.indexOf(' '); return n < 0 ? -1 : [...nfc(w.d.slice(0, n)).matchAll(/\P{M}\p{M}*/gu)].length - 1; };
    return `<div class="fig fig-marks"><div class="typed-in yo" role="img" aria-label="${letters.join('')}, without marks"><!--letters-->${letters.map((l, i) => `<span class="cell"><span class="bare">${l}</span>${cells.map((w, k) => (w[i] === l ? '' : `<span class="mark" data-k="${k}">${w[i]}</span>`)).join('')}</span>${W.map((w, k) => (gapAfter(w) === i ? `<span class="gap" data-k="${k}"></span>` : '')).join('')}`).join('')}<!--/letters--></div>
<div class="picks">${W.map((w) => `<button class="pick" aria-pressed="false" data-says="${esc(w.d)}" ${sound(w)}><img src="${w.img}" alt="" width="76" height="76">${esc(f.labels?.[w.id] ?? w.g)}</button>`).join('')}</div></div>
${plainList(W.map((w) => [w, esc(f.labels?.[w.id] ?? w.g)]))}`;
  },
};
/** Which files of _figures/ a kind needs, besides fig.css. */
export const FILES = { who: ['css', 'js'], tune: ['js'], line: ['css'], pick: ['css', 'js'], open: ['css', 'js'], marks: ['css', 'js'] };
