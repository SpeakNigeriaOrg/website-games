// The room you are in: its walls, the family's part on its block in the middle, the family round it, and through each door a glimpse of the next room.
// Knows nothing about what words mean or how they are made: it is told what to stand where. Only one room exists at a time; the last one is thrown away.
// Keys: 'b:<id>' a part on its block, 'm:<id>' a thing of the family, 'd:<id>' a door.
import { THREE, Build, face, box, gl, gd, board, material, texture } from './kit.js';
import { reducedMotion } from '../engine/engine.js';
const H = 2.3, LIMIT = 1.02, DOOR = .74, HIGH = 1.46, DEEP = .95; // wall height, how far the stage turns either side, a door, the depth of a glimpse (m, radians)
const canvas = document.getElementById('c'), t0 = performance.now(), sheet = paintSheet(), one = material(texture(sheet.canvas), false), two = material(one.map, true), unseen = new THREE.MeshBasicMaterial({ visible: false });
const R3 = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); R3.outputColorSpace = 'srgb-linear'; // colours go to the screen exactly as mixed
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .3, 60);
export const WALLS = []; // the wall colours, by number: handed over with the house (palette.mjs makes them)
export const clothOf = (i) => CLOTH[CLOTH_CELLS[i].name];
const ground = (i) => mix(lt(WALLS[i], .35), T.black, .14);

// ---- pictures
const pics = new Map(), KEPT = 60; // pictures kept at hand, the last ones used: open ones take a megabyte each, and the house has over a hundred
/** A kit picture, or null when it does not come. */
export const picture = (url) => { const had = pics.get(url); if (had) { pics.delete(url); pics.set(url, had); } else pics.set(url, new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => { pics.delete(url); res(null); }; i.crossOrigin = 'anonymous'; i.src = url; setTimeout(() => res(null), 6000); })); if (pics.size > KEPT) pics.delete(pics.keys().next().value); return pics.get(url); };
// What stands for a word, painted by hand; every other picture is the kit's own, on a card. w: metres across
const PAINT = { ero_amohunmaworan_television: { tv: 1, cell: 'tvon', w: .7 }, amohunmaworan_television: { cell: 'tvon', w: .5 }, ero_asoromagbesi_radio: { cell: 'radio', w: .62 }, asoromagbesi_radio: { cell: 'radio', w: .46 }, ero_machine: { cell: 'mill', w: .5, gear: 1 }, aworan_picture: { cell: 'photo', w: .58 }, 'ile-iwe_school': { cell: 'school', w: .7, model: T.blue }, ile_idana_kitchen: { cell: 'kitchen', w: .7, model: T.earth }, ile_home: { cell: 'house', w: .5, model: T.red }, iwe_book: { cell: 'book', w: .5 },
  ketekete_abila_zebra: { cell: 'zebra', w: .72 }, ketekete_donkey: { cell: 'donkey', w: .54 }, omo_ologbo_kitten: { cell: 'kitten', w: .56 }, omo_ehoro_baby_bunny: { cell: 'bunny', w: .54 }, ehoro_rabbit: { cell: 'rabbit', w: .44 }, abila_striped: { cell: 'stripes', w: .42 }, oko_ayokele_car: { cell: 'car', w: .76 }, oko_panapana_firetruck: { cell: 'truck', w: .82 }, ounje_food: { cell: 'meal', w: .62 }, ijapa_inu_omi_aquatic_turtle: { cell: 'tank', w: .7, turtle: 1 }, irori_pillow: { cell: 'pillow', w: .62 }, ina_fire: { cell: 'flame', w: .4 }, omi_water: { cell: 'jug', w: .46 },
  aburo_baba_okunrin_younger_paternal_uncle: { cell: 'man', w: .47, who: 1 }, egbon_baba_okunrin_older_paternal_uncle: { cell: 'man2', w: .4, who: 1 }, egbon_iya_okunrin_older_maternal_uncle: { cell: 'man2', w: .4, who: 1 }, aburo_baba_obinrin_younger_paternal_aunt: { cell: 'woman', w: .47, who: 1 }, aburo_iya_obinrin_younger_maternal_aunt: { cell: 'woman', w: .47, who: 1 }, aburo_lokunrin_younger_brother: { cell: 'boy', w: .42, who: 1 }, okunrin_man: { cell: 'man', w: .3 }, baba_father: { cell: 'man', w: .3 }, obinrin_woman: { cell: 'woman', w: .32 }, iya_mother: { cell: 'woman', w: .32 }, omo_child: { cell: 'boy', w: .3 } };
const shows = (n) => (PAINT[n.id] ? PAINT[n.id] : n.pic ? { card: 1 } : null);

