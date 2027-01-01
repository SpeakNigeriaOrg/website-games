// The family that acts in every class. Each action is a strip of painted pictures side by side (art/<action>-<who>.webp), shown one after another. They are painted ahead of time (paint/acts.js), so a class loads pictures only and runs on any phone.
import { file } from './files.js';
import { TALL, STRIPS, BODY } from './art/meta.js';
import { NEAR } from './art/near.js';
export const art = (name) => file(`slides/art/${name}.webp`);
// how far apart two people must be while they do something wide, in heights of the tallest
const REACH = { open: 1.2, sleep: 1.25, prostrate: 1.2, cook: 1.05, climb: .95, play: .95, sweep: .85, pack: .85, fall: 1.2, wash: .9 };
const LEFT = /^(open|cook|sweep|pack|wash|play|chat)$/; // what they work at stands on their left, so they stand a little to the right
/** gets a picture, and tries again when it does not come: a weak connection often drops one. If it is there already, ok is called at once */
export function fetchPic(src, ok, lost, priority, n = 0) { const i = new Image(); let done = false; const go = () => { if (done) return; done = true; ok?.(src); }; if (priority) i.fetchPriority = priority; i.onload = go; i.onerror = () => { if (n < 6) setTimeout(() => fetchPic(src, ok, lost, priority, n + 1), 600 * 2 ** n); else lost?.(); }; i.src = src; if (i.complete && i.naturalWidth) go(); }
/** one square picture of somebody doing something, for tiles and cards */
export const still = (act, who = 'child') => art(`one-${act}-${who}`);
const calm = matchMedia('(prefers-reduced-motion: reduce)'), WIDE = 1.64, HIGH = 1.36, SOLE = 1.3 / HIGH; // a picture, in heights of the person; where the soles are in it
/** the strip that shows an action: coming and leaving are walks */
export const strip = (act, who) => art((act === 'come' || act === 'leave' ? 'walk' : act) + '-' + who);
/** people(host, ['child', 'mum'], { gap, close }) -> { act(i, id), all(id), light(i, part), stop() } */
export function people(host, cast, { gap = 1.05, close = 1 } = {}) {
  const spread = (n) => Math.max(gap * (n > 2 ? .6 : .74), ...list.map((a) => REACH[a.id] ?? 0)); let deep = false, other = null;
  const stage = document.createElement('div'); stage.className = 'people'; host.prepend(stage); const top = Math.max(...cast.map((w) => TALL[w]));
  const list = cast.map((who) => { const e = document.createElement('div'), p = document.createElement('i'); e.className = 'person'; e.append(p); stage.append(e); return { who, e, p, id: null, n: 0, runs: [] }; });
  const fit = () => { const W = host.clientWidth, H = host.clientHeight, n = cast.length; if (!W || !H) return; deep = n > 3 && W < H * 1.25; // a big family on a tall screen: the children stand in front
    const rows = deep ? [cast.map((_, i) => i).filter((i) => TALL[cast[i]] > 1.2), cast.map((_, i) => i).filter((i) => TALL[cast[i]] <= 1.2)] : [cast.map((_, i) => i)], m = Math.max(...rows.map((r) => r.length)), apart = (deep ? .62 : spread(n)) * top;
    const u = close * Math.min(H * .93 / (top * (deep ? 1.55 : 1.2)), W / ((m - 1) * apart + top * (n > 1 ? .9 : 1.25))), ground = H - Math.max(H * .05, (H - u * top * 1.2) / (deep ? 3 : 2)), high = ground - (deep ? u * .5 : 0);
    if (other) { const who = other.who, h = TALL[who], w = (n - 1) * .5 * top + 1.5, U = close * Math.min(H * .9 / (Math.max(top, h) * 1.2), W / (w + .55)), left = (W - (w + .3) * U) / 2, y = H - Math.max(H * .06, (H - U * Math.max(top, h) * 1.2) / 2), put = (e, T, x) => Object.assign(e.style, { width: T * U * WIDE + 'px', height: T * U * HIGH + 'px', left: x - T * U * WIDE / 2 + 'px', top: y - T * U * HIGH * SOLE + 'px' }); put(other.e, h, left + .25 * U); list.forEach((a, i) => put(a.e, TALL[a.who], left + (.95 + i * .5 * top) * U)); return; }
    rows.forEach((r, k) => r.forEach((i, j) => { const a = list[i], h = TALL[a.who] * u, x = W / 2 + (j - (r.length - 1) / 2) * apart * u + (LEFT.test(a.id) ? h * .24 : /^(hungry|thirsty)$/.test(a.id) ? h * -.17 : 0), y = k || !deep ? ground : high; Object.assign(a.e.style, { width: h * WIDE + 'px', height: h * HIGH + 'px', left: x - h * WIDE / 2 + 'px', top: y - h * HIGH * SOLE + 'px', zIndex: k }); })); };
  const watch = new ResizeObserver(fit); watch.observe(host); fit(); let over = false;
  const me = { act(i, id, again = true) { const a = list[i], S = STRIPS[id === 'come' || id === 'leave' ? 'walk' : id]; if (!a || !S || (!again && a.id === id)) return; a.id = id; const going = id === 'come' || id === 'leave'; if (i === 0) { other?.stop(); other?.e.remove(); other = null; if (going) { other = performer(cast.includes('friend') ? 'mum' : 'friend'); other.e.classList.add('other'); stage.prepend(other.e); other.act(id === 'come' ? 'call' : 'wave'); } } fit(); const turn = ++a.n, [n, ms] = S, src = strip(id, a.who);
      const go = () => { if (over || turn !== a.n) return; for (const r of a.runs) r.cancel(); a.runs = []; a.p.style.backgroundImage = `url("${src}")`; a.p.style.backgroundSize = n * 100 + '% 100%'; a.p.style.backgroundPosition = '0 0'; a.e.dataset.act = id; if (calm.matches || n < 2) return;
        a.runs.push(film(a.p, n, ms, i * ms * .37));
        if (id === 'come' || id === 'leave') { const away = id === 'leave', turned = away ? ' scaleX(-1)' : '', near = 'translateX(0)' + turned, far = 'translateX(62%)' + turned, [from, to] = away ? [near, far] : [far, near]; // to somebody who calls, or away from somebody who waves
          a.runs.push(a.e.animate([{ transform: from, opacity: 1 }, { transform: from, opacity: 1, offset: .1 }, { transform: to, opacity: 1, offset: .78 }, { transform: to, opacity: 1, offset: .95 }, { transform: to, opacity: 0 }], { duration: 4200, iterations: Infinity })); } };
      fetchPic(src, go); },
    /** a ring around a part of the body */ light(i, part) { for (const a of list) a.e.querySelector('b')?.remove(); const at = BODY[part], a = list[i]; if (!at || !a) return; const [x, y, r] = at, b = document.createElement('b'); b.style.cssText = `left:${(.5 + (x - .5) / WIDE) * 100}%;top:${(.15 + y * 1.2) / HIGH * 100}%;width:${r * 2.4 / WIDE * 120}%`; a.e.append(b); },
    all(id) { list.forEach((_, i) => me.act(i, id)); }, stop() { if (over) return; over = true; other?.stop(); watch.disconnect(); for (const a of list) for (const r of a.runs) r.cancel(); stage.remove(); } };
  return me;
}
/** A strip of n pictures, each ms long, over and over. A timer changes the picture a few times a second and the page rests in between; a browser's own animation of the same thing makes it work at every one of 60 frames a second.
 *  It ends when cancel() is called or when e is taken off the page. from: how far into the strip it begins, in ms */
