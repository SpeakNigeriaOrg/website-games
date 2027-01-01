// How a word is made out of older ones, letter by letter. The old words stay where they are, on their cards. Their letters come down onto three lines (low, middle and high voice);
// then what is lost falls away, the rest moves together, and a tone goes to its new letter. What has changed is marked in yellow, so the colours still say what kind of word each letter came from.
// The same idea as Grow on the website (yoruba/looks/grow.js), drawn here in SVG.
const NS = 'http://www.w3.org/2000/svg', svg = (t, o = {}) => { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); return e; };
const VOWEL = /[aeiouAEIOU]/;
/** the letters of a word: c with its dot, up the mark (\u0300 low, \u0301 high), tone 0 low 1 middle 2 high */
export function letters(word) {
  const ls = [...word.normalize('NFD').matchAll(/([^\u0300-\u036f])([\u0300-\u036f]*)/gu)].map(([, c, m]) => ({ c: (c + (m.includes('\u0323') ? '\u0323' : '')).normalize('NFC'), base: c, dot: m.includes('\u0323'), up: m.includes('\u0301') ? '\u0301' : m.includes('\u0300') ? '\u0300' : '' }));
  const own = (l) => VOWEL.test(l.base) || l.up, t = (l) => (l.up === '\u0301' ? 2 : l.up ? 0 : 1);
  ls.forEach((l, i) => { if (own(l)) { l.tone = t(l); return; } const to = [ls[i + 1], l.base === 'g' && ls[i + 1]?.base === 'b' ? ls[i + 2] : null].find((x) => x && own(x)); l.tone = to && VOWEL.test(to.base) ? t(to) : null; });
  ls.forEach((l, i) => { l.tone ??= ls[i - 1]?.tone ?? 1; }); return ls;
}
/** which old letter each new one was, and where a mark came from that its old letter did not have. Found by lining the two up. */
export function lineUp(parts, whole) {
  const old = parts.flatMap((p, part) => [...letters(p).map((l) => ({ ...l, part })), ...(part < parts.length - 1 ? [{ base: ' ', c: ' ', up: '', part, gap: 1 }] : [])]), now = letters(whole);
  const like = (a, b) => { if (a.gap || b.base === ' ' || a.base === ' ') return a.base === b.base ? 2 : -9; if (a.base.toLowerCase() === b.base.toLowerCase()) return 6 + (a.dot === b.dot ? 2 : 0) + (a.up === b.up ? 1.5 : 0); if (VOWEL.test(a.base) && VOWEL.test(b.base)) return 1 + (a.up === b.up ? .5 : 0); return a.base === 'n' && b.base === 'l' ? 3 : -9; };
  const N = now.length, M = old.length, S = Array.from({ length: N + 1 }, () => Array(M + 1).fill(-Infinity)), B = Array.from({ length: N + 1 }, () => Array(M + 1).fill(null)); for (let j = 0; j <= M; j++) S[0][j] = 0;
  for (let i = 1; i <= N; i++) for (let j = 0; j <= M; j++) { const o = [[S[i - 1][j] - 4, [i - 1, j, -1]]]; if (j) { o.push([S[i][j - 1], B[i][j - 1]]); const s = like(old[j - 1], now[i - 1]); if (s > -9) o.push([S[i - 1][j - 1] + s + (B[i - 1][j - 1]?.[2] === j - 2 ? .4 : 0), [i - 1, j - 1, j - 1]]); } const [s, b] = o.reduce((a, x) => (x[0] > a[0] ? x : a)); S[i][j] = s; B[i][j] = b; }
  const keep = Array(N).fill(-1); for (let i = N, j = M; i > 0;) { const b = B[i][j]; keep[i - 1] = b[2]; [i, j] = b; }
  const used = new Set(keep), marks = {};
  now.forEach((l, n) => { const o = old[keep[n]]; if (!l.up || o?.up === l.up) return; let best = null, far = 5; old.forEach((q, i) => { const at = keep.indexOf(i); if (q.up !== l.up || (at >= 0 && now[at].up === l.up) || Object.values(marks).includes(i)) return; const d = Math.abs(i - (keep[n] < 0 ? i : keep[n])); if (d < far) { far = d; best = i; } }); if (best !== null) marks[n] = best; });
  return { old, now, keep, marks, lost: old.map((o, i) => i).filter((i) => !used.has(i) && !old[i].gap) };
}
const SIZE = 40, LINE = [88, 76, 64], TOP = 20, H = 82, ease = (u, a, b) => { const t = Math.min(1, Math.max(0, (u - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
let ctx; const wide = (c) => { ctx ??= document.createElement('canvas').getContext('2d'); ctx.font = '700 100px ClassLetters, system-ui, sans-serif'; return ctx.measureText(c).width * SIZE / 100; };
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const JOIN_MS = 3200, DOWN_MS = 650;
/** the strip with the three lines. cards: the words on their cards, whose letters come down; kinds: n, v or p for each piece */
export function strip(parts, whole, kinds, cards) {
  const { old, now, keep, marks, lost } = lineUp(parts, whole);
  const lay = (ls, gap) => { let x = 0; const at = ls.map((l) => { const w = l.gap ? gap : wide(l.c), a = x; x += w; return { x: a, w }; }); return { at, w: x }; };
  const A = lay(old, 22), Z = lay(now, 0), z = 1, W = Math.max(210, A.w + 24, Z.w + 24), a0 = (W - A.w * z) / 2, z0 = (W - Z.w * z) / 2;
  const e = svg('svg', { viewBox: `0 ${TOP} ${W} ${H}`, class: 'joining', 'aria-hidden': 'true' }); for (const y of LINE) e.append(svg('line', { x1: -900, x2: W + 900, y1: y + 2, y2: y + 2, class: 'voice' }));
  const glyph = (l, kind) => { const g = svg('g', { class: kind }), t = svg('text', { 'font-size': SIZE }); t.textContent = l.up && l.base === 'i' ? 'ı' : l.c; g.append(t); return g; };
  const tick = (l, kind) => { const t = svg('path', { class: 'tick ' + kind, d: l.up === '\u0301' ? 'M-4.4 5 L4.8 -4' : 'M4.4 5 L-4.8 -4' }); return t; };
  const high = (l) => (/[A-Z]/.test(l.base) ? 36 : 27.5);
  const glow = svg('g'); e.append(glow); const all = old.map((o, i) => { if (o.gap || o.base === ' ') return null; const n = keep.indexOf(i), kind = kinds[o.part], g = glyph(o, kind), m = o.up ? tick(o, kind) : null; e.append(g); if (m) e.append(m); const to = n >= 0 ? now[n] : null, halo = to && (to.c.toLowerCase() !== o.c.toLowerCase() || to.up !== o.up) ? svg('ellipse', { class: 'changed', rx: 14 * z, ry: 23 * z }) : null; if (halo) glow.append(halo); return { o, i, n, to, g, m, halo, t: g.firstChild }; });
  const fresh = now.map((l, n) => { if (l.base === ' ') return null; const o = old[keep[n]], kind = kinds[o?.part ?? old[keep.slice(0, n).findLast((i) => i >= 0) ?? 0]?.part ?? 0], q = { l, n, g: keep[n] < 0 ? glyph(l, kind) : null, m: l.up && o?.up !== l.up && marks[n] === undefined ? tick(l, kind) : null }; if (q.g) e.append(q.g); if (q.m) e.append(q.m); return q; });
  const put = (n, x, y, s, o) => { n.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(3)})`); n.setAttribute('opacity', o.toFixed(3)); };
  /** down: how far each piece has come from its card, 0 to 1; u: how far the joining is, 0 to 1 */
  const draw = (down, u) => {
    const m = e.getScreenCTM()?.inverse(), home = parts.map((p, i) => { const r = cards[i]?.getBoundingClientRect(); if (!m || !r) return null; const a = new DOMPoint(r.left, r.bottom).matrixTransform(m), b = new DOMPoint(r.right, r.top).matrixTransform(m); return { x: a.x, w: b.x - a.x, y: mix(a.y, b.y, .3) }; }); const first = parts.map((p, i) => A.at[old.findIndex((o) => o.part === i)].x), span = parts.map((p, i) => old.reduce((w, o, k) => w + (o.part === i && !o.gap ? A.at[k].w : 0), 0));
    const lose = ease(u, .12, .38), go = ease(u, .34, .78), turn = ease(u, .3, .5), carry = ease(u, .42, .84), lit = ease(u, .7, .9), at = new Map();
    for (const q of all) { if (!q) continue; const { o, i, n, to } = q, d = down[o.part], h = home[o.part], s0 = h ? h.w / span[o.part] : z, x1 = a0 + A.at[i].x * z, y1 = LINE[o.tone], hx = h ? h.x + (A.at[i].x - first[o.part]) * s0 : x1, hy = h ? h.y : y1; let x = mix(hx, x1, d), y = mix(hy, y1, d), s = mix(s0, z, d), f = d > .02 ? 1 : 0;
      if (n < 0) { y += lose * 46; f *= 1 - lose; } else { x = mix(x, z0 + Z.at[n].x * z, go); y = mix(y, LINE[to.tone], go); }
      let w = A.at[i].w; if (n >= 0 && to.c !== o.c && turn > .5) { if (q.t.textContent !== to.c) q.t.textContent = to.c; w = Z.at[n].w; } else { const c = (turn > .5 && to ? to.up : o.up) && o.base === 'i' ? 'ı' : o.c; if (q.t.textContent !== c) q.t.textContent = c; }
      if (n >= 0 && to.c !== o.c) f *= Math.max(.08, Math.abs(1 - 2 * turn)); put(q.g, x, y, s, f); at.set(i, { x: x + w * s / 2, y: y - high(o) * s, s, f, w });
      if (q.m) { const stays = to && to.up === o.up, goes = Object.values(marks).includes(i); q.m.style.display = goes ? 'none' : ''; put(q.m, x + w * s / 2, y - high(o) * s, s, stays ? (d > .02 ? 1 : 0) : (d > .02 ? 1 : 0) * (1 - lose)); }
      if (q.halo) { put(q.halo, x + w * s / 2, y - 12 * s, 1, lit); } }
    for (const [n, i] of Object.entries(marks)) { const q = all[i], l = now[n]; q.m2 ??= (() => { const t = tick(q.o, kinds[q.o.part]); e.append(t); return t; })(); const h = at.get(i), X = z0 + (Z.at[n].x + Z.at[n].w / 2) * z, Y = LINE[l.tone] - high(l) * z, fx = q.n < 0 ? a0 + (A.at[i].x + A.at[i].w / 2) * z : h.x, fy = q.n < 0 ? LINE[q.o.tone] - high(q.o) * z : h.y, on = down[q.o.part]; put(q.m2, on < 1 ? h.x : mix(fx, X, carry), on < 1 ? h.y : mix(fy, Y, carry) - Math.sin(carry * Math.PI) * 14, h.s, on > .02 ? 1 : 0); }
    for (const q of fresh) { if (!q) continue; const x = z0 + (Z.at[q.n].x) * z, y = LINE[q.l.tone]; if (q.g) put(q.g, x, y, z, ease(u, .62, .84)); if (q.m) put(q.m, x + Z.at[q.n].w * z / 2, y - high(q.l) * z, z, ease(u, .66, .86)); }
  };
  let raf = 0, n = 0, down = parts.map(() => 0), u = 0; const run = (ms, step, end) => { cancelAnimationFrame(raf); if (still()) { step(1); end?.(); return; } const t0 = performance.now(), f = () => { if (!e.isConnected) return; const t = Math.min(1, (performance.now() - t0) / ms); step(t); if (t < 1) raf = requestAnimationFrame(f); else end?.(); }; f(); };
  return { e, lost, now, keep, old, marks,
    /** n pieces are down, the word joined or not, at once */
    set(k, joined) { cancelAnimationFrame(raf); n = k; down = parts.map((p, i) => (i < k ? 1 : 0)); u = joined ? 1 : 0; draw(down, u); },
    /** the next pieces come down, up to k; when all are there and join is true, they become the word */
    to(k, joined, end) { const a = n; n = k; const was = parts.map((p, i) => (i < a ? 1 : 0)); u = 0; run(a < k ? DOWN_MS : 1, (t) => { down = was.map((d, i) => (i < k && !d ? ease(t, 0, 1) : d)); draw(down, 0); }, () => { if (joined) this.merge(end); }); },
    merge(end) { down = parts.map(() => 1); run(JOIN_MS, (t) => draw(down, u = t), end); },
    draw: () => draw(down, u) };
}