// ---- this room's own sheet: its letters and the kit pictures it needs
const FONT = '700 100px Andika';
/** Letters as large as fit the box, set by what they really cover, so that no mark above or dot below is cut. */
function letters(c, text, x, y, w, h, col, max = 1e3) { c.font = FONT; const m = c.measureText(text), up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent, k = Math.min(w / m.width, h / (up + down), max / 100); c.save(); c.translate(x + w / 2, y + h / 2); c.scale(k, k); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(text, 0, (up - down) / 2); c.restore(); }
function lines(c, text, x, y, w, h, col) { // small English, one or two lines
  c.font = FONT; const words = text.split(' '); let best = [text]; if (words.length > 2) { let d = 1e9; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(c.measureText(a).width, c.measureText(b).width); if (m < d) { d = m; if (m < c.measureText(text).width * .72 && c.measureText(text).width > w * 2.2) best = [a, b]; } } }
  best.forEach((l, i) => letters(c, l, x, y + h * i / best.length, w, h / best.length * .92, col, h * .62));
}
const DASH = (c, x, y, w, h, col) => { c.save(); c.strokeStyle = col; c.lineWidth = 7; c.setLineDash([20, 13]); c.strokeRect(x, y, w, h); c.restore(); };
const edge_ = (w, h, k = 4) => line(rect(2, 2, w - 4, h - 4), T.black, k, { closed: 1, even: 1 });
const TINS = [T.red, T.blue, T.green, mix(T.earth, T.black, .3)];
const DRAW = {
  // a part's block: painted, or bare paper with a cut-out edge when it is never said on its own
  block: (n, col) => ({ w: 380, h: 176, fn: (c) => { if (n.bound) { R(0, 0, 380, 176, T.white, { dir: 4, coat: .3 }); DASH(c, 12, 12, 356, 152, T.black); letters(c, n.d, 30, 24, 320, 128, T.black, 120); } else { R(0, 0, 380, 176, col, { dir: 4 }); edge_(380, 176, 6); letters(c, n.d, 24, 18, 332, 140, '#fffaf0', 120); } } }),
  sign: (n) => ({ w: 300, h: 92, fn: (c) => { R(0, 0, 300, 92, n.bound ? lt(T.grey, .7) : '#fffaf0', { dir: 3, coat: .25 }); if (n.bound) DASH(c, 7, 7, 286, 78, T.black); else edge_(300, 92, 5); letters(c, n.d, 16, 9, 268, 74, T.black, 66); } }),
  card: (n, img) => ({ w: 250, h: 250, fn: (c) => { R(0, 0, 250, 250, '#fffaf0', { dir: 88, coat: .2 }); const s = Math.min(img.naturalWidth, img.naturalHeight); c.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 13, 13, 224, 224); line(rect(13, 13, 224, 224), T.black, 3, { closed: 1, even: 1 }); edge_(250, 250, 5); } }),
  word: (n, img, room) => ({ w: 300, h: 190, fn: (c) => { R(0, 0, 300, 190, '#fffaf0', { dir: 3, coat: .25 }); pat(CLOTH_CELLS[room.cloth].name, .9)([0, 0, 300, 34]); line([[0, 35], [300, 35]], T.black, 3, { even: 1 }); edge_(300, 190, 5); letters(c, n.d, 20, 46, 260, 130, T.black, 84); } }),
  plate: (n) => ({ w: 380, h: 95, fn: (c) => { R(0, 0, 380, 95, '#fffaf0', { dir: 3, coat: .15 }); edge_(380, 95, 4); if (n.bound) { lines(c, n.gloss, 14, 5, 352, 46, T.black); c.fillStyle = lt(T.yellow, .35); c.fillRect(6, 54, 368, 36); letters(c, 'not said on its own', 14, 56, 352, 31, T.black, 34); } else lines(c, n.gloss, 14, 7, 352, 80, T.black); } }),
};
function pack(items) {
  const AW = 2048, L = Object.entries(items).sort((a, b) => b[1].h - a[1].h); let AH = 512, spots = null, k = 1.25;
  for (; !spots; k -= .05) { if (AH === 512 && k < 1) { AH = 1024; k = 1.25; } // a small room needs only half a sheet
    const s = []; let x = 0, y = 0, row = 0, ok = true; for (const [n, o] of L) { const w = Math.ceil(o.w * k) + 6, h = Math.ceil(o.h * k) + 6; if (x + w > AW) { x = 0; y += row; row = 0; } if (y + h > AH) { ok = false; break; } s.push([n, o, x, y]); x += w; row = Math.max(row, h); } if (ok) { spots = s; break; } }
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const c = cv.getContext('2d'), cells = {}; use(c);
  spots.forEach(([n, o, x, y], i) => { reseed(91 + i * 17); cache.clear(); c.save(); c.beginPath(); c.rect(x + 1, y + 1, o.w * k + 4, o.h * k + 4); c.clip(); c.translate(x + 3, y + 3); c.scale(k, k); o.fn(c); c.restore(); cells[n] = { u0: (x + 4) / AW, v0: 1 - (y + 4) / AH, u1: (x + 2 + o.w * k) / AW, v1: 1 - (y + 2 + o.h * k) / AH, w: o.w, h: o.h }; });
  return { canvas: cv, cells };
}