export function film(e, n, ms, from = 0) { let k = Math.floor(from / ms) % n, was = false, idle = 0, t = 0; const show = () => { e.style.backgroundPosition = (n > 1 ? k * 100 / (n - 1) : 0) + '% 0'; }, step = () => { if (e.isConnected) was = true; else if (was || ++idle > 200) return; if (++k >= n) k = 0; if (was) show(); t = setTimeout(step, ms); };
  show(); if (n > 1) t = setTimeout(step, ms - from % ms); return { cancel() { clearTimeout(t); } }; }
/** one person alone, as big as the box they are put in: { e, act(id), stop() } */
export function performer(who) { const e = document.createElement('div'), p = document.createElement('i'); e.className = 'person alone'; e.append(p); let run = null, n = 0; return { e, who, act(id) { const S = STRIPS[id]; if (!S) return; const turn = ++n, src = strip(id, who); const go = () => { if (turn !== n) return; run?.cancel(); run = null; p.style.backgroundImage = `url("${src}")`; p.style.backgroundSize = S[0] * 100 + '% 100%'; if (calm.matches || S[0] < 2) return; run = film(p, S[0], S[1]); }; fetchPic(src, go); }, stop() { n++; run?.cancel(); } }; }

/** a child whose hand goes to a part of the body, and then the picture comes closer until the part is easy to see */
export function handOn(host, part) { const at = NEAR[part]; if (!at) return null; const box = document.createElement('div'), who = document.createElement('div'), far = document.createElement('i'), near = document.createElement('i'), [x, y, w, h] = at; box.className = 'handon'; who.className = 'person'; near.className = 'near'; who.append(far, near); box.append(who); host.append(box);
  const url = (n) => `url("${art(n)}")`, timers = []; let close = calm.matches; far.style.cssText = `background-image:${url('on-' + part)};background-size:300% 100%`; near.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;background-image:${url('near-' + part)};background-size:200% 100%`;
  const frame = (n) => { far.style.backgroundPosition = n * 50 + '% 0'; }, fit = () => { const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return; const u = Math.min(H * .92 / 1.16, W / .8), pw = u * WIDE, ph = u * HIGH, z = close ? Math.max(1, Math.min(W, H) * 1.02 / (w * pw)) : 1; // the whole child first; then the close-up fills the smaller side
    Object.assign(who.style, { width: pw + 'px', height: ph + 'px', left: (W - pw) / 2 + 'px', top: H * .97 - ph * SOLE + 'px', transform: close ? `translate(${W / 2 - (W - pw) / 2 - (x + w / 2) * pw * z}px, ${H / 2 - (H * .97 - ph * SOLE) - (y + h / 2) * ph * z}px) scale(${z})` : 'none' }); };
  const watch = new ResizeObserver(fit); watch.observe(host); frame(close ? 2 : 0); fit(); box.classList.toggle('close', close); if (!close) { const after = (ms, f) => timers.push(setTimeout(f, ms)); after(350, () => frame(1)); after(600, () => frame(2)); after(1300, () => { close = true; box.classList.add('close'); fit(); }); }
  return { stop() { timers.forEach(clearTimeout); watch.disconnect(); box.remove(); } }; }
