// The puppet theatre, from theatre/ (its room, its curtains and its two rows of choices). Choose who, and what is said; the curtain opens on exactly that, and the line under the
// stage is said to them. Different from the game: a choice stays chosen, so that one thing can be changed at a time, and the people are the art kit's and can be anybody.
//   rows    one or two of { id, label, plain (the label is not written, because the page has just said it), picks: [{ id, en, people: ['gran'] } | { id, en, show: () => node }] }; the first row is who stands on the stage
//   cell    (first, second) => { yo, audio, cut, why, act: 'joy' | 'sit' | 'wave', show, hear, extra }   isNew: the words that why explains. show, hear, extra: nodes in place of the plain ones, or added
//           face: how the people look as the curtain opens (default a smile). act may also be a function (people, stage) of the lesson's own
//   start   the ids chosen to begin with (nothing is played until something is touched); a start with only one of two leaves the curtain closed
//   tasks   [{ text, ok: (first, second) => bool, no: (first, second) => text }]: the half of the game where the theatre asks. Any choice still plays, so a mistake is seen
//   done    what is said when every task has been done
import { btn, bump, begin, calm, el, rules, text } from './base.js';
import { media } from '../media.js';
import { person, portrait, stage, thing } from './people.js';
const art = (f) => media(new URL('../../art/' + f, import.meta.url).href);
// from theatre/app.js: the stage opening in each picture, as fractions of it. cut: the part of the picture that is shown here
const ROOM = { tall: { src: 'theatre_tall.png', w: 832, h: 1216, open: [.147, .363, .852, .76], cut: [.02, .3, .98, .775] }, wide: { src: 'theatre_wide.png', w: 1216, h: 832, open: [.248, .315, .752, .744], cut: [.12, .1, .88, .93] } };
rules('theatre', `
.pt-room{background:#eea060}.pt-room>img{position:absolute;max-width:none}.pt-open{position:absolute;overflow:hidden;background:#1d2a52}
.pt-open canvas{position:absolute;left:0;bottom:0}.pt-curtain{position:absolute;top:0;height:100%;width:54%;z-index:2;transition:transform .42s cubic-bezier(.5,0,.3,1);pointer-events:none}
.pt-curtain.l{left:0;transform-origin:0 50%}.pt-curtain.r{right:0;transform-origin:100% 50%}.pt-open.open .pt-curtain{transform:scaleX(.13)}
.pt-line{min-height:88px;margin-top:0!important;border-top:0!important;border-radius:0 0 18px 18px!important;padding:6px 14px!important;display:grid;align-content:center}.pt-room{border-radius:18px 18px 0 0!important}.pt-say .ese{flex-direction:column;align-items:flex-start;gap:3px}.pt-picks:first-child{margin-top:10px}.pt-why{margin-top:10px!important;min-height:3em}.pt-say{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px}.pt-say .big{font-size:34px;font-weight:700;line-height:1.35}
.pt-label{font-weight:700;margin:12px 0 6px!important}.pt-picks{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:8px}
.pt-pick{color:var(--pi);min-height:64px;border:3px solid #d5c49c;border-radius:16px;background:#fff9ea;padding:6px 4px;font-size:15px!important;line-height:1.2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;transition:transform .15s}
.pt-pick:hover{border-color:var(--pi)}.pt-pick[aria-pressed=true]{background:#fff2b8;border-color:var(--pi);box-shadow:0 0 0 3px #f2b33d}
.pt-faces{display:flex;justify-content:center}.pt-faces .portrait{width:58px;height:58px;border-radius:50%;background:#e6d6ab}.pt-faces .portrait+.portrait{margin-left:-22px}@container(max-width:859px){.pc .pt-faces .portrait:nth-last-child(n+3),.pc .pt-faces .portrait:nth-last-child(n+3)~.portrait{width:46px;height:46px}}
.pt-task{border:2px dashed #a08f72;border-radius:12px;padding:8px 12px;margin-top:12px!important;font-weight:700;line-height:1.4}.pt-task small{display:block;font-size:15px;font-weight:400}
.pt-side{min-width:0}@container(min-width:860px){.pt-two{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px;align-items:start}.pt-two .pt-show{position:sticky;top:12px}.pt-side .pc-box{margin-top:0}}
.pt-more{margin-top:12px}.pt-more:empty{display:none}@container(max-width:859px){.pt-show{position:sticky;top:4px;z-index:3}}@container(max-width:420px){.pt-say{flex-wrap:nowrap}.pt-say .big{font-size:28px}.pt-say .big .gw{min-width:44px}.pt-say :is(.hear,.pc-hear){padding:6px 10px}.pt-say .mute{font-size:14px}.pc .pt-faces .portrait{width:46px;height:46px}.pt-pick{min-height:56px}.pt-line{min-height:76px}.pt-label{margin:8px 0 4px!important}.pt-why,.pt-task{margin-top:8px!important}.pt-task{padding:6px 10px}}
.pt{container-type:inline-size}`);
export function mount(container, o) {
  const P = begin(container, 'pt', o), { sound } = P, rows = o.rows, chosen = rows.map((r, i) => o.start?.[i] ?? null);
  const room = el('div', { class: 'pc-pic pt-room' }), pic = el('img', { alt: '' }), open = el('div', { class: 'pt-open' }), hold = el('div'), line = el('div', { class: 'pc-box pt-line', 'aria-live': 'polite' }), why = el('p', { class: 'pc-tell pt-why', 'aria-live': 'polite' }), show = el('div', { class: 'pt-show' }, room, line), side = el('div', { class: 'pt-side' }), task = el('p', { class: 'pt-task', 'aria-live': 'polite' }), more = el('div', { class: 'pc-box pt-more' });
  open.append(hold, el('img', { class: 'pt-curtain l', src: art('curtain.png'), alt: '' }), el('img', { class: 'pt-curtain r', src: art('curtain_r.png'), alt: '' })); room.append(pic, open);
  const picks = rows.map((r, k) => { const list = r.picks.map((p) => { const b = btn('pt-pick', { 'data-id': p.id, onclick: () => choose(k, p.id) }, p.people ? el('span', { class: 'pt-faces' }, ...p.people.map((id) => portrait(id))) : p.show?.(), el('span', {}, p.en)); return b; }); return el('div', {}, r.plain ? null : el('p', { class: 'pt-label' }, r.label), el('div', { class: 'pt-picks', role: 'group', 'aria-label': r.label, style: `--n:${r.cols ?? 3}` }, ...list)); });
  side.append(...picks, why, ...(o.tasks ? [task] : [])); P.root.append(el('div', { class: 'pt-two' }, show, side), more);

  // ---- the room, placed so that its stage opening is where the people stand
  let S = null, last = ''; const people = () => rows[0].picks.find((p) => p.id === chosen[0])?.people ?? [];
  function layout() {
    const w = room.clientWidth, R = ROOM[w < 480 ? 'tall' : 'wide'], [x0, y0, x1, y1] = R.cut, k = w / (R.w * (x1 - x0)), [a, b, c, d] = R.open, h = R.h * k * (y1 - y0); if (!w || last === w + R.src) return; last = w + R.src; room.style.height = h + 8 + 'px'; if (!pic.src) pic.src = art(R.src); else if (!pic.src.endsWith(R.src)) pic.src = art(R.src);
    Object.assign(pic.style, { width: R.w * k + 'px', left: -x0 * R.w * k + 'px', top: -y0 * R.h * k + 'px' }); Object.assign(open.style, { left: (a - x0) * R.w * k + 'px', top: (b - y0) * R.h * k + 'px', width: (c - a) * R.w * k + 'px', height: (d - b) * R.h * k + 'px' }); set();
  }
  let folk = [];
  /** Whoever is chosen, standing on the stage. */
  function set() { S?.stop(); hold.replaceChildren(); folk = []; const w = open.clientWidth, h = open.clientHeight; if (!w || !P.alive) return; const all = people().map((id) => person(id)), vh = Math.max(560, ...all.map((a) => (a.t.p.base + 210) * a.c.small)), vw = vh * w / h; S = stage(hold, { view: [-vw / 2, 45 - vh, vw, vh], title: rows[0].picks.find((p) => p.id === chosen[0])?.en ?? 'An empty stage' }); hold.firstChild.style.width = w + 'px'; const ids = people(), gap = Math.min(230, (vw - 330) / Math.max(1, ids.length - 1)); folk = ids.map((id, i) => { const a = person(id, { ...(cell()?.face ? { face: cell().face } : {}), x: ids.length > 1 ? (i - (ids.length - 1) / 2) * gap : 0 }); return S.add(a); }); }
  const cell = () => (chosen.every(Boolean) ? o.cell(...chosen) : null); let turn = 0;
  function write() {
    for (const [k, b] of picks.entries()) for (const e of b.querySelectorAll('.pt-pick')) e.setAttribute('aria-pressed', e.dataset.id === chosen[k]);
    const c = cell(); if (!c) { more.replaceChildren(); why.replaceChildren(); line.replaceChildren(el('p', { class: 'pc-tell' }, o.empty ?? 'The curtain opens as soon as you have chosen.')); return; }
    c.isNew ? (P.root.dataset.new = c.isNew) : delete P.root.dataset.new; const big = c.show?.() ?? el('span', { class: 'big' }, P.words(c.yo)); line.replaceChildren(el('div', { class: 'pt-say' }, big, c.hear?.() ?? P.hear(c))); text(why, c.why); more.replaceChildren(c.extra?.() ?? ''); bump(big);
  }
  function act(kind) { if (typeof kind === 'function') return kind(folk, S); folk.forEach((a, i) => { a.t.hold(i * 90); if (kind === 'sit') { const child = a.c.build === 'child', q = thing(child ? 'smallChair' : 'chair', { x: a.x + 6, y: 0, s: child ? .8 : 1.08 }); S.cast.unshift(q); a.pose('sit', 380); } else if (kind === 'wave') a.wave(2).face('smile'); else a.face('joy').hop(1, 24).nod(1); }); }
  async function choose(k, id) {
    chosen[k] = id; const mine = ++turn; sound.pop(); write(); const c = cell(), was = open.classList.contains('open'), quick = calm(); if (!c) return; sound.hush();
    if (was && !quick) { open.classList.remove('open'); await sound.wait(330); if (mine !== turn || !P.alive) return; } set(); sound.whoosh(); open.classList.add('open'); if (!quick) await sound.wait(260); if (mine !== turn || !P.alive) return; const spoken = sound.say(c); P.later(() => mine === turn && act(c.act ?? 'joy'), 250); judge(); await spoken;
  }
  // ---- the half where the theatre asks
  let n = 0; const ask = () => { if (o.tasks) text(task, n < o.tasks.length ? o.tasks[n].text : o.done ?? 'You have done everything I asked for. Go on choosing for as long as you like.'); };
  function judge() { const t = o.tasks?.[n]; if (!t) { if (!o.tasks) P.done(); return; } if (!t.ok(...chosen)) { if (t.no && touched++) { ask(); task.append(text(el('small'), t.no(...chosen))); } return; } n++; touched = 0; P.later(() => { sound.chime?.(); }, 1200); ask(); bump(task); if (n === o.tasks.length) P.done(); }
  let touched = 0;
  ask(); write(); layout(); if (cell()) open.classList.add('open'); P.resize(layout);
  return { choose, get chosen() { return [...chosen]; }, get n() { return n; }, get folk() { return folk; }, destroy: () => P.destroy(() => S?.stop()) };
}
