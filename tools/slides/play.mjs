// Goes through a slide as the teacher does, without a browser, and gives back what the teacher is asked to say and do: [{ yo, en, ask }] and the first instruction. Used by teach.mjs.
const E = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : E, apply: () => E, set: () => true }), no = () => {};
globalThis.document ??= E; globalThis.window ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/slides/', hash: '', pathname: '/' }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener: no }); try { globalThis.localStorage ??= { getItem: () => null, setItem: no }; } catch { /* its own */ }
const R = new URL('../../dev/games/slides/', import.meta.url), { KINDS } = await import(new URL('kinds/index.js', R)), { plain } = await import(new URL('ui.js', R));
export const tidy = (t) => t.normalize('NFC').replace(/[\s\u00a0]+/g, ' ').replace(/ ([.,!?…])/g, '$1').trim(), big = (t) => t.replace(/(^[“(]?|[.!?] )(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
export function play(d) {
  const k = KINDS[d.kind], says = [], tells = [], seen = new Set(); let s, done = false, z = 0; const names = { a: 'A child', b: 'A friend' };
  const x = { lead: true, me: { id: 't', lead: true, teacher: true, name: 'Teacher' }, users: [], turns: {}, name: (i) => names[i] ?? 'Your teacher', sound: E, plain, draw: no, get s() { return s; }, may: () => true, spent: () => false, mine: () => false, whose: () => '', nextChild: () => null, answers: new Map(), change(f) { f(s); }, wish(a) { k.wish?.(s, 't', a, d, x); }, give(who, more) { s.who = who; s.did = 0; s.given = (s.given ?? 0) + 1; more?.(s, x); } };
  globalThis.__deck = { S: { i: 0 }, go() { done = true; } }; s = { ...k.start(d, x) }; k.enter?.(s, d, x);
  const look = () => { const t = k.strip?.(s, d, x) ?? {}; if (t.tell) tells.push(t.tell); if (t.say) { const yo = tidy(plain(t.say)), key = yo.toLowerCase(); if (yo && !seen.has(key)) { seen.add(key); says.push({ yo, en: tidy(t.en ?? ''), ask: !!t.ask }); } } return t; };
  for (; z < 60 && !done; z++) { const t = look(), more = (t.more ?? []).filter((m) => m && !/again|back|slow|stop/i.test(m[0])), n = t.next ?? more[z % Math.max(1, more.length)]; if (!n || /^Next slide/.test(n[0])) break; const was = JSON.stringify(s); try { n[1](); } catch { break; } if (done) break; if (JSON.stringify(s) === was && z > 4) break; }
  return { says, tell: tells[0] ?? '' };
}