// ---- building a room
let now = null; // { group, S, parts: Map key -> { key, g, w, h, flat, n: normal }, hits, turners, plates, spec }
/** A flat piece anywhere against a wall: corners as [along, up, out]. */
const slab = (f, b, a, B, c, d, cell, tint, o) => b.q(f.at(...a), f.at(...B), f.at(...c), f.at(...d), cell, tint, { t: f.t, ...o });
function wall(b, a, f, W, doors, room, hits) {
  const col = WALLS[room.wall], n = doors.length, pitch = n ? W / n : 0, mid = (i) => W * (i + .5) / n, cuts = []; let u = 0;
  doors.forEach((d, i) => { const x = mid(i) - DOOR / 2; f.wall(u, 0, x - u, HIGH, col); cuts.push([u, x]); f.wall(x, HIGH, DOOR, H - HIGH, col, { tile: .8 }); u = x + DOOR; }); f.wall(u, 0, W - u, HIGH, col); cuts.push([u, W]);
  for (const [p, q] of cuts) { f.wall(p, HIGH, q - p, H - HIGH, col); f.put('solid', p, 0, q - p, .1, { tint: T.white, d: .012 }); f.ln(p, .1, q, .1, .016); f.ln(p, 0, q, 0, .024); }
  const C = CELLS['cloth' + room.cloth], fh = .4, m = Math.max(1, Math.round(W / (fh * C.w / C.h))); for (let i = 0; i < m; i++) f.put('cloth' + room.cloth, W * i / m, H - fh, W / m, fh, { d: .012 }); f.ln(0, H - fh, W, H - fh, .03); f.ln(0, H, W, H, .05); f.ln(0, 0, 0, H, .025); f.ln(W, 0, W, H, .025);
  doors.forEach((d, i) => {
    const c = mid(i), w = Math.min(1.2, pitch - .03) / 2, x = c - DOOR / 2, there = WALLS[d.room.wall];
    slab(f, b, [c - w, 0, -DEEP], [c + w, 0, -DEEP], [c + w, HIGH + .1, -DEEP], [c - w, HIGH + .1, -DEEP], 'plaster', there); const cc = CELLS['cloth' + d.room.cloth], k = Math.max(1, Math.round(w * 2 / (.34 * cc.w / cc.h))); for (let j = 0; j < k; j++) slab(f, b, [c - w + 2 * w * j / k, 1.0, -DEEP + .01], [c - w + 2 * w * (j + 1) / k, 1.0, -DEEP + .01], [c - w + 2 * w * (j + 1) / k, 1.34, -DEEP + .01], [c - w + 2 * w * j / k, 1.34, -DEEP + .01], 'cloth' + d.room.cloth, '#ffffff');
    slab(f, b, [c - w, 0, 0], [c - w, 0, -DEEP], [c - w, HIGH + .1, -DEEP], [c - w, HIGH + .1, 0], 'plaster', there, { t: f.t + .07 }); slab(f, b, [c + w, 0, -DEEP], [c + w, 0, 0], [c + w, HIGH + .1, 0], [c + w, HIGH + .1, -DEEP], 'plaster', there, { t: f.t + .12 }); slab(f, b, [c - w, 0, .02], [c + w, 0, .02], [c + w, 0, -DEEP], [c - w, 0, -DEEP], 'floor', '#ffffff', { t: .05 });
    // the next room's own block, and one of its things behind it
    if (d.glimpse) { const [cells, name, gw] = d.glimpse, K = cells[name], gh = Math.min(.62, gw * K.h / K.w), hw = gh * K.w / K.h / 2, B = cells === CELLS ? b : a; slab(f, B, [c - hw, .3, -.72], [c + hw, .3, -.72], [c + hw, .3 + gh, -.72], [c - hw, .3 + gh, -.72], name, '#ffffff', { t: 0 }); }
    slab(f, a, [c - .33, 0, -.42], [c + .33, 0, -.42], [c + .33, .3, -.42], [c - .33, .3, -.42], 'k:' + d.id, '#ffffff', { t: 0 }); slab(f, b, [c - .33, .3, -.42], [c + .33, .3, -.42], [c + .33, .3, -.7], [c - .33, .3, -.7], 'plaster', lt(d.tin, .2));
    for (const r of [[x - .07, 0, .07, HIGH + .02], [x + DOOR, 0, .07, HIGH + .02], [x - .1, HIGH, DOOR + .2, .08]]) { f.put('solid', ...r, { tint: T.white, d: .03 }); f.frame(...r, .013, T.black, .036); }
    // its board: flat over a door that faces us; over a door in a side wall it stands out at a slant, so that it can be read before the stage is turned
    const sw = Math.min(f.n[2] || n < 3 ? .96 : .74, pitch - .06), y0 = HIGH + .06, y1 = y0 + sw * 92 / 300, lean = f.n[2] ? 0 : sw * .72, hx = f.n[2] ? sw / 2 : sw * .35, near = f.n[0] > 0 ? [.04, .04 + lean] : [.04 + lean, .04], [dl, dr] = f.n[2] ? [.06, .06] : near;
    a.q(f.at(c - hx, y0, dl), f.at(c + hx, y0, dr), f.at(c + hx, y1, dr), f.at(c - hx, y1, dl), 's:' + d.id, '#ffffff', { t: 0 });
    const h = new Build(); h.q(f.at(x, 0, .03), f.at(x + DOOR, 0, .03), f.at(x + DOOR, HIGH + .4, .03), f.at(x, HIGH + .4, .03), 'solid'); const m_ = h.mesh(unseen); hits.push({ key: 'd:' + d.id, m: m_, at: f.at(c, (y0 + y1) / 2, (dl + dr) / 2 + .02), mid: f.at(c, .75, 0), w: sw, side: f.n });
  });
}
/** Stands a room up. spec: { id, wall, cloth, blocks, members, doors } with each entry { id, d, bound, gloss, pic }, a door also { room, glimpse: entry } */
async function build(spec) {
  const list = [...spec.blocks, ...spec.members, ...spec.doors.map((d) => d.show).filter(Boolean)].filter((n) => n.pic && !PAINT[n.id]), img = new Map(await Promise.all(list.map(async (n) => [n.id, await picture(n.pic)]))); await document.fonts.load(FONT, 'ẹ́');
  const items = {}, tin = (i) => TINS[i % TINS.length], seen = (n) => (PAINT[n.id] ? 'paint' : img.get(n.id) ? 'card' : null);
  spec.blocks.forEach((n, i) => { n.tin = n.bound ? T.white : tin(i + spec.wall); items['k:' + n.id] = DRAW.block(n, n.tin); items['e:' + n.id] = DRAW.plate(n); if (seen(n) === 'card') items['p:' + n.id] = DRAW.card(n, img.get(n.id)); });
  for (const n of spec.members) if (seen(n) !== 'paint') items['p:' + n.id] = seen(n) ? DRAW.card(n, img.get(n.id)) : DRAW.word(n, null, spec);
  spec.doors.forEach((d, i) => { d.tin = d.bound ? T.white : tin(i); items['s:' + d.id] = DRAW.sign(d); items['k:' + d.id] = DRAW.block(d, d.tin); const s = d.show; if (s && seen(s) === 'card') items['p:' + s.id] ??= DRAW.card(s, img.get(s.id)); });
  const { canvas: cv, cells } = pack(items), t1 = material(texture(cv), false), t2 = material(t1.map, true);
  for (const d of spec.doors) { const s = d.show, k = s && seen(s); d.glimpse = k === 'paint' ? [CELLS, PAINT[s.id].cell, .6] : k ? [cells, 'p:' + s.id, .56] : null; }
  const nb = spec.blocks.length, nm = spec.members.length, nd = spec.doors.length, S = nd > 8 ? 2.05 : nd > 5 || nm > 5 ? 1.85 : nd > 2 || nb > 2 || nm > 3 ? 1.65 : 1.45;
  const sides = nd <= 3 ? 0 : nd <= 6 ? 1 : nd <= 8 ? 2 : Math.ceil((nd - 4) / 2), on = [nd - 2 * sides, sides, sides]; // most doors stand where they can be read at once
  const group = new THREE.Group(), b = new Build(), r = { group, S, spec, parts: new Map(), hits: [], turners: [], plates: [], own: [t1, t2, t1.map] }, W = 2 * S;
  box(b, -S - .06, S + .06, -.16, -.004, -S, S + .06, mix(T.earth, T.black, .25), { line: .03 }); const nf = Math.round(W / .95); for (let i = 0; i < nf; i++) for (let j = 0; j < nf; j++) gd(b, 'floor', -S + W * (i + .5) / nf, -S + W * (j + .5) / nf, W / nf, W / nf, '#ffffff', 0);
  // flats in the colour of the sky, so that nothing behind a door is seen from outside, past the end of its wall or over the top; each goes and comes with that wall
  const bg = lt(WALLS[spec.wall], .55), far = S + DEEP + .1, cap = (q, m, n) => q.q([m[0], -.2, m[1]], [n[0], -.2, n[1]], [n[0], H - .02, n[1]], [m[0], H - .02, m[1]], 'solid', bg), lid = (q, x0, x1, z0, z1) => gd(q, 'solid', (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, bg, H - .02), LIDS = { z: [-S, S, -far, -S - .03], l: [-far, -S - .03, -far, S], r: [S + .03, far, -far, S] }, CAPS = { z: [[[-S - .001, -far], [-S - .001, -S - .02]], [[S + .001, -S - .02], [S + .001, -far]]], l: [[[-far, S + .001], [-S - .07, S + .001]]], r: [[[S + .07, S + .001], [far, S + .001]]] };
  const D = spec.doors, L = D.slice(on[0], on[0] + on[1]), Rr = D.slice(on[0] + on[1]); r.walls = [[-S, -S, 'z', D.slice(0, on[0])], [-S, S, 'l', L], [S, -S, 'r', Rr]].map(([x, z, dir, doors]) => { const wb = new Build(), wa = new Build(cells), f = face(wb, x, 0, z, dir), from = r.hits.length; wall(wb, wa, f, W, doors, spec, r.hits); for (const c of CAPS[dir]) cap(wb, ...c); lid(wb, ...LIDS[dir]); const m = [wb.mesh(one)]; if (doors.length) m.push(wa.mesh(t1)); group.add(...m); return { n: f.n, m, hits: r.hits.slice(from) }; });
  // the rug the part stands on
  const bw = nb > 2 ? .84 : .94, gap = bw + .07, tot = gap * nb - .07, bz = S * .42, C = CELLS['cloth' + spec.cloth], rw = Math.min(W - .5, Math.max(1.7, tot + .55)), rd = 1.02, nx = Math.max(1, Math.round(rw / (.62 * C.w / C.h))), sh = mix(ground(spec.wall), T.black, .3);
  for (let i = 0; i < nx; i++) for (let j = 0; j < 2; j++) gd(b, 'cloth' + spec.cloth, -rw / 2 + rw * (i + .5) / nx, bz - rd / 4 + j * rd / 2, rw / nx, rd / 2, '#ffffff', .006); for (const z of [bz - rd / 2, bz + rd / 2]) gl(b, -rw / 2, z, rw / 2, z, .035, T.black, 'line', .01); for (const x of [-rw / 2, rw / 2]) gl(b, x, bz - rd / 2, x, bz + rd / 2, .035, T.black, 'line', .01);
  const shell = b.mesh(one); group.add(shell); r.solid = [shell];
  const stand = (key, x, z, w, h, meshes, o = {}) => { const g = new THREE.Group(); g.position.set(x, o.y ?? 0, z); g.add(...meshes); group.add(g); const p = { key, g, w, h, flat: o.flat, y0: o.y ?? 0, cy: o.cy ?? h / 2 }; for (const m of meshes) { m.userData.key = key; r.hits.push({ key, m, thing: p }); } r.parts.set(key, p); if (o.flat) r.turners.push(g); return p; };
  const B0 = (fn, mat = one, cs) => { const q = new Build(cs); fn(q); return q.mesh(mat); };
  const face_ = (n, w) => { const p = PAINT[n.id]; if (p) { const s = w ? Math.min(w, p.w) : p.w; if (p.model) { const K = CELLS[p.cell], h = s * K.h / K.w; return [s, h, [B0((q) => { box(q, -s / 2, s / 2, 0, h, -.26, 0, T.white, { line: .014, top: p.model }); face(q, -s / 2, 0, 0, 'z').put(p.cell, 0, 0, s, h, { t: 0, d: .008 }).frame(0, 0, s, h, .014); })]]; } const m = [board(p.cell, s, two)], h = m[0].userData.h; if (p.gear) { const e = board('gear', s * .42, two); e.position.set(s * .3, h * .1, .012); m.push(e); } if (p.turtle) { const e = board('turtle', s * .42, two); e.position.set(-s * .12, h * .28, .012); m.push(e); } if (p.tv) return [s, h, [B0((q) => { box(q, -s / 2, s / 2, 0, h, -.08, 0, T.black, { line: .012 }); face(q, -s / 2, 0, 0, 'z').put('tvon', 0, 0, s, h, { t: 0, d: .008 }); })]]; return [s, h, m]; }
    if (!cells['p:' + n.id]) return null; const K = cells['p:' + n.id], s = w ?? (K.h > 220 ? .6 : .68), m = board('p:' + n.id, s, t2, { cells }); return [s, m.userData.h, [m]]; };
  spec.blocks.forEach((n, i) => {
    const x = -tot / 2 + bw / 2 + i * gap, bh = bw * 176 / 380, y = .24, col = n.bound ? mix(T.white, T.earth, .35) : n.tin; const base = B0((q) => { box(q, -bw / 2 - .02, bw / 2 + .02, 0, y, -.2, .24, mix(T.earth, T.yellow, .2), { cell: 'plank', line: .016 }); }); base.position.set(x, 0, bz); group.add(base); r.solid.push(base);
    const pl = B0((q) => face(q, -bw / 2, 0, .24, 'z').put('e:' + n.id, .01, .005, bw - .02, y - .01, { t: 0, d: .02 }), t1, cells); pl.position.set(x, 0, bz); group.add(pl); r.plates.push(pl);
    const body = B0((q) => { box(q, -bw / 2, bw / 2, 0, bh, -.17, .17, col, { line: .016 }); }), front = B0((q) => { face(q, -bw / 2, 0, .17, 'z').put('k:' + n.id, 0, 0, bw, bh, { t: 0, d: .012 }); q.q([-bw / 2, bh + .012, .17], [bw / 2, bh + .012, .17], [bw / 2, bh + .012, .17], [-bw / 2, bh + .012, .17], 'k:' + n.id); }, t1, cells), top = seen(n) ? face_(n, seen(n) === 'card' ? .36 : .34 * (PAINT[n.id].w / .42)) : null; let hh = bh; const meshes = [body, front];
    if (top) { const g = new THREE.Group(); g.position.set(0, bh + .005, -.03); hh += Math.min(.42, top[1]); const k = Math.min(1, .42 / top[1]); for (const m of top[2]) { m.scale.multiplyScalar(k); m.position.multiplyScalar(k); } g.add(...top[2]); const p = stand('b:' + n.id, x, bz, bw, hh, meshes, { y, cy: bh / 2 }); p.g.add(g); r.turners.push(g); for (const m of top[2]) r.hits.push({ key: 'b:' + n.id, m, thing: p }); } else stand('b:' + n.id, x, bz, bw, hh, meshes, { y, cy: bh / 2 });
  });
  // the family, on a bow behind and beside the block; between two doors rather than in front of one where that can be
  // A family too big for one bow stands in two, the one behind on taller boxes, so that every name can be read
  const back = nm > 8 ? Math.ceil(nm * .56) : nm; spec.members.forEach((n, i) => {
    const rear = i < back, k = rear ? i : i - back, of = rear ? back : nm - back, rad = S * (nm === back ? .74 : rear ? .8 : .5), span = of > 1 ? Math.min(rear ? 200 : 170, 74 * (of - 1)) : 0, A = (of > 1 ? -span / 2 + span * k / (of - 1) : -42) * Math.PI / 180, x = Math.sin(A) * rad * 1.02, z = -Math.cos(A) * rad * .92 + .06, [w, h, m] = face_(n), who = PAINT[n.id]?.who, y = who ? 0 : rear && back < nm ? .5 : .22;
    const blot = B0((q) => gd(q, 'blot', .05, .02, w * 1.3, .4, sh, .013)); blot.position.set(x, 0, z); group.add(blot); if (!who) { const p = B0((q) => box(q, -.26, .26, 0, y, -.17, .17, lt(tin(i + 1), .15), { line: .014 })); p.position.set(x, 0, z); group.add(p); r.solid.push(p); }
    stand('m:' + n.id, x, z, w, h, m, { flat: 1, y });
  });
  for (const h of r.hits) if (h.key[0] === 'd') { group.add(h.m); r.parts.set(h.key, { key: h.key, door: h, w: h.w, h: .3 }); h.m.userData.key = h.key; }
  for (const m of [...r.solid, ...r.walls.map((w) => w.m[0])]) m.userData.key = null; return r;
}
function clear(r) { if (!r) return; scene.remove(r.group); r.group.traverse((o) => o.geometry?.dispose()); r.own.forEach((x) => x.dispose()); }
let english = true; export const setEnglish = (on) => { english = on; if (now) for (const p of now.plates) p.visible = on; dirty = true; };
const wash = document.getElementById('wash');
/** Gets a room ready while the last one is still up. */
export async function prepare(spec) { const t = performance.now(), r = await build(spec); STAT.build.push(performance.now() - t); return r; }
/** Puts a ready room on the stage. from: 'door' comes in from the middle and draws back; 'back' the other way; anything else stands there at once. */
export async function put(r, from) {
  const old = now; scene.add(r.group); now = r; r.plates.forEach((p) => { p.visible = english; }); jobs.clear(); V.v = 0; V.yaw = V.to = 0; clear(old); const bg = lt(WALLS[r.spec.wall], .55); R3.setClearColor(new THREE.Color().setRGB(...hex(bg).map((v) => v / 255)), 1); document.body.style.background = bg; resize(); dirty = true;
  if (from && !reducedMotion()) { const a = from === 'door' ? .5 : 1.35; await run(560, (k) => { Z.k = a + (1 - a) * k; dirty = true; }, { ease: 'out', key: 'zoom' }); } Z.k = 1; Z.x = Z.y = Z.z = 0; dirty = true;
}
/** Walks up to a door: the stage turns until it faces us, and it grows until it fills the view. */
export async function toDoor(id) {
  const p = now.parts.get('d:' + id), d = p.door, yaw = d.side[0] > .5 ? 1.3 : d.side[0] < -.5 ? -1.3 : 0, y0 = V.yaw, to = d.mid; wash.style.background = p.key && WALLS[now.spec.doors.find((x) => x.id === id).room.wall]; if (reducedMotion()) return; V.v = 0; moving = true;
  await run(720, (k) => { const u = Math.min(1, k * 1.35); V.yaw = V.to = y0 + (yaw - y0) * u; const z = k * k; Z.k = 1 - .78 * z; Z.x = to[0] * k; Z.y = (to[1] - aim) * k; Z.z = to[2] * k; wash.style.opacity = Math.max(0, (k - .8) * 5); dirty = true; }, { ease: 'io', key: 'zoom' });
}
export const arrived = () => { moving = false; wash.style.opacity = 0; };

// ---- one clock for everything that moves
const jobs = new Set(); let dirty = true, moving = false;
const EASE = { out: (t) => 1 - (1 - t) ** 3, io: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), lin: (t) => t };
/** Runs fn(0..1) over ms; resolves at the end. key: a new job with the same key replaces the old one, which is finished off first. */
export function run(ms, fn, { ease = 'lin', key = null } = {}) { return new Promise((res) => { if (key) for (const j of [...jobs]) if (j.key === key) { jobs.delete(j); j.fn(1); j.res(); } const j = { t: 0, ms, fn: (t) => fn(EASE[ease](t)), key, res, end: performance.now() + ms + 900 }; jobs.add(j); setTimeout(() => { if (jobs.delete(j)) { j.fn(1); } res(); }, ms + 900); }); } // the timer: nothing waits for ever where frames are not drawn
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export function hop(key, big = 1) { const t = now?.parts.get(key); if (!t?.g) return; const y = t.y0; run(520, (k) => { const u = Math.min(1, k / .72), a = Math.sin(u * Math.PI), land = k > .72 ? Math.sin((k - .72) / .28 * Math.PI) : 0; t.g.position.y = k >= 1 ? y : y + a * .2 * big; t.g.scale.set(1 + land * .08, 1 - land * .12 + a * .05, 1); if (k >= 1) t.g.scale.set(1, 1, 1); }, { key: 'hop' + key }); }

