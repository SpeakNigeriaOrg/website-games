// Every sentence of the 91 classes, in the order the children meet them: node tools/slides/ledger.mjs [from] [to]        one line for each sentence, with its class, slide and kind
//   --patterns   for each pattern of sentence: the class where it begins and every class where it returns        --words   the same for the words        --json   all of it, for other tools
// A slot the children fill is written with what goes into it: Mo fẹ́ràn [ajá · ológbò · ẹṣin]. It reads the class files, so it is never out of date. The teachers' pages are made from it too (teach.mjs).
const R = new URL('../../dev/games/slides/', import.meta.url), { W } = await import(new URL('words.js', R)), { CLASSES, kindOf } = await import(new URL('course/index.js', R));
const nfc = (t) => t.normalize('NFC'), tidy = (t) => nfc(t).replace(/\s+([,.!?…”;:])/g, '$1').replace(/([“(])\s+/g, '$1').replace(/\s+/g, ' ').trim();
const YO = /[ẹọṣẸỌṢ\u0300\u0301]|[àáèéìíòóùúǹńḿ]/, token = (y) => typeof y === 'string' || (y && typeof y === 'object' && !Array.isArray(y) && ['w', 'v', 'n', 'r', 'blank', 'p', 'k'].some((k) => k in y) && Object.keys(y).length <= 3 && !('yo' in y) && !('s' in y));
const name = (id) => (W[id] ? W[id].yo : String(id));
/** what may stand in slot r of slide s, in Yorùbá and in English */
function slot(s, r) { const q = s.rails?.[r] ?? (Array.isArray(s.r) ? { ids: s.r } : null); if (!q) return null; const ids = q.ids ?? q.rows ?? q; return Array.isArray(ids) ? ids.map((i) => (typeof i === 'string' ? { yo: q.yo?.[i] ?? name(i), en: q.en?.[i] ?? W[i]?.en ?? '' } : { yo: i.yo ? [].concat(i.yo).map((z) => (typeof z === 'string' ? z : z.v ?? z.n ?? name(z.w))).join(' ') : i.w ? name(i.w) : '', en: i.en ?? W[i.w]?.en ?? '' })) : null; }
const write = (a, s, en) => tidy([].concat(a).map((y) => { if (typeof y === 'string') return y; if ('blank' in y) return '…'; if ('r' in y) { const l = slot(s, y.r); return l ? `[${l.map((o) => (en ? o.en : o.yo)).filter(Boolean).slice(0, 14).join(' · ')}]` : '…'; } return y.v ?? y.n ?? y.p ?? (y.w ? (en ? W[y.w]?.en : name(y.w)) : ''); }).join(' '));
const ENGLISH = { yo: 'en', line: 'en', say: 'sayEn', q: 'qEn', ask: 'askEn', s: 'se', hear: 'hearEn', whole: 'en', t: 'en' };
/** the sentences of one slide: [{ yo, en }] ; the words it shows */
export function read(s) {
  const lines = [], words = new Set(), seen = new Set(), add = (yo, en, how) => { yo = tidy(yo); if (!yo || seen.has(yo) || (!YO.test(yo) && !/\b(mo|mi|ni|wa)\b/i.test(yo))) return; seen.add(yo); lines.push({ yo, en: en ?? '', how }); };
  const go = (v, key, up) => {
    if (typeof v === 'string') { if (W[v] && !['title', 'tell', 'lead', 'en', 'act', 'draw', 'bg', 'kind', 'g', 'p', 'who', 'cast'].includes(key)) words.add(v); else if (['yo', 'whole'].includes(key)) add(v, typeof up?.en === 'string' ? up.en : '', key); return; }
    if (Array.isArray(v)) {
      if (v.length > 1 && v.every(token) && v.some((y) => typeof y === 'string' ? !W[y] || /[^a-z_0-9]/.test(y) : true) && !['cast', 'who', 'acts', 'key', 'sounds', 'start', 'verbs', 'words', 'items', 'ids', 'from', 'find', 'set', 'show', 'parts', 'en', 'things'].includes(key)) { const e = up?.[ENGLISH[key] ?? 'en']; add(write(v, s), e ? write(e, s, true) : '', key); v.forEach((y) => { if (y?.w) words.add(y.w); }); return; }
      if (v.length === 2 && v.every((y) => typeof y === 'string') && key === 'lines') { add(v[0], v[1], 'song'); return; }
      if (key === 'lines' || (v.length >= 2 && typeof v[0] === 'string' && typeof v[1] === 'string' && YO.test(v[0]) && !W[v[1]])) { if (typeof v[0] === 'string') { add(v[0], v[1], key === 'parts' ? 'part' : 'line'); return; } }
      v.forEach((y) => go(y, key, up)); return; }
    if (v && typeof v === 'object') for (const [k, y] of Object.entries(v)) if (!['acts', 'key', 'sounds', 'tell', 'lead', 'title', 'why', 'en', 'se', 'sayEn', 'askEn', 'qEn', 'hearEn', 'act', 'draw', 'bg', 'cast', 'start', 'kind', 'scene'].includes(k)) go(y, k, v); };
  go(s, 'slide', null); for (const q of [].concat(s.rails ?? [])) (q.ids ?? []).forEach((i) => W[i] && words.add(i));
  for (const w of words) { const o = W[w]; if (o?.yo && / /.test(o.yo)) add(o.yo, o.en, 'word'); } return { lines, words: [...words] };
}
export async function classes(from = 1, to = 91) { const out = []; for (const c of CLASSES.slice(from - 1, to)) { const L = (await c.load()).default; out.push({ n: c.n, title: c.title, day: kindOf(c.n), slides: L.map((s, i) => ({ i: i + 1, kind: s.kind, title: s.title ?? '', s, ...read(s) })) }); } return out; }

/** Patterns of sentence, found by their fixed words. One sentence may show several */
const e = (t) => new RegExp('(^|[ “(\\[])' + nfc(t) + '(?=[ ,.!?…”)\\]]|$)', 'iu');
export const PATTERNS = [
  ['name', 'Orúkọ mi ni …', 'My name is …', [e('orúkọ (mi|rẹ|ẹ|rẹ̀) ni'), e('kí ni orúkọ')]], ['order', 'Wá! Ẹ wá!', 'Come! (to one, to several)', null], ['what', 'Kí ni …?', 'What …?', [e('kí ni')]], ['itis', '… ni', 'It is …', [/ ni[.!…\]]*$/iu]],
  ['whereFrom', 'Níbo ni o ti wá?', 'Where are you from?', [e('níbo ni .* ti')]], ['where', 'Níbo ni … wà?', 'Where is …?', [e('níbo ni .* wà')]], ['ing', '… ń …', 'is doing', [e('ń')]], ['past', 'Ó jẹun. (no ń)', 'did', [e('lánàá'), e('àná')]], ['ti', '… ti …', 'has done, already', [e('ti')]], ['will', 'máa', 'will; usually', [e('máa'), e('á')]],
  ['want', 'Mo fẹ́ …', 'I want', [e('fẹ́')]], ['like', 'Mo fẹ́ràn …', 'I like', [e('fẹ́ràn')]], ['can', '… lè …', 'can', [e('lè')]], ['have', '… ní …', 'have', [/(mo|o|ó|a|wọ́n|ẹ) ní /iu]], ['not', 'kò, ò', 'not', [e('kò'), e('mi ò'), e('ò')]], ['dont', 'Má …!', 'Don’t …!', [e('má'), e('ẹ má')]],
  ['yesno', 'Ṣé …?', 'yes-or-no question', [e('ṣé')]], ['who', 'Ta ni …?', 'Who …?', [e('ta ni')]], ['whose', 'ti ta ni', 'Whose?', [e('ti ta')]], ['why', 'Kí ló dé? Kí nìdí?', 'Why? What is the matter?', [e('kí ló dé'), e('kí nìdí')]], ['because', 'nítorí pé', 'because', [e('nítorí'), e('torí')]], ['but', 'ṣùgbọ́n', 'but', [e('ṣùgbọ́n')]], ['and', 'àti', 'and', [e('àti')]], ['when', 'nígbà wo? Nígbà tí', 'when', [/ìgbà wo|nígbà/iu]], ['howmany', 'mélòó', 'how many', [e('mélòó')]], ['howmuch', 'eélòó', 'how much', [e('eélòó')]], ['how', 'Báwo ni?', 'How are things?', [e('báwo')]],
  ['place', 'lórí, lábẹ́, nínú', 'on, under, in', [e('lórí'), e('lábẹ́'), e('nínú')]], ['behind', 'lẹ́yìn, níwájú', 'behind, in front of', [e('lẹ́yìn'), e('níwájú')]], ['into', 'sórí, sínú, sábẹ́', 'onto, into', [e('sórí'), e('sínú'), e('sábẹ́')]], ['comes', 'Ebi ń pa mí', 'a feeling comes to me', [/(ebi|òǹgbẹ|òtútù|ẹ̀rù|oorun|ooru) (ń )?(pa|gbẹ|mú|bà|kùn)/iu]], ['inside', 'Inú mi dùn', 'a feeling inside me', [/inú (mi|rẹ|ẹ|rẹ̀|wa|yín|wọn|bàbá|ìyá|ọmọ)[^.]* (dùn|bàjẹ́|bí)/iu]], ['hurts', '… mi ń dùn mí', 'my … hurts', [/(mi|rẹ|ẹ) ń dùn/iu]], ['give', 'fún', 'give; for', [e('fún')]], ['with', 'pẹ̀lú', 'with', [e('pẹ̀lú')]], ['my', '… mi, … rẹ', 'my, your', null], ['big', 'Ó tóbi. Ajá ńlá', 'describing words', [e('tóbi'), e('kéré'), e('ga'), e('kúrú'), e('ńlá'), e('pupa'), e('dúdú'), e('funfun'), e('gbóná'), e('tutù')]], ['please', 'jọ̀ọ́', 'please', [e('jọ̀ọ́'), e('jọ̀wọ́')]], ['thanks', 'ẹ ṣe é', 'thank you', [/ṣe é|ṣeun|dúpẹ́/iu]], ['lets', 'Jẹ́ ká …', 'Let us …', [e('jẹ́ ká'), e('jẹ́ kí')]], ['which', '… tí …', 'who, which', [e('tí')]] ].filter((p) => p[3]);
