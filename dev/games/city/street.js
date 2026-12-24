// The street, drawn in code: one SVG, 1000 units tall, as wide as its places. Nothing here is a picture file.
// Every word of a place is a light on it: a window in a wall, a bulb on a string. The page switches them on (app.js).
// All lettering is a kit word's own spelling passed in by the page (signs), never typed here.
export const G = 770; // the ground line: buildings stand on it
const n = (v) => Math.round(v * 10) / 10;
const r = (x, y, w, h, fill, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${more}/>`;
const c = (x, y, rad, fill, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rad)}" fill="${fill}" ${more}/>`;
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const SKIN = ['#6b3f24', '#8a5530', '#5a3320', '#a0673c'];

/** A lit-from-the-left wall: the low sun is on the left of every building. */
const wall = (x, y, w, h, fill, rx = 0) => r(x, y, w, h, fill, `rx="${rx}"`) + r(x, y, w, h, 'url(#sun)', `rx="${rx}"`);

/** One word's window. */
const win = (id, x, y, w, h) => `<g class="win" data-w="${id}" transform="translate(${n(x)} ${n(y)})"><ellipse class="halo" cx="${n(w / 2)}" cy="${n(h / 2)}" rx="${n(w * 1.15)}" ry="${n(h * 1.05)}"/><rect class="frame" x="-3" y="-3" width="${n(w + 6)}" height="${n(h + 6)}" rx="5"/><rect class="glass" width="${n(w)}" height="${n(h)}" rx="3"/><path class="bars" d="M${n(w / 2)} 0V${n(h)}M0 ${n(h * 0.45)}H${n(w)}"/><path class="sill" d="M-6 ${n(h + 5)}H${n(w + 6)}"/></g>`;
/** Windows in rows, filling from the bottom floor up (the first words learned are the nearest to the child). */
function windows(ids, x, yBottom, w, cols, floorH, ratio = 0.62) {
  const pitch = w / cols, ww = pitch * ratio, hh = Math.min(floorH * 0.6, ww * 1.35); let s = '';
  ids.forEach((id, i) => { const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, ids.length - row * cols), off = (cols - inRow) * pitch / 2; s += win(id, x + off + col * pitch + (pitch - ww) / 2, yBottom - (row + 1) * floorH + (floorH - hh) / 2, ww, hh); });
  return s;
}
/** One word's bulb on a string between two points. */
function bulbs(ids, x1, y1, x2, y2, sag) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2; let s = `<path d="M${x1} ${y1}Q${n(mx)} ${n(my)} ${x2} ${y2}" fill="none" stroke="#3a2a2a" stroke-width="3"/>`;
  ids.forEach((id, i) => { const t = (i + 0.5) / ids.length, x = (1 - t) ** 2 * x1 + 2 * t * (1 - t) * mx + t * t * x2, y = (1 - t) ** 2 * y1 + 2 * t * (1 - t) * my + t * t * y2; s += `<g class="win bulb" data-w="${id}" transform="translate(${n(x)} ${n(y)})"><circle class="halo" cy="13" r="30"/><rect x="-5" y="-2" width="10" height="9" rx="2" fill="#3a2a2a"/><circle class="glass" cy="15" r="11"/></g>`; });
  return s;
}
/** A hand-painted signboard: board, painted border, the word with a drop shadow, a little off the level. */
function sign(x, y, w, h, text, bg = '#fff3d6', fg = '#d8342a', tilt = -1.5) {
  const size = Math.min(h * 0.56, (w - 24) / Math.max(2.2, text.length * 0.66));
  return `<g transform="rotate(${tilt} ${n(x + w / 2)} ${n(y + h / 2)})">${r(x + 4, y + 5, w, h, 'rgba(40,20,10,.3)', 'rx="8"')}${r(x, y, w, h, bg, 'rx="8"')}${r(x + 6, y + 6, w - 12, h - 12, 'none', `rx="5" stroke="${fg}" stroke-width="3"`)}<text x="${n(x + w / 2 + 2.5)}" y="${n(y + h * 0.56 + size * 0.34 + 2.5)}" font-size="${n(size)}" text-anchor="middle" fill="rgba(0,0,0,.28)" lang="yo">${text}</text><text x="${n(x + w / 2)}" y="${n(y + h * 0.56 + size * 0.34)}" font-size="${n(size)}" text-anchor="middle" fill="${fg}" lang="yo">${text}</text></g>`;
}
const awning = (x, y, w, h, a, b, stripes = 8) => { let s = ''; const sw = w / stripes; for (let i = 0; i < stripes; i++) s += p(`M${n(x + i * sw)} ${y}h${n(sw)}v${h}a${n(sw / 2)} ${n(sw / 2)} 0 0 1 ${n(-sw)} 0z`, i % 2 ? a : b); return s + r(x, y - 6, w, 8, '#4a2e22'); };
/** A person, feet at (x, y), about 110 units tall at scale 1. dress: a wrapper skirt; tie: a head tie; cap: a cap; wave: one arm up. */
function person(x, y, s = 1, { skin = SKIN[0], top = '#e2583e', bottom = '#27356b', dress = false, tie = null, cap = null, wave = false, cls = '', sit = false } = {}) {
  const legs = sit ? r(-10, -34, 26, 10, bottom, 'rx="5"') + r(8, -32, 8, 32, bottom, 'rx="4"') : dress ? p('M-15 -46L15 -46L19 -6L-19 -6Z', bottom) + r(-9, -8, 6, 8, skin) + r(3, -8, 6, 8, skin) : r(-10, -42, 8, 42, bottom, 'rx="4"') + r(2, -42, 8, 42, bottom, 'rx="4"');
  const up = sit ? -30 : -40;
  return `<g class="person ${cls}" transform="translate(${n(x)} ${n(y)}) scale(${s})">${legs}<g transform="translate(0 ${up + 40})">${r(-21, -80, 8, 34, skin, 'rx="4"')}${wave ? `<g class="wave">${r(13, -106, 8, 36, skin, 'rx="4" transform="rotate(18 17 -76)"')}</g>` : r(13, -80, 8, 34, skin, 'rx="4"')}${r(-15, -84, 30, 46, top, 'rx="11"')}${c(0, -98, 14, skin)}${tie ? p('M-16 -100a16 15 0 0 1 32 0q2 -16 -10 -22q-16 -4 -22 22z', tie) : cap ? p('M-14 -102a14 13 0 0 1 28 0z', cap) + r(-14, -105, 28, 5, cap, 'rx="2"') : p('M-14 -100a14 14 0 0 1 28 0q-14 -8 -28 0z', '#1a120e')}${c(-5, -97, 1.8, '#1a120e')}${c(5, -97, 1.8, '#1a120e')}${p('M-5 -91q5 5 10 0', 'none', 'stroke="#1a120e" stroke-width="1.8" stroke-linecap="round"')}</g></g>`;
}
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-10 0L-6 -120L8 -120L12 0Z', '#6b4226')}${c(-50, -150, 58, '#23803f')}${c(45, -160, 64, '#2a8f47')}${c(0, -205, 70, '#2f9e4f')}${c(-20, -165, 50, '#37ad59')}${c(30, -215, 30, '#48bd68', 'opacity=".7"')}</g>`;
const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-6 0Q4 -110 -4 -210L6 -210Q16 -110 8 0Z', '#7a5230')}${['M0 -210Q-60 -250 -110 -200Q-60 -232 0 -200', 'M0 -210Q60 -250 110 -200Q60 -232 0 -200', 'M0 -210Q-40 -290 -90 -280Q-44 -268 0 -200', 'M0 -210Q40 -290 90 -280Q44 -268 0 -200', 'M0 -210Q0 -300 20 -310Q8 -270 4 -200'].map((d) => p(d, '#2a8f47')).join('')}</g>`;
/** A plastic water tank on a steel stand: on every other roof and in every other yard. */
const tank = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-26 0L-20 -46M26 0L20 -46M-23 -24H23', 'none', 'stroke="#55606e" stroke-width="5"')}${r(-30, -50, 60, 6, '#55606e')}${r(-27, -104, 54, 54, '#1d2733', 'rx="9"')}${r(-27, -90, 54, 4, '#32404f')}${r(-27, -76, 54, 4, '#32404f')}${r(-27, -62, 54, 4, '#32404f')}${r(-9, -110, 18, 8, '#1d2733', 'rx="3"')}</g>`;
const dish = (x, y) => `<g transform="translate(${x} ${y})">${r(-2, -26, 4, 26, '#6d7884')}<ellipse cx="6" cy="-32" rx="20" ry="13" fill="#dfe6ec" transform="rotate(-28 6 -32)"/><path d="M6 -32L22 -46" stroke="#6d7884" stroke-width="3"/></g>`;
const generator = (x, y) => `<g transform="translate(${x} ${y})">${r(-26, -34, 52, 30, '#e9b23c', 'rx="5"')}${r(-18, -28, 20, 12, '#2b2118', 'rx="2"')}${c(12, -20, 6, '#2b2118')}${r(-26, -6, 8, 6, '#2b2118')}${r(18, -6, 8, 6, '#2b2118')}${r(-30, -38, 60, 5, '#2b2118', 'rx="2"')}</g>`;
const goat = (x, y, s = 1) => `<g class="bob" transform="translate(${x} ${y}) scale(${s})">${r(-22, -40, 6, 40, '#5c4433')}${r(14, -40, 6, 40, '#5c4433')}${r(-28, -58, 56, 30, '#f3ead9', 'rx="14"')}${c(-8, -46, 9, '#8a6a4f')}${p('M24 -60L44 -78L48 -56L34 -48Z', '#f3ead9')}${p('M40 -78l-4 -14M46 -76l4 -13', 'none', 'stroke="#5c4433" stroke-width="4" stroke-linecap="round"')}${c(42, -66, 2.2, '#1a120e')}${p('M-28 -52q-10 -4 -10 6', 'none', 'stroke="#f3ead9" stroke-width="5" stroke-linecap="round"')}</g>`;
const hen = (x, y, s = 1, col = '#c96a2b') => `<g class="peck" transform="translate(${x} ${y}) scale(${s})">${p('M-3 0v-12M5 0v-12', 'none', 'stroke="#e9b23c" stroke-width="3"')}<ellipse cx="0" cy="-22" rx="17" ry="13" fill="${col}"/>${c(15, -34, 8, col)}${p('M22 -34l8 3l-8 3z', '#e9b23c')}${p('M12 -42q3 -7 7 0z', '#d8342a')}${c(17, -36, 1.6, '#1a120e')}${p('M-16 -24q-12 -10 -6 -18q2 10 10 10z', col)}</g>`;

