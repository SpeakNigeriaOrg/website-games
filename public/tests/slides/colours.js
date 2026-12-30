// The same things in the three colours of Yorùbá: pupa (red, orange, yellow), dúdú (black and every dark colour), funfun (white). Drawn from things.js and animals.js with other paint.
import { THINGS } from './things.js';
import { ANIMALS } from './animals.js';
const swap = (s, ...pairs) => { const m = Object.fromEntries(pairs); return s.replace(/#[0-9a-fA-F]{3,6}\b/g, (c) => m[c.toLowerCase()] ?? c); };
const cloth = (c, line) => () => swap(THINGS.clothes(), ['#2f9e8f', c], ['#f7c21c', line]), shoe = (a, b, tip = '#f7c21c') => () => swap(THINGS.shoes(), ['#e4412e', a], ['#f0563f', b], ['#f7c21c', tip]), cap = (a, b, line) => () => swap(THINGS.cap(), ['#1f2a6b', a], ['#2c3b91', b], ['#f7c21c', line]), dog = (a, dark, ear) => () => swap(ANIMALS.dog(), ['#c98f4e', a], ['#a87338', dark], ['#7a4a2a', ear]);
const potOf = (c, light) => () => swap(THINGS.pot(), ['#6b3f27', c]).replace(/(<ellipse[^>]*rx=")50(" ry=")13/, '$162$217') + `<path d="M150 58q20 6 16 40q-6 14-12 0q0-26-14-34Z" fill="${c}" stroke="#2b1a10" stroke-width="4" stroke-linejoin="round"/><path d="M70 50q28-10 54-4" fill="none" stroke="${light}" stroke-width="6" stroke-linecap="round"/>`;
export const COLOURED = {
  clothesred: cloth('#d8342a', '#ffd36b'), clothesblack: cloth('#303030', '#c9c9d2'), clotheswhite: cloth('#fffefa', '#c9b48a'), clothesyellow: cloth('#f5b81f', '#a8501a'), clothesorange: cloth('#ee7a1c', '#fff0c8'), clothesblue: cloth('#1e2a66', '#8fb6d9'), clothesgreen: cloth('#1d4a33', '#a6d67a'), clothescream: cloth('#fbf1d6', '#c9977a'),
  shoesred: shoe('#d8342a', '#ea4a3a'), shoesblack: shoe('#303030', '#3c3c3c', '#c9c9d2'), shoeswhite: shoe('#f3efe6', '#fffefa', '#c9b48a'), capred: cap('#b3261f', '#d8342a', '#ffd36b'), capblack: cap('#2a2a2a', '#3a3a3a', '#c9c9d2'), capwhite: cap('#efe9dc', '#fffefa', '#c9b48a'), dogred: dog('#c4622d', '#9a4820', '#7a2f18'), dogblack: dog('#363636', '#262626', '#1c1c1c'), dogwhite: dog('#f7f2e8', '#ddd3c2', '#b9a88e'),
  dyered: potOf('#d8342a', '#ff9a7a'), dyeblack: potOf('#262626', '#8a8a8a'), dyewhite: potOf('#fffefa', '#d9d2c2'),
};
