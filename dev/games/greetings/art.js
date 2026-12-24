// Everything drawn, in code: a city sky that follows the hour, flats, a school gate, a tailor's shop, a festival street,
// rooms, and people who can bow, kneel, lie down to greet, wave, cheer and look puzzled (the poses are CSS on classes).
// One 400 x 400 picture per scene, cropped to fit ("slice"), so the middle 300 units hold what matters.
// The only Yorùbá written on signs is kit spelling: ỌJÀ, OÚNJẸ, ILÉ-ÌWÉ, AṢỌ.

const lerp = (a, b, t) => a + (b - a) * t;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); };

// hour, sky top, sky bottom, how dark the city is, how far the lights are on
const SKY = [[6, '#86a8e0', '#ffc9a0', 0.16, 0.25], [7.5, '#6fbcf0', '#ffe9c9', 0.02, 0], [11, '#3ea6f2', '#cdeeff', 0, 0], [15, '#4aa5ee', '#d9f0ff', 0, 0],
  [17, '#6c9be0', '#ffd79c', 0.06, 0.05], [18.4, '#5b5cb2', '#ff9a68', 0.24, 0.45], [19.4, '#2b2e70', '#c9697c', 0.42, 0.85], [20.6, '#0e1442', '#27316f', 0.55, 1], [22, '#0b1038', '#1d2760', 0.58, 1]];
/** The sky at an hour of the day (6 to 22): colours, darkness, and where the sun and moon are in the 400 x 400 picture. */
export function skyAt(hour) {
  let i = 0; while (i < SKY.length - 2 && hour > SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], t = Math.max(0, Math.min(1, (hour - a[0]) / (b[0] - a[0])));
  const x = lerp(52, 348, (hour - 6) / 16), up = Math.sin(Math.PI * Math.max(0, Math.min(1, (hour - 6) / 13)));
  const moonUp = Math.sin((Math.PI / 2) * Math.max(0, Math.min(1, (hour - 19) / 3)));
  return { top: mix(a[1], b[1], t), bottom: mix(a[2], b[2], t), dark: lerp(a[3], b[3], t), night: lerp(a[4], b[4], t),
    sun: { x, y: 236 - up * 150, on: hour < 19.3 }, moon: { x, y: 232 - moonUp * 150, on: hour > 18.9 }, low: up < 0.5 && hour > 12 };
}
/** Puts an hour's sky on a scene (its root carries the colours as CSS variables; the sun and moon are moved). */
export function setSky(root, hour) {
  const s = skyAt(hour), st = root.style;
  st.setProperty('--sky1', s.top); st.setProperty('--sky2', s.bottom); st.setProperty('--dark', s.dark.toFixed(3)); st.setProperty('--night', s.night.toFixed(3));
  const sun = root.querySelector('.sun'), moon = root.querySelector('.moon');
  if (sun) { sun.setAttribute('transform', `translate(${s.sun.x.toFixed(1)} ${s.sun.y.toFixed(1)})`); sun.style.opacity = s.sun.on ? 1 : 0; sun.classList.toggle('low', s.low || hour < 7.2); }
  if (moon) { moon.setAttribute('transform', `translate(${s.moon.x.toFixed(1)} ${s.moon.y.toFixed(1)})`); moon.style.opacity = s.moon.on ? Math.min(1, (hour - 18.9) * 2) : 0; }
  return s;
}

// ---------------------------------------------------------------- people
const PATTERNS = `<pattern id="pt-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#fff" opacity=".75"/><circle cx="6" cy="6" r="1.5" fill="#ffd45e"/></pattern>
<pattern id="pt-zig" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0,6 L5,2 L10,6" fill="none" stroke="#ffd45e" stroke-width="2"/></pattern>
<pattern id="pt-ring" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3.4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/><circle cx="6" cy="6" r="1" fill="#e4572e"/></pattern>
<pattern id="pt-stripe" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="3" height="6" fill="#fff" opacity=".35"/></pattern>`;

/** One person, feet at (x, y). kind: adult | child | tot. wear: shirt | dress | agbada | uniform. head: short | grey |
 *  puffs | braids | gele | cap | hijab | twists. dir: which way they turn to greet (1 right, -1 left). */
