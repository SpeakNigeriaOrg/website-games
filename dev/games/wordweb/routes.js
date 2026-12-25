// Where the threads lead: ways between two words that have nothing to do with each other until somebody finds out. Pure module; Node reads it too.
//   say   what is asked, in English        end   what it was all for, once it has been found. {key}: a word of the web
export const JOURNEYS = [
  { from: 'asoromagbesi_radio', to: 'gbana_je_to_be_furious', say: 'From the radio to a terrible temper', end: 'The radio takes no answer, and somebody furious takes hold of fire. {gba_to_take} does the taking for both of them.' },
  { from: 'irori_pillow', to: 'ilera', say: 'From a pillow to good health', end: 'A pillow is soft for the head. To go gently is to have a soft body. And a firm body is a healthy one.' },
  { from: 'newspaper', to: 'dimora', say: 'From the newspaper to a hug', end: 'One carries the news and the other ties you to somebody, and {gbe} and {ara} meet in the middle.' },
  { from: 'yeti_earring', to: 'omonile_wall_gecko', say: 'From an earring to the lizard on the wall', end: 'There is a child in the ear and a child in the house. Now you have met them both.' },
  { from: 'igi_iwe_bookworm', to: 'ile_idana_kitchen', say: 'From a bookworm to the kitchen', end: 'By the trees, there is firewood on the way. By the books, there is a school.' },
  { from: 'agbawo', to: 'atelese_sole', say: 'From a waiter to the sole of your foot', end: 'He carries, you step, and there is the foot.' },
  { from: 'idunnu_happiness', to: 'newspaper', say: 'From happiness to the newspaper', end: 'Happiness is sweet inside. Carry the sweetness and you enjoy yourself. Carry the news, and you are a newspaper.' },
  { from: 'apeja_fisherman', to: 'gbana_je_to_be_furious', say: 'From a fisherman to a terrible temper', end: 'He kills fish, somebody kills a fire, and somebody else eats one.' },
  { from: 'ebi_n_pa_e_you_hungry', to: 'igi_idana_firewood', say: 'From an empty stomach to the firewood', end: 'It all began because hunger was killing somebody. Somebody had better cook.' },
];
/** Pieces that make words by themselves. title: what they have in common. */
export const HANDFULS = [
  { title: 'Fire, fish and a house', pieces: ['pa_kill', 'ina_fire', 'da_create', 'i', 'eja_fish', 'a', 'ile_home', 'igi_tree'] },
  { title: 'Soft things', pieces: ['ro_soft', 'ori_head', 'ara', 'orun_neck', 'i', 'di', 'mo_against', 'ya'] },
  { title: 'Ears, books and children', pieces: ['omo_child', 'eti_ear', 'ni', 'ile_home', 'iwe', 'igi_tree', 'ran_send', 'ye_to_be_fit'] },
  { title: 'A body and what it does', pieces: ['gbe', 'ara', 'a', 'i', 'ese', 'ga', 'mo_know', 'ni'] },
  { title: 'What is inside', pieces: ['inu_inside', 'dun_to_be_sweet', 'bi_to_be_angry', 'i', 'a', 'gbe', 'okan', 'le'] },
  { title: 'Work and play', pieces: ['ise_work', 'irin_iron', 'ran_send', 'ku_greetings', 'ile_home', 'se_to_do', 'ere_game', 'oni', 'oja_market'] },
];
/** Little pieces that are in too many words to lead anywhere. */
export const loose = (W, k) => !!W[k].bound || k === 'ni';
export const next = (W, k) => [...new Set([...W[k].parts, ...W[k].builds])].filter((n) => !loose(W, n));
/** How far every word is from one of them, along threads that lead somewhere. */
export function distances(W, to) { const d = { [to]: 0 }, q = [to]; for (const k of q) for (const n of next(W, k)) if (!(n in d)) { d[n] = d[k] + 1; q.push(n); } return d; }
/** A word down to its smallest pieces, as one string: two heaps of pieces are the same heap when these are the same. */
export const atoms = (W, k) => (W[k].parts.length ? W[k].parts.flatMap((p) => atoms(W, p)) : [k]);
export const heap = (W, keys) => keys.flatMap((k) => atoms(W, k)).sort().join(' ');
/** What a handful can make: words whose every piece is in it, once each. */
export const madeOf = (W, pieces) => { const have = new Set(pieces); return Object.keys(W).filter((k) => { if (!W[k].parts.length) return false; const a = atoms(W, k); return a.every((x) => have.has(x)) && new Set(a).size === a.length; }); };
