// Orí!: every drawing, made here as SVG so nothing needs commissioning. The room is a flat in a town today: burglar
// bars on the window, blocks of flats and a water tank outside, a standing fan, an almanac on the wall, Grandma in her
// gèlè on the sofa. (plan/groundwork/modern-aesthetics.md: "the neighbourhood" palette, and tradition as what the family
// does, not where it lives.)

const SKIN_C = '#8D5A3B', SKIN_G = '#6F4428', HAIR = '#2B1B12';

/** The two of them playing. hold: 'forehead' (the child holds the phone up, Grandma gives clues) or 'table' (the phone
 * lies face-down on the low table between them). */
export function scene(hold = 'forehead') {
  const forehead = hold === 'forehead';
  const flats = `
    <rect x="30" y="74" width="30" height="56" fill="#E9B872"/><rect x="64" y="58" width="28" height="72" fill="#C7D3DD"/><rect x="96" y="84" width="46" height="46" fill="#E58F65"/>
    <g fill="#fff" opacity=".75">${[[35, 80], [47, 80], [35, 92], [47, 92], [35, 104], [47, 104], [69, 64], [81, 64], [69, 76], [81, 76], [69, 88], [81, 88], [69, 100], [81, 100], [102, 92], [116, 92], [130, 92], [102, 106], [116, 106], [130, 106]].map(([x, y]) => `<rect x="${x}" y="${y}" width="6" height="7"/>`).join('')}</g>
    <path d="M108 84v-9M124 84v-9M106 75h20" stroke="#4A4F57" stroke-width="2" fill="none"/><rect x="107" y="62" width="18" height="13" rx="4" fill="#20242C"/>
    <path d="M78 58V36M72 44h12M74 50h8" stroke="#8A2F25" stroke-width="1.6" fill="none"/><circle cx="78" cy="35" r="2" fill="#D8342A"/>
    <circle cx="124" cy="44" r="9" fill="#FFE27A"/>`;
  const bars = `<g stroke="#3A2A20" stroke-width="1.6" fill="none">${[40, 56, 72, 88, 104, 120, 136].map((x) => `<path d="M${x} 30v100"/>`).join('')}<path d="M26 62h124M26 98h124"/>${[48, 80, 112].map((x) => `<path d="M${x} 80l8-8 8 8-8 8z"/>`).join('')}</g>`;
  const phoneUp = `<g class="s-phone"><rect x="143" y="96" width="44" height="26" rx="5" fill="#20242C"/><rect x="147" y="100" width="36" height="18" rx="2" fill="#fff"/>
      <circle cx="165" cy="109" r="6" fill="#F7C21C"/><path d="M160 104l-2-4 5 2zM170 104l2-4-5 2z" fill="#F7C21C"/><circle cx="163" cy="108" r="1" fill="#20242C"/><circle cx="167" cy="108" r="1" fill="#20242C"/></g>`;
  const phoneDown = `<g class="s-phone"><rect x="182" y="207" width="40" height="6" rx="3" fill="#20242C"/><path d="M228 204q10-10 0-20" stroke="#E2583E" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M228 184l-7 3 8 5z" fill="#E2583E"/></g>`;
  const childArms = forehead
    ? `<path d="M151 158q-14-16-4-40M179 158q14-16 4-40" stroke="${SKIN_C}" stroke-width="8" fill="none" stroke-linecap="round"/>`
    : `<path d="M151 158q-10 14-2 26M179 158q12 10 8 30" stroke="${SKIN_C}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${forehead ? 'A child holds a phone to her forehead while Grandma acts out the picture' : 'A phone lies face-down on the table between a child and Grandma'}">
  <defs><pattern id="adire" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.2" fill="none" stroke="#F3F1EA" stroke-width="1.2"/><circle cx="0" cy="0" r="1" fill="#F3F1EA"/><circle cx="12" cy="12" r="1" fill="#F3F1EA"/><circle cx="0" cy="12" r="1" fill="#F3F1EA"/><circle cx="12" cy="0" r="1" fill="#F3F1EA"/></pattern>
  <pattern id="lace" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.3" fill="#fff" opacity=".55"/></pattern>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CCBEE"/><stop offset="1" stop-color="#E4F4FB"/></linearGradient></defs>
  <rect width="400" height="250" fill="#F4E3C1"/><rect y="204" width="400" height="46" fill="#C8794B"/><path d="M0 204h400" stroke="#A85F36" stroke-width="3"/>
  <g stroke="#B56A40" stroke-width="1.2">${[50, 130, 210, 290, 370].map((x) => `<path d="M${x} 206l-14 44"/>`).join('')}<path d="M0 226h400"/></g>
  <rect x="20" y="24" width="136" height="112" rx="4" fill="#7A4A2A"/><rect x="26" y="30" width="124" height="100" fill="url(#sky)"/>${flats}${bars}
  <path d="M150 22h16v118q-10-6-16 0z" fill="#1F9E8A"/><path d="M156 24v112" stroke="#16806F" stroke-width="2"/><rect x="14" y="18" width="158" height="7" rx="3" fill="#5B3620"/>
  <g transform="translate(196 30)"><rect width="46" height="62" rx="2" fill="#fff" stroke="#D9C9A5"/><rect width="46" height="16" fill="#D8342A"/><circle cx="23" cy="8" r="4" fill="#F7C21C"/>
    <g fill="#B9AE98">${[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${5 + c * 8}" y="${22 + r * 9}" width="5" height="5"/>`)).join('')}</g><rect x="21" y="40" width="5" height="5" fill="#D8342A"/></g>
  <g transform="translate(262 36)"><rect width="50" height="38" rx="3" fill="#D9A441"/><rect x="5" y="5" width="40" height="28" fill="#DCEBF2"/><circle cx="16" cy="19" r="5" fill="${SKIN_G}"/><circle cx="26" cy="16" r="5.5" fill="${SKIN_C}"/><circle cx="36" cy="20" r="4.5" fill="#A56B45"/><path d="M8 33q8-10 18-8 12-2 17 8z" fill="#8E1E4D"/></g>
  <g><path d="M364 204V120" stroke="#4A4F57" stroke-width="5"/><ellipse cx="364" cy="206" rx="20" ry="5" fill="#4A4F57"/><circle cx="364" cy="104" r="26" fill="#EAF2F5" stroke="#4A4F57" stroke-width="3"/>
    <g class="s-fan" style="transform-origin:364px 104px"><path d="M364 104c-8-14-2-22 0-22s8 8 0 22zM364 104c16 0 20 9 19 11s-12 3-19-11zM364 104c-16 0-20 9-19 11s12 3 19-11z" fill="#7C8FA3"/></g><circle cx="364" cy="104" r="4" fill="#20242C"/></g>
  <rect x="96" y="126" width="250" height="66" rx="18" fill="#1F2A6B"/><rect x="84" y="150" width="28" height="56" rx="12" fill="#172056"/><rect x="330" y="150" width="28" height="56" rx="12" fill="#172056"/>
  <rect x="104" y="172" width="234" height="32" rx="12" fill="#3D4FA8"/><rect x="204" y="138" width="38" height="34" rx="8" fill="#1F2A6B" stroke="#F3F1EA" stroke-width="1"/><rect x="204" y="138" width="38" height="34" rx="8" fill="url(#adire)"/>
  <g class="s-gran"><path d="M258 206q-4-50 8-62 20-12 40 0 12 12 8 62z" fill="#19A7A0"/><path d="M258 206q-4-50 8-62 20-12 40 0 12 12 8 62z" fill="url(#lace)"/><path d="M256 184h60l2 22h-64z" fill="#8E1E4D"/>
    <path d="M266 152q-22 2-36-16" stroke="${SKIN_G}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="229" cy="135" r="6" fill="${SKIN_G}"/>
    <path d="M306 152q12 14 2 30" stroke="${SKIN_G}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="286" cy="120" r="21" fill="${SKIN_G}"/><path d="M262 112q-8-28 22-32 34-4 30 30-10-14-26-12-14 0-26 14z" fill="#8E1E4D"/><path d="M300 84q22-16 30 6-14-2-22 8z" fill="#A82A5E"/><path d="M266 104q20-16 46-2" stroke="#D9A441" stroke-width="3" fill="none"/>
    <g fill="none" stroke="#20242C" stroke-width="1.6"><circle cx="278" cy="120" r="5.5"/><circle cx="294" cy="120" r="5.5"/><path d="M283.500 120h5"/></g><circle cx="278" cy="120" r="1.6" fill="#20242C"/><circle cx="294" cy="120" r="1.6" fill="#20242C"/>
    <path d="M277 130q9 10 18 0z" fill="#5A1420"/><circle cx="306" cy="124" r="2.4" fill="#D9A441"/></g>
  <g class="s-say" fill="#E2583E"><path d="M214 112l-9-9M222 106l-3-13M207 122l-13-3" stroke="#E2583E" stroke-width="3.5" stroke-linecap="round"/></g>
  <g class="s-child"><path d="M152 206v-22h26v22" stroke="#2F6FB0" stroke-width="12" fill="none" stroke-linejoin="round"/><rect x="148" y="146" width="34" height="44" rx="12" fill="#F7C21C"/><path d="M148 164h34M148 172h34" stroke="#20242C" stroke-width="3"/>
    ${childArms}<circle cx="147" cy="124" r="9" fill="${HAIR}"/><circle cx="183" cy="124" r="9" fill="${HAIR}"/><circle cx="165" cy="130" r="19" fill="${SKIN_C}"/><path d="M147 126q18-18 36 0-18-8-36 0z" fill="${HAIR}"/>
    <circle cx="158" cy="132" r="2" fill="#20242C"/><circle cx="172" cy="132" r="2" fill="#20242C"/><path d="M158 139q7 7 14 0" stroke="#20242C" stroke-width="2" fill="none" stroke-linecap="round"/>${forehead ? phoneUp : ''}</g>
  <rect x="150" y="212" width="104" height="9" rx="4" fill="#7A4A2A"/><path d="M160 221v22M244 221v22" stroke="#5B3620" stroke-width="6" stroke-linecap="round"/>${forehead ? '' : phoneDown}
