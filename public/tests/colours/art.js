// Every picture in the colour shop, drawn here so that anything can be any colour. A drawing takes its colour from
// the CSS variable --c on itself: set style="--c:#f07f13" and it is orange. Shading and shine are black and white
// laid over at low strength, so they work on every colour, and each thing keeps a dark outline: a white cap and a
// black cap are both plainly caps.
const svg = (box, body, cls = '') => `<svg class="art ${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
const INK = 'stroke="#2b2118" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"';
const F = 'fill="var(--c)"', SH = 'fill="#000" opacity=".2"', HI = 'fill="#fff" opacity=".3"';

const THING = {
  // aṣọ: a top, with three printed rings (a nod to ankara) so that it reads as cloth and not as a card
  top: `<path d="M38 18Q60 34 82 18L109 36L97 60L86 53V104Q60 111 34 104V53L23 60L11 36Z" ${F} ${INK}/>
    <path d="M86 53V104Q72 108 60 108Q76 86 86 53Z" ${SH}/><path d="M38 18Q60 34 82 18" fill="none" ${INK}/>
    <g fill="none" stroke="#fff" stroke-width="3.4" opacity=".34"><circle cx="50" cy="66" r="7"/><circle cx="69" cy="82" r="7"/><circle cx="52" cy="92" r="4"/></g>`,
  // fìlà: the soft cap with a worked band, its crown folded over to one side
  cap: `<path d="M22 80Q16 34 50 24Q88 12 102 42Q106 60 98 80Z" ${F} ${INK}/><path d="M66 21Q98 18 103 46Q92 30 66 21Z" ${SH}/>
    <rect x="17" y="72" width="86" height="22" rx="7" ${F} ${INK}/><rect x="17" y="72" width="86" height="22" rx="7" ${SH}/>
    <path d="M24 88l8-10 8 10 8-10 8 10 8-10 8 10 8-10 8 10 8-10" fill="none" stroke="#fff" stroke-width="2.6" opacity=".5" stroke-linejoin="round"/>
    <path d="M34 40Q46 30 60 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".28"/>`,
  // bàtà: a canvas shoe, side on
  shoe: `<path d="M13 84Q12 58 30 54L48 54Q58 68 80 72Q106 76 109 90L13 90Z" ${F} ${INK}/><path d="M48 54Q58 68 80 72Q100 75 107 84L60 84Q44 74 48 54Z" ${SH}/>
    <rect x="10" y="87" width="102" height="12" rx="6" fill="#f4efe4" ${INK}/>
    <path d="M52 60l12-5M58 66l12-5M65 71l12-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>
    <path d="M20 74Q20 62 30 60" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".28"/>`,
  // ṣòkòtò
  trousers: `<path d="M30 16H90L99 106H69L60 52L51 106H21Z" ${F} ${INK}/><path d="M60 16H90L99 106H69L60 52Z" ${SH}/>
    <path d="M30 16H90L91 28H29Z" ${SH}/><path d="M29 28H91" fill="none" ${INK}/><circle cx="60" cy="22" r="2.6" fill="#fff" opacity=".7"/>
    <path d="M36 36Q34 62 30 96" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".24"/>`,
  // bọ́ọ̀lù
  ball: `<circle cx="60" cy="62" r="42" ${F} ${INK}/><path d="M60 20A42 42 0 0 1 60 104A60 60 0 0 0 60 20Z" ${SH}/>
    <path d="M21 50Q60 78 99 50" fill="none" stroke="#fff" stroke-width="6" opacity=".34" stroke-linecap="round"/>
    <ellipse cx="44" cy="40" rx="11" ry="7" transform="rotate(-32 44 40)" ${HI}/>`,
  // mọ́tò: a small car, side on
  car: `<path d="M8 84V66Q10 59 24 57L38 38Q42 32 50 32H78Q86 32 92 40L103 57Q113 59 113 69V84Z" ${F} ${INK}/>
    <path d="M8 74H113V84H8Z" ${SH}/><path d="M45 40H58V56H34Z" fill="#d6edf7" ${INK}/><path d="M64 40H78Q82 40 85 45L92 56H64Z" fill="#d6edf7" ${INK}/>
    <circle cx="34" cy="86" r="12" fill="#26221f" ${INK}/><circle cx="34" cy="86" r="4.5" fill="#cfc8bb"/><circle cx="88" cy="86" r="12" fill="#26221f" ${INK}/><circle cx="88" cy="86" r="4.5" fill="#cfc8bb"/>
    <path d="M16 64H30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>`,
  // a length of cloth on a hanger: what the dye pot and the colour names are tried out on
  cloth: `<path d="M60 6Q68 6 68 13Q68 18 60 21L24 36H96L60 21" fill="none" stroke="#6b5a48" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 34H98L102 104Q92 112 81 104Q70 96 60 104Q50 112 39 104Q28 96 18 104Z" ${F} ${INK}/><path d="M74 34H98L102 104Q92 112 81 104Q76 70 74 34Z" ${SH}/>
    <g fill="none" stroke="#fff" stroke-width="3" opacity=".3"><circle cx="42" cy="58" r="8"/><circle cx="42" cy="58" r="2.5"/><circle cx="66" cy="78" r="8"/><circle cx="66" cy="78" r="2.5"/><circle cx="42" cy="88" r="4"/><circle cx="68" cy="52" r="4"/></g>`,
};
/** A kit noun, in whatever colour --c says. */
export const thing = (art, cls = '') => svg('0 0 120 120', THING[art], 'thing ' + cls);

