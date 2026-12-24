// Which things in the room share a part of their name. Everything here is read from the kit (content/parts.json); nothing is worked out from spelling.
// A split the kit marks "hold" is not shown (plan/spec/words-and-curriculum.md, 2.5): it waits for a speaker. "teach" and "mention" are shown.
// One exception, asked for by the owner after playing The Room: that the television's name has "picture" in it. That part alone is let through.
const SHOWN = ['teach', 'mention'], LET = { amohunmaworan_television: ['aworan_picture'] };

export function reader(parts) {
  const row = new Map([...parts.pieces, ...parts.words].map((w) => [w.id, w])), info = (id) => row.get(id) ?? parts.parts[id] ?? null;
  /** The parts a name comes apart into on the screen, in order. */
  const split = (id) => { const w = row.get(id); return w && SHOWN.includes(w.breakdown) ? (w.components ?? w.parts).map((c) => ({ id: c.id, display: c.display ?? info(c.id)?.display })) /* a piece that comes apart itself has only parts */ : []; };
  const next = (id) => { const w = row.get(id); if (!w) return []; const l = SHOWN.includes(w.breakdown) ? w.parts : (w.parts ?? []).filter((p) => LET[id]?.includes(p.id)); return l.map((p) => p.id); };
  const under = (id, out = new Set()) => { for (const p of next(id)) if (!out.has(p)) { out.add(p); under(p, out); } return out; };
  const has = (id, part) => id === part || under(id).has(part);
  /** The families among some words: [{ part, display, members }], two or more members each. A part that only ever comes inside a bigger shared part is left out. */
  function families(ids) {
    const all = new Map(); for (const id of ids) for (const p of [id, ...under(id)]) { if (info(p)?.role === 'affix' || /-$|^-/.test(info(p)?.display ?? '-')) continue; if (!all.has(p)) all.set(p, []); all.get(p).push(id); }
    const l = [...all].filter(([, m]) => m.length > 1).map(([part, members]) => ({ part, display: info(part).display, members }));
    return l.filter((f) => !l.some((g) => g !== f && under(g.part).has(f.part) && f.members.every((m) => g.members.includes(m))));
  }
  return { row, info, split, under, has, families };
}
/** The stretch of a longer name that holds a part's letters: [from, to] or null. Where two parts meet, a vowel carries the tone of the join, so tone marks are set aside; dots under letters are not. */
export function findIn(whole, part) {
  const cut = (s) => s.normalize('NFD').match(/\P{M}\p{M}*/gu), bare = (c) => c.replace(/[\u0300\u0301\u0304]/g, '').toLowerCase(), a = cut(whole), b = cut(part).map(bare);
  for (let i = a.length - b.length; i >= 0; i--) if (b.every((c, k) => bare(a[i + k]) === c)) return [i, i + b.length]; return null;
}
