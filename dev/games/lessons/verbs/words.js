// The lesson's lines, read from the kit and the recorded sentences, and how Yorùbá is written on this page: every word can be touched (../describing/gloss.js).
// data-new names the words a box explains; the check reads the page in order and fails if a word comes before that.
import { gloss, meaning, missing, setBefore } from '../describing/gloss.js';
import { usable } from '../../engine/recording.js';
import { btn, el, yo } from '../../engine/pieces/base.js';
import { hush, onHush, say } from '../../engine/pieces/sound.js';
import { quiet } from '../describing/gloss.js';
import { BRIEF, EX, KIT, SENSE } from './data.js';
onHush(quiet); setBefore(hush); export { meaning, missing, say };
const get = async (f) => (await fetch(new URL('../../content/' + f, import.meta.url))).json();
export const L = {};
export async function load() {
  const [c, e, t, k] = await Promise.all(['content.json', 'examples.json', 'timings.json', 'sentence-links.json'].map(get));
  for (const [n, id] of Object.entries(EX)) { const s = e.examples.find((x) => x.id.startsWith(id)); if (!s?.releaseOk || s.captureFault || k.sentences[s.id]?.hold) throw new Error(n + ' may not be used'); L[n] = { yo: s.display, en: stop(s.gloss), audio: s.audio, times: t.sentences[s.id] }; }
  for (const [n, id] of Object.entries(KIT)) { const w = c.words.find((x) => x.id === id), syl = w.naturalSyllables ?? []; let i = 0; L[n] = { yo: w.display, en: w.gloss, audio: usable(w) ? w.audio : null, img: w.image, times: w.display.split(' ').map((x) => { const at = syl[i]?.startS; for (let left = x.length; left > 0 && syl[i]; i++) left -= syl[i].text.length; return [at ?? 0]; }) }; }
  L.dontCry.en = 'Don’t cry.'; L.img = Object.fromEntries(['bata_shoe', 'aso_cloth', 'o_doti_dirty'].map((id) => [id, c.words.find((w) => w.id === id).image])); return L;
}
const stop = (s) => { s = s.trim().replace(/^i /, 'I '); s = s[0].toUpperCase() + s.slice(1); return /[.!?]$/.test(s) ? s : s + '.'; }; // the glosses are typed with and without capitals and full stops
export const words = (t, cls = '') => { const b = el('span', { class: ('gws ' + cls).trim(), lang: 'yo' }); gloss(b, { text: t, sense: SENSE }); return b; };
/** "New: ra, buy; …" */
export const news = (list) => { const p = el('p', { class: 'new', 'data-new': list.join(' ') }, el('span', { class: 'new-t' }, 'New: ')); Promise.all(list.map((w) => meaning(w, { sense: SENSE }))).then((m) => p.append(...list.flatMap((w, i) => [i ? '; ' : '', yo(w === 'ìbàdàn' ? 'Ìbàdàn' : w), ', ' + (BRIEF[w] ?? m[i]?.short ?? '?')]), '.')); return p; };
export const hear = (l, label = 'Hear it', cls = '') => { const b = btn('hear ' + cls, { onclick: async () => { b.classList.add('on'); await say(l); b.classList.remove('on'); } }, label); return b; };
export const silent = () => el('span', { class: 'mute' }, 'not recorded yet');
