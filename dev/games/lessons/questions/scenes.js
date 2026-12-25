// The painted places. People, animals and furniture come from the art kit; the rooms, the book, the eggs and the stall are drawn here in its colours.
import { stage, actor, animalActor, thing } from '../../artkit/puppet.js';
import { prop, plate } from '../../artkit/props.js';
import { node } from './kit.js';
export { actor, animalActor, thing, prop, plate };
export const VIEW = [-500, -540, 1000, 600], VB = VIEW.join(' ');
const I = '#1b1210', P = (d, fill, w = 6, more = '') => `<path d="${d}" fill="${fill}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const brush = (x, y, w, h, c, n = 9, o = .35) => Array.from({ length: n }, (_, i) => { const a = (i * 7919) % 97 / 97, b = (i * 104729) % 89 / 89; return `<path d="M${x + a * w * .7} ${y + b * h}q${w * .12} ${-5 + b * 10} ${w * (.15 + a * .15)} 2" stroke="${c}" stroke-width="${5 + b * 7}" opacity="${o}" fill="none" stroke-linecap="round"/>`; }).join('');
const floor = (c, d) => `<path d="M-500 -46Q-200 -50 0 -46T500 -47V60H-500Z" fill="${c}"/>${brush(-500, -34, 1000, 84, d)}<path d="M-500 -46Q-200 -50 0 -46T500 -47" stroke="${I}" stroke-width="5" fill="none"/>`;
const bedAt = `${P('M-60 -150V-10M330 -110V-10', 'none', 16)}${P('M-60 -92H330V-44H-60Z', '#c9683b')}${P('M60 -112Q200 -124 330 -104V-56Q190 -62 56 -56Z', '#2b5f9e')}`;
export const PLACES = {
  room: `<rect x="-500" y="-540" width="1000" height="600" fill="#9fbdb8"/>${brush(-500, -520, 1000, 440, '#b7d0ca', 16)}<path d="M-500 -74H500V-46H-500Z" fill="#f0e4c4" stroke="${I}" stroke-width="4"/>${floor('#c98a4f', '#b3743c')}`,
  yard: `<rect x="-500" y="-540" width="1000" height="600" fill="#cfe0dc"/>${brush(-500, -530, 1000, 180, '#e6efe9', 9, .8)}<path d="M-500 -330H500V-40H-500Z" fill="#dba27a" stroke="${I}" stroke-width="5"/>${brush(-500, -300, 1000, 230, '#c98d63', 16)}<path d="M-500 -346H500V-318H-500Z" fill="#a5432f" stroke="${I}" stroke-width="5"/>${floor('#d9bd8a', '#c7a66d')}`,
  kitchen: `<rect x="-500" y="-540" width="1000" height="600" fill="#f0dfae"/>${brush(-500, -520, 1000, 200, '#e5cf92', 12)}<path d="M-500 -290H500V-46H-500Z" fill="#e8e6da" stroke="${I}" stroke-width="4"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${-450 + i * 100} -290V-46" stroke="#b9c3bd" stroke-width="4"/>`).join('')}<path d="M-500 -210H500M-500 -130H500" stroke="#b9c3bd" stroke-width="4"/>${floor('#a96a45', '#94583a')}`,
  market: `<rect x="-500" y="-540" width="1000" height="600" fill="#cfe0dc"/>${brush(-500, -530, 1000, 200, '#e9f1ec', 9, .8)}${P('M-500 -300L-360 -360L-210 -300V-40H-500Z', '#d98e63', 5)}${P('M-420 -230h70v80h-70Z', '#2b5f9e', 5)}${P('M330 -290H500V-40H330Z', '#e3c06a', 5)}${P('M318 -290L420 -345L500 -300V-284H318Z', '#a5432f', 5)}${P('M390 -220h60v70h-60Z', '#23523a', 5)}${floor('#dcc08f', '#c9a872')}`,
};
/** Things drawn here, each around its own 0,0 (the middle of its foot). */
export const DRAWN = {
  book: P('M-46 -8L-30 -34H54L42 -8Z', '#a5332a') + P('M-46 -8H42V4H-46Z', '#f6eeda', 5) + `<path d="M42 -8L54 -34V-22L42 4Z" fill="#e6d9b8" stroke="${I}" stroke-width="5" stroke-linejoin="round"/><path d="M-14 -22H26" stroke="#f0c850" stroke-width="6" stroke-linecap="round"/>`,
  egg: P('M0 0C-22 0 -25 -20 -20 -34C-15 -50 -7 -58 0 -58C7 -58 15 -50 20 -34C25 -20 22 0 0 0Z', '#f3e2c5', 5) + '<path d="M-9 -38Q-6 -48 0 -50" stroke="#fffaf0" stroke-width="6" fill="none" stroke-linecap="round"/>',
  tray: P('M-124 -16H124L112 18H-112Z', '#d9a441') + `<path d="M-108 0H108" stroke="${I}" stroke-width="3" opacity=".5"/>`,
  stall: P('M-190 -430V0M190 -430V0', 'none', 15) + `<path d="M-190 -430V0M190 -430V0" stroke="#8a5a34" stroke-width="7"/>` + [0, 1, 2, 3, 4, 5].map((i) => P(`M${-222 + i * 74} -474H${-148 + i * 74}V-424Q${-185 + i * 74} -392 ${-222 + i * 74} -424Z`, i % 2 ? '#f0e4c4' : '#a5332a', 5)).join(''),
  bench: P('M-215 -150H215V-122H-215Z', '#b9783f') + P('M-200 -122H200V-4H-200Z', '#2b5f9e') + `<path d="M-180 -90H180M-180 -40H180" stroke="#86a9cf" stroke-width="7" opacity=".6"/>`,
  stove: P('M-90 -150H90V0H-90Z', '#5c6b70') + P('M-100 -164H100V-146H-100Z', '#38444a') + P('M-60 -100H60V-30H-60Z', '#38444a', 5) + `<circle cx="-50" cy="-124" r="8" fill="#dba02c"/><circle cx="50" cy="-124" r="8" fill="#dba02c"/>` + P('M-54 -222H54L46 -166H-46Z', '#a5332a') + P('M-62 -232H62V-220H-62Z', '#c9554a', 5) + P('M-8 -246H8V-234H-8Z', I, 3),
  bed: bedAt,
};
export const drawn = (name, x = 0, y = 0, s = 1, more = '') => `<g ${more}><g transform="translate(${x} ${y}) scale(${s})">${DRAWN[name]}</g></g>`;
/** Something from the kit, placed in the scene's own units: put(prop('window'), x, y, width). */
export const put = (svg, x, y, w, more = '') => { const [, vx, vy, vw, vh] = svg.match(/viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/).map(Number), k = w / vw; return `<g ${more}><g transform="translate(${x} ${y}) scale(${k}) translate(${-vx} ${-vy})">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></g>`; };

