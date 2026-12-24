// Colour arithmetic for the dye pot: a paint-like mix of dye drops, and which of the three Yorùbá colour words a
// colour falls under. No DOM: Node imports this too (clips.mjs checks every shade lands where content.js says).
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
export const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');

/** OKLCH of a hex colour: L 0..1 (lightness as the eye has it), C (how coloured), h in degrees. */
export function oklch(h6) {
  const [r, g, b] = rgb(h6).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(a, bb), h: (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360 };
}
/** How far apart two colours look (OKLab distance; about 0.02 is just noticeable, 0.1 is plainly another colour). */
export function apart(a, b) { const p = oklch(a), q = oklch(b), r = Math.PI / 180; return Math.hypot(p.L - q.L, p.C * Math.cos(p.h * r) - q.C * Math.cos(q.h * r), p.C * Math.sin(p.h * r) - q.C * Math.sin(q.h * r)); }

/** The dyes on the shelf. Black is weaker than real ink so that one drop darkens and does not end the game. */
export const DYES = { red: '#d9252b', yellow: '#f8d21c', blue: '#2148b8', black: '#201d22', white: '#ffffff' };
export const WATER = '#f7f4ea'; // an empty pot, and cloth nobody has dyed
export const POT = 5; // the pot remembers the last five drops: it can always be brought round, never stuck as mud

/** Mix dye drops the way paint mixes, not the way light does: the coloured dyes multiply (each takes light away, so
 * yellow and blue make a green and all three make a brown), and white then lightens the result by its share. */
export function mix(drops) {
  if (!drops.length) return WATER;
  const dyes = drops.filter((d) => d !== 'white'), whites = drops.length - dyes.length;
  if (!dyes.length) return '#fdfcf8';
  const logs = [0, 0, 0];
  for (const d of dyes) rgb(DYES[d]).map(lin).forEach((v, i) => { logs[i] += Math.log(Math.max(v, 0.004)); });
  // the dyes multiply in linear light; the white is stirred in afterwards in display values, which is nearer to how a
  // tint of paint looks (a half-and-half red and white is a clear pink, not a near-white)
  const body = logs.map((s) => gam(Math.exp(s / dyes.length))), t = (whites / drops.length) ** 0.7;
  return hex(body.map((v) => v + (1 - v) * t));
}

/** Which word claims this colour: 'pupa', 'dudu', 'funfun', or null where the sources we have do not settle it
 * (pale blues and greens, pinks, mid greys, olives, maroons). The edges are ours, set wide of every colour the game shows
 * by name; see plan/prototypes/colours.md, "Decision sheet". They are a way to play, not a finding about Yorùbá. */
export function family(h6) {
  const { L, C, h } = oklch(h6);
  if (L <= 0.25) return 'dudu';
  if ((C <= 0.035 && L >= 0.8) || (C <= 0.075 && L >= 0.9)) return 'funfun';
  if (C < 0.04) return L <= 0.38 ? 'dudu' : null;
  const warm = h >= 8 && h <= 85, yellow = h > 85 && h <= 112;
  if (h < 32 && L >= 0.72) return null; // a pink: one textbook lists it as a borrowed word, and no source we read calls it pupa
  if (warm && C >= (h >= 20 ? 0.055 : 0.07) && L >= 0.36) return 'pupa';
  if (yellow && C >= 0.09 && L >= 0.72) return 'pupa';
  if (h >= 130 && h <= 310 && L <= 0.6) return 'dudu';
  return null;
}