// The things that give a colour its name. Until one is put beside àwọ̀ it is a pencil drawing (--c is the paper),
// so nothing but knowing a leaf from ash tells which colour it will make.
const PART = {
  leaf: `<path d="M18 100Q10 38 100 18Q106 88 42 104Q28 106 18 100Z" ${F} ${INK}/><path d="M18 100Q50 66 96 24M38 80L34 58M52 66L50 42M66 53L66 32M44 76L66 82M58 62L84 66" fill="none" ${INK} stroke-width="2.4"/>`,
  ashes: `<path d="M8 100Q26 62 48 74Q62 44 80 68Q100 60 112 100Z" ${F} ${INK}/><path d="M30 92l10-7M58 82l12 4M82 90l9-6M48 96l8-3" fill="none" ${INK} stroke-width="2.4"/>
    <path d="M44 52Q36 40 46 30Q54 22 48 12M70 44Q64 34 72 26" fill="none" stroke="#2b2118" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>`,
  indigo: `<path d="M14 58Q16 108 60 108Q104 108 106 58Z" fill="#b9805a" ${INK}/><ellipse cx="60" cy="58" rx="46" ry="13" ${F} ${INK}/>
    <path d="M44 8H78V57Q61 63 44 57Z" fill="#fffaf0" ${INK}/><path d="M44 32Q52 28 61 32Q70 36 78 32V57Q61 63 44 57Z" ${F} ${INK} stroke-width="2.4"/>
    <path d="M26 74Q30 92 44 100" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".3"/>`,
};
export const part = (art) => svg('0 0 120 120', PART[art], 'part');

/** A plastic basin, the kind every market stall stacks: --c is the plastic. */
export const basin = () => svg('0 0 160 104', `<path d="M10 32H150L132 92Q80 104 28 92Z" ${F} ${INK}/><path d="M96 32H150L132 92Q112 98 92 99Z" ${SH}/>
  <ellipse cx="80" cy="32" rx="72" ry="15" ${F} ${INK}/><ellipse cx="80" cy="32" rx="72" ry="15" ${HI}/><ellipse cx="80" cy="34" rx="61" ry="10" fill="#000" opacity=".3"/>
  <path d="M24 46Q28 70 36 86" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".3"/>`, 'basin-art');

/** The dye pot: a blue plastic drum cut down, the liquid in it --c. */
export const pot = () => svg('0 0 220 150', `<path d="M16 46H204L184 136Q110 152 36 136Z" fill="#3d77b8" ${INK}/><path d="M130 46H204L184 136Q150 144 124 146Z" ${SH}/>
  <path d="M30 76Q110 92 190 76M40 106Q110 120 180 106" fill="none" stroke="#fff" stroke-width="4" opacity=".22"/>
  <ellipse cx="110" cy="46" rx="96" ry="22" fill="#5b93cf" ${INK}/><ellipse class="liquid" cx="110" cy="48" rx="84" ry="16" ${F} stroke="#2b2118" stroke-width="2.4"/>
  <g class="swirl"><path d="M62 48Q86 38 110 47Q134 56 158 46" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".4"/><ellipse cx="84" cy="52" rx="14" ry="3.4" fill="#fff" opacity=".2"/></g>`, 'pot-art');

/** A squeezy dye bottle. */
export const bottle = () => svg('0 0 60 100', `<path d="M26 3H34L37 22H23Z" fill="#f4efe4" ${INK}/><rect x="18" y="20" width="24" height="11" rx="3" fill="#4a4038" ${INK}/>
  <rect x="9" y="30" width="42" height="66" rx="11" ${F} ${INK}/><path d="M34 30H40Q51 30 51 41V85Q51 96 40 96H34Z" ${SH}/>
  <rect x="14" y="48" width="32" height="26" rx="5" fill="#fff" opacity=".86"/><path d="M30 52Q22 62 24 66A6.2 6.2 0 0 0 36 66Q38 62 30 52Z" ${F} stroke="#2b2118" stroke-width="1.6"/>`, 'bottle-art');

/** The mark that stands for a colour word wherever a picture must stand for it: a round stamp of the word's own colour. */
export const stamp = () => svg('0 0 60 60', `<circle cx="30" cy="30" r="24" ${F} ${INK}/><path d="M30 6A24 24 0 0 1 30 54A34 34 0 0 0 30 6Z" ${SH}/><ellipse cx="21" cy="19" rx="7" ry="4.4" transform="rotate(-35 21 19)" ${HI}/>`, 'stamp-art');

