// The controls every game shares, painted as street things: enamel plates, a fingerpost, a loudspeaker, kerb stones.
// Each control has its own outline, so it is known by shape before it is known by picture.
// button(name, { size, label }) gives a <button>; strip(n), rightMark(el), wrongMark(el), finale(), padlock() below.
import { T, g, mix, dk, lt, paint, line, stroke, dab, inside, at, solid, rr, render, reseed, scab, drips, flat, box } from './brush.js';
import { OBJ, pointer, arrow, tick, taxi } from './objects.js';
import { POSE } from './people.js';
import { card } from './pictures.js';
import { word, wordW } from './lettering.js';
const K = T.black, THROW = 11, iron = mix(K, T.earth, .3);

/** A painted metal plate. d: outline path; f: face; st: 'up' | 'down' | 'off'. Drawing goes in fn(tone), tone() fades a colour when off. */
function plate(d, f, st, fn, chips = []) {
  const off = st === 'off', tone = c => off ? mix(c, mix(T.white, T.grey, .6), .74) : st === 'down' ? dk(c, .12) : c;
  if (st === 'up') { at(THROW, THROW, 1, 0, () => paint(d, K, { coat: 0 })); at(THROW / 2, THROW / 2, 1, 0, () => paint(d, K, { coat: 0 })); }
  at(st === 'down' ? THROW - 1 : 0, st === 'down' ? THROW - 1 : 0, 1, 0, () => {
    paint(d, tone(f), { dir: 76, bw: 13, coat: off ? .5 : 1 }); inside(d, () => fn(tone, off));
    inside(d, () => { for (const [x, y, w, h] of chips) scab(x, y, w, h, iron, mix(T.earth, T.red, .4)); if (off) { mouldOff(d); } });
    line(d, off ? mix(K, T.grey, .55) : K, 7, { closed: 1, even: 1 });
  });
}
const mouldOff = d => { const b = box(flat(d, true)); drips(b[0], b[2], b[1] + 2, (b[3] - b[1]) * .4, mix(T.earth, T.white, .35), 7, 8); };
const DISC = '92,6 136,14 170,44 183,92 171,138 138,170 92,182 46,170 14,138 4,92 15,46 48,15';
const disc = (r, cx = 93, cy = 94, n = 14) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
function kerbRing(on, tone, r0 = 74, r1 = 92, n = 16, cols = [K, T.white]) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.571, b = (i + 1) / n * 6.283 - 1.571, m = (a + b) / 2, P = (r, q) => [93 + Math.cos(q) * r, 94 + Math.sin(q) * r]; paint([[...P(r0, a), 1], P(r0, m), [...P(r0, b), 1], [...P(r1, b), 1], P(r1, m), [...P(r1, a), 1]], i < on ? tone(cols[i % 2]) : tone(mix(T.grey, T.white, .4)), { coat: .4, bw: 5 }); } }

