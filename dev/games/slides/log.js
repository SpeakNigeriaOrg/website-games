// What registered students answered, for their record on the learning site (lms/). Only the leading teacher's page writes it down, and only in a class that was entered from the learning site:
// the tab then holds the teacher's signed pass (bbb/server/trial.py), and every student has a number that only the learning site can turn into a person. With the open links nothing is recorded.
//   an answer      right or wrong; until it is shown a child may change it, so the last one counts
//   a move         (mark() of a kind: a card into its box, the next letter) the first try counts
//   taking part    everything that is not a test of Yorùbá: only that the child did something on this slide, never what (what they like, where they are from)
import { W } from './words.js';
import { plain } from './ui.js';
const KEEP = 'class-unsent', word = (g, kind) => { if (typeof g === 'number') return kind === 'lay' ? String(g) : ''; const l = String(g ?? '').split(/[+/]/).map((w) => W[w]?.yo); return l.every(Boolean) ? l.join(' ') : ''; };
export function recorder() {
  let rows = {}, timer = 0, busy = false; const no = {}; try { rows = JSON.parse(localStorage[KEEP] ?? '{}'); } catch { /* nothing kept */ }
  const pass = () => { try { const w = sessionStorage.getItem('sn-way') ?? ''; return w.startsWith('/trial/lms?') ? w.slice(11) : ''; } catch { return ''; } };
  const save = () => { try { if (Object.keys(rows).length) localStorage[KEEP] = JSON.stringify(rows); else delete localStorage[KEEP]; } catch { /* no room: it is still in this page */ } };
  const later = (ms) => { clearTimeout(timer); timer = setTimeout(send, ms); };
  // each answer goes with the pass under which it was given: a teacher who came in again has a new one, and the class server takes an old one a day longer
  async function send() { if (busy) return later(1000); const all = Object.entries(rows), p = all.find(([, r]) => r.pass && (r.at > Date.now() - 2 * 864e5) && !(no[r.pass] > Date.now()))?.[1].pass, mine = all.filter(([, r]) => r.pass === p).slice(0, 200);
    for (const [k, r] of all) if (!r.pass || r.at < Date.now() - 2 * 864e5) delete rows[k]; if (!p) { save(); if (Object.keys(rows).length) later(60000); return; } busy = true; let ok = false;
    try { const a = await fetch('/trial/results?' + p, { method: 'POST', body: JSON.stringify(mine.map(([key, { pass, ...r }]) => ({ key, ...r }))) }); ok = a.ok; if (a.status === 403 || a.status === 400) no[p] = Date.now() + 6e5; } catch { /* later */ }
    busy = false; if (ok) for (const [k, r] of mine) if (rows[k] === r) delete rows[k]; save(); if (Object.keys(rows).length) later(ok ? 1000 : 20000); }
  addEventListener('pagehide', save); if (Object.keys(rows).length) later(5000);
  const put = (key, r, first) => { const p = pass(); if (!p || (first && done.has(key))) return; done.add(key); rows[key] = { ...r, at: Date.now(), pass: p }; save(); later(4000); }, done = new Set();
  return { get rows() { return rows; },
    here(S, who) { if (who) put(`${S.run}/here/${who}`, { c: S.c, who, kind: 'here' }, true); },
    /** after a touch that counted: k the kind, s how things are now, a what was touched, t what the teacher's strip says */
    answer(S, who, from, k, d, s, a, x, title) { if (!who) return; S.run ??= Date.now().toString(36); const at = { c: S.c, title, slide: S.i + 1, who, kind: d.kind }, m = k.mark?.(s, a, d);
      if (k.mark && !m) return; if (m) { put(`${S.run}/${S.c}/${S.i}/${m.n}/${who}`, { ...at, ask: m.ask, gave: m.gave ?? '', right: m.right }, true); return; }
      const t = k.strip?.(s, d, x) ?? {}, e = t.seen?.find((o) => o[2] === from);
      if (e && typeof e[1] === 'boolean') put(`${S.run}/${S.c}/${S.i}/${s.q ?? 0}.${s.r ?? 0}/${who}`, { ...at, ask: e[4] ?? (t.say ? plain(t.say) : ''), en: t.en ?? '', gave: e[3] ?? word(x.answers.get(from), d.kind), right: e[1] });
      else put(`${S.run}/${S.c}/${S.i}/part/${who}`, at, true); } };
}
