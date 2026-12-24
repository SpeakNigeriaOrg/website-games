// The words. Every form is read from the kit by its id; the short English is ours. Nothing is ever spoken but a word's own usable recording:
// a word without one is shown with a mark, and silence is left where it would have been.
import { audio } from '../engine/engine.js';
import { usable } from '../engine/recording.js';
import { media } from '../engine/media.js';
const KIT = new URL('../content/', import.meta.url).href;

// key: [kit id, English, picture in art.js or null for a word on a board]
export const WORDS = {
  omi: ['omi_water', 'water', 'pour'], ina: ['ina_fire', 'fire', 'flame'], isu: ['isu_yam', 'yam', 'yam'], boolu: ['boolu_ball', 'ball', 'ball'],
  pa: ['pa_kill', 'kill', null, 'i_pa'], da: ['da_create', 'make', null, 'i_da'], mu: ['mu_to_drink', 'drink', null, 'i_mu'], omo: ['omo_child', 'child', null, 'child'], abila: ['abila_striped', 'striped', null, 'i_abila'], ko: ['ko_recite', 'recite', null, 'i_ko'], orin: ['orin_song', 'song', 'speaker'],
  eja: ['eja_fish', 'fish', 'fish'], oko: ['oko_vehicle', 'vehicle', 'truck'], okuta: ['okuta_stone', 'stone', 'stone'], ile: ['ile_home', 'house', 'home'], iwe: ['iwe_book', 'book', 'book'], ewe: ['ewe_leaf', 'leaf', 'leaf'],
  igbo: ['igbo_forest', 'forest', 'forest'], osan: ['osan_orange', 'orange', 'orange'], ehoro: ['ehoro_rabbit', 'rabbit', 'rabbit'], ijapa: ['ijapa_tortoise', 'tortoise', 'tortoise'], ketekete: ['ketekete_donkey', 'donkey', 'donkey'],
  aja: ['aja_dog', 'dog', 'dog'], erin: ['erin_elephant', 'elephant', 'elephant'], osupa: ['osupa_moon', 'moon', 'moon'], irawo: ['irawo_star', 'star', 'star'],
  pana: ['pana_extinguish_fire', 'put out a fire', null, 'i_pana'], dana: ['dana_cook', 'cook', 'pot'], peja: ['peja_to_fish', 'to fish', 'rodman'], ileiwe: ['ile-iwe_school', 'school', 'school'], ileidana: ['ile_idana_kitchen', 'kitchen', 'kitchen'],
  muomi: ['mu_omi_drink_water', 'drink water', 'cup'], omoehoro: ['omo_ehoro_baby_bunny', 'baby rabbit', 'bunnies'], abilak: ['ketekete_abila_zebra', 'zebra', 'zebra'], ijapaomi: ['ijapa_inu_omi_aquatic_turtle', 'water turtle', 'turtle'], panapana: ['oko_panapana_firetruck', 'fire engine', 'firetruck'],
  omoaja: ['omo_aja_puppy', 'puppy', 'puppy'], korin: ['korin_sing', 'sing', 'mic'],
  // never cards: said when they happen, or when a piece of a longer word
  idana: ['idana_cooking', 'cooking'], inu: ['inu_inside', 'inside'], we: ['we_to_bathe', 'bathe'], jeun: ['jeun_eat', 'eat'], sere: ['sere_play', 'play'], jo: ['jo_dance', 'dance'], se: ['se_to_do', 'do'], ere: ['ere_game', 'play'], lu: ['lu_beat', 'beat'], luwe: ['luwe_swim', 'swim'], ibu: ['ibu_a_fall', 'a fall'], subu: ['subu_to_fall', 'fall down'], sun: ['sun_to_sleep', 'sleep'], gbona: ['o_gbona_hot', 'it’s hot'], iyan: ['iyan_pounded_yam', 'pounded yam'], gba: ['gba_sweep', 'sweep'], ifix: ['i-_abstract_or_instrument', '-ing']
};
/** Whole -> the pieces the dictionary gives it, as they are shown while they join. */
export const MADE = { pana: ['pa', 'ina'], dana: ['da', 'ina'], peja: ['pa', 'eja'], ileiwe: ['ile', 'iwe'], ileidana: ['ile', 'ifix', 'dana'], muomi: ['mu', 'omi'], omoehoro: ['omo', 'ehoro'], abilak: ['ketekete', 'abila'], ijapaomi: ['ijapa', 'inu', 'omi'], panapana: ['oko', 'pana', 'pana'], korin: ['ko', 'orin'], sere: ['se', 'ere'], luwe: ['lu', 'we'], subu: ['se', 'ibu'], omoaja: ['omo', 'aja'] };
export const lex = {}; // key -> { key, id, text, en, art, url }
export const lines = {}; // hungry, thirsty -> { text, en, url }
export let fisherman = null;