export function person(p) {
  const { id, x, y, s = 1, kind = 'adult', wear = 'shirt', head = 'short', skin = '#7b4a2d', top = '#e4572e', bottom = '#2c3966', hair = '#1c1310', wrap = '#d93f6e', pat = '', dir = 1, glasses = false, bag = false } = p;
  const k = kind === 'child' ? 0.7 : kind === 'tot' ? 0.5 : 1, hs = kind === 'adult' ? 1 : kind === 'child' ? 1.22 : 1.45, legs = wear === 'dress' || wear === 'uniform-skirt' ? skin : bottom;
  const shoe = kind === 'adult' ? '#2b2118' : '#f4f1ea', hy = -86 - (hs - 1) * 9; // head centre
  const skirt = wear === 'dress' ? `<path d="M-13,-46 L13,-46 L17,-13 L-17,-13Z" fill="${top}"/>${pat ? `<path d="M-13,-46 L13,-46 L17,-13 L-17,-13Z" fill="url(#${pat})"/>` : ''}` : wear === 'uniform-skirt' ? `<path d="M-13,-44 L13,-44 L16,-20 L-16,-20Z" fill="${bottom}"/>` : '';
  const kskirt = wear === 'dress' ? `<path d="M-14,-27 L14,-27 L${-16 * dir},-3 L${-22 * dir},-3 L-16,-6Z" fill="${top}"/>` : wear === 'uniform-skirt' ? `<path d="M-14,-25 L14,-25 L15,-8 L-15,-8Z" fill="${bottom}"/>` : '';
  const torso = wear === 'agbada'
    ? `<path d="M-21,-70 Q0,-80 21,-70 L25,-24 L-25,-24Z" fill="${top}"/>${pat ? `<path d="M-21,-70 Q0,-80 21,-70 L25,-24 L-25,-24Z" fill="url(#${pat})"/>` : ''}<path d="M-5,-74 L0,-56 L5,-74" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>`
    : `<rect x="-13" y="-75" width="26" height="38" rx="9" fill="${top}"/>${pat ? `<rect x="-13" y="-75" width="26" height="38" rx="9" fill="url(#${pat})"/>` : ''}${wear.startsWith('uniform') ? `<path d="M-5,-75 L0,-68 L5,-75" fill="#fff"/><rect x="-1.5" y="-68" width="3" height="12" fill="${bottom}"/>` : ''}`;
  const arm = (sx) => `<g class="p-arm ${sx < 0 ? 'p-armL' : 'p-armR'}" style="transform-origin:${sx * 12}px -69px"><path d="M${sx * 13},-69 L${sx * 17},-45" stroke="${wear === 'agbada' ? top : top}" stroke-width="8" stroke-linecap="round"/><circle cx="${sx * 17.5}" cy="-42" r="4.3" fill="${skin}"/></g>`;
  const r = 11 * hs;
  const hairs = {
    short: `<path d="M${-r},${hy - 2} a${r},${r} 0 0 1 ${2 * r},0 q${-r},${-r * 0.75} ${-2 * r},0Z" fill="${hair}"/>`,
    grey: `<path d="M${-r},${hy - 2} a${r},${r} 0 0 1 ${2 * r},0 q${-r},${-r * 0.7} ${-2 * r},0Z" fill="#cfcfd4"/>`,
    twists: `<path d="M${-r},${hy - 2} a${r},${r} 0 0 1 ${2 * r},0 q${-r},${-r * 0.6} ${-2 * r},0Z" fill="${hair}"/>${[-0.7, -0.25, 0.25, 0.7].map((f) => `<circle cx="${f * r}" cy="${hy - r * 0.98 + Math.abs(f) * 3}" r="${r * 0.26}" fill="${hair}"/>`).join('')}`,
    puffs: `<circle cx="${-r * 0.95}" cy="${hy - r * 0.75}" r="${r * 0.55}" fill="${hair}"/><circle cx="${r * 0.95}" cy="${hy - r * 0.75}" r="${r * 0.55}" fill="${hair}"/><path d="M${-r},${hy - 2} a${r},${r} 0 0 1 ${2 * r},0 q${-r},${-r * 0.75} ${-2 * r},0Z" fill="${hair}"/><circle cx="${-r * 0.95}" cy="${hy - r * 0.3}" r="1.8" fill="${wrap}"/><circle cx="${r * 0.95}" cy="${hy - r * 0.3}" r="1.8" fill="${wrap}"/>`,
    braids: `<path d="M${-r - 1},${hy - 2} a${r + 1},${r + 1} 0 0 1 ${2 * r + 2},0 l1,${r * 1.5} q-3,2 -5,0 l-1,${-r * 1.2} q${-r + 3},${-r * 0.5} ${-2 * r + 6},0 l-1,${r * 1.2} q-3,2 -5,0Z" fill="${hair}"/><circle cx="${-r - 1}" cy="${hy + r * 1.45}" r="2" fill="${wrap}"/><circle cx="${r + 1}" cy="${hy + r * 1.45}" r="2" fill="${wrap}"/>`,
    gele: `<path d="M${-r - 3},${hy - 3} q-2,${-r * 1.5} ${r * 0.8},${-r * 1.75} q${r * 1.6},${-r * 0.5} ${r * 2.3},${r * 0.5} q2,${r * 0.6} -1,${r * 1.1} q${-r},${-r * 0.8} ${-2 * r - 2},0.5Z" fill="${wrap}"/><path d="M${-r * 0.6},${hy - r * 1.55} q${r * 0.9},${r * 0.3} ${r * 2.2},${r * 0.5}" fill="none" stroke="#fff" stroke-width="1.3" opacity=".5"/>`,
    cap: `<path d="M${-r},${hy - 4} q-1,${-r * 1.05} ${r},${-r * 1.15} q${r * 1.1},0.5 ${r * 1.15},${r * 0.85} q${-r},${-r * 0.35} ${-2.15 * r},${r * 0.3}Z" fill="${wrap}"/>`,
    hijab: `<path d="M${-r - 3},${hy + 1} a${r + 3},${r + 3.5} 0 0 1 ${2 * r + 6},0 l3,${r * 1.9} q${-r - 6},7 ${-2 * r - 12},0Z" fill="${wrap}"/>`,
  };
  const under = head === 'hijab' ? hairs.hijab : '', over = head === 'hijab' ? `<path d="M${-r},${hy - 3} a${r},${r} 0 0 1 ${2 * r},0 q${-r},${-r * 0.55} ${-2 * r},0Z" fill="${wrap}"/>` : hairs[head] ?? hairs.short;
  const spec = glasses ? `<g fill="none" stroke="#2b2118" stroke-width="1.2"><circle cx="-4.4" cy="${hy}" r="3.4"/><circle cx="4.4" cy="${hy}" r="3.4"/><path d="M-1,${hy} h2"/></g>` : '';
  const face = `<g class="p-face"><circle class="p-eye" cx="${-4.4 * hs}" cy="${hy}" r="${1.5 * hs}" fill="#2b2118"/><circle class="p-eye" cx="${4.4 * hs}" cy="${hy}" r="${1.5 * hs}" fill="#2b2118"/>
    <circle cx="${-7 * hs}" cy="${hy + 4 * hs}" r="${2.2 * hs}" fill="#e4572e" opacity=".28"/><circle cx="${7 * hs}" cy="${hy + 4 * hs}" r="${2.2 * hs}" fill="#e4572e" opacity=".28"/>
    <path class="p-smile" d="M${-4 * hs},${hy + 4.5 * hs} q${4 * hs},${4 * hs} ${8 * hs},0" fill="none" stroke="#2b2118" stroke-width="1.7" stroke-linecap="round"/>
    <path class="p-grin" d="M${-5 * hs},${hy + 3.5 * hs} q${5 * hs},${7 * hs} ${10 * hs},0Z" fill="#fff" stroke="#2b2118" stroke-width="1.4" stroke-linejoin="round"/>
    <circle class="p-oh" cx="0" cy="${hy + 6 * hs}" r="${2.1 * hs}" fill="#2b2118"/>${spec}</g>`;
  return `<g class="pp k-${kind} ${dir > 0 ? 'dr' : 'dl'}" data-p="${id ?? ''}" transform="translate(${x} ${y}) scale(${(s * k).toFixed(3)})" style="--dir:${dir}">
  <ellipse class="p-shadow" cx="0" cy="1" rx="20" ry="4.5" fill="#000" opacity=".16"/>
  <g class="p-all">
    <g class="p-stand"><path d="M-6.5,-42 V-4 M6.5,-42 V-4" stroke="${legs}" stroke-width="9.5" stroke-linecap="round"/><ellipse cx="-8" cy="-2" rx="7.5" ry="3.8" fill="${shoe}"/><ellipse cx="8" cy="-2" rx="7.5" ry="3.8" fill="${shoe}"/>${skirt}</g>
    <g class="p-kneel"><path d="M-6.5,-23 V-6 H${-24 * dir} M6.5,-23 V-6 H${-20 * dir}" fill="none" stroke="${legs}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${-27 * dir}" cy="-5" rx="5" ry="3.8" fill="${shoe}"/>${kskirt}</g>
    <g class="p-up">${bag ? `<path d="M10,-72 L-12,-44" stroke="#3a2a1c" stroke-width="2.5"/><rect x="-22" y="-50" width="17" height="14" rx="3" fill="#3a2a1c"/>` : ''}
      ${arm(-1)}${torso}${arm(1)}
      <g class="p-head" style="transform-origin:0px -76px"><rect x="-3.5" y="-80" width="7" height="8" fill="${skin}"/>${under}<circle cx="0" cy="${hy}" r="${r}" fill="${skin}"/><circle cx="${-r}" cy="${hy + 1}" r="${2.4 * hs}" fill="${skin}"/><circle cx="${r}" cy="${hy + 1}" r="${2.4 * hs}" fill="${skin}"/>${face}${over}
        <circle class="p-crown" cx="0" cy="${hy}" r="${r + 0.5}" fill="${head === 'gele' || head === 'cap' || head === 'hijab' ? wrap : head === 'grey' ? '#cfcfd4' : hair}"/></g>
    </g>
  </g>
  <g class="p-q" transform="translate(${16 * hs} ${hy - r - 10})"><circle r="10" fill="#fff" stroke="#2b2118" stroke-width="1.5"/><text y="5.5" text-anchor="middle" font-size="15" font-weight="700" fill="#e4572e">?</text></g>
  <ellipse class="p-ring" cx="0" cy="0" rx="30" ry="8" fill="none" stroke="#fff" stroke-width="3.5" stroke-dasharray="9 7"/>
  <path class="p-pin" d="M-8,${(-86 - (hs - 1) * 9 - 11 * hs - 22).toFixed(1)} h16 l-8,11Z" fill="#ffd23f" stroke="#2b2118" stroke-width="1.5" stroke-linejoin="round"/>
  <g class="p-done" transform="translate(0 ${hy - r - 22})"><circle r="9" fill="#29a36a"/><path d="M-4,0 l3,3 l5,-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>
  <rect class="p-hit" x="-34" y="${hy - r - 10}" width="68" height="${-(hy - r - 10) + 8}" fill="transparent"/>
</g>`;
}