export const CONTROL = {
  // white roundel in a black and white kerb rim, the fat notched arrow of a village board. The only big round thing.
  start: st => plate(DISC, T.white, st, t => { kerbRing(16, t); line(disc(74), t(K), 6, { closed: 1, even: 1 }); at(96, 94, .86, -2, () => arrow(t(T.red), { shade: [t(T.yellow), 8, 8] })); }, [[46, 164, 11, 8], [176, 60, 7, 9]]),
  // blue plate, a tin loudspeaker; `on` counts the sound strokes that are lit
  replay: (st, on = 3) => plate('8,16! 60,8 176,10! 182,60 178,178! 90,182 10,176! 5,90', T.blue, st, t => {
    solid('30,76! 58,74! 58,120! 30,118!', t(T.white), { w: 6 }); solid('58,78! 104,42! 110,96 104,154! 58,116!', t(T.yellow), { w: 6, sh: '40,104! 120,104! 120,170! 40,170!', dark: t(dk(T.yellow, .3)) }); solid('104,42 114,70 114,126 104,154 95,126 95,70', t(T.red), { w: 5, coat: 0 }); solid('38,118! 52,119! 56,150! 42,152!', t(T.white), { w: 5, coat: 0 });
    [['126,80 134,97 127,114'], ['140,64 153,96 141,130'], ['155,48 172,95 157,146']].forEach(([p], i) => stroke(p, i < on ? t(T.white) : t(dk(T.blue, .3)), 11, { dry: .12 }));
  }, [[14, 20, 12, 9], [174, 172, 12, 9]]),
  // the house itself is the plate
  home: st => plate('18,88! 6,82! 40,34 94,12! 148,34 184,80! 170,88! 172,176! 92,181 20,177!', T.yellow, st, t => {
    solid('0,86! 40,30 94,8! 150,32 190,84! 94,74', t(T.red), { w: 6, dir: 86, in: () => { for (let i = 0; i < 9; i++) line([[60 + i * 9, 20], [6 + i * 22, 84]], t(dk(T.red, .4)), 4.4); } });
    solid('70,182! 70,106! 118,104! 119,182!', t(T.blue), { w: 6.5 }); for (const x of [34, 132]) solid([[x, 106, 1], [x + 26, 106, 1], [x + 26, 134, 1], [x, 134, 1]], t(T.white), { w: 5, coat: 0 });
  }, [[24, 168, 9, 12]]),
  // a fingerpost board cut to a point; back is red and points left, next is green and points right
  back: st => plate('4,92! 54,24! 60,46! 180,42! 160,94 182,142! 58,140! 56,164!', T.red, st, t => { solid('26,92! 60,56! 60,76! 146,74! 136,93 146,112! 60,110! 62,130!', t(T.white), { w: 0 }); for (const x of [84, 116]) stroke([[x, 68], [x + 1, 118]], t(T.red), 10, { dry: .05 }); }, [[166, 50, 11, 8]]),
  next: st => plate('184,92! 134,24! 128,46! 6,42! 26,94 4,142! 130,140! 132,164!', T.green, st, t => { solid('160,92! 126,56! 126,76! 40,74! 50,93 40,112! 126,110! 124,130!', t(T.yellow), { w: 0 }); for (const x of [70, 102]) stroke([[x, 68], [x + 1, 118]], t(T.green), 10, { dry: .05 }); }, [[22, 134, 11, 8]]),
  // yellow bus-door plate with the two black stripes; the arrow comes all the way round
  again: st => plate(DISC, T.yellow, st, t => {
    stroke('128,50 98,40 64,54 48,88 58,124 92,142 126,128 140,98', t(K), 22, { dry: .03, hair: 1.6 }); solid('118,22! 162,56! 112,78!', t(K), { w: 0 });
  }, [[60, 172, 12, 7]]),
  // adults only: a small padlock on a hasp. Held, its ring fills.
  padlock: (st, on = 0) => plate('30,30! 156,26! 160,160! 28,162!', mix(T.white, T.grey, .5), st, t => { line('66,92 64,62 92,46 122,62 120,92', t(K), 13, { even: 1 }); solid('50,86! 136,84! 138,142! 92,148 50,142!', t(T.green), { w: 7, sh: '100,78! 100,156! 150,156! 150,78!' }); dab(93, 108, 8, 8, t(K)); line('93,108 93,128', t(K), 8, { even: 1 }); if (on) kerbRing(Math.round(on * 16), t, 70, 90, 16, [T.yellow, K]); }, [])
};
/** Canvas of one control in one state. px is the width; the drawing keeps a margin for its thrown shade. */
export const draw = (name, px, st = 'up', arg) => render(px, px, 200, () => CONTROL[name](st, arg), { seed: 11 + name.length * 37 });

