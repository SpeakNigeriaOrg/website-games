// Figures whose parts can be touched: the smiling child's face, whole body, hand, and legs. The pictures are painted ahead of time (paint/figs.js).
import { art } from './people.js';
import { FIG, TILE } from './body-shapes.js';
let count = 0;
const image = (which, more = '') => `<image href="${art('fig-' + ({ armup: 'child', foot: 'sit' }[which] ?? which))}" width="500" height="600" ${more}/>`;
/** one part in a ring of light: the light is behind it, and the part itself keeps its own colours */
const lit = (which, { d, hole = '', glow }, more) => { const id = `part${++count}`; return `<g class="lit" ${more}><clipPath id="${id}"><path clip-rule="${hole ? 'evenodd' : 'nonzero'}" d="${d}${hole}"/></clipPath><path class="halo" d="${d}"/><path class="glow" d="${d}"/><g clip-path="url(#${id})">${image(which)}</g>${glow ? `<path class="warm" d="${d}"/>` : ''}${hole ? `<path class="tint" fill-rule="evenodd" d="${d}${hole}"/><path class="edge" d="${hole}"/>` : ''}</g>`; };
/** A small picture of one part, lit. */
export function partPic(part) { const [which, [x, y, z]] = TILE[part]; return `<svg viewBox="${x} ${y} ${z} ${z}" aria-hidden="true">${image(which)}${lit(which, FIG[which][part], 'data-on="1"')}</svg>`; }
/** figure(host, which, [{ id, part }], touched) -> { light(id), stop() } */
export function figure(host, which, parts, touched) { const F = FIG[which], whole = F === FIG.child;
  host.innerHTML = `<svg class="figure" viewBox="0 0 500 600" aria-hidden="true">${image(which)}${parts.map((p) => lit(which, F[p.part], `data-p="${p.id}"`)).join('')}</svg>`; const svg = host.firstChild, mid = 250;
  host.onpointerdown = (e) => { const m = svg.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); let best = null, far = whole ? 80 : 135; for (const p of parts) { const { at: [x, y], two } = F[p.part], d = Math.min(Math.hypot(q.x - x, q.y - y), two ? Math.hypot(2 * mid - q.x - x, q.y - y) : 1e9); if (d < far) { far = d; best = p.id; } } if (best) touched(best); };
  return { light(id) { for (const p of svg.querySelectorAll('.lit')) p.classList.toggle('on', p.dataset.p === id); }, stop() { host.onpointerdown = null; } };
}