// ---- turning the stage
const V = { yaw: 0, to: 0, v: 0, drag: null }, Z = { k: 1, x: 0, y: 0, z: 0 };
export const view = { get yaw() { return V.yaw; }, turnTo(y) { V.v = 0; V.to = Math.max(-LIMIT, Math.min(LIMIT, y)); if (reducedMotion()) { V.yaw = V.to; dirty = true; } }, LIMIT };
let dist = 10, pitch = .5, aim = .8, ratio = Math.min(2, devicePixelRatio || 1);
function resize() {
  const w = innerWidth, h = innerHeight, tall = h > w * 1.1, S = now?.S ?? 1.6; R3.setPixelRatio(ratio); R3.setSize(w, h, false); cam.aspect = w / h; cam.fov = tall ? 38 : 30; cam.clearViewOffset(); if (tall) cam.setViewOffset(w, h, 0, h * .112, w, h); else if (h < 520) cam.setViewOffset(w, h, w < 1000 ? -w * .035 : 0, h * .01, w, h); cam.updateProjectionMatrix();
  const half = Math.tan(cam.fov * Math.PI / 360); pitch = tall ? .54 : .44; const high = H * Math.cos(pitch) + 2 * S * Math.sin(pitch) + .25; dist = Math.max((2 * S + .28) / 2 / (half * cam.aspect), high / 2 / half * (h < 520 ? 1.02 : tall ? 1.5 : 1.28)); aim = .78; dirty = true;
}
function place() {
  const y = V.yaw, d = dist * (1 + .13 * Math.abs(Math.sin(2 * y))) * Z.k, x = Z.x, h = aim + Z.y, z = Z.z; const p = pitch * (Z.x || Z.z ? Math.max(.25, Z.k) : 1); cam.position.set(x + Math.sin(y) * Math.cos(p) * d, h + Math.sin(p) * d, z + Math.cos(y) * Math.cos(p) * d); cam.lookAt(x, h, z); cam.updateMatrixWorld();
  if (now) for (const w of now.walls) { const on = w.n[0] * cam.position.x + w.n[2] * cam.position.z > -now.S; for (const m of w.m) m.visible = on; for (const q of w.hits) q.m.visible = on; }
  if (now) for (const g of now.turners) g.rotation.y = Math.max(-LIMIT, Math.min(LIMIT, y)) * .85;
}

