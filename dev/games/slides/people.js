// The family that acts in every class. Each action is a strip of painted pictures side by side (art/<action>-<who>.webp), shown one after another. They are painted ahead of time (paint/acts.js), so a class loads pictures only and runs on any phone.
import { TALL, STRIPS, BODY } from './art/meta.js';
export const art = (name) => new URL(`./art/${name}.webp`, import.meta.url).href;
// how far apart two people must be while they do something wide, in heights of the tallest
const REACH = { open: 1.2, sleep: 1.25, prostrate: 1.2, cook: 1.05, climb: .95, play: .95, sweep: .85, pack: .85, fall: 1.2, come: 1, leave: 1, wash: .9 };
const LEFT = /^(open|cook|sweep|pack|wash|play)$/; // what they work at stands on their left, so they stand a little to the right
/** one square picture of somebody doing something, for tiles and cards */
export const still = (act, who = 'child') => art(`one-${act}-${who}`);
const calm = matchMedia('(prefers-reduced-motion: reduce)'), WIDE = 1.64, HIGH = 1.36, SOLE = 1.3 / HIGH; // a picture, in heights of the person; where the soles are in it
/** the strip that shows an action: coming and leaving are walks */
export const strip = (act, who) => art((act === 'come' || act === 'leave' ? 'walk' : act) + '-' + who);
/** people(host, ['child', 'mum'], { gap, close }) -> { act(i, id), all(id), light(i, part), stop() } */
export function people(host, cast, { gap = 1.05, close = 1 } = {}) {
  const spread = (n) => Math.max(gap * (n > 2 ? .6 : .74), ...list.map((a) => REACH[a.id] ?? 0)); let deep = false;
  const stage = document.createElement('div'); stage.className = 'people'; host.prepend(stage); const top = Math.max(...cast.map((w) => TALL[w]));
  const list = cast.map((who) => { const e = document.createElement('div'), p = document.createElement('i'); e.className = 'person'; e.append(p); stage.append(e); return { who, e, p, id: null, n: 0, runs: [] }; });
  const fit = () => { const W = host.clientWidth, H = host.clientHeight, n = cast.length; if (!W || !H) return; deep = n > 3 && W < H * 1.25; // a big family on a tall screen: the children stand in front
    const rows = deep ? [cast.map((_, i) => i).filter((i) => TALL[cast[i]] > 1.2), cast.map((_, i) => i).filter((i) => TALL[cast[i]] <= 1.2)] : [cast.map((_, i) => i)], m = Math.max(...rows.map((r) => r.length)), apart = (deep ? .62 : spread(n)) * top;
    const u = close * Math.min(H * .93 / (top * (deep ? 1.55 : 1.2)), W / ((m - 1) * apart + top * (n > 1 ? .9 : 1.25))), ground = H - Math.max(H * .05, (H - u * top * 1.2) / (deep ? 3 : 2)), high = ground - (deep ? u * .5 : 0);
    rows.forEach((r, k) => r.forEach((i, j) => { const a = list[i], h = TALL[a.who] * u, x = W / 2 + (j - (r.length - 1) / 2) * apart * u + (LEFT.test(a.id) ? h * .24 : 0), y = k || !deep ? ground : high; Object.assign(a.e.style, { width: h * WIDE + 'px', height: h * HIGH + 'px', left: x - h * WIDE / 2 + 'px', top: y - h * HIGH * SOLE + 'px', zIndex: k }); })); };
  const watch = new ResizeObserver(fit); watch.observe(host); fit(); let over = false;
  const me = { act(i, id, again = true) { const a = list[i], S = STRIPS[id === 'come' || id === 'leave' ? 'walk' : id]; if (!a || !S || (!again && a.id === id)) return; a.id = id; fit(); const turn = ++a.n, [n, ms] = S, img = new Image(), src = strip(id, a.who);
      const go = () => { if (over || turn !== a.n) return; for (const r of a.runs) r.cancel(); a.runs = []; a.p.style.backgroundImage = `url("${src}")`; a.p.style.backgroundSize = n * 100 + '% 100%'; a.p.style.backgroundPosition = '0 0'; a.e.dataset.act = id; const at = (k) => (n > 1 ? k * 100 / (n - 1) : 0) + '% 0'; if (calm.matches || n < 2) return;
        a.runs.push(a.p.animate([...Array(n).keys(), n - 1].map((k, j) => ({ backgroundPosition: at(k), offset: j / n, easing: 'steps(1, end)' })), { duration: n * ms, iterations: Infinity, delay: -i * ms * .37 }));
        if (id === 'come') a.runs.push(a.e.animate([{ transform: 'translateX(75%)', opacity: 0 }, { transform: 'translateX(62%)', opacity: 1, offset: .1 }, { transform: 'none', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }], { duration: 4200, iterations: Infinity }));
        if (id === 'leave') a.runs.push(a.e.animate([{ transform: 'scaleX(-1)', opacity: 1 }, { transform: 'scaleX(-1)', opacity: 1, offset: .12 }, { transform: 'translateX(62%) scaleX(-1)', opacity: 1, offset: .82 }, { transform: 'translateX(75%) scaleX(-1)', opacity: 0, offset: .92 }, { transform: 'translateX(75%) scaleX(-1)', opacity: 0 }], { duration: 4200, iterations: Infinity })); };
      img.onload = go; img.onerror = go; img.src = src; if (img.complete) go(); },
    /** a ring around a part of the body */ light(i, part) { for (const a of list) a.e.querySelector('b')?.remove(); const at = BODY[part], a = list[i]; if (!at || !a) return; const [x, y, r] = at, b = document.createElement('b'); b.style.cssText = `left:${(.5 + (x - .5) / WIDE) * 100}%;top:${(.15 + y * 1.2) / HIGH * 100}%;width:${r * 2.4 / WIDE * 120}%`; a.e.append(b); },
    all(id) { list.forEach((_, i) => me.act(i, id)); }, stop() { if (over) return; over = true; watch.disconnect(); for (const a of list) for (const r of a.runs) r.cancel(); stage.remove(); } };
  return me;
}