/** A place with people in it. back and front are drawings behind and before them, in the same units. */
export function scene(place, { back = '', front = '', title = '' } = {}) {
  const host = node('div.scene'), layer = (html, cls) => `<svg class="${cls}" viewBox="${VB}" aria-hidden="true">${html}</svg>`;
  host.innerHTML = layer(PLACES[place] + back, 'back') + '<div class="cast"></div>' + layer(front, 'front');
  const S = stage(host.querySelector('.cast'), { view: VIEW, title });
  return { host, S, add: (a) => S.add(a), front: host.querySelector('.front'), back: host.querySelector('.back'), stop: () => S.stop() };
}
/** Shutters over a scene. shut(true) closes them. */
export function shutters(host) { const l = node('div.shut.l'), r = node('div.shut.r'), q = node('div.ask', { 'aria-hidden': 'true' }, '?'), box = node('div.shutters', {}, l, r, q); host.append(box); return { box, l, r, shut: (on) => box.classList.toggle('on', on) }; }

const K = .8, A = .66; // children and grown-ups, as they stand in every scene
/** The four pictures the first questions are asked about. wrong: the same place, where it is not so. */
export const SAID = {
  dog: { id: '3ae3aaca', en: ['The dog', 'is', 'sleeping'], ask: ['Is', 'the dog', 'sleeping'], make: () => { const s = scene('yard', { title: 'A dog asleep in a yard' }), d = s.add(animalActor('laneDog', { x: 0, y: 16, s: 1.35 })); d.act('sleep'); return s; } },
  play: { id: '32259ff9', en: ['The child', 'is', 'playing'], ask: ['Is', 'the child', 'playing'], make: () => { const s = scene('yard', { title: 'A child playing with a ball' }), c = s.add(actor('puffs', { x: -60, y: 6, s: K, face: 'smile', pose: 'cheer' })), b = s.add(thing('ball', { x: 85, y: -30, s: 1.5 })); let go = true; const loop = () => { if (!go || !s.host.isConnected) return; b.t.to(330, { y: -190, r: 60 }, 'out').to(330, { y: 0, r: 120 }, 'in'); c.hop(1, 22, 220); setTimeout(loop, 1150); }; setTimeout(loop, 60); s.end = () => { go = false; }; return s; } },
  book: { id: '8eeb00ae', en: ['My book', 'is', 'on the table'], ask: ['Is', 'my book', 'on the table'], make: (wrong) => { const s = scene('room', { title: wrong ? 'A table, and a book on the floor' : 'A book on a table', back: put(prop('window'), -440, -500, 190) + put(prop('table'), -190, -236, 440), front: wrong ? drawn('book', -290, 26, 1.35) : drawn('book', 30, -232, 1.35) }); return s; } },
  mum: { id: 'a57f0451', en: ['Mummy', 'is', 'in the kitchen'], ask: ['Is', 'Mummy', 'in the kitchen'], make: () => { const s = scene('kitchen', { title: 'A woman at the stove', back: put(prop('window'), 190, -510, 170) + put(prop('shelf'), -430, -390, 230) + put(prop('bowl'), -400, -446, 80) + put(prop('cup'), -300, -450, 54) + drawn('stove', 150, -10, 1.05) }), m = s.add(actor('mother', { x: -60, y: 10, s: A, face: 'smile', facing: 'right' })); m.joints({}); return s; } },
  cup: { id: '51f55bc5', en: ['The cup', 'is', 'beside the plate'], ask: ['Is', 'the cup', 'beside the plate'], make: (wrong) => scene('room', { title: wrong ? 'A plate on a table, and a cup on a stool' : 'A cup beside a plate', back: put(prop('window'), 250, -510, 180) + put(prop('table'), -330, -236, 480) + put(plate('iresi_rice', { left: 0 }), -190, -300, 130) + (wrong ? put(prop('stool'), 260, -140, 130) + put(prop('cup'), 285, -228, 84) : put(prop('cup'), -30, -318, 84)) }) },
};
export const KID = K, ADULT = A;