// ---- what a touch lands on, and where things are on the screen
const ray = new THREE.Raycaster(), P0 = new THREE.Vector3(), P2 = new THREE.Vector2();
const px = (x, y, z) => { P0.set(x, y, z).project(cam); return { x: (P0.x + 1) / 2 * innerWidth, y: (1 - P0.y) / 2 * innerHeight }; };
/** Where a part's letters stand on the screen: the front of its block, or the board over its door; for a thing, its middle. */
export function spot(key) { const t = now?.parts.get(key); if (!t) return null; const p = t.door ? t.door.at : [t.g.position.x, t.g.position.y + t.cy, t.g.position.z + (t.key[0] === 'b' ? .18 : 0)], q = px(...p), e = px(p[0] + t.w / 2, p[1], p[2]); return { ...q, w: Math.abs(e.x - q.x) * 2 }; }
export function rectOf(key) { const t = now.parts.get(key); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const add = (q) => { a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x); d = Math.max(d, q.y); };
  if (t.door) { const g = t.door.m.geometry.attributes.position; for (let i = 0; i < 4; i++) add(px(g.getX(i), g.getY(i), g.getZ(i))); } else { const p = t.g.position, C = t.flat ? Math.cos(V.yaw * .85) : 1, s = t.flat ? Math.sin(V.yaw * .85) : 0; for (const u of [-1, 1]) for (const v of [0, t.h]) add(px(p.x + u * t.w / 2 * C, t.y0 + v, p.z - u * t.w / 2 * s + (t.flat ? 0 : .17))); } return { x: a, y: b, w: c - a, h: d - b }; }