// ---------------------------------------------------------------- the places. Each: (ids, signText) => { w, top, svg }
const PLACE = {
  /** Grandma's compound: a bungalow behind a wall and a gate, a mango tree, a goat. Its lights are party strings. */
  compound(ids) {
    const k = Math.ceil(ids.length * 0.4), a = ids.slice(0, k), d = ids.slice(k, 2 * k), b = ids.slice(2 * k);
    return { w: 470, top: 330, svg: tree(360, G - 30, 1.25) + r(0, 668, 470, 102, '#d9b98a') + r(0, 668, 470, 102, 'url(#sun)') + r(0, 660, 470, 12, '#b5532a') + r(0, 742, 470, 28, '#b5532a', 'opacity=".35"')
      + p(`M36 590L150 520L270 590Z`, '#a8482c') + p('M36 590L150 520L160 526L50 594Z', '#c25a38') + wall(50, 590, 206, 180, '#f4e3c1') + r(50, 590, 206, 10, '#7a3a22', 'opacity=".5"')
      + r(74, 628, 44, 50, '#3d4a66', 'rx="3"') + p('M74 640h44M74 652h44M74 664h44', 'none', 'stroke="#f4e3c1" stroke-width="3"') + r(180, 640, 50, 130, '#1f9e8a', 'rx="3"') + c(220, 708, 4, '#f7c21c') + dish(96, 560)
      + r(30, 690, 250, 10, '#7c8fa3') + r(40, 700, 8, 70, '#f4e3c1') + r(262, 700, 8, 70, '#f4e3c1') // the veranda
      + person(128, 772, 0.9, { skin: SKIN[1], top: '#3d4fa8', bottom: '#1f2a6b', dress: true, tie: '#19a7a0', wave: true, cls: 'bob' }) + r(104, 716, 9, 15, '#1d2733', 'rx="2"') + r(105.5, 718, 6, 10, '#9fd3f0', 'rx="1"')
      + r(300, 640, 16, 130, '#8a4a2c') + r(420, 640, 16, 130, '#8a4a2c') + p('M316 650h104v120h-104z', '#1f9e8a', 'opacity=".25"') + p('M316 652L352 660V770H316Z', '#1f9e8a') + p('M420 652L390 662V770H420Z', '#178a78') + tank(448, 668, 0.78)
      + bulbs(a, 24, 478, 300, 500, 26) + bulbs(b, 300, 500, 462, 470, 22) + bulbs(d, 36, 566, 300, 606, 20)
      + r(22, 470, 6, 200, '#5a4636') + r(297, 494, 6, 150, '#5a4636') + r(459, 462, 6, 206, '#5a4636')
      + goat(388, 808, 0.72) + hen(60, 806, 0.9) + hen(96, 812, 0.72, '#f3ead9') };
  },
  /** The pitch: bare laterite, one goal, a scoreboard, floodlights with strings of bulbs between them. */
  pitch(ids, text) {
    const a = ids.slice(0, Math.ceil(ids.length / 2)), b = ids.slice(a.length);
    return { w: 450, top: 380, svg: p(`M20 770L80 640H370L430 770Z`, '#c8763f') + p('M60 770L104 664H346L390 770Z', 'none', 'stroke="#f3e2c4" stroke-width="4" opacity=".75"') + p('M225 664V770', 'none', 'stroke="#f3e2c4" stroke-width="4" opacity=".6"') + `<ellipse cx="225" cy="716" rx="50" ry="20" fill="none" stroke="#f3e2c4" stroke-width="4" opacity=".6"/>`
      + r(24, 430, 8, 340, '#55606e') + r(418, 430, 8, 340, '#55606e') + r(8, 414, 40, 22, '#dfe6ec', 'rx="4"') + r(402, 414, 40, 22, '#dfe6ec', 'rx="4"') + c(18, 425, 6, '#fff3b0') + c(38, 425, 6, '#fff3b0') + c(412, 425, 6, '#fff3b0') + c(432, 425, 6, '#fff3b0')
      + bulbs(a, 28, 470, 422, 470, 34) + bulbs(b, 28, 540, 422, 540, 30)
      + r(150, 560, 150, 84, 'rgba(255,255,255,.14)') + p('M150 644V560H300V644', 'none', 'stroke="#fff" stroke-width="7" stroke-linejoin="round"') + p('M150 580H300M150 600H300M150 620H300M180 560V644M210 560V644M240 560V644M270 560V644', 'none', 'stroke="#fff" stroke-width="1.5" opacity=".7"')
      + r(318, 588, 8, 70, '#6b4226') + sign(274, 544, 150, 58, text, '#1e7a46', '#fff8ec', 2)
      + person(120, 742, 0.78, { skin: SKIN[2], top: '#2fae6b', bottom: '#fff8ec', cls: 'hop' }) + person(300, 752, 0.82, { skin: SKIN[0], top: '#f7c21c', bottom: '#20242c', wave: true }) + `<g class="ball">${c(206, 744, 14, '#fff')}${p('M206 736l7 5l-3 8h-8l-3 -8z', '#20242c')}</g>` };
  },
  /** The school: a painted wall, an arch over the gate with the school's name, the classroom block behind. */
  school(ids, text) {
    return { w: 450, top: 420, svg: p('M30 500L225 440L420 500Z', '#1e7a46') + wall(40, 500, 370, 190, '#f7d98b') + r(40, 500, 370, 12, '#14562f', 'opacity=".5"') + windows(ids, 56, 660, 338, 7, 130, 0.66)
      + r(0, 660, 450, 110, '#fff3d6') + r(0, 660, 450, 110, 'url(#sun)') + r(0, 730, 450, 40, '#1e7a46') + r(0, 652, 450, 10, '#1e7a46')
      + [['A', 46, '#d8342a'], ['B', 92, '#3f7cd9'], ['D', 138, '#1e7a46']].map(([l, x, col]) => `<text x="${x}" y="716" font-size="42" fill="${col}" text-anchor="middle" transform="rotate(${x % 9 - 4} ${x} 700)">${l}</text>`).join('') + c(368, 694, 20, '#f7c21c') + p('M352 694h32M368 678v32M357 683l22 22M379 683l-22 22', 'none', 'stroke="#f7c21c" stroke-width="5" stroke-linecap="round"') + c(368, 694, 14, '#ffd45c')
      + r(170, 600, 18, 170, '#b5532a') + r(292, 600, 18, 170, '#b5532a') + p('M160 606Q240 540 320 606L320 630Q240 566 160 630Z', '#b5532a') + sign(166, 548, 148, 50, text, '#fff8ec', '#14562f', 0)
      + p('M188 640h52v130h-52z', '#55606e', 'opacity=".9"') + p('M196 650v112M208 650v112M220 650v112M232 650v112', 'none', 'stroke="#2b3440" stroke-width="3"') + p('M292 640L262 656V770H292Z', '#3f4955')
      + r(426, 470, 5, 190, '#dfe6ec') + `<g class="flag">${r(431, 474, 16, 30, '#1e8a4c')}${r(447, 474, 16, 30, '#fff')}${r(463, 474, 16, 30, '#1e8a4c')}</g>`
      + person(120, 806, 0.7, { skin: SKIN[3], top: '#fff8ec', bottom: '#1e7a46', cls: 'hop' }) + r(104, 752, 18, 22, '#d8342a', 'rx="4"') + person(340, 808, 0.74, { skin: SKIN[0], top: '#fff8ec', bottom: '#1e7a46', dress: true, wave: true }) };
  },
  /** The flats: four floors, a balcony rail under each, washing out, a tank and a dish on the roof, a generator by the door. */
  home(ids, text) {
    const cols = 8, rows = Math.ceil(ids.length / cols), fh = 96, GF = 156, top = G - GF - rows * fh, spare = rows * cols - ids.length; let s = wall(14, top, 412, G - top, '#f4e3c1', 4) + r(8, top - 16, 424, 22, '#1f9e8a', 'rx="4"') + tank(96, top - 16, 0.86) + dish(330, top - 16);
    for (let i = 0; i < rows; i++) { const y = G - GF - i * fh; s += r(14, y - 9, 412, 9, '#1f9e8a') + `<path d="M14 ${y - 26}H426" stroke="#1f9e8a" stroke-width="3" opacity=".55" stroke-dasharray="3 9"/>`; }
    s += windows(ids, 26, G - GF - 6, 388, cols, fh, 0.6);
    // washing on a line, on the top floor, where the last row of windows leaves room for it
    if (spare >= 4) { const yl = top + 44; s += `<path d="M300 ${yl}Q356 ${yl + 14} 412 ${yl}" stroke="#3a2a2a" stroke-width="2" fill="none"/>` + [['#e2583e', 312], ['#3d4fa8', 338], ['#f7c21c', 364], ['#19a7a0', 388]].map(([col, x], i) => `<g class="cloth" style="animation-delay:${-i * 0.4}s">${r(x, yl + 4 + (i % 3 ? 4 : 1), 20, 28, col, 'rx="3"')}</g>`).join(''); }
    s += r(14, G - GF, 412, GF, '#e7cfa3') + r(14, G - GF, 412, GF, 'url(#sun)') + r(14, G - GF, 412, 10, '#1f9e8a') + r(176, G - 104, 88, 104, '#3d2b20', 'rx="6"') + r(184, G - 96, 34, 96, '#1f9e8a') + r(222, G - 96, 34, 96, '#178a78') + c(212, G - 46, 3.5, '#f7c21c')
      + sign(160, G - 152, 120, 46, text, '#fff8ec', '#1f6f9e', -2) + r(50, G - 96, 76, 62, '#3d4a66', 'rx="4"') + p(`M50 ${G - 80}h76M50 ${G - 64}h76M50 ${G - 48}h76`, 'none', 'stroke="#e7cfa3" stroke-width="3"') + r(314, G - 96, 76, 62, '#3d4a66', 'rx="4"') + p(`M314 ${G - 80}h76M314 ${G - 64}h76M314 ${G - 48}h76`, 'none', 'stroke="#e7cfa3" stroke-width="3"')
      + generator(400, G + 22) + r(40, G - 16, 26, 22, '#b5532a', 'rx="3"') + c(53, G - 32, 20, '#2f9e4f') + c(44, G - 44, 12, '#37ad59')
      + person(292, G + 40, 0.74, { skin: SKIN[1], top: '#8e1e4d', bottom: '#d9a441', dress: true, tie: '#d9a441', wave: true }) + person(130, G + 40, 0.56, { skin: SKIN[2], top: '#f7c21c', bottom: '#27356b', cls: 'hop' });
    return { w: 440, top: top - 24, svg: s };
  },
  /** The canteen: an open front under a striped awning, pots steaming on the counter, flats over the shop. */
  kitchen(ids, text) {
    const cols = 8, rows = Math.ceil(ids.length / cols), fh = 94, top = G - 190 - rows * fh;
    return { w: 410, top: top - 8, svg: wall(12, top, 386, G - top, '#e9a23c', 4) + r(6, top - 10, 398, 16, '#8e1e4d', 'rx="3"') + windows(ids, 24, G - 196, 362, cols, fh, 0.6)
      + r(12, G - 138, 386, 138, '#5a2e22') + r(26, G - 126, 358, 126, '#2b1a16') + person(332, G - 2, 0.8, { skin: SKIN[0], top: '#fff8ec', bottom: '#fff8ec', tie: '#d8342a', cls: 'bob' }) + r(26, G - 60, 358, 60, '#b5532a') + r(26, G - 66, 358, 10, '#f4e3c1')
      + [[86, '#55606e'], [176, '#20242c'], [262, '#7c8fa3']].map(([x, col], i) => r(x - 30, G - 100, 60, 36, col, 'rx="8"') + r(x - 36, G - 104, 72, 8, col, 'rx="4"') + `<g class="steam" style="animation-delay:${-i * 0.7}s">${p(`M${x - 10} ${G - 110}q-8 -12 0 -22q8 -10 0 -22M${x + 10} ${G - 112}q-8 -12 0 -22`, 'none', 'stroke="#fff8ec" stroke-width="4" stroke-linecap="round" opacity=".6"')}</g>`).join('')
      + awning(8, G - 150, 394, 30, '#d8342a', '#fff8ec', 9) + sign(60, G - 212, 290, 62, text, '#fff3d6', '#d8342a', -1.5)
      + r(40, G + 8, 70, 8, '#6b4226') + r(46, G + 16, 6, 24, '#6b4226') + r(98, G + 16, 6, 24, '#6b4226') };
  },
  /** The tailor: a glass front with a dressed mannequin, rolls of cloth, a sewing machine. */
  tailor(ids, text) {
    const cols = 4, rows = Math.ceil(ids.length / cols), fh = 104, top = G - 196 - rows * fh, roll = (x, col, col2) => r(x, G - 120, 22, 86, col, 'rx="6"') + p(`M${x} ${G - 100}h22M${x} ${G - 78}h22M${x} ${G - 56}h22`, 'none', `stroke="${col2}" stroke-width="4"`);
    return { w: 380, top: top - 8, svg: wall(12, top, 356, G - top, '#e77f8f', 4) + r(6, top - 10, 368, 16, '#3d4fa8', 'rx="3"') + windows(ids, 40, G - 200, 300, cols, fh, 0.5)
      + r(12, G - 144, 356, 144, '#3d4fa8') + r(28, G - 130, 210, 110, '#bfe3ee') + r(28, G - 130, 210, 110, 'rgba(255,220,150,.35)') + roll(40, '#1f2a6b', '#f3f1ea') + roll(68, '#d9a441', '#8e1e4d') + roll(96, '#19a7a0', '#f7c21c')
      + p(`M168 ${G - 96}q16 -14 32 0l8 62h-48z`, '#e2583e') + p(`M168 ${G - 84}h32M164 ${G - 66}h40M162 ${G - 48}h46`, 'none', 'stroke="#f7c21c" stroke-width="4"') + c(184, G - 108, 9, '#2b2118') + r(182, G - 34, 4, 14, '#2b2118')
      + r(28, G - 20, 210, 8, '#27356b') + r(258, G - 130, 92, 130, '#27356b', 'rx="4"') + r(266, G - 122, 76, 122, '#f4e3c1') + person(318, G - 2, 0.8, { skin: SKIN[3], top: '#f3f1ea', bottom: '#1f2a6b', cap: '#8e1e4d', cls: 'bob' })
      + r(268, G - 40, 72, 8, '#6b4226') + r(272, G - 32, 6, 32, '#6b4226') + r(272, G - 62, 30, 22, '#20242c', 'rx="6"') + r(276, G - 70, 8, 10, '#20242c') + c(306, G - 52, 7, '#55606e') + sign(46, G - 200, 288, 60, text, '#fff3d6', '#1f2a6b', 1.5) };
  },
  /** The barber's and salon: the pole, the painted board of haircuts, flats over the shop. */
  barber(ids, text) {
    const cols = 8, rows = Math.ceil(ids.length / cols), fh = 94, top = G - 190 - rows * fh, head = (x, y, hair) => c(x, y, 15, SKIN[1]) + p(hair, '#1a120e', `transform="translate(${x} ${y})"`) + r(x - 6, y + 13, 12, 9, SKIN[1]);
    return { w: 380, top: top - 8, svg: wall(12, top, 356, G - top, '#6fb7d9', 4) + r(6, top - 10, 368, 16, '#20242c', 'rx="3"') + windows(ids, 22, G - 196, 336, cols, fh, 0.6)
      + r(12, G - 140, 356, 140, '#20242c') + r(26, G - 128, 150, 128, '#f4e3c1') + r(34, G - 120, 134, 76, '#fff8ec') + head(62, G - 88, 'M-15 -2a15 15 0 0 1 30 0q-15 -9 -30 0z') + head(101, G - 88, 'M-16 -1q0 -24 16 -24q16 0 16 24q-16 -10 -32 0z') + head(140, G - 88, 'M-15 -3a15 15 0 0 1 30 0l-5 -2l-5 -9l-5 9l-5 -9l-5 9z')
      + r(196, G - 128, 96, 128, '#bfe3ee') + r(196, G - 128, 96, 128, 'rgba(255,220,150,.3)') + person(244, G - 2, 0.74, { skin: SKIN[2], top: '#fff8ec', bottom: '#20242c', cls: 'bob' }) + r(196, G - 128, 96, 6, '#20242c')
      + `<g>${r(316, G - 122, 30, 100, '#fff', 'rx="12"')}<g class="pole">${[0, 1, 2, 3, 4, 5].map((i) => p(`M316 ${G - 122 + i * 22}l30 14v10l-30 -14z`, i % 2 ? '#3f7cd9' : '#d8342a')).join('')}</g>${r(312, G - 130, 38, 12, '#f7c21c', 'rx="5"')}${r(312, G - 26, 38, 12, '#f7c21c', 'rx="5"')}</g>` + sign(46, G - 200, 288, 60, text, '#20242c', '#f7c21c', -1) };
  },
  /** The market: umbrellas over tables of fruit and yams, an arch with the market's name, bulbs strung between the poles. */
  market(ids, text) {
    const a = ids.slice(0, Math.ceil(ids.length / 2)), b = ids.slice(a.length), brolly = (x, y, w, c1, c2) => r(x - 3, y, 6, G - y + 20, '#5a4636') + [0, 1, 2, 3].map((i) => p(`M${x - w / 2 + i * w / 4} ${y + 34}Q${x - w / 2 + (i + 0.5) * w / 4} ${y + 44} ${x - w / 2 + (i + 1) * w / 4} ${y + 34}L${x} ${y - 14}Z`, i % 2 ? c1 : c2)).join('');
    const pile = (x, y, col, k = 6, rad = 9) => Array.from({ length: k }, (_, i) => c(x + (i % 3) * rad * 1.8 + (i >= 3 ? rad * 0.9 : 0), y - (i >= 3 ? rad * 1.6 : 0), rad, col, 'stroke="rgba(0,0,0,.18)" stroke-width="1.5"')).join('');
    return { w: 470, top: 400, svg: r(26, 470, 8, 300, '#5a4636') + r(436, 470, 8, 300, '#5a4636') + p('M20 484Q235 410 450 484L450 520Q235 448 20 520Z', '#d8342a') + sign(150, 424, 170, 60, text, '#fff3d6', '#d8342a', 0) + bulbs(a, 30, 540, 440, 540, 26) + bulbs(b, 30, 600, 440, 600, 24)
      + brolly(110, 640, 190, '#f7c21c', '#d8342a') + brolly(350, 630, 200, '#2fae6b', '#fff8ec') + r(40, G - 40, 150, 12, '#8a5a34') + r(46, G - 28, 8, 50, '#6b4226') + r(176, G - 28, 8, 50, '#6b4226') + pile(60, G - 50, '#f08a24') + pile(124, G - 50, '#d8342a', 5, 8)
      + r(270, G - 30, 170, 12, '#8a5a34') + r(278, G - 18, 8, 44, '#6b4226') + r(424, G - 18, 8, 44, '#6b4226') + [0, 1, 2, 3].map((i) => r(284 + i * 22, G - 52 - (i % 2) * 4, 56, 15, '#a57a4a', `rx="7" transform="rotate(${-8 + i * 4} ${300 + i * 22} ${G - 44})"`)).join('') + [0, 1, 2].map((i) => p(`M${382 + i * 14} ${G - 34}q-4 -30 16 -36q-8 18 -6 36z`, i % 2 ? '#7fbf3f' : '#f7c21c')).join('')
      + person(226, G + 4, 0.8, { skin: SKIN[0], top: '#19a7a0', bottom: '#8e1e4d', dress: true, tie: '#f7c21c', wave: true }) + person(64, G - 4, 0.62, { skin: SKIN[3], top: '#3d4fa8', bottom: '#27356b', cap: '#3d4fa8', cls: 'bob' })
      + r(196, G + 20, 44, 30, '#2fae6b', 'rx="4"') + pile(202, G + 20, '#f7c21c', 3, 7) };
  },
  /** The bus stop: a shelter and a bench, the stop's board, a billboard ringed with bulbs where two people greet. */
  stop(ids, text) {
    const a = ids.slice(0, Math.ceil(ids.length / 2)), b = ids.slice(a.length);
    return { w: 430, top: 396, svg: r(96, 600, 10, 170, '#55606e') + r(324, 600, 10, 170, '#55606e') + r(60, 430, 310, 176, '#27356b', 'rx="10"') + r(72, 442, 286, 152, '#ffd27a', 'rx="6"') + c(215, 560, 62, '#ffb347', 'opacity=".7"')
      + person(168, 594, 0.9, { skin: SKIN[1], top: '#8e1e4d', bottom: '#d9a441', dress: true, tie: '#d9a441', wave: true }) + person(262, 594, 0.76, { skin: SKIN[2], top: '#2fae6b', bottom: '#27356b', wave: true }) + r(72, 584, 286, 10, '#27356b')
      + bulbs(a, 52, 404, 378, 404, 6) + bulbs(b, 52, 610, 378, 610, 5)
      + r(40, 668, 8, 102, '#20242c') + r(382, 668, 8, 102, '#20242c') + p('M22 668H410L396 642H36Z', '#f7c21c') + r(22, 664, 388, 10, '#20242c') + r(80, G - 36, 270, 10, '#6b4226') + r(92, G - 26, 8, 26, '#55606e') + r(330, G - 26, 8, 26, '#55606e')
      + person(128, G + 2, 0.8, { skin: SKIN[0], top: '#f3f1ea', bottom: '#27356b', cap: '#27356b', cls: 'bob' }) + person(300, G + 2, 0.78, { skin: SKIN[3], top: '#e2583e', bottom: '#1f2a6b', dress: true, cls: 'bob' })
      + sign(146, 628, 138, 46, text, '#20242c', '#f7c21c', 0) };
  },
  /** The call: a phone as tall as a house on a kiosk's roof. On its screen a brick terrace under a grey sky, where family lives. */
  call(ids) {
    const rain = Array.from({ length: 16 }, (_, i) => `M${92 + (i * 37) % 196} ${330 + (i * 53) % 170}l-5 14`).join('');
    return { w: 380, top: 250, svg: r(118, 650, 10, 120, '#55606e') + r(252, 650, 10, 120, '#55606e')
      + `<g class="ring">${r(62, 262, 256, 400, '#20242c', 'rx="34"')}${r(76, 290, 228, 336, '#9fb1c4', 'rx="8"')}${p('M76 420h228v206h-228z', '#8794a3')}<path class="rain" d="${rain}" stroke="#e9eef3" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`
      + p('M92 440L132 408H248L288 440Z', '#4a5560') + r(120, 386, 16, 30, '#7a4a3a') + r(232, 386, 16, 30, '#7a4a3a') + r(96, 440, 188, 186, '#9c5a44') + p('M96 470h188M96 500h188M96 530h188M96 560h188M96 590h188', 'none', 'stroke="#7f4635" stroke-width="2"')
      + ids.slice(0, 6).map((id, i) => win(id, i < 3 ? 112 + i * 60 : 112 + (i - 3) * 60 + (ids.length === 5 ? 60 : 0), i < 3 ? 456 : 536, 38, 50)).join('') + r(112, 546, 40, 80, '#1f2a6b', 'rx="3"') + c(144, 590, 3, '#f7c21c')
      + `<g transform="translate(244 386)">${c(0, 0, 40, '#f7c21c')}${c(0, 0, 35, '#ffd27a')}<g transform="translate(0 46) scale(.62)">${person(0, 0, 1, { skin: SKIN[1], top: '#3d4fa8', bottom: '#3d4fa8', dress: true, tie: '#19a7a0', wave: true }).replace('class="person "', 'class="person"')}</g></g>`
      + `<g class="pulse">${c(190, 640, 15, '#2fae6b')}${p('M183 636q7 -7 14 0l-3 4q-4 -3 -8 0z', '#fff')}</g>${r(160, 270, 60, 8, '#3a404a', 'rx="4"')}</g>`
      + p('M70 690L190 660L310 690Z', '#f7c21c') + r(184, 690, 6, 80, '#5a4636') + r(120, G - 34, 140, 10, '#8a5a34') + r(128, G - 24, 8, 44, '#6b4226') + r(244, G - 24, 8, 44, '#6b4226') + [0, 1, 2, 3].map((i) => r(132 + i * 30, G - 52, 20, 18, ['#d8342a', '#f7c21c', '#2fae6b', '#3f7cd9'][i], 'rx="3"')).join('')
      + person(290, G + 6, 0.74, { skin: SKIN[2], top: '#f7c21c', bottom: '#20242c', cls: 'bob' }) + r(300, G - 66, 9, 16, '#20242c', 'rx="2"') };
  },
};