const CAST = {
  me: { kind: 'child', wear: 'shirt', head: 'twists', skin: '#8a5433', top: '#f7c21c', bottom: '#2f6fb5' },
  mama: { wear: 'dress', head: 'braids', skin: '#7b4a2d', top: '#1c8f86', pat: 'pt-dots', wrap: '#f2b33d' },
  teacher: { wear: 'dress', head: 'short', skin: '#6a3f26', top: '#b3407a', pat: 'pt-stripe', glasses: true },
  friend: { kind: 'child', wear: 'uniform', head: 'short', skin: '#6a3f26', top: '#fdfdfd', bottom: '#2e7d4f' },
  grandma: { wear: 'dress', head: 'gele', skin: '#6f4428', top: '#6b3fa0', pat: 'pt-ring', wrap: '#f0a03a', glasses: true },
  cousin: { kind: 'child', wear: 'shirt', head: 'puffs', skin: '#7b4a2d', top: '#ef6f9a', bottom: '#3a3f6e', wrap: '#f7c21c' },
  baba: { wear: 'shirt', head: 'short', skin: '#5f3a22', top: '#e9eef6', bottom: '#27314f', bag: true },
  auntie1: { wear: 'dress', head: 'gele', skin: '#7b4a2d', top: '#d93f6e', pat: 'pt-zig', wrap: '#2aa6a0' },
  auntie2: { wear: 'dress', head: 'hijab', skin: '#8a5433', top: '#2f6fb5', pat: 'pt-dots', wrap: '#f3e2c0' },
  uncle: { wear: 'agbada', head: 'cap', skin: '#5f3a22', top: '#2e9a63', pat: 'pt-stripe', wrap: '#1f6f47' },
  pal: { kind: 'child', wear: 'shirt', head: 'short', skin: '#5f3a22', top: '#e4572e', bottom: '#2b2118' },
  twinA: { kind: 'child', wear: 'dress', head: 'puffs', skin: '#8a5433', top: '#8a5bd6', wrap: '#fff' },
  twinB: { kind: 'child', wear: 'shirt', head: 'twists', skin: '#8a5433', top: '#8a5bd6', bottom: '#27314f' },
  tailor: { wear: 'shirt', head: 'grey', skin: '#6a3f26', top: '#f2b33d', pat: 'pt-ring', bottom: '#3a2a1c', glasses: true },
  tot: { kind: 'tot', wear: 'shirt', head: 'short', skin: '#7b4a2d', top: '#7fd0c6', bottom: '#e4572e' },
};
const cast = (name, o) => person({ ...CAST[name], ...o });