const first = (x, y) => { ray.setFromCamera(P2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return ray.intersectObjects([...now.solid, ...now.walls.map((w) => w.m[0]), ...now.hits.map((q) => q.m)].filter((m) => m.visible), false)[0]?.object ?? null; };
export const keys = () => [...now.parts.keys()];
/** What is under a touch: the thing itself, else the nearest thing within a finger's width. Things win over the door behind them. */
export function pick(x, y) { if (!now) return null; scene.updateMatrixWorld(); const hit = first(x, y)?.userData.key; if (hit) return hit; let best = null, bd = 24; for (const k of keys()) { const r = rectOf(k), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)); if (d < bd && faces(k)) { bd = d; best = k; } } return best; }
const faces = (k) => { const d = now.parts.get(k).door; return !d || d.m.visible; };
/** Does a finger reach it with the stage as it is? */
export function reach(key) { scene.updateMatrixWorld(); const r = rectOf(key); for (const [u, v] of [[.5, .5], [.5, .25], [.5, .08], [.25, .3], [.75, .3], [.15, .1], [.85, .1], [.3, .7], [.7, .7], [.08, .5], [.92, .5]]) { const x = r.x + r.w * u, y = r.y + r.h * v; if (x > 4 && y > 4 && x < innerWidth - 4 && y < innerHeight - 4 && first(x, y)?.userData.key === key) return { x, y }; } return null; }
/** A turn of the stage from which these can all be read. */
export function yawFor(list) { const was = V.yaw; let best = was, n = -1; for (const y of [0, -.25, .25, -.5, .5, -.75, .75, -1, 1]) { V.yaw = y; place(); const s = list.reduce((m, k) => { const r = rectOf(k), c = r.x + r.w / 2; return m + (faces(k) && r.w > 34 && c > 26 && c < innerWidth - 26 ? 1 + Math.min(1, r.w / 90) * .3 : 0); }, 0) - Math.abs(y - was) * .12; if (s > n + 1e-6) { n = s; best = y; } } V.yaw = was; place(); return best; }