export async function load() {
  const [kit, parts, more] = await Promise.all([KIT + 'content.json', KIT + 'parts.json', new URL('dictionary.json', import.meta.url).href].map((f) => fetch(f).then((r) => r.json()))), extra = new Map(more.words.map((w) => [w.id, w]));
  const byId = new Map(kit.words.map((w) => [w.id, w])), bits = new Map([...Object.values(parts.parts), ...parts.pieces, ...parts.words].map((p) => [p.id, p])), told = new Map(parts.words.map((w) => [w.id, w]));
  for (const [key, [id, en, art, icon]] of Object.entries(WORDS)) { const w = byId.get(id), p = bits.get(id) ?? extra.get(id); if (!w && !p) throw new Error('no such word in the kit: ' + id); lex[key] = { key, id, en, art, icon: art || icon, text: (w || p).display, url: usable(w) ? media(KIT + w.audio) : null }; }
  if (told.get('idana_cooking')?.breakdown !== 'teach') throw new Error('the kit does not let the word for cooking be taken apart'); for (const k of Object.keys(MADE)) { if (extra.has(WORDS[k][0]) && !told.has(WORDS[k][0])) { for (const x of MADE[k]) if (!parts.parts[WORDS[x][0]]?.wordsNotInKit.includes(WORDS[k][0])) throw new Error(`the dictionary does not make ${k} from ${x}`); continue; } const b = told.get(WORDS[k][0])?.breakdown; if (b !== 'teach') throw new Error(`the kit does not let ${k} be taken apart: ${b}`); }
}
const cut = (s) => s.normalize('NFD').match(/\P{M}\p{M}*/gu) ?? [], bare = (c) => c.replace(/[\u0300\u0301\u0304]/g, '');
/** The one letter that goes when two pieces become a word (pa + iná: the i), as [piece, letter]; null when nothing goes or it cannot be told which. */
export function dropped(key) { const P = MADE[key].map((k) => cut(lex[k].text)); if (P.length !== 2) return null; const all = P.flat().map(bare), whole = cut(lex[key].text).map(bare).join(''), hits = all.map((_, i) => i).filter((i) => all.filter((_, j) => j !== i).join('') === whole); return hits.length === 1 ? (hits[0] < P[0].length ? [0, hits[0]] : [1, hits[0] - P[0].length]) : null; }
export const letters = (s) => cut(s).map((c) => c.normalize('NFC'));
/** The whole sentences somebody in the yard says. A big file, so it comes after the first picture. */
export async function loadLines() {
  const ex = (await (await fetch(KIT + 'examples.json')).json()).examples, find = (id) => ex.find((e) => e.id.startsWith(id));
  const take = (id, en) => { const e = find(id); return e?.releaseOk && !e.captureFault ? { text: e.display, en, url: media(KIT + e.audio) } : null; };
  Object.assign(lines, { play: take('f5d36db8-', 'I want to play'), yam: take('b92ba7e7-', 'I want to eat yam'), sing: take('0c8e3d10-', 'I like singing songs'), dance: take('6fda7bb4-', 'I want to dance at the party') });
  lines.hungry = take('cb7b3dde-c641-4172-89e0-d3d548908302', 'I’m hungry'); lines.thirsty = take('a2921261-9a83-4eee-9e8e-8de75b6b558d', 'I want to drink water');
  fisherman = find('b30695a5-53c2-4933-8895-98d6ffc2deec')?.tokens.at(-1)?.text ?? null;
}

// ---------------------------------------------------------------- one voice at a time. What a hand asks for always wins.
export const said = []; // what was played and why, for the checks
let turn = 0, waiting = 0;
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
export const quiet = () => waiting === 0 && !speaking; let speaking = 0;
/** Every recording is fetched ahead of time, a few at a time. Whatever has not come when its word is due is passed over in silence: nothing in the
 * yard may wait for a sound, because sounds come from another address and may be late or never come. */
const here = new Set(); const fetchOne = (url) => audio.preload([url]).then(() => here.add(url));
export async function fetchAll() { const all = Object.values(lex).map((w) => w.url).filter(Boolean); for (let i = 0; i < all.length; i += 4) await Promise.race([Promise.all(all.slice(i, i + 4).map(fetchOne)), nap(4000)]); }
async function play(url, why) { // a phone that has put sound to sleep must not hold the yard up either
  const mine = turn; speaking++; try {
    if (!here.has(url)) await Promise.race([fetchOne(url), nap(why.by === 'touch' ? 2500 : 500)]);
    if (mine !== turn) return; if (!here.has(url) || audio.ctx.state !== 'running') { if (why.by !== 'touch') await nap(400); return; }
    said.push({ ...why, url, at: performance.now() }); await Promise.race([audio.play(url), nap(4000)]);
  } catch {} finally { speaking--; } }
/** Touched: say it now. */
export function now(w) { turn++; audio.stop(); if (w?.url) play(w.url, { key: w.key, by: 'touch' }); }
/** Said by the world: waits its turn. steps: [{ w, on }], on() as each is said. A touch in the middle silences the rest but the picture goes on.
 * first: it has just been made, so it is told now: whatever was being told finishes at once and without a voice. */
let cutIn = () => {}, cutting = new Promise(() => {}); // what a new word does to the one being told: it ends now, even if its recording has still not come
const line = []; let busy = false, hurry = false;
export function tell(steps, done, first) { waiting++; return new Promise((ok) => { const job = { steps, done, ok, first }; if (first) { const i = line.findIndex((j) => !j.first); line.splice(i < 0 ? line.length : i, 0, job); if (busy) { hurry = true; turn++; audio.stop(); cutIn(); } } else line.push(job); run(); }); }
async function run() {
  if (busy) return; busy = true; while (line.length) {
    const { steps, done, ok } = line.shift(); hurry = false; cutting = new Promise((r) => { cutIn = r; }); const mine = turn, orCut = (p) => Promise.race([p, cutting]);
    try { for (const { w, on, by = 'world', rest = 0 } of steps) { on?.(); if (hurry) continue; await orCut(w?.url && mine === turn ? play(w.url, { key: w.key || by, by }) : nap(w && !w.url ? 480 : 340)); if (!hurry) await orCut(nap(90 + rest)); } done?.(); } catch (e) { console.error(e); } waiting--; ok();
  } busy = false; }