// ---------------------------------------------------------------- vehicles (each its own small SVG, moved by CSS)
export const VEHICLES = {
  danfo: (slogan) => `<svg viewBox="0 0 270 130" class="v-danfo">${r(8, 14, 250, 92, '#f7c21c', 'rx="16"')}${p('M258 40q10 4 10 26v30q0 10 -10 10z', '#e0ad10')}${r(8, 56, 250, 6, '#20242c')}${r(8, 66, 250, 6, '#20242c')}${[24, 78, 132, 190].map((x, i) => r(x, 24, i === 3 ? 54 : 46, 28, '#bfe3ee', 'rx="5"')).join('')}${c(42, 38, 9, SKIN[0])}${c(98, 38, 9, SKIN[2])}${c(216, 38, 9, SKIN[1])}${r(4, 100, 258, 8, '#20242c', 'rx="4"')}${c(64, 106, 19, '#20242c')}${c(64, 106, 8, '#7c8fa3')}${c(206, 106, 19, '#20242c')}${c(206, 106, 8, '#7c8fa3')}${c(262, 84, 5, '#fff3b0')}<text x="136" y="95" font-size="21" font-family="Andika, sans-serif" font-weight="700" text-anchor="middle" fill="#d8342a" lang="yo">${slogan}</text>${r(20, 6, 200, 8, '#55606e', 'rx="3"')}${r(60, -2, 40, 10, '#8a5a34', 'rx="2"')}${r(110, -4, 50, 12, '#d8342a', 'rx="2"')}</svg>`,
  keke: () => `<svg viewBox="0 0 150 120" class="v-keke">${p('M22 96V44Q22 14 60 14H112Q134 14 138 50V96Z', '#f7c21c')}${p('M30 22H118Q132 22 134 44H30Z', '#20242c')}${r(44, 48, 46, 30, '#2b3440', 'rx="4"')}${c(64, 58, 9, SKIN[3])}${r(100, 48, 28, 30, '#bfe3ee', 'rx="4"')}${c(112, 60, 8, SKIN[0])}${r(22, 80, 116, 8, '#2fae6b')}${c(44, 98, 15, '#20242c')}${c(44, 98, 6, '#7c8fa3')}${c(120, 98, 15, '#20242c')}${c(120, 98, 6, '#7c8fa3')}${c(140, 70, 4, '#fff3b0')}</svg>`,
  okada: () => `<svg viewBox="0 0 130 120" class="v-okada">${c(28, 96, 17, '#20242c')}${c(28, 96, 7, '#7c8fa3')}${c(102, 96, 17, '#20242c')}${c(102, 96, 7, '#7c8fa3')}${p('M28 96L50 66H86L102 96', 'none', 'stroke="#d8342a" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"')}${r(40, 58, 46, 12, '#20242c', 'rx="6"')}${p('M92 60L104 44', 'none', 'stroke="#55606e" stroke-width="5" stroke-linecap="round"')}${r(64, 26, 22, 36, '#2fae6b', 'rx="9"')}${c(76, 16, 11, SKIN[1])}${p('M65 14a11 11 0 0 1 22 0z', '#d8342a')}${p('M82 36L102 46', 'none', `stroke="${SKIN[1]}" stroke-width="6" stroke-linecap="round"`)}${r(42, 30, 20, 32, '#8e1e4d', 'rx="8"')}${c(52, 21, 10, SKIN[3])}${p('M42 20a10 10 0 0 1 20 0z', '#f7c21c')}</svg>`,
};