// ---------------------------------------------------------------- places
const tower = (x, w, h, c, { tank = false, dish = false, mast = false, cols = Math.max(2, Math.round(w / 15)) } = {}) => {
  const y = 300 - h, rows = Math.floor((h - 14) / 17), cw = (w - 10) / cols; let win = '', lit = '';
  for (let r = 0; r < rows; r++) for (let c2 = 0; c2 < cols; c2++) {
    const wx = x + 6 + c2 * cw, wy = y + 10 + r * 17, on = (r * 7 + c2 * 3 + Math.round(x)) % 5 < 3;
    win += `<rect x="${wx.toFixed(1)}" y="${wy}" width="${(cw - 5).toFixed(1)}" height="10" rx="1.5"/>`; if (on) lit += `<rect x="${wx.toFixed(1)}" y="${wy}" width="${(cw - 5).toFixed(1)}" height="10" rx="1.5"/>`;
  }
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h + 4}" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="5" fill="#000" opacity=".12"/>
    <g fill="#35506e" opacity=".72">${win}</g><g class="lit" fill="#ffd76a">${lit}</g>
    ${tank ? `<rect x="${x + w * 0.2}" y="${y - 16}" width="18" height="16" rx="3" fill="#20242c"/><rect x="${x + w * 0.2 - 1}" y="${y - 18}" width="20" height="4" rx="2" fill="#2f3540"/>` : ''}
    ${dish ? `<path d="M${x + w - 20},${y - 2} q8,-16 16,-10 q-3,10 -16,10Z" fill="#e8e8ee"/><path d="M${x + w - 12},${y} v-6" stroke="#888" stroke-width="2"/>` : ''}
    ${mast ? `<path d="M${x + w / 2},${y} l-5,-46 h10Z M${x + w / 2 - 3.5},${y - 30} h7 M${x + w / 2 - 2.4},${y - 16} h5" fill="none" stroke="#c9404a" stroke-width="1.6"/><circle class="lit" cx="${x + w / 2}" cy="${y - 48}" r="2.6" fill="#ff4d4d"/>` : ''}</g>`;
};
const danfo = (x, y, s = 1) => `<g class="danfo" transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="-26" width="62" height="24" rx="5" fill="#f7c21c"/><rect x="0" y="-13" width="62" height="3.2" fill="#1d1d1d"/><rect x="0" y="-8" width="62" height="3.2" fill="#1d1d1d"/>
  <g fill="#bfe3f5"><rect x="5" y="-23" width="11" height="8" rx="1.5"/><rect x="19" y="-23" width="11" height="8" rx="1.5"/><rect x="33" y="-23" width="11" height="8" rx="1.5"/><path d="M47,-23 h8 q4,0 5,8 h-13Z"/></g>
  <circle cx="14" cy="-1" r="5.5" fill="#1d1d1d"/><circle cx="48" cy="-1" r="5.5" fill="#1d1d1d"/><circle cx="14" cy="-1" r="2" fill="#aaa"/><circle cx="48" cy="-1" r="2" fill="#aaa"/><circle class="lit" cx="61" cy="-7" r="2.6" fill="#fff3b0"/></g>`;
const keke = (x, y, s = 1) => `<g class="keke" transform="translate(${x} ${y}) scale(${s})"><path d="M2,-4 v-14 q0,-10 12,-10 h14 q8,0 10,10 l3,14Z" fill="#f7c21c"/><path d="M8,-24 h18 q5,0 7,8 h-25Z" fill="#bfe3f5"/><rect x="2" y="-9" width="39" height="3" fill="#1d1d1d"/>
  <circle cx="9" cy="-1" r="4.6" fill="#1d1d1d"/><circle cx="34" cy="-1" r="4.6" fill="#1d1d1d"/><circle class="lit" cx="41" cy="-7" r="2" fill="#fff3b0"/></g>`;
const sign = (x, y, w, text, bg = '#d93f6e', fg = '#fff') => `<g><rect x="${x}" y="${y}" width="${w}" height="20" rx="3" fill="${bg}"/><rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="17" rx="2" fill="none" stroke="${fg}" stroke-width="1" opacity=".6"/><text x="${x + w / 2}" y="${y + 14.6}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${fg}" lang="yo">${text}</text></g>`;
const stars = () => { let s = '', k = 7; for (let i = 0; i < 46; i++) { k = (k * 1103515245 + 12345) % 2147483648; const x = k % 400; k = (k * 1103515245 + 12345) % 2147483648; const y = k % 215; s += `<circle cx="${x}" cy="${y}" r="${i % 5 === 0 ? 1.7 : 1}" fill="#fff" opacity="${0.45 + (i % 3) * 0.25}"/>`; } return s; };

/** The city under a sky that follows the hour. Everything above y = 300 is skyline; the caller adds a foreground. */
function city() {
  return `<rect class="skyfill" x="-200" y="-300" width="800" height="700" fill="url(#g-sky)"/>
  <g class="stars">${stars()}</g>
  <g class="sun"><circle class="sun-glow" r="46" fill="#fff3b0" opacity=".35"/><circle class="sun-disc" r="25" fill="#ffd23f"/><circle r="25" fill="none" stroke="#fff" stroke-width="2.5" opacity=".55"/></g>
  <g class="moon"><circle r="19" fill="#fdf6d8"/><circle cx="7" cy="-5" r="16" fill="var(--sky1)"/></g>
  <g class="cloud" opacity=".9"><path d="M40,92 q4,-16 20,-12 q8,-14 24,-6 q16,-4 16,12 q8,2 6,10 h-70 q-8,-4 4,-4Z" fill="#fff"/><path d="M262,60 q4,-12 16,-9 q7,-10 19,-4 q12,-2 12,9 q6,2 4,8 h-53 q-6,-3 2,-4Z" fill="#fff" opacity=".85"/></g>
  <g class="far" opacity=".55"><path d="M-200,300 V236 h60 v-30 h34 v44 h40 v-66 h22 v-22 h12 v22 h20 v70 h36 v-40 h44 v52 h30 v-84 h40 v60 h28 v-30 h50 v46 h34 v-58 h38 v36 h44 v-70 h30 v90 h52 v-44 h40 v52 h60 V300Z" fill="var(--sky1)" style="filter:brightness(.72)"/></g>
  ${tower(-70, 62, 96, '#c9b79a', { tank: true })}${tower(-4, 60, 150, '#e8d9b8', { tank: true })}${tower(60, 50, 96, '#c96f4a', { dish: true })}${tower(114, 70, 178, '#5f8fa8', { mast: true })}
  ${tower(188, 54, 118, '#efe2c6', { tank: true })}${tower(246, 64, 156, '#d9a05b', { dish: true })}${tower(314, 52, 104, '#7fa58c', { tank: true })}${tower(370, 70, 140, '#d7c9ae', { dish: true })}${tower(444, 60, 100, '#c96f4a')}
  <rect x="-200" y="300" width="800" height="100" fill="#6f6a66"/><rect x="-200" y="296" width="800" height="6" fill="#b9b0a4"/>
  <g fill="#f4ead6">${[-180, -120, -60, 0, 60, 120, 180, 240, 300, 360, 420, 480].map((x) => `<rect x="${x}" y="316" width="30" height="3"/>`).join('')}</g>
  <rect class="shade" x="-200" y="80" width="800" height="330" fill="#0b1030"/>
  <g class="lamps">${[30, 150, 270, 390].map((x) => `<path d="M${x},300 v-44 h12" fill="none" stroke="#3b3b44" stroke-width="2.4"/><circle class="lit" cx="${x + 13}" cy="257" r="4" fill="#ffe9a0"/><circle class="halo" cx="${x + 13}" cy="257" r="13" fill="#ffe9a0"/>`).join('')}</g>`;
}
const DEFS = `<defs><linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset=".78" style="stop-color:var(--sky2)"/></linearGradient>
<linearGradient id="g-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>${PATTERNS}</defs>`;
const svg = (cls, inner, vb = '0 0 400 400') => `<svg class="art ${cls}" viewBox="${vb}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${DEFS}${inner}</svg>`;