const CSS = `.kb{position:relative;display:inline-block;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;line-height:0;vertical-align:top}
.kb canvas{position:absolute;inset:0;margin:auto}.kb .down,.kb .off{visibility:hidden}.kb:active .up,.kb.is-down .up{visibility:hidden}.kb:active .down,.kb.is-down .down{visibility:visible}
.kb:disabled{cursor:default}.kb:disabled .up,.kb:disabled .down{visibility:hidden}.kb:disabled .off{visibility:visible}
.kb:focus-visible{outline:5px dashed #211c1b;outline-offset:1px}
.kb.beckon .up{animation:kbk 1.2s steps(1) infinite}@keyframes kbk{0%,100%{transform:none}50%{transform:translate(-2px,-3px) rotate(-2deg)}}
.kmark{position:absolute;inset:0;margin:auto;pointer-events:none}.kshake{animation:ksh .36s steps(1)}@keyframes ksh{0%{transform:translateX(-7px)}25%{transform:translateX(6px)}50%{transform:translateX(-4px)}75%{transform:translateX(3px)}100%{transform:none}}
.kjump{animation:kju .4s steps(1)}@keyframes kju{0%{transform:translateY(-5px) rotate(-2deg)}35%{transform:translateY(-10px) rotate(2deg)}70%{transform:translateY(-3px)}100%{transform:none}}
@media(prefers-reduced-motion:reduce){.kb.beckon .up,.kshake,.kjump{animation:none}}`;
export function styles() { if (!document.getElementById('kit-css')) { const s = document.createElement('style'); s.id = 'kit-css'; s.textContent = CSS; document.head.append(s); } }
/** size: width of the touch area in CSS px (never under 106 for a child). art: width of the drawing inside it, if smaller. */
export function button(name, { size = 106, art = size, label = name, disabled = false } = {}) {
  styles(); const b = document.createElement('button'); b.className = 'kb k-' + name; b.type = 'button'; b.setAttribute('aria-label', label); b.style.width = b.style.height = size + 'px'; b.disabled = disabled;
  for (const st of ['up', 'down', 'off']) { const c = draw(name, art, st); c.className = st; b.append(c); }
  if (name === 'replay') { let tm; b.playing = on => { clearInterval(tm); const up = b.querySelector('.up'), set = n => up.getContext('2d').drawImage(frames[n], 0, 0), clear = n => { up.getContext('2d').clearRect(0, 0, up.width, up.height); set(n); }; const frames = b.frames || (b.frames = [0, 1, 2, 3].map(n => draw('replay', art, 'up', n))); if (!on) return clear(3); let i = 0; clear(0); tm = setInterval(() => clear(i = (i + 1) % 4), 180); }; }
  return b;
}

// ---- progress: kerb stones ----------------------------------------------------
/** n stones (3 to 8). Bare cement until a turn is won, then painted; a taxi waits at the first bare one, the house is the end. */
export function strip(n, { width = 240 } = {}) {
  styles(); const el = document.createElement('div'), h = Math.round(Math.min(58, width / n * .55 + 32)), endW = 34, sw = (width - endW) / n; let k = 0, cv, car;
  el.setAttribute('role', 'progressbar'); el.setAttribute('aria-valuemax', n); el.style.cssText = `position:relative;width:${width}px;height:${h}px`;
  const kerb = canvas => render(width, h, width, () => {
    for (let i = 0; i < n; i++) { reseed(40 + i); const x = i * sw + 1, y = h - 21, on = i < k, c = on ? (i % 2 ? T.white : T.red) : mix(T.grey, T.earth, .12), P = [[x + 1, y + rr(-.6, .6), 1], [x + sw - 1, y + rr(-.6, .6), 1], [x + sw - 1.4, h - 3, 1], [x + .6, h - 3, 1]]; paint(P, c, { dir: 4, bw: 4, coat: on ? 1.2 : .7 }); inside(P, () => { paint([[x, y - 1, 1], [x + sw, y - 1, 1], [x + sw, y + 5, 1], [x, y + 5, 1]], on ? lt(c, .35) : lt(c, .4), { coat: 0 }); if (!on) for (let j = 0; j < 4; j++) dab(rr(x, x + sw), rr(y + 7, h), 1.3, 1, dk(c, .3)); }); line(P, K, 2, { closed: 1, even: 1 }); }
    at(width - endW / 2, h - 3, (endW - 2) / 190, 0, OBJ.house);
  }, { canvas, seed: 5, surface: .6 });
  const place = () => { car.style.left = Math.min(width - endW - 34, k * sw + sw / 2 - 19) + 'px'; el.setAttribute('aria-valuenow', k); };
  cv = kerb(); cv.style.position = 'absolute'; car = render(38, 26, 66, () => at(32, 43, 1, 0, taxi), { seed: 3, surface: .5 }); car.style.cssText += `;position:absolute;bottom:20px;transition:left .5s steps(5)`; el.append(cv, car); place();
  el.fill = (m = k + 1) => { k = Math.max(0, Math.min(n, m)); kerb(cv); cv.style.position = 'absolute'; place(); return k; };
  return el;
}