</svg>`;
}

/** The two ways to hold the phone, as pictures a child can choose between. */
export const PICTO = {
  forehead: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="42" r="17" fill="${SKIN_C}"/><path d="M15 40q17-16 34 0" fill="${HAIR}"/><circle cx="26" cy="46" r="2" fill="#20242C"/><circle cx="38" cy="46" r="2" fill="#20242C"/><path d="M26 52q6 5 12 0" stroke="#20242C" stroke-width="2" fill="none" stroke-linecap="round"/>
    <rect x="13" y="13" width="38" height="23" rx="5" fill="#20242C"/><rect x="17" y="17" width="30" height="15" rx="2" fill="#F7C21C"/><path d="M6 20q-4 5 0 10M58 20q4 5 0 10" stroke="#E2583E" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  table: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="40" width="52" height="7" rx="3" fill="#7A4A2A"/><path d="M13 47v12M51 47v12" stroke="#5B3620" stroke-width="5" stroke-linecap="round"/>
    <rect x="17" y="33" width="30" height="6" rx="3" fill="#20242C"/><path d="M50 28q8-10-2-20" stroke="#E2583E" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M48 8l9 1-5 7z" fill="#E2583E"/><circle cx="24" cy="18" r="9" fill="${SKIN_C}"/><path d="M15 16q9-9 18 0" fill="${HAIR}"/><circle cx="21" cy="19" r="1.4" fill="#20242C"/><circle cx="27" cy="19" r="1.4" fill="#20242C"/></svg>`,
};

