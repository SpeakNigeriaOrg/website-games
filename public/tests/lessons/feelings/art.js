// The drawings of this lesson: a child whose face can change, hunger, the inside of a tummy, the seesaw. Flat shapes, in the manner of the
// pictures in ../../art. Everything that moves is a class in style.css.
const SKIN = '#8d5a3b', SKIN2 = '#74462c', HAIR = '#2a1a14', INK = '#2a1a14';
const hairs = {
  short: `<path d="M28 44C25 18 43 6 60 6s35 12 32 38c-3-9-8-15-13-17-12 5-27 5-39 0-5 3-9 9-12 17z" fill="${HAIR}"/>`,
  puffs: `<circle cx="26" cy="21" r="14" fill="${HAIR}"/><circle cx="94" cy="21" r="14" fill="${HAIR}"/><circle cx="35" cy="26" r="4" fill="#f7c61e"/><circle cx="85" cy="26" r="4" fill="#f7c61e"/><path d="M28 46C25 19 43 9 60 9s35 10 32 37c-5-12-15-19-32-19s-27 7-32 19z" fill="${HAIR}"/>`,
};
const face = `<g class="face"><g class="f ok"><path d="M43 41q5-4 10 0M67 41q5-4 10 0" class="ln"/><circle cx="48" cy="50" r="4"/><circle cx="72" cy="50" r="4"/><path d="M50 63q10 8 20 0" class="ln"/></g>
<g class="f happy"><path d="M42 40q6-6 11-1M67 39q6-5 11 1M43 51q5-6 10 0M67 51q5-6 10 0" class="ln"/><path d="M46 60h28q-2 15-14 15T46 60z" fill="#5e1d17"/><path d="M48 60h24l-2 5H50z" fill="#fff"/></g>
<g class="f sad"><path d="M42 43q6-1 11-6M67 37q5 5 11 6" class="ln"/><circle cx="48" cy="51" r="4"/><circle cx="72" cy="51" r="4"/><path d="M50 69q10-9 20 0" class="ln"/></g>
<g class="f angry"><path d="M42 39l12 5M78 39l-12 5" class="ln" stroke-width="4"/><circle cx="48" cy="51" r="4"/><circle cx="72" cy="51" r="4"/><path d="M50 68q10-6 20 0" class="ln" stroke-width="4"/></g>
<g class="f wow"><path d="M42 37q6-6 11-1M67 36q6-5 11 1" class="ln"/><circle cx="48" cy="49" r="5"/><circle cx="72" cy="49" r="5"/><ellipse cx="60" cy="67" rx="7" ry="8" fill="#5e1d17"/></g></g>`;
const head = (hair) => `<ellipse cx="29" cy="51" rx="7" ry="8" fill="${SKIN2}"/><ellipse cx="91" cy="51" rx="7" ry="8" fill="${SKIN2}"/><ellipse cx="60" cy="48" rx="32" ry="33" fill="${SKIN}"/>${hairs[hair]}${face}`;
/** A child, 120 by 214. mood is set by data-mood on the svg: ok happy sad angry wow. A sad one holds the tummy. */
export const kid = ({ shirt = '#ffcf33', short = '#2f7fd1', hair = 'short', mood = 'ok' } = {}) => `<svg class="kid" data-mood="${mood}" viewBox="0 0 120 214" aria-hidden="true">
<ellipse cx="60" cy="207" rx="38" ry="6" fill="#000" opacity=".16"/>
<path d="M45 158h13v38q0 6-6 6h-9q-4 0-2-5 4-3 4-9zM62 158h13v30q0 6 4 9 2 5-2 5h-9q-6 0-6-6z" fill="${SKIN}"/>
<path d="M36 134h48l3 36q-13 4-25 1l-2-18-2 18q-12 3-25-1z" fill="${short}"/>
<g class="arms down"><path d="M37 96q-14 14-15 40" stroke="${SKIN}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M83 96q14 14 15 40" stroke="${SKIN}" stroke-width="11" fill="none" stroke-linecap="round"/></g>
<rect x="53" y="76" width="14" height="14" fill="${SKIN2}"/>
<path d="M44 86q16 9 32 0 13 3 17 23l-10 6 2 26q-25 6-50 0l2-26-10-6q4-20 17-23z" fill="${shirt}"/><path d="M44 86q16 9 32 0l-3 6q-13 6-26 0z" fill="#000" opacity=".12"/>
<g class="arms hold"><path d="M32 108q-6 16 20 19" stroke="${SKIN}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M88 108q6 16-20 19" stroke="${SKIN}" stroke-width="11" fill="none" stroke-linecap="round"/></g>
${head(hair)}</svg>`;