/** The far city, hazy against the sunset: blocks, tanks, a mast, a mosque's dome and a church's gable among them. */
export function skyline(width) {
  const h = (k) => { const x = Math.sin(k * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; let far = '', near = '', x = -40, i = 0;
  while (x < width) { const w = 60 + h(i) * 90, t = 250 + h(i + 50) * 210; far += r(x, t, w, 760 - t, '#c98a8f'); if (h(i + 7) > 0.6) far += r(x + w * 0.3, t - 26, 18, 26, '#c98a8f') + r(x + w * 0.3 - 6, t - 44, 30, 20, '#c98a8f', 'rx="5"'); x += w + h(i + 3) * 26; i++; }
  x = -20; i = 0;
  while (x < width) {
    const w = 70 + h(i + 200) * 110, t = 390 + h(i + 260) * 190, kind = i % 9; near += r(x, t, w, 760 - t, '#8d5a80');
    if (kind === 3) near += `<path d="M${x + w / 2 - 34} ${t}a34 34 0 0 1 68 0z" fill="#8d5a80"/>` + r(x + w / 2 - 2, t - 52, 4, 20, '#8d5a80') + r(x - 14, t - 70, 12, 760 - t + 70, '#8d5a80') + p(`M${x - 16} ${t - 70}l8 -22l8 22z`, '#8d5a80');
    else if (kind === 6) near += p(`M${x} ${t}L${x + w / 2} ${t - 56}L${x + w} ${t}Z`, '#8d5a80') + r(x + w / 2 - 2, t - 86, 4, 32, '#8d5a80') + r(x + w / 2 - 10, t - 76, 20, 4, '#8d5a80');
    else if (kind === 1) near += p(`M${x + w / 2 - 14} ${t}L${x + w / 2} ${t - 170}L${x + w / 2 + 14} ${t}Z`, 'none', 'stroke="#8d5a80" stroke-width="4"') + p(`M${x + w / 2 - 9} ${t - 60}h18M${x + w / 2 - 5} ${t - 110}h10`, 'none', 'stroke="#8d5a80" stroke-width="3"') + c(x + w / 2, t - 172, 4, '#ff5a4a', 'class="blink"');
    else if (kind === 4) near += r(x + w * 0.2, t - 22, 6, 22, '#8d5a80') + r(x + w * 0.2 - 12, t - 46, 30, 26, '#8d5a80', 'rx="6"');
    for (let k = 0; k < 6; k++) if (h(i * 13 + k) > 0.55) near += r(x + 10 + (k % 3) * (w - 30) / 3, t + 18 + Math.floor(k / 3) * 40 + h(i + k) * 30, 9, 12, '#ffd27a', 'opacity=".75"');
    x += w + h(i + 230) * 40; i++;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(width)} 1000" preserveAspectRatio="xMinYMin meet" aria-hidden="true">${far}${near}</svg>`;
}

/** The whole street. `places`: [{ id, ids }] left to right. `signs`: { placeId: TEXT }.
 * Returns { svg, width, spots: { id: { x, w, top } } }. */
export function build(places, signs) {
  let x = 150, body = '', deco = ''; const spots = {}, GAP = 54;
  places.forEach((pl, i) => {
    const d = PLACE[pl.id](pl.ids, signs[pl.id] ?? ''); spots[pl.id] = { x, w: d.w, top: d.top };
    body += `<g class="place" data-place="${pl.id}" transform="translate(${x} 0)"><ellipse class="aura" cx="${d.w / 2}" cy="${n((d.top + G) / 2)}" rx="${n(d.w * 0.72)}" ry="${n((G - d.top) * 0.78)}"/><g class="squash">${d.svg}</g><rect class="hit" x="0" y="${n(d.top - 10)}" width="${d.w}" height="${n(G - d.top + 60)}"/></g>`;
    const gx = x + d.w + GAP / 2; deco += i % 3 === 0 ? palm(gx, G + 6, 0.92) : i % 3 === 1 ? r(gx - 4, 300, 8, 480, '#4a3a30') + r(gx - 34, 318, 68, 6, '#4a3a30') + r(gx - 26, 344, 52, 5, '#4a3a30') : tree(gx, G + 6, 0.5);
    x += d.w + GAP;
  });
  const W = x + 110;
  // wires from pole to pole across the whole street: a city street has a sky full of them
  let wires = ''; const poles = places.map((pl, i) => (i % 3 === 1 ? spots[pl.id].x + spots[pl.id].w + GAP / 2 : null)).filter(Boolean), ends = [-40, ...poles, W + 40];
  for (let i = 0; i < ends.length - 1; i++) { const a = ends[i], b = ends[i + 1], m = (a + b) / 2; wires += `<path d="M${a} 320Q${m} 372 ${b} 320M${a} 346Q${m} 404 ${b} 346" fill="none" stroke="#3a2c30" stroke-width="2.2" opacity=".75"/>`; }
  let road = r(0, G - 76, W, 76, '#d9b98a') + r(0, G - 76, W, 8, '#b5532a', 'opacity=".5"'); // the long wall behind everything
  road += r(0, G, W, 52, '#d6b48a') + r(0, G + 44, W, 8, '#8a6a4f');
  for (let k = 0; k < W; k += 56) road += r(k, G + 44, 28, 8, '#20242c') + r(k + 28, G + 44, 28, 8, '#f7c21c');
  road += r(0, G + 52, W, 148, '#5d6270') + r(0, G + 52, W, 148, 'url(#roadshade)');
  for (let k = 20; k < W; k += 130) road += r(k, G + 122, 62, 7, '#f3e2c4', 'opacity=".8" rx="3"');
  road += r(0, 970, W, 30, '#8a6a4f');
  const defs = `<defs><linearGradient id="sun" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#ffd27a" stop-opacity=".42"/><stop offset=".45" stop-color="#ffd27a" stop-opacity="0"/><stop offset="1" stop-color="#3b1f4a" stop-opacity=".26"/></linearGradient><linearGradient id="roadshade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffb26b" stop-opacity=".3"/><stop offset="1" stop-color="#2a1f3a" stop-opacity=".35"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#ffd76a" stop-opacity=".85"/><stop offset=".5" stop-color="#ffb347" stop-opacity=".35"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient><radialGradient id="aura"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset=".55" stop-color="#ffd45c" stop-opacity=".45"/><stop offset="1" stop-color="#ffd45c" stop-opacity="0"/></radialGradient></defs>`;
  return { width: W, spots, svg: `<svg xmlns="http://www.w3.org/2000/svg" id="world" viewBox="0 0 ${W} 1000" preserveAspectRatio="xMinYMin meet" font-family="Andika, sans-serif" font-weight="700">${defs}${road}${deco}${body}${wires}</svg>` };
}
