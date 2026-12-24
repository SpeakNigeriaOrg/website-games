// Two buttons that turn a room on a stage, one for each way. A button lights up while something the learner may be asked for is out of sight here and can be
// seen from that side. So nobody who has turned the wrong way to the limit takes it that the thing is not there: the other button is still lit. It says only
// that there is more to see, never which thing. It beats once the other way is used up.
//   const cue = turnCue({ view, all, seenAt, onTurn }); cue.update(seen) whenever what is in view was read again; cue.refresh() when things stand elsewhere.
//   view     { yaw, turnTo(y), LIMIT }            all()       ids that can be asked for or touched
//   seenAt   (yaw) => ids in view from there      onTurn()    the learner turned the stage
//   where    instead of seenAt, where things move by themselves: (id) => the yaw that looks straight at it
//   flip     true where a greater yaw looks to the left
// Where the pair stands is the page's business (.turns): bottom middle by default, in the column on the right on a wide screen.
const STEPS = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1], ICON = (f) => `<svg viewBox="0 0 48 34" aria-hidden="true"${f ? ' style="scale:-1 1"' : ''}><path d="M6 11C10 25 28 29 37 19" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"/><path d="M44 8l-1.6 17.5L28.5 14.5z" fill="currentColor"/></svg>`;
const CSS = `.turns { position: fixed; z-index: 40; display: flex; justify-content: center; gap: 8px; left: calc(90px + env(safe-area-inset-left, 0px)); right: calc(144px + env(safe-area-inset-right, 0px)); bottom: calc(24px + env(safe-area-inset-bottom, 0px)); pointer-events: none; }
.turns button { pointer-events: auto; flex: 0 1 66px; min-width: 56px; height: 68px; display: grid; place-items: center; padding: 0; margin: 0; border: 0; border-radius: 20px; background: #ece4d0; color: #211c1b; box-shadow: var(--shadow); cursor: pointer; touch-action: manipulation; transition: opacity .2s; }
.turns svg { width: 44px; height: 32px; } .turns button.spent { opacity: .4; } .turns button.there { background: #dba02c; } .turns:has(.spent) button.there { animation: turnmore 1.3s ease-in-out infinite; }
@keyframes turnmore { 50% { scale: 1.07; } } @media (min-aspect-ratio: 10/11) { .turns { left: auto; right: calc(150px + env(safe-area-inset-right, 0px)); } .turns button { flex-basis: 60px; } }
body:has(.turns) .ear { left: calc(62px + env(safe-area-inset-left, 0px)); bottom: calc(66px + env(safe-area-inset-bottom, 0px)); font-size: 26px; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .turns:has(.spent) button.there { animation: none; } }`;
export function turnCue({ view, all, seenAt, where, flip = false, onTurn = () => {} }) {
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); const box = document.createElement('div'), btn = {}; box.className = 'turns'; let map = null, seen = [];
  const fresh = (y) => map.find(([v]) => v === y)[1].some((id) => !seen.includes(id) && all().includes(id)), sign = flip ? -1 : 1, off = (side) => all().some((id) => !seen.includes(id) && (where(id) - view.yaw) * side > .12), ahead = (side) => map.map(([y]) => y).filter((y) => (y - view.yaw) * side > .1).sort((a, b) => (a - b) * side);
  for (const [side, says] of [[-1, 'Turn: see it from the left'], [1, 'Turn: see it from the right']]) { const b = btn[side] = document.createElement('button'); b.type = 'button'; b.dataset.side = side; b.setAttribute('aria-label', says); b.innerHTML = ICON(side < 0); b.addEventListener('click', () => { let side = Number(b.dataset.side); onTurn(); side *= sign; if (where) return view.turnTo(view.yaw + side * view.LIMIT * .6); map ??= read(); const l = ahead(side), to = l.find(fresh); view.turnTo(to ?? view.yaw + side * .8); }); box.append(b); }
  document.body.append(box); const read = () => STEPS.map((k) => k * view.LIMIT).map((y) => [y, seenAt(y)]);
  return { box, refresh() { map = null; }, update(now) { seen = now; if (!where) map ??= read(); for (const s of [-1, 1]) { const side = s * sign; btn[s].classList.toggle('there', where ? off(side) : ahead(side).some(fresh)); btn[s].classList.toggle('spent', view.yaw * side > view.LIMIT - .06); } }, get more() { return [-1, 1].filter((s) => btn[s].classList.contains('there')); } };
}