const windowOn = (x, y, w, h) => `<g><rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="5" fill="#f6efe2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#g-win)"/>
  <g class="win-sun"><circle cx="${x + w * 0.7}" cy="${y + h * 0.36}" r="${h * 0.16}" fill="#ffd23f"/></g><g class="win-moon"><circle cx="${x + w * 0.7}" cy="${y + h * 0.36}" r="${h * 0.13}" fill="#fdf6d8"/></g>
  <path d="M${x},${y + h} v-${h * 0.3} h${w * 0.16} v-${h * 0.2} h${w * 0.2} v${h * 0.12} h${w * 0.2} v-${h * 0.26} h${w * 0.18} v${h * 0.2} h${w * 0.26} V${y + h}Z" fill="#40587a" opacity=".8"/>
  <rect class="shade" x="${x}" y="${y}" width="${w}" height="${h}" fill="#0b1030"/>
  <path d="M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}" stroke="#f6efe2" stroke-width="3"/></g>`;
const fan = (x, y) => `<g><path d="M${x},${y} v-62" stroke="#444" stroke-width="3.5"/><ellipse cx="${x}" cy="${y}" rx="15" ry="4" fill="#444"/><circle cx="${x}" cy="${y - 74}" r="17" fill="#e9eef6" stroke="#444" stroke-width="2"/><g class="fan-blades" style="transform-origin:${x}px ${y - 74}px"><path d="M${x},${y - 74} q-12,-4 -12,-12 q10,-2 12,12Z M${x},${y - 74} q12,-4 12,-12 q-10,-2 -12,12Z M${x},${y - 74} q-4,12 4,14 q5,-8 -4,-14Z" fill="#3f7cd9"/></g><circle cx="${x}" cy="${y - 74}" r="3" fill="#444"/></g>`;
const sofa = (x, y, c = '#3f7cd9') => `<g><rect x="${x}" y="${y - 52}" width="124" height="40" rx="12" fill="${c}"/><rect x="${x - 9}" y="${y - 36}" width="142" height="32" rx="10" fill="${c}" style="filter:brightness(.88)"/><rect x="${x + 8}" y="${y - 44}" width="30" height="24" rx="6" fill="#f2b33d"/><rect x="${x + 8}" y="${y - 44}" width="30" height="24" rx="6" fill="url(#pt-zig)" opacity=".7"/><rect x="${x}" y="${y - 6}" width="8" height="8" fill="#3a2a1c"/><rect x="${x + 116}" y="${y - 6}" width="8" height="8" fill="#3a2a1c"/></g>`;
const door = (x, y, open) => `<g><rect x="${x - 5}" y="${y - 150}" width="78" height="150" fill="#3a2a1c"/><rect x="${x}" y="${y - 145}" width="68" height="145" fill="${open ? '#f7dfae' : '#8b5a2b'}"/>${open ? `<path d="M${x + 68},${y - 145} l26,-9 v163 l-26,-9Z" fill="#8b5a2b"/><circle cx="${x + 88}" cy="${y - 70}" r="3" fill="#f2b33d"/>` : `<circle cx="${x + 58}" cy="${y - 70}" r="3.5" fill="#f2b33d"/><rect x="${x + 9}" y="${y - 135}" width="50" height="56" rx="3" fill="#7a4d22"/><rect x="${x + 9}" y="${y - 70}" width="50" height="58" rx="3" fill="#7a4d22"/>`}</g>`;
const frame = (x, y) => `<g><rect x="${x}" y="${y}" width="50" height="38" rx="2" fill="#3a2a1c"/><rect x="${x + 4}" y="${y + 4}" width="42" height="30" fill="#ffe7bd"/><circle cx="${x + 17}" cy="${y + 18}" r="6" fill="#7b4a2d"/><circle cx="${x + 32}" cy="${y + 16}" r="7" fill="#6a3f26"/><path d="M${x + 8},${y + 34} q9,-12 18,0Z" fill="#1c8f86"/><path d="M${x + 22},${y + 34} q10,-14 20,0Z" fill="#e4572e"/></g>`;
const tv = (x, y) => `<g><rect x="${x - 8}" y="${y - 18}" width="108" height="18" rx="3" fill="#5b3a21"/><rect x="${x}" y="${y - 78}" width="92" height="56" rx="4" fill="#15181f"/><rect class="tv-glow" x="${x + 5}" y="${y - 73}" width="82" height="46" rx="2" fill="#3f7cd9"/><path d="M${x + 5},${y - 36} l22,-18 l16,12 l18,-22 l26,28Z" fill="#29a36a" opacity=".8"/></g>`;
const bunting = (y, n = 10, sag = 46) => { const c = ['#e4572e', '#f7c21c', '#29a36a', '#3f7cd9', '#b05ad6']; let s = `<path d="M-40,${y} Q200,${y + sag} 440,${y}" fill="none" stroke="#2b2118" stroke-width="1.5"/>`; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = -40 + 480 * t, yy = y + sag * 2 * t * (1 - t); s += `<path d="M${x - 9},${yy + 1} h18 l-9,19Z" fill="${c[i % 5]}"/>`; } return `<g class="bunting">${s}</g>`; };
const room = (wall, floor, inner) => `<rect x="-200" y="-300" width="800" height="640" fill="${wall}"/><rect x="-200" y="318" width="800" height="6" fill="#00000022"/><rect x="-200" y="322" width="800" height="110" fill="${floor}"/>
  <g stroke="#00000014" stroke-width="2">${[-150, -60, 30, 120, 210, 300, 390, 480].map((x) => `<path d="M${x},322 l-42,100"/>`).join('')}<path d="M-200,352 h800"/></g>${inner}<rect class="shade room-shade" x="-200" y="-300" width="800" height="720" fill="#1a1440"/>`;

const me = (x, dir = 1, y = 368, s = 1.12) => cast('me', { id: 'me', x, y, s, dir });
const balcony = `<rect x="-200" y="372" width="800" height="40" fill="#e9dcc3"/><rect x="-200" y="368" width="800" height="7" fill="#c9b79a"/>
  <g stroke="#2b2118" stroke-width="3" opacity=".8"><path d="M-200,330 h800"/>${Array.from({ length: 34 }, (_, i) => `<path d="M${-196 + i * 24},330 v40"/>`).join('')}</g>`;
const NEAR = '50 112 300 300', WIDE = '20 172 360 240'; // WIDE for the finale, whose picture is short and wide: y from 176 // scenes with people in them are drawn closer: what matters sits in x 75..325, y 135..412