export const ICON = {
  yes: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 25l10 10 20-23" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pass: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 34q2-20 26-20" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M28 4l14 10-14 10z" fill="currentColor"/></svg>',
  sound: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 19h9l11-9v28l-11-9H6z" fill="currentColor"/><path d="M32 17q5 7 0 14M37 11q10 13 0 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 8l26 16-26 16z" fill="currentColor"/></svg>',
  again: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 24a14 14 0 1 1-5-10.700" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M36 3v13H23z" fill="currentColor"/></svg>',
  decks: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="12" width="22" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="4" transform="rotate(-10 18 27)"/><rect x="19" y="8" width="22" height="30" rx="4" fill="currentColor" transform="rotate(8 30 23)"/></svg>',
  close: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 12l24 24M36 12L12 36" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="currentColor"/></svg>',
  hand: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M20 44c-6-4-10-10-12-16-1-3 3-5 5-2l3 5V10c0-4 6-4 6 0v10c0-4 6-4 6 0v2c0-4 6-4 6 0v3c0-3 5-3 5 0v9c0 5-3 9-6 10z" fill="currentColor"/></svg>',
  tilt: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="16" y="8" width="16" height="32" rx="4" fill="none" stroke="currentColor" stroke-width="4" transform="rotate(20 24 24)"/><path d="M6 14q-3 10 2 20M42 14q3 10-2 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
};

/** The tune of a word as dots on three levels, low to high. tones: ['low' | 'mid' | 'high', ...]. */
export function tuneDots(tones) {
  if (!tones?.length) return '';
  const y = { low: 27, mid: 17, high: 7 }, w = tones.length * 22 + 6;
  const line = tones.map((t, i) => `${i ? 'L' : 'M'}${14 + i * 22} ${y[t]}`).join('');
  return `<svg class="tune" viewBox="0 0 ${w} 34" width="${w}" height="34" role="img" aria-label="Tune: ${tones.join(', ')}"><path d="M2 7h${w - 4}M2 17h${w - 4}M2 27h${w - 4}" stroke="currentColor" stroke-width="1" opacity=".14"/><path d="${line}" fill="none" stroke="currentColor" stroke-width="2" opacity=".4"/>${tones.map((t, i) => `<circle cx="${14 + i * 22}" cy="${y[t]}" r="5.500" fill="currentColor"/>`).join('')}</svg>`;
}