/** Hunger, 120 by 110: round, with a wide empty mouth and two hands that squeeze. */
export const hunger = () => `<svg class="hunger" viewBox="0 0 120 110" aria-hidden="true"><ellipse cx="60" cy="103" rx="34" ry="5" fill="#000" opacity=".15"/>
<g class="body"><path d="M60 8c30 0 46 21 46 47s-17 45-46 45-46-19-46-45S30 8 60 8z" fill="#7d4a78"/><path d="M60 8c30 0 46 21 46 47 0 9-2 17-6 24 1-34-22-56-58-68 5-2 11-3 18-3z" fill="#96608f"/>
<path d="M34 28q7-6 15-2M86 28q-7-6-15-2" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="43" cy="39" r="7" fill="#fff"/><circle cx="77" cy="39" r="7" fill="#fff"/><circle cx="44" cy="41" r="3.500" fill="${INK}"/><circle cx="76" cy="41" r="3.500" fill="${INK}"/>
<g class="maw"><path d="M32 56q28-8 56 0-1 33-28 33T32 56z" fill="#3a1330"/><path d="M44 79q16-11 32 0-6 9-16 9t-16-9z" fill="#d0607a"/></g></g>
<g class="paw l"><path d="M17 60Q2 64 4 78" stroke="#7d4a78" stroke-width="9" fill="none" stroke-linecap="round"/></g><g class="paw r"><path d="M103 60q15 4 13 18" stroke="#7d4a78" stroke-width="9" fill="none" stroke-linecap="round"/></g></svg>`;

/** Fear, 120 by 110: hunger's cousin, thin, pale and wide-eyed. */
export const fear = () => `<svg class="fear" viewBox="0 0 120 110" aria-hidden="true"><ellipse cx="60" cy="104" rx="30" ry="5" fill="#000" opacity=".2"/><g class="body"><path d="M28 100C22 60 28 8 60 8s38 52 32 92l-11-9-10 9-11-9-11 9-10-9z" fill="#a9c9d8"/><path d="M60 8c32 0 38 52 32 92l-7-6c3-36-6-72-36-84q5-2 11-2z" fill="#c6dfe9"/><circle cx="46" cy="42" r="10" fill="#fff"/><circle cx="74" cy="42" r="10" fill="#fff"/><circle cx="47" cy="44" r="4" fill="#2a1a14"/><circle cx="73" cy="44" r="4" fill="#2a1a14"/><path d="M36 27q8-7 15-4M84 27q-8-7-15-4" fill="none" stroke="#2a1a14" stroke-width="4" stroke-linecap="round"/><path d="M46 70q4-8 9 0t9 0 9 0" fill="none" stroke="#2a1a14" stroke-width="4" stroke-linecap="round"/></g></svg>`;

/** A child with a window in the tummy, 320 by 330. The window is a circle at 160 214, radius 66. */
export const inside = () => `<svg id="in-svg" class="kid" data-mood="happy" viewBox="0 0 320 330" aria-hidden="true"><defs><clipPath id="tum"><circle cx="160" cy="214" r="66"/></clipPath><radialGradient id="honey" cx=".4" cy=".35"><stop offset="0" stop-color="#ffe98a"/><stop offset=".6" stop-color="#f9b934"/><stop offset="1" stop-color="#e08a1a"/></radialGradient></defs>
<path d="M88 150Q40 190 44 262" stroke="${SKIN}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M232 150Q280 190 276 262" stroke="${SKIN}" stroke-width="24" fill="none" stroke-linecap="round"/>
<rect x="144" y="100" width="32" height="34" fill="${SKIN2}"/><path d="M116 122q44 20 88 0 42 8 54 60l-26 12 6 136H82l6-136-26-12q12-52 54-60z" fill="#3b9d6b"/>
<g transform="translate(88 0) scale(1.200)">${head('puffs')}</g>
<circle cx="160" cy="214" r="92" fill="none" stroke="#fff" stroke-width="14" opacity=".9"/><circle cx="160" cy="214" r="92" fill="none" stroke="#1b1a2e" stroke-width="2" stroke-dasharray="2 9"/>
<g clip-path="url(#tum)"><g class="wx happy"><rect x="90" y="140" width="140" height="150" fill="url(#honey)"/><g class="swirl"><path d="M160 214c0-18 28-18 28 4s-44 30-52 0 22-52 54-40 40 62 10 80-86 4-92-34" fill="none" stroke="#fff3b8" stroke-width="7" stroke-linecap="round" opacity=".85"/></g>${[[120, 250], [190, 175], [205, 240], [130, 180], [165, 265]].map(([x, y], i) => `<circle class="bub" style="--i:${i}" cx="${x}" cy="${y}" r="${4 + i % 3 * 2}" fill="#fffbe0"/>`).join('')}</g>
<g class="wx unhappy"><rect x="90" y="140" width="140" height="150" fill="#8796ab"/><path d="M96 186q10-26 34-16 14-22 38-6 26-8 28 16 24 2 20 20H100q-12-2-4-14z" fill="#66758c"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path class="drop" style="--i:${i}" d="M${112 + i * 19} 206l-4 16" stroke="#dce8f6" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>
<g class="wx angry"><rect x="90" y="140" width="140" height="150" fill="#c5301c"/><path class="boil" d="M80 240l20-26 16 22 20-34 18 30 18-36 20 38 18-26 26 32v60H80z" fill="#f2792b"/><path class="boil b" d="M80 262l22-22 18 18 20-26 20 26 22-24 18 24 24-18 16 22v50H80z" fill="#ffc23c"/></g></g>
<circle cx="160" cy="214" r="66" fill="none" stroke="#1b1a2e" stroke-width="5"/><path d="M118 186q12-24 36-28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/></svg>`;