/** A whole scene by name. People carry data-p; the child is data-p="me". */
export function scene(place) {
  switch (place) {
    case 'day': // a third-floor balcony over the road
      return svg('sky', `${city()}${sign(196, 238, 42, 'ỌJÀ', '#1c8f86')}${sign(70, 246, 58, 'OÚNJẸ', '#e4572e')}
        <g class="drive a">${danfo(-120, 322, 1.1)}</g><g class="drive b">${keke(240, 326, 1)}</g>${balcony}
        <g><rect x="322" y="350" width="26" height="20" rx="3" fill="#c96f4a"/><path d="M335,350 q-14,-22 -4,-34 M335,350 q12,-20 4,-36 M335,350 q0,-20 0,-40" fill="none" stroke="#29a36a" stroke-width="4" stroke-linecap="round"/></g>
        ${cast('grandma', { id: 'elder', x: 258, y: 388, s: 1.3, dir: -1 })}${me(146, 1, 388, 1.3)}`);
    case 'home':
      return svg('room', room('#f6d9a8', '#c98f5e', `${windowOn(84, 142, 88, 74)}${frame(194, 150)}${tv(226, 322)}${sofa(64, 326, '#1c8f86')}
        <g><rect x="266" y="212" width="34" height="4" fill="#5b3a21"/><path d="M274,212 v-12 h14 v12" fill="#fff"/><path d="M277,196 q2,-5 0,-9 M284,196 q2,-5 0,-9" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/></g>
        ${cast('mama', { id: 'mama', x: 262, y: 372, s: 1.14, dir: -1 })}${me(132, 1, 376)}`), NEAR);
    case 'school':
      return svg('sky', `${city()}<rect x="-200" y="330" width="800" height="90" fill="#cdbfa6"/>
        <rect x="190" y="150" width="330" height="184" fill="#fbf1da"/><rect x="190" y="150" width="330" height="14" fill="#2e7d4f"/><g fill="#5f8fa8">${[0, 1, 2].map((i) => `<rect x="${208 + i * 52}" y="204" width="36" height="40" rx="2"/><rect x="${208 + i * 52}" y="264" width="36" height="40" rx="2"/>`).join('')}</g>
        <g class="lit" fill="#ffd76a"><rect x="260" y="204" width="36" height="40" rx="2"/></g>
        ${sign(206, 172, 104, 'ILÉ-ÌWÉ', '#2e7d4f')}
        <g fill="#2e7d4f"><rect x="58" y="262" width="12" height="74"/><rect x="170" y="262" width="12" height="74"/></g><g stroke="#2e7d4f" stroke-width="4">${[80, 96, 112, 128, 144, 160].map((x) => `<path d="M${x},270 v64"/>`).join('')}<path d="M66,276 h110 M66,322 h110"/></g>
        <rect class="shade" x="-200" y="100" width="800" height="330" fill="#0b1030"/>
        ${cast('teacher', { id: 'teacher', x: 236, y: 372, s: 1.14, dir: -1 })}${cast('friend', { id: 'friend', x: 300, y: 378, s: 1.12, dir: -1 })}${me(126, 1, 378)}`, NEAR);
    case 'visit':
      return svg('room', room('#dfe9d8', '#b98a62', `${door(66, 322, true)}${windowOn(236, 142, 84, 72)}${frame(176, 150)}${sofa(222, 326, '#b3407a')}
        ${cast('cousin', { id: 'cousin', x: 300, y: 378, s: 1.12, dir: -1 })}${cast('grandma', { id: 'grandma', x: 222, y: 372, s: 1.14, dir: -1 })}${me(120, 1, 378)}`), NEAR);
    case 'door':
      return svg('room', room('#f6d9a8', '#c98f5e', `${windowOn(84, 142, 84, 72)}${frame(184, 150)}${door(246, 322, true)}${sofa(60, 326, '#1c8f86')}
        ${cast('baba', { id: 'baba', x: 262, y: 372, s: 1.16, dir: -1 })}${me(146, 1, 378)}`), NEAR);
    case 'study':
      return svg('room', room('#dfe9d8', '#b98a62', `${windowOn(60, 186, 84, 72)}${frame(176, 196)}
        ${cast('cousin', { id: 'cousin', x: 268, y: 374, s: 1.12, dir: -1 })}
        <g transform="translate(-20 4)"><rect x="232" y="318" width="118" height="9" rx="3" fill="#8b5a2b"/><path d="M242,327 v46 M340,327 v46" stroke="#6b431f" stroke-width="7"/><path d="M262,318 l14,-10 h34 l-12,10Z" fill="#fff" stroke="#c9c2b4"/><path d="M274,312 h22 M271,315 h22" stroke="#9aa3b5" stroke-width="1"/><g class="pencil"><path d="M312,318 l16,-26" stroke="#f7c21c" stroke-width="4" stroke-linecap="round"/></g><rect x="322" y="304" width="18" height="14" rx="2" fill="#e4572e"/></g>${me(120, 1, 378)}`), WIDE);
    case 'party':
      return svg('room', room('#3b2a6b', '#7a4b3a', `${windowOn(160, 150, 80, 64)}${bunting(112)}
        <g class="balloons">${[['#e4572e', 84, 176], ['#f7c21c', 108, 156], ['#29a36a', 318, 170], ['#3f7cd9', 294, 150]].map(([c, x, y]) => `<path d="M${x},${y + 22} q4,40 -2,90" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="15" ry="19" fill="${c}"/><ellipse cx="${x - 5}" cy="${y - 7}" rx="3.5" ry="5" fill="#fff" opacity=".35"/>`).join('')}</g>
        <g transform="translate(176 0)"><rect x="2" y="250" width="44" height="72" rx="4" fill="#15181f"/><circle cx="24" cy="272" r="9" fill="#3a3f4b"/><circle cx="24" cy="300" r="14" fill="#3a3f4b"/><circle class="thump" cx="24" cy="300" r="6" fill="#e4572e"/></g>
        <g class="glow-string">${Array.from({ length: 12 }, (_, i) => `<circle cx="${-10 + i * 38}" cy="${232 + (i % 2) * 7}" r="3.4" fill="${['#ffd76a', '#ff8f6b', '#8fe3c0'][i % 3]}"/>`).join('')}</g>
        <g data-g="aunties">${cast('auntie2', { id: 'aunties', x: 128, y: 362, s: 1, dir: 1 })}${cast('uncle', { id: 'aunties', x: 102, y: 376, s: 1.04, dir: 1 })}${cast('auntie1', { id: 'aunties', x: 156, y: 378, s: 1.04, dir: 1 })}</g>
        ${cast('pal', { id: 'pal', x: 250, y: 374, s: 1.08, dir: -1 })}
        <g data-g="twins">${cast('twinA', { id: 'twins', x: 284, y: 384, s: 1.06, dir: -1 })}${cast('twinB', { id: 'twins', x: 310, y: 378, s: 1.06, dir: -1 })}</g>${me(206, 1, 394)}`), NEAR);
    case 'tailor':
      return svg('sky', `${city()}<rect x="-200" y="330" width="800" height="90" fill="#cdbfa6"/>
        <rect x="170" y="166" width="300" height="168" fill="#f4e3c1"/><path d="M160,166 h320 l-12,-24 h-296Z" fill="#b3407a"/><path d="M160,166 h320 v10 q-16,12 -32,0 q-16,12 -32,0 q-16,12 -32,0 q-16,12 -32,0 q-16,12 -32,0 q-16,12 -32,0 q-16,12 -32,0 q-16,12 -32,0 q-16,12 -32,0 q-16,12 -32,0Z" fill="#fff" opacity=".9"/>
        ${sign(182, 186, 60, 'AṢỌ', '#2b2118', '#f7c21c')}
        <g transform="translate(64 24)">${[['#e4572e', 196], ['#1c8f86', 226], ['#f2b33d', 256]].map(([c, x], i) => `<path d="M${x},196 h22 l3,62 h-28Z" fill="${c}"/><path d="M${x},196 h22 l3,62 h-28Z" fill="url(#${['pt-dots', 'pt-zig', 'pt-ring'][i]})"/><path d="M${x + 4},196 q7,-12 14,0" fill="none" stroke="#3a2a1c" stroke-width="2"/>`).join('')}<path d="M186,190 h108" stroke="#3a2a1c" stroke-width="3"/></g>
        <rect class="shade" x="-200" y="100" width="800" height="330" fill="#0b1030"/>
        ${cast('tailor', { id: 'tailor', x: 276, y: 370, s: 1.12, dir: -1 })}
        <g transform="translate(-22 6)"><rect x="238" y="322" width="112" height="9" rx="3" fill="#8b5a2b"/><path d="M248,331 v40 M340,331 v40" stroke="#6b431f" stroke-width="7"/><path d="M262,322 v-20 q0,-10 12,-10 h30 v8 h-22 v22Z" fill="#20242c"/><rect x="258" y="318" width="52" height="6" rx="2" fill="#20242c"/><g class="needle"><path d="M300,300 v14" stroke="#c9c9d2" stroke-width="2.4"/></g><circle cx="268" cy="298" r="4" fill="#f2b33d"/><path d="M300,322 h44 q8,10 0,22 h-30Z" fill="#1c8f86"/><path d="M300,322 h44 q8,10 0,22 h-30Z" fill="url(#pt-dots)"/></g>${me(120, 1, 378)}`, WIDE);
    case 'festival':
      return svg('sky', `${city()}<rect x="-200" y="330" width="800" height="90" fill="#8a7f78"/>${bunting(176, 12, 22)}
        <g class="fireworks">${[[92, 222, '#ffd76a'], [176, 206, '#ff8f6b'], [338, 214, '#8fe3c0']].map(([x, y, c], i) => `<g class="fw fw${i}" style="transform-origin:${x}px ${y}px" stroke="${c}" stroke-width="2.6" stroke-linecap="round">${Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * Math.PI * 2; return `<path d="M${(x + Math.cos(a) * 8).toFixed(1)},${(y + Math.sin(a) * 8).toFixed(1)} L${(x + Math.cos(a) * 22).toFixed(1)},${(y + Math.sin(a) * 22).toFixed(1)}"/>`; }).join('')}</g>`).join('')}</g>
        <g data-g="crowd">${cast('auntie1', { id: 'crowd', x: 200, y: 356, s: 1.02, dir: -1 })}${cast('uncle', { id: 'crowd', x: 240, y: 362, s: 1.1, dir: -1 })}${cast('grandma', { id: 'crowd', x: 284, y: 364, s: 1.1, dir: -1 })}${cast('auntie2', { id: 'crowd', x: 320, y: 356, s: 1.02, dir: -1 })}${cast('twinA', { id: 'crowd', x: 218, y: 384, s: 1.06, dir: -1 })}${cast('pal', { id: 'crowd', x: 302, y: 386, s: 1.06, dir: -1 })}</g>${me(118, 1, 380)}`, WIDE);
    default: return svg('sky', city());
  }
}