// ---- answers --------------------------------------------------------------------
const mark = (s, w, fn, css = '') => { const c = render(s, s, 200, fn, { seed: w }); c.className = 'kmark'; if (css) c.style.cssText += ';' + css; return c; };
const wipe = el => el.querySelectorAll('.kmark').forEach(c => c.remove()), nudge = (el, k) => { el.classList.remove('kjump', 'kshake'); void el.offsetWidth; el.classList.add(k); };
const edged = n => { for (const [x, y] of [[4, 5], [-4, -3], [4, -4]]) at(x, y, 1, 0, () => tick(T.white, n)); tick(T.red, n); };
/** Right: the painter's three-stroke tick goes over the picture stroke by stroke and the card jumps; then a small tick
 *  stays in the corner and the picture can be seen again. still: 'big' or 'small' for a still sheet. */
export function rightMark(el, { still } = {}) {
  styles(); wipe(el); const s = Math.max(el.clientWidth, 40), small = () => mark(s * .46, 9, () => edged(3), `inset:auto -6% -6% auto`); if (still) return el.append(still === 'big' ? mark(s, 9, () => edged(3)) : small());
  let i = 1; const go = () => { wipe(el); if (i < 4) { el.append(mark(s, 9, () => edged(i))); setTimeout(go, i++ < 3 ? 90 : 650); } else el.append(small()); }; go(); nudge(el, 'kjump');
}
/** Wrong: no cross and no red. Three passes of whitewash, the way an old sign is taken out, and a short shake.
 *  The picture still shows between the strokes, so the child can see what it was. */
export function wrongMark(el, { still } = {}) {
  styles(); wipe(el); const s = Math.max(el.clientWidth, 40), F = n => mark(s, 21, () => inside([[5, 6, 1], [195, 5, 1], [194, 195, 1], [6, 194, 1]], () => ['0,44 90,34 200,30', '200,96 100,100 0,110', '0,168 90,166 200,156'].slice(0, n).forEach(p => stroke(p, mix(T.white, T.grey, .6), 44, { dry: .4, hair: 2.4, rag: .3 }))));
  if (still) return el.append(F(3)); let i = 1; const go = () => { wipe(el); el.append(F(i)); if (i++ < 3) setTimeout(go, 80); }; go(); nudge(el, 'kshake');
}