export const holds = (p, yo) => p[3].some((r) => r.test(nfc(yo)));

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2), num = a.filter((x) => /^\d+$/.test(x)).map(Number), C = await classes(num[0] ?? 1, num[1] ?? num[0] ?? 91);
  if (a.includes('--json')) console.log(JSON.stringify(C.map((c) => ({ ...c, slides: c.slides.map(({ s, ...r }) => r) }))));
  else if (a.includes('--patterns')) for (const p of PATTERNS) { const at = C.filter((c) => c.slides.some((s) => s.lines.some((l) => holds(p, l.yo)))).map((c) => c.n); let gap = 0; at.forEach((n, i) => { if (i) gap = Math.max(gap, n - at[i - 1]); }); console.log(`${p[1].padEnd(26)} ${p[2].padEnd(26)} first ${String(at[0] ?? '-').padStart(3)}  ${String(at.length).padStart(2)} classes  longest away ${String(gap).padStart(2)}  ${at.join(' ')}`); }
  else if (a.includes('--words')) { const m = new Map(); for (const c of C) for (const s of c.slides) for (const w of s.words) { const l = m.get(w) ?? []; if (l.at(-1) !== c.n) l.push(c.n); m.set(w, l); } for (const [w, l] of m) console.log(`${W[w].yo}\t${W[w].en}\t${l.join(' ')}`); }
  else for (const c of C) { console.log(`\n## ${c.n} ${c.title} (${c.day})`); for (const s of c.slides) console.log(`${s.i} ${s.kind}${s.title ? ` “${s.title}”` : ''}: ${s.lines.map((l) => l.yo + (l.en ? ` = ${l.en}` : '')).join(' | ') || s.words.map((w) => W[w].yo).join(', ')}`); }
}