// ---- the loop: draws only when something moved
export const STAT = { paintMs: 0, build: [], frames: [], info: () => R3.info, ratio: () => ratio, /** For the checks: turned this far, at once. */ at(y) { V.yaw = V.to = y; place(); },
  /** For the checks: ms to draw one frame to the last pixel, n frames through the whole turn. */
  bench(n = 40) { const q = new Uint8Array(4), c = R3.getContext(), was = V.yaw, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); V.yaw = -LIMIT + 2 * LIMIT * i / n; place(); R3.render(scene, cam); c.readPixels(0, 0, 1, 1, 6408, 5121, q); out.push(performance.now() - t); } V.yaw = was; place(); dirty = true; return out.sort((a, b) => a - b); } };
let last = 0, onView = () => {}, slow = 0; export const whenDrawn = (fn) => { onView = fn; }; export const redraw = () => { dirty = true; };
function frame(t) {
  requestAnimationFrame(frame); const gap = t - last, dt = Math.min(50, gap); last = t; const c0 = performance.now();
  if (!V.drag && !moving && Math.abs(V.v) > .02) { V.to = Math.max(-LIMIT, Math.min(LIMIT, V.to + V.v * dt / 1000)); V.v *= Math.exp(-dt / 260); } const dy = V.to - V.yaw; if (Math.abs(dy) > .0008) { V.yaw += dy * Math.min(1, dt / (V.drag ? 28 : 130)); dirty = true; }
  const live = jobs.size > 0; for (const j of [...jobs]) { j.t += dt; const k = Math.min(1, j.t / j.ms); if (jobs.has(j)) { if (k >= 1) jobs.delete(j); j.fn(k); if (k >= 1) j.res(); } }
  if (!now || (!dirty && !live)) { slow = 0; return; } dirty = false; place(); R3.render(scene, cam); onView();
  STAT.frames.push([gap, performance.now() - c0]); if (STAT.frames.length > 900) STAT.frames.shift(); slow = gap > 30 && gap < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 0; resize(); } // a slow phone gets fewer pixels, not fewer frames
}
addEventListener('resize', resize); STAT.paintMs = Math.round(performance.now() - t0); requestAnimationFrame(frame);

// ---- the hand: a drag turns the stage, a touch that does not travel is a touch on a thing
export function hand(node, { onTouch, onTurn }) {
  node.addEventListener('pointerdown', (e) => { if (e.button > 0 || moving) return; V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: V.to, lx: e.clientX, lt: e.timeStamp, far: false }; V.v = 0; try { node.setPointerCapture(e.pointerId); } catch {} });
  node.addEventListener('pointermove', (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; const k = 2.5 / Math.min(innerWidth, 620); if (!d.far && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 11) { d.far = true; onTurn(); } if (!d.far) return; V.to = Math.max(-LIMIT, Math.min(LIMIT, d.yaw - (e.clientX - d.x) * k)); const ms = Math.max(1, e.timeStamp - d.lt); V.v = V.v * .6 - (e.clientX - d.lx) / ms * 1000 * k * .4; d.lx = e.clientX; d.lt = e.timeStamp; });
  const up = (e) => { const d = V.drag; if (!d || d.id !== e.pointerId) return; V.drag = null; if (e.timeStamp - d.lt > 80) V.v = 0; if (!d.far && e.type === 'pointerup' && !moving) onTouch(d.x, d.y); }; node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
}
