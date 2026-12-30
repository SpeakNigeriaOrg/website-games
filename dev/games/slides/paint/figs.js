// The drawings of the smiling child of the body pictures, before they are painted. Their shapes are in ../body-shapes.js, where what lights up is too.
import { HEAD, AT, oval, limb, ARM, UP, LEGS, PAW, WAVE, feet, FINGERS, THUMB, PALM, FOREARM, NAILS, LEG, FOOT, SOLE, TOES } from '../body-shapes.js';
const S = '#a96d48', DEEP = '#87502f', LINE = '#5d3423', LIGHT = '#c48a62', HAIR = '#35241d', ROSE = '#cf6f5c', TOP = '#4b9db5', TOPD = '#2f7389', SHORT = '#e0795a', SHORTD = '#a94f38', PALE = '#dca583';
/** several shapes as one body: the line goes round all of them together */
const one = (d, f = S, l = LINE, w = 9) => `<path d="${d}" fill="none" stroke="${l}" stroke-width="${w}" stroke-linejoin="round"/><path d="${d}" fill="${f}"/>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`, ln = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function head(fig) { const [x, y, k] = AT[fig], w = 9 / Math.max(.85, k);
  return `<g transform="translate(${x} ${y}) scale(${k})">${one(HEAD.puffs, HAIR, '#241712', w)}${one(HEAD.ears, S, LINE, w)}${ln('M-166 0Q-178 14 -164 30M166 0Q178 14 164 30', DEEP, 5)}${one(HEAD.face, S, LINE, w)}
${p(HEAD.hairline, HAIR)}${ln('M0 -178V-124M-70 -164Q-58 -136 -56 -108M70 -164Q58 -136 56 -108', '#5a4236', 4)}${ln('M-112 -122L-92 -140M112 -122L92 -140', ROSE, 15)}
<g opacity=".5">${p(HEAD.cheeks, ROSE)}</g>
${[-1, 1].map((s) => `<g transform="translate(${s * 62} 4)">${p(oval(0, 3, 26, 21), '#fffaf2')}${p(oval(-s, 3, 20.5, 21.5), '#57321f')}${p(oval(-s, 4, 13, 14.5), '#2a160e')}${p(oval(5, -7, 7.5, 8), '#ffffff')}${p(oval(-8, 11, 3.6), '#e9cdb4')}${ln('M-28 0Q0 -33 28 0', '#35201a', 7)}${ln(`M${s * 28} -1L${s * 36} -8`, '#35201a', 4.5)}${ln('M-24 -49Q0 -60 24 -49', HAIR, 7)}</g>`).join('')}
${p(oval(0, 47, 27, 17), '#b87c56')}${ln('M-29 48Q-29 62 -14 61Q0 68 14 61Q29 62 29 48', DEEP, 5)}${p(oval(-12, 56, 5, 3.6) + oval(12, 56, 5, 3.6), LINE)}${p(oval(-4, 38, 8, 5), '#d19c76')}
${p(HEAD.mouth, '#bf6458')}${p(HEAD.inside, '#7c302c')}${p(oval(0, 116, 17, 5), '#e98f8a')}${p(HEAD.teeth, '#fffaf2')}${ln('M-62 78Q-58 84 -52 84M62 78Q58 84 52 84', DEEP, 4)}</g>`; }
const shirt = 'M206 266C226 258 232 258 238 262C244 270 256 270 262 262C268 258 274 258 294 266C306 274 310 290 304 310C300 330 304 350 310 366C280 352 220 352 190 366C196 350 200 330 196 310C190 290 194 274 206 266Z';
export const FIGS = {
  face: `${one('M50 620C50 530 110 500 196 482H304C390 500 450 530 450 620Z', TOP, TOPD)}${one('M205 400H295V480C286 512 214 512 205 480Z')}${ln('M216 448Q250 466 284 448', DEEP, 6)}${head('face')}`,
  child: `${one(limb(...UP) + WAVE)}${one(LEGS.map((l) => limb(...l)).join('') + feet)}${ln('M206 488Q214 495 222 488M278 488Q286 495 294 488', DEEP, 4)}
${one('M194 350C182 380 188 408 200 410H300C312 408 318 380 306 350Z')}${one('M190 392C220 402 280 402 310 392C316 420 318 440 318 452C300 460 276 460 256 452L250 432L244 452C224 460 200 460 182 452C182 440 184 420 190 392Z', SHORT, SHORTD)}
${one(shirt, TOP, TOPD)}${one('M232 226H268V262C262 276 238 276 232 262Z')}${p('M250 293C240 280 226 290 232 303C236 311 244 316 250 321C256 316 264 311 268 303C274 290 260 280 250 293Z', '#fbe9c6')}${ln('M250 375Q256 380 250 384Q245 383 246 379', DEEP, 4)}${one(limb(...ARM) + PAW)}${head('child')}`,
  hand: `${one('M0 620C4 540 60 506 112 494H180C232 506 300 540 304 620Z', TOP, TOPD)}${one('M114 470H178V496C170 522 122 522 114 496Z')}${head('hand')}${one(limb(...FOREARM) + PALM + [...FINGERS, THUMB].map((f) => limb(...f)).join(''))}${one('M316 560C350 572 390 572 420 556L430 620H310Z', TOP, TOPD)}
${ln('M272 190Q280 194 290 186M318 176Q330 182 342 176M370 188Q382 194 392 188M414 234Q424 240 434 236M256 322Q264 316 268 306', DEEP, 4.5)}${ln('M330 442Q352 450 376 441', DEEP, 4.5)}<path d="${NAILS}" fill="#f4bfae" stroke="#c98672" stroke-width="3"/>`,
  sit: `${one('M108 420C108 408 116 402 128 402H300C312 402 318 408 318 420V600H108Z', '#eac27a', '#a67a37')}${one('M140 246C116 254 112 300 126 410H236C246 360 246 262 202 246Z', TOP, TOPD)}${one('M152 220H188V250C182 264 158 264 152 250Z')}
${one(limb(...LEG) + FOOT)}${one('M150 392C160 420 200 428 226 424L300 414C308 396 304 356 296 340L200 340C166 344 146 366 150 392Z', SHORT, SHORTD)}${ln('M350 360Q372 364 370 384', DEEP, 5)}${ln('M352 516Q362 524 374 516', DEEP, 5)}${ln('M436 558Q438 550 434 545M450 559Q453 551 449 546', DEEP, 4)}
${one(limb([214, 268, 18], [262, 320, 16], [290, 338, 14]) + oval(300, 344, 17))}${head('sit')}${one(TOES + SOLE)}${p(SOLE + TOES, PALE)}${p(oval(122, 446, 36, 24) + oval(122, 540, 22, 18), '#eab99a')}`,
};