/** The people the machine's first dial stands on the balcony. */
export function whoGroup(id) {
  const y = 388;
  return { elder: cast('grandma', { id: 'who', x: 258, y, s: 1.3, dir: -1 }),
    elders: cast('uncle', { id: 'who', x: 236, y, s: 1.3, dir: -1 }) + cast('auntie1', { id: 'who', x: 300, y: y + 2, s: 1.26, dir: -1 }),
    friends: cast('twinA', { id: 'who', x: 240, y, s: 1.3, dir: -1 }) + cast('twinB', { id: 'who', x: 296, y: y + 2, s: 1.3, dir: -1 }),
    friend: cast('pal', { id: 'who', x: 258, y, s: 1.32, dir: -1 }),
    little: cast('tot', { id: 'who', x: 252, y, s: 1.4, dir: -1 }) }[id];
}
/** The machine's own stage: the balcony over the city. */
export function machineScene() {
  return svg('sky', `${city()}${sign(196, 238, 42, 'ỌJÀ', '#1c8f86')}${balcony}<g class="who-slot"></g>${me(146, 1, 388, 1.3)}`);
}
/** A face (or two) for a button: the very people in the picture. */
const FACES = { mama: ['mama'], teacher: ['teacher'], friend: ['friend'], grandma: ['grandma'], cousin: ['cousin'], baba: ['baba'], aunties: ['uncle', 'auntie1'], pal: ['pal'], twins: ['twinA', 'twinB'], tailor: ['tailor'], crowd: ['uncle', 'grandma'] };
export function portrait(p) {
  const list = FACES[p] ?? [p], w = 30 * list.length + 6;
  return `<svg class="ic face" viewBox="${-18} -113 ${w} 44" aria-hidden="true"><defs>${PATTERNS}</defs>${list.map((n, i) => person({ ...CAST[n], kind: 'adult', x: i * 30 + (CAST[n].kind === 'child' ? 0 : 0), y: CAST[n].kind === 'child' ? -6 : 0, s: CAST[n].kind === 'child' ? 0.9 : 1 })).join('')}</svg>`;
}