/** No recording yet: a crossed-out microphone, small, beside the word. */
export const NOMIC = svg('0 0 24 24', `<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 4L20 20" stroke="#d7281f" stroke-width="2.6" stroke-linecap="round"/>`, 'nomic');
export const EAR = svg('0 0 24 24', `<path d="M7 10a5.5 5.5 0 1 1 11 0c0 3.2-2.6 3.8-3.2 6.2-.5 2.2-1.7 3.8-3.8 3.8-1.8 0-3-1.2-3-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M10 10.5a2.6 2.6 0 0 1 5 0c0 1.4-1.6 1.7-1.6 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`, 'ear-art');

/** The street through the shop window: flats, a mast, wires, and a danfo that crosses. */
export const street = () => svg('0 0 200 120', `<rect width="200" height="120" fill="#aee0f5"/><circle cx="164" cy="24" r="12" fill="#ffe08a"/>
  <g ${INK} stroke-width="2"><rect x="8" y="26" width="46" height="72" fill="#f1d9b5"/><rect x="60" y="42" width="38" height="56" fill="#e9a98f"/><rect x="104" y="18" width="42" height="80" fill="#cfd9e6"/><rect x="152" y="50" width="42" height="48" fill="#f3e3a1"/></g>
  <g fill="#3d5a73">${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<rect x="${14 + c * 13}" y="${32 + r * 15}" width="8" height="9"/>`).join('')).join('')}${[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => `<rect x="${110 + c * 12}" y="${24 + r * 14}" width="7" height="8"/>`).join('')).join('')}
  <rect x="66" y="48" width="9" height="9"/><rect x="82" y="48" width="9" height="9"/><rect x="66" y="64" width="9" height="9"/><rect x="82" y="64" width="9" height="9"/><rect x="158" y="58" width="9" height="9"/><rect x="176" y="58" width="9" height="9"/></g>
  <rect x="60" y="80" width="38" height="8" fill="#1f7a4d"/><rect x="152" y="76" width="42" height="7" fill="#d7281f"/>
  <path d="M150 0V98M140 12H160M0 14Q75 30 150 12Q175 8 200 16" fill="none" stroke="#3b332c" stroke-width="1.6"/><rect y="98" width="200" height="22" fill="#6d6a68"/><path d="M0 109H200" stroke="#f4efe4" stroke-width="2" stroke-dasharray="12 10"/>
  <g class="danfo"><path d="M4 104V78Q4 72 10 72H56Q62 72 64 78L68 90V104Z" fill="#f6c915" ${INK} stroke-width="2"/><path d="M4 92H68" stroke="#1c1a1d" stroke-width="4"/><path d="M4 97H68" stroke="#1c1a1d" stroke-width="1.6"/>
    <path d="M10 77H24V87H10ZM28 77H42V87H28ZM46 77H58L62 87H46Z" fill="#d6edf7" stroke="#2b2118" stroke-width="1.6"/><circle cx="20" cy="105" r="6" fill="#26221f"/><circle cx="52" cy="105" r="6" fill="#26221f"/></g>`, 'street');

/** A phone's voice-note wave: bars. */
export const wave = (n = 14) => `<span class="wave" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--h:${[0.45, 0.8, 0.6, 1, 0.5, 0.75, 0.35, 0.9, 0.55, 0.7, 0.4, 0.85, 0.5, 0.3][i % 14]}"></i>`).join('')}</span>`;

/** Little faces for whoever sent the order: head, hair or head-tie, in three skin tones. */
export const face = (i) => { const f = [['#8d5a3b', '#1c1a1d', 'M12 30Q10 10 30 10Q50 10 48 30Q40 20 30 20Q20 20 12 30Z'], ['#6f4329', '#d7281f', 'M9 27Q6 6 30 7Q54 6 51 27Q42 16 30 17Q18 16 9 27Z'], ['#a8714d', '#3b2a20', 'M13 32Q8 12 30 11Q52 12 47 32L46 22Q30 14 14 22Z'], ['#7d4e32', '#f6c915', 'M9 27Q6 6 30 7Q54 6 51 27Q42 16 30 17Q18 16 9 27Z']][i % 4];
  return svg('0 0 60 60', `<circle cx="30" cy="30" r="29" fill="#fff3d6"/><circle cx="30" cy="33" r="18" fill="${f[0]}"/><path d="${f[2]}" fill="${f[1]}"/><circle cx="23" cy="34" r="2.2" fill="#1c1a1d"/><circle cx="37" cy="34" r="2.2" fill="#1c1a1d"/><path d="M23 41Q30 47 37 41" fill="none" stroke="#1c1a1d" stroke-width="2.2" stroke-linecap="round"/>`, 'face'); };
