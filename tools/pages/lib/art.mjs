// Art made in code, so nothing needs commissioning: a street for the footer and faces for family words that have no
// picture in the kit. Contemporary Nigeria on purpose (plan/groundwork/modern-aesthetics.md): flats with a water tank, a
// danfo, a keke, shop signs. The words on the signs are kit words written only with single-code-point letters, because an
// SVG shown through <img> cannot use the page's font.
const INK = '#1b1a2e';

/** The footer street, 720 x 150. signs: [market, school, food] as written in the kit. */
export function street([market, school, food]) {
  const win = (x, y, c = '#ffe9a8') => `<rect x="${x}" y="${y}" width="13" height="15" rx="1.5" fill="${c}"/>`;
  const flat = (x, w, h, col, floors) => {
    let s = `<rect x="${x}" y="${130 - h}" width="${w}" height="${h}" fill="${col}"/>`;
    for (let f = 0; f < floors; f++) {
      const y = 130 - h + 10 + f * 27;
      for (let c = 0; c < Math.floor((w - 10) / 22); c++) s += win(x + 9 + c * 22, y, (f * 3 + c) % 4 === 1 ? '#fff6d6' : (f + c) % 3 ? '#ffd76a' : '#9fd3ff');
      s += `<rect x="${x}" y="${y + 18}" width="${w}" height="3" fill="rgba(27,26,46,.25)"/>`;
    }
    return s;
  };
  const sign = (x, y, w, text, bg, fg = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="19" rx="3" fill="${bg}" stroke="${INK}" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + 14}" text-anchor="middle" font-family="Verdana,Arial,sans-serif" font-weight="700" font-size="11.5" fill="${fg}" letter-spacing=".6">${text}</text>`;
  const wheel = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="#cfd3e6"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 150" role="img">
<rect y="130" width="720" height="20" fill="#3b3a52"/><path d="M0 140h720" stroke="#f7c61e" stroke-width="2" stroke-dasharray="22 16"/>
<path d="M0 44 Q180 60 360 40 T720 46" fill="none" stroke="${INK}" stroke-width="1" opacity=".45"/><path d="M0 52 Q180 70 360 50 T720 54" fill="none" stroke="${INK}" stroke-width="1" opacity=".3"/>
${flat(18, 100, 96, '#e8553a', 3)}<path d="M40 34h34v-14h-34z" fill="${INK}"/><path d="M44 34v12M70 34v12" stroke="${INK}" stroke-width="3"/><rect x="38" y="16" width="38" height="5" rx="2" fill="#2d2c44"/>
${flat(126, 76, 70, '#f3ead9', 2)}${sign(132, 66, 64, school, '#17895c')}
<rect x="210" y="84" width="128" height="46" fill="#fff8ea" stroke="${INK}" stroke-width="1.5"/><path d="M204 84h140l-8-12h-124z" fill="#1e2761"/><path d="M216 72v12M240 72v12M264 72v12M288 72v12M312 72v12M332 72v12" stroke="#f7c61e" stroke-width="5"/>
${sign(218, 90, 46, market, '#f7c61e', INK)}${sign(272, 90, 60, food, '#e8553a')}
<rect x="220" y="114" width="20" height="16" fill="#e8553a"/><circle cx="252" cy="122" r="7" fill="#f59e2a"/><circle cx="266" cy="124" r="6" fill="#17895c"/><circle cx="280" cy="122" r="7" fill="#f7c61e"/><rect x="296" y="112" width="30" height="18" rx="2" fill="#8fc1f0" stroke="${INK}" stroke-width="1.2"/>
${flat(352, 92, 108, '#2b8ec2', 4)}<circle cx="430" cy="18" r="7" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M430 25v-3" stroke="${INK}" stroke-width="2.5"/>
<path d="M470 130v-60" stroke="#6b4a2b" stroke-width="5"/><path d="M470 70q-22-16-34 2M470 70q22-16 34 2M470 70q-8-26-28-22M470 70q8-26 28-22M470 70q-2-24 0-30" fill="none" stroke="#17895c" stroke-width="5" stroke-linecap="round"/>
<g><rect x="500" y="92" width="104" height="36" rx="7" fill="#f7c61e" stroke="${INK}" stroke-width="2"/><path d="M500 110h104M500 116h104" stroke="${INK}" stroke-width="3"/><path d="M510 97h18v10h-18zM534 97h18v10h-18zM558 97h18v10h-18zM582 97h14l5 10h-19z" fill="#bfe3ff" stroke="${INK}" stroke-width="1.3"/>${wheel(524, 130)}${wheel(584, 130)}</g>
<g><path d="M632 128v-24q0-12 14-12h22q10 0 12 12l4 24z" fill="#17895c" stroke="${INK}" stroke-width="2"/><path d="M640 108h30v-11h-22q-8 0-8 6z" fill="#bfe3ff" stroke="${INK}" stroke-width="1.3"/><path d="M632 116h52" stroke="#f7c61e" stroke-width="4"/>${wheel(642, 131, 7)}${wheel(676, 131, 7)}</g>
<path d="M610 130v-70" stroke="${INK}" stroke-width="3"/><path d="M600 64h20M602 72h16" stroke="${INK}" stroke-width="3"/>
</svg>`;
}

const SKIN = ['#8a5436', '#6f4129', '#a0663f', '#7c4a30'];
const SIDE = { baba: ['#1e2761', '#8fa2ff'], iya: ['#e8553a', '#ffd76a'], none: ['#17895c', '#bdf0d6'] };
/** A face for a family word. o: { sex: 'm'|'f', age: 'older'|'younger'|'adult'|'child', side: 'baba'|'iya'|'none', n } */
export function face(o) {
  const [cloth, pat] = SIDE[o.side || 'none'], skin = SKIN[(o.n || 0) % 4], old = o.age === 'older', kid = o.age === 'child' || o.age === 'younger';
  const r = kid ? 23 : 26, cy = kid ? 52 : 48, hair = old ? '#cfcfd6' : INK;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="18" fill="${o.side === 'iya' ? '#fff1dc' : o.side === 'baba' ? '#e9ecff' : '#e6f6ee'}"/>`;
  s += `<path d="M${kid ? 30 : 22} 120q4-${kid ? 30 : 36} 38-${kid ? 30 : 36}t38 ${kid ? 30 : 36}z" fill="${cloth}"/>`;
  for (let i = 0; i < 5; i++) s += `<circle cx="${34 + i * 13}" cy="${108 + (i % 2) * 5}" r="2.6" fill="${pat}"/>`;
  s += `<rect x="53" y="${cy + r - 6}" width="14" height="14" fill="${skin}"/>`;
  if (o.sex === 'f') s += old ? `<path d="M${60 - r - 7} ${cy - 6}q-4-${r + 12} ${r + 7}-${r + 14}t${r + 7} ${r + 14}q-${r + 7}-12-${2 * r + 14} 0z" fill="${cloth}"/><path d="M${60 - r} ${cy - 16}q${r}-14 ${2 * r} 0" fill="none" stroke="${pat}" stroke-width="3"/>`
    : `<circle cx="60" cy="${cy - 4}" r="${r + 5}" fill="${hair}"/>${kid ? `<circle cx="${60 - r - 2}" cy="${cy - r + 2}" r="9" fill="${hair}"/><circle cx="${60 + r + 2}" cy="${cy - r + 2}" r="9" fill="${hair}"/>` : ''}`;
  s += `<circle cx="60" cy="${cy}" r="${r}" fill="${skin}"/>`;
  if (o.sex === 'm') s += old ? `<path d="M${60 - r} ${cy - 8}q2-${r + 2} ${r}-${r + 2}t${r} ${r + 2}q-${r}-10-${2 * r} 0z" fill="${cloth}"/><path d="M${60 - r + 1} ${cy - 11}q${r - 1}-8 ${2 * r - 2} 0" fill="none" stroke="${pat}" stroke-width="2.5"/><path d="M${60 - 13} ${cy + 12}q13 16 26 0q-13 5-26 0" fill="#e9e9ee"/>`
    : `<path d="M${60 - r} ${cy - 6}q0-${r} ${r}-${r}t${r} ${r}q-${r}-12-${2 * r} 0z" fill="${hair}"/>`;
  s += `<circle cx="51" cy="${cy + 1}" r="2.6" fill="${INK}"/><circle cx="69" cy="${cy + 1}" r="2.6" fill="${INK}"/><path d="M52 ${cy + 11}q8 7 16 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (old) s += `<circle cx="51" cy="${cy + 1}" r="6.5" fill="none" stroke="${INK}" stroke-width="1.6"/><circle cx="69" cy="${cy + 1}" r="6.5" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M57.5 ${cy + 1}h5" stroke="${INK}" stroke-width="1.6"/>`;
  if (o.sex === 'f' && !kid) s += `<circle cx="${60 - r}" cy="${cy + 8}" r="3" fill="#f7c61e"/><circle cx="${60 + r}" cy="${cy + 8}" r="3" fill="#f7c61e"/>`;
  return s + '</svg>';
}