// ---------------------------------------------------------------- small pictures (40 x 40)
const ic = (inner, vb = '0 0 40 40') => `<svg class="ic" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const face = (x, y, r, skin, hair, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${skin}"/><path d="M${x - r},${y - 1} a${r},${r} 0 0 1 ${2 * r},0 q${-r},${-r * 0.7} ${-2 * r},0Z" fill="${hair}"/><circle cx="${x - r * 0.38}" cy="${y + 1}" r="${r * 0.13}" fill="#2b2118"/><circle cx="${x + r * 0.38}" cy="${y + 1}" r="${r * 0.13}" fill="#2b2118"/><path d="M${x - r * 0.36},${y + r * 0.42} q${r * 0.36},${r * 0.34} ${r * 0.72},0" fill="none" stroke="#2b2118" stroke-width="1.1" stroke-linecap="round"/>${extra}`;
export const ICON = {
  aaro: ic(`<rect x="2" y="27" width="36" height="9" rx="3" fill="#6fbcf0"/><path d="M8,27 a12,12 0 0 1 24,0Z" fill="#ffd23f"/><g stroke="#ffb020" stroke-width="2.6" stroke-linecap="round"><path d="M20,9 v-5 M9,14 l-4,-4 M31,14 l4,-4 M5,22 h-3 M35,22 h3"/></g>`),
  osan: ic(`<circle cx="20" cy="20" r="9" fill="#ffd23f"/><g stroke="#ffb020" stroke-width="2.8" stroke-linecap="round"><path d="M20,6 v-4 M20,34 v4 M6,20 h-4 M34,20 h4 M10,10 l-3,-3 M30,10 l3,-3 M10,30 l-3,3 M30,30 l3,3"/></g>`),
  irole: ic(`<rect x="2" y="5" width="36" height="22" rx="4" fill="#ff9a68"/><path d="M9,27 a11,11 0 0 1 22,0Z" fill="#e4572e"/><rect x="2" y="27" width="36" height="9" rx="3" fill="#5b5cb2"/><path d="M6,31 h10 M22,33 h12" stroke="#ffb98f" stroke-width="2" stroke-linecap="round"/>`),
  ale: ic(`<rect x="2" y="3" width="36" height="34" rx="6" fill="#18205a"/><circle cx="19" cy="20" r="10" fill="#fdf6d8"/><circle cx="24" cy="16" r="9" fill="#18205a"/><g fill="#fff"><circle cx="30" cy="11" r="1.6"/><circle cx="32" cy="27" r="1.2"/><circle cx="9" cy="9" r="1.2"/></g>`),
  abo: ic(`<rect x="19" y="5" width="16" height="30" rx="2" fill="#8b5a2b"/><circle cx="23" cy="21" r="1.6" fill="#f2b33d"/><path d="M3,21 h11 M10,16 l5,5 l-5,5" fill="none" stroke="#29a36a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`),
  ile: ic(`<path d="M4,20 L20,6 L36,20Z" fill="#e4572e"/><rect x="8" y="20" width="24" height="15" fill="#f6d9a8"/><rect x="17" y="25" width="7" height="10" fill="#8b5a2b"/><rect x="26" y="23" width="4" height="5" fill="#5f8fa8"/>`),
  ise: ic(`<path d="M8,33 L24,13" stroke="#8b5a2b" stroke-width="4.4" stroke-linecap="round"/><path d="M19,7 l12,8 l-4,5 l-12,-8Z" fill="#5b6472"/><path d="M33,33 L17,18" stroke="#9aa3b5" stroke-width="4" stroke-linecap="round"/><path d="M12,13 a6,6 0 1 1 7,7" fill="none" stroke="#9aa3b5" stroke-width="3.4"/>`),
  odun: ic(`<g stroke-width="2.6" stroke-linecap="round"><g stroke="#e4572e"><path d="M14,14 v-9 M14,14 l-7,-5 M14,14 l-8,3 M14,14 l-4,8 M14,14 l6,-6 M14,14 l8,2"/></g><g stroke="#f2b33d"><path d="M28,26 v-8 M28,26 l-7,-3 M28,26 l-6,6 M28,26 l1,9 M28,26 l7,-4 M28,26 l7,5"/></g></g><circle cx="14" cy="14" r="2.4" fill="#e4572e"/><circle cx="28" cy="26" r="2.4" fill="#f2b33d"/>`),
  elder: ic(face(20, 21, 13, '#6f4428', '#cfcfd4', `<g fill="none" stroke="#2b2118" stroke-width="1.2"><circle cx="15" cy="22" r="3.6"/><circle cx="25" cy="22" r="3.6"/></g>`)),
  elders: ic(face(13, 20, 10, '#5f3a22', '#1f6f47') + face(28, 23, 10, '#7b4a2d', '#d93f6e')),
  friends: ic(face(13, 23, 9, '#8a5433', '#1c1310') + face(28, 23, 9, '#8a5433', '#1c1310')),
  friend: ic(face(20, 22, 11, '#5f3a22', '#1c1310')),
  little: ic(face(20, 25, 8.5, '#7b4a2d', '#1c1310') + `<path d="M17,15 q3,-5 6,0" fill="none" stroke="#1c1310" stroke-width="1.6"/>`),
  sound: ic(`<path d="M6,15 h7 l9,-8 v26 l-9,-8 h-7Z" fill="currentColor"/><path d="M27,13 q5,7 0,14 M31,9 q9,11 0,22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`),
  mic: ic(`<rect x="15" y="5" width="10" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="3.2 2.6"/><path d="M10,19 q0,10 10,10 q10,0 10,-10 M20,29 v6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`),
  next: ic(`<path d="M10,20 h18 M21,11 l9,9 l-9,9" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
  home: ic(`<path d="M6,20 L20,8 L34,20 M10,18 v14 h20 v-14" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  star: ic(`<path d="M20,4 l4.8,10 l11,1.4 l-8,7.6 l2,11 l-9.8,-5.4 l-9.8,5.4 l2,-11 l-8,-7.6 l11,-1.4Z" fill="currentColor"/>`),
  lock: ic(`<rect x="9" y="18" width="22" height="17" rx="4" fill="currentColor"/><path d="M13,18 v-5 a7,7 0 0 1 14,0 v5" fill="none" stroke="currentColor" stroke-width="3.4"/>`),
  speak: ic(`<path d="M5,8 h30 v19 h-14 l-8,8 v-8 h-8Z" fill="currentColor"/>`),
  hand: ic(`<path d="M16,36 q-8,-8 -8,-14 q2,-3 5,1 v-14 q3,-4 5,0 v8 q3,-3 5,0 q3,-2 5,1 q3,-1 4,2 v9 q0,6 -6,7Z" fill="#fff" stroke="#2b2118" stroke-width="1.6" stroke-linejoin="round"/>`),
  sun: ic(`<circle cx="20" cy="20" r="10" fill="#ffd23f"/>`),
};