// ---- finale: a hung board ----------------------------------------------------------
/** words: up to 3 picture names won. onAgain, onNext. w: card width. Returns the element. */
export function finale({ words = [], w = 320, onAgain, onNext } = {}) {
  styles(); const h = Math.round(w * 1.32), el = document.createElement('div'), S = w / 320; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Round finished'); el.style.cssText = `position:relative;width:${w}px;height:${h}px`;
  const bg = render(w, h, 320, () => {
    const H = 320 * 1.32; for (const x of [52, 262]) line([[x, 0], [x + 2, 20], [x, 40]], K, 5, { even: 1 }); paint([[10, 26, 1], [318, 23, 1], [320, H - 1, 1], [12, H, 1]], K, { coat: 0 });
    paint([[3, 18, 1], [310, 16, 1], [311, H - 9, 1], [4, H - 8, 1]], dk(T.earth, .5), { dir: 2, bw: 6 }); const B = [[14, 29, 1], [300, 27, 1], [300, H - 20, 1], [14, H - 19, 1]]; paint(B, T.white, { dir: 3, bw: 14, coat: .7 });
    inside(B, () => { paint('14,28! 301,27! 301,196! 210,204 110,196 14,206!', T.yellow, { dir: 84, bw: 16 }); // sky of the board
      for (const [x, y, s] of [[54, 72, 1], [262, 66, 1.1], [40, 132, .7], [276, 128, .8]]) at(x, y, s, 8, () => { for (let i = 0; i < 8; i++) { const a = i * .785; line([[Math.cos(a) * 6, Math.sin(a) * 6], [Math.cos(a) * 20, Math.sin(a) * 20]], i % 2 ? T.white : T.red, 6, { t0: 1, t1: .3 }); } });
      drips(16, 298, 29, 26, mix(T.earth, T.red, .3), 14, 5); });
    line('14,206 110,197 210,204 301,196', K, 4); at(72, 22, .92, 0, POSE.cheer);
    line(B, K, 4, { closed: 1, even: 1 }); for (const [x, y] of [[22, 37], [292, 35], [292, H - 28], [22, H - 27]]) dab(x, y, 3.4, 3.4, K); scab(294, H - 40, 8, 13, iron, T.earth); scab(20, 200, 7, 9, iron, T.earth);
  }, { seed: 33 }); bg.style.position = 'absolute'; el.append(bg);
  const p = Math.round(66 * S); words.slice(0, 3).forEach((n, i) => { const c = card(n, p); c.setAttribute('role', 'img'); c.setAttribute('aria-label', n); c.style.cssText += `;position:absolute;left:${Math.round((50 + i * 77) * S)}px;top:${Math.round(218 * S)}px;transform:rotate(${[-2, 1, 3][i]}deg)`; el.append(c); });
  const s = Math.max(106, Math.round(108 * S)), y = h - s - Math.round(20 * S), a = button('again', { size: s, label: 'Play again' }), b = button('next', { size: s, label: 'Next' }); a.style.cssText += `;position:absolute;left:${Math.round(42 * S)}px;top:${y}px`; b.style.cssText += `;position:absolute;right:${Math.round(38 * S)}px;top:${y}px`; if (onAgain) a.onclick = onAgain; if (onNext) b.onclick = onNext; el.append(a, b); return el;
}
/** The grown-ups' corner: a padlock that has to be held for 1.5 s. Small on purpose: it is not for a child's thumb. */
export function padlock({ size = 52, onOpen } = {}) {
  const b = button('padlock', { size, label: 'Grown-ups: press and hold' }), up = b.querySelector('.down'), F = [0, .25, .5, .75, 1].map(v => draw('padlock', size, 'down', v)); let t, i;
  const show = n => { const c = up.getContext('2d'); c.clearRect(0, 0, up.width, up.height); c.drawImage(F[n], 0, 0); }, stop = () => { clearInterval(t); show(0); b.classList.remove('is-down'); };
  const go = () => { i = 0; clearInterval(t); b.classList.add('is-down'); t = setInterval(() => { show(++i); if (i === 4) { clearInterval(t); setTimeout(() => { stop(); onOpen?.(); }, 160); } }, 375); };
  b.addEventListener('pointerdown', go); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, stop);
  b.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) go(); }); b.addEventListener('keyup', stop); b.addEventListener('contextmenu', e => e.preventDefault()); return b;
}
/** The pointing hand as a canvas, for the demonstration that shows where to touch. turn: 0 right, -70 up and a little to the right. */
export const hand = (px = 90, turn = -70) => render(px, px, 200, () => at(100, 100, .96, turn, () => at(88, -18, 1, 0, () => pointer())), { seed: 4 });

/** A shop board: a word (or none) with a small picture beside it. text uses the lettering spelling, e.g. 'ILE/'. */
export function board(text, w, h, st = 'up', { ground = T.white, face = T.blue, shade = T.red, pic, picS = .3, picW = .3 } = {}) {
  return render(w + 6, h + 6, w + 6, () => { const d = st === 'down' ? 4 : 0, B = [[1, 2, 1], [w - 1, 0, 1], [w, h - 1, 1], [0, h, 1]]; if (!d) { at(5, 5, 1, 0, () => paint(B, K, { coat: 0 })); at(2.5, 2.5, 1, 0, () => paint(B, K, { coat: 0 })); }
    at(d, d, 1, 0, () => { paint(B, d ? dk(ground, .12) : ground, { dir: 2, bw: 6 });
      inside(B, () => { drips(2, w - 2, 0, h * .3, mix(T.earth, T.red, .35), Math.round(w / 14), 3); line([[4, h - 5], [w * .5, h - 4], [w - 6, h - 5.5]], shade, 1.8, { t1: .2 }); });
      const pw = pic ? w * (text ? picW : 1) : 0; if (pic) at(w - pw / 2 - 2, h - 7, picS, 0, pic);
      if (text) { const L = wordW(text), room = w - pw - 14, up = /[\\/]/.test(text) ? 36 : 4, dn = /\./.test(text) ? 40 : 8, s = Math.min(room / (L + 12), (h - 8) / (100 + up + dn)), x = 7 + (room - L * s) / 2; at(x, 4 + (h - 8 - (100 + up + dn) * s) / 2 + (100 + up) * s, s, 0, () => word(text, { face, shade, throw: [9, 8] })); }
      line(B, K, 3, { closed: 1, even: 1 }); for (const [x, y] of [[5, 5], [w - 5, 5]]) dab(x, y, 1.6, 1.6, K); }); }, { seed: 60 + w, surface: .7 });
}
