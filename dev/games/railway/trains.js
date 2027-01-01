// The sentences the trains say, and what stands beside them. Pure module: the page, the play script and topics/ read it.
// Every sentence was recorded whole (content/examples.json, by the first eight characters of its id) and is only ever played whole. A carriage is a piece of a
// sentence that means something by itself: [the Yorùbá as the recording's text has it, what it means].
//   view: [the painted place, [[picture, left %, bottom %, width %], ...]]      kit: the animal word in it, for a page that asks for certain words
const zoo = (yo, en, pic, kit, id, whole) => ({ id, kit, en: whole, cars: [['Mo rí', 'I saw'], [yo, en], ['ní ọgbà ẹranko', 'at the zoo']], view: ['hills', [[pic, 30, 6, 40]]], fence: true });
export const TOPICS = {
  animals: {
    // the first train: change one carriage and hear what it says now
    swap: [zoo('erin kan', 'an elephant', 'elephant', 'erin_elephant', 'fdc35eba', 'I saw an elephant at the zoo.'), zoo('ẹkùn kan', 'a leopard', 'leopard', 'ekun_leopard', 'dc2b7bb8', 'I saw a leopard at the zoo.'), zoo('kìnìún', 'a lion', 'lion', 'kiniun_lion', '0445b04e', 'I saw a lion at the zoo.')],
    at: 1,
    saw: [
      { id: '733a49a1', kit: 'ehoro_rabbit', en: 'I saw a rabbit in the forest.', cars: [['Mo rí', 'I saw'], ['ehoro kan', 'a rabbit'], ['nínú igbó', 'in the forest']], view: ['forest', [['rabbit', 34, 6, 32]]] },
      { id: '1537d26e', kit: 'okere_squirrel', en: 'I saw a squirrel on a tree.', cars: [['Mo rí', 'I saw'], ['ọ̀kẹ́rẹ́ kan', 'a squirrel'], ['lórí igi', 'on a tree']], view: ['hills', [['tree', 24, 0, 52], ['squirrel', 40, 52, 20]]] },
      { id: '622c9c98', kit: 'tolotolo_turkey', en: 'I saw two turkeys on the farm.', cars: [['Mo rí', 'I saw'], ['tòlótòló méjì', 'two turkeys'], ['ní oko', 'on the farm']], view: ['farm', [['turkey', 16, 6, 32], ['turkey', 54, 4, 32]]] },
      { id: '86431366', kit: 'maluu_cow', en: 'We saw a female cow on the farm.', cars: [['A rí', 'We saw'], ['màlúù abo kan', 'a female cow'], ['ní oko', 'on the farm']], view: ['farm', [['cow', 30, 4, 42]]] },
    ],
    does: [
      { id: 'a8d2c7a3', kit: 'aja_dog', en: 'The dog is always barking at night.', cars: [['Ajá náà', 'the dog'], ['máa ń gbó', 'always barks'], ['ní alẹ́', 'at night']], view: ['night', [['dog', 32, 6, 38]]], decoys: [['ń sùn', 'is sleeping']] },
      { id: 'cbb0c800', kit: 'omo_ehoro_baby_bunny', en: 'The baby rabbit is very small.', cars: [['Ọmọ ehoro náà', 'the baby rabbit'], ['kéré gan-an', 'is very small']], view: ['farm', [['leveret', 26, 2, 48]]], decoys: [['tóbi gan-an', 'is very big']] },
    ],
  },
};
/** Spare carriages for a sentence: the same kind of piece from the others, never one that would also make a true recorded sentence of it. */
const spare = (s, all, n, mix) => {
  const mine = new Set(s.cars.map((c) => c[0])), out = [...(s.decoys ?? [])], from = mix(all.filter((o) => o !== s)).flatMap((o) => mix(o.cars.slice(1)));
  for (const c of from) if (!mine.has(c[0]) && !out.some((o) => o[0] === c[0])) out.push(c); return out.slice(0, n);
};
/** One round: a list of turns. how: 'swap' (nothing to get wrong), 'pick' (one carriage, from the meaning), 'hear' (the whole train, from the voice), 'mean' (from the meaning). */
export function round(topic, { mix, level = 3 }) {
  const T = TOPICS[topic] ?? TOPICS.animals, all = [...T.swap, ...T.saw, ...T.does], saw = mix(T.saw).slice(0, level > 1 ? 3 : 2), does = T.does, pick = mix(T.swap)[0];
  const turns = [{ how: 'swap', s: T.swap[0], others: T.swap, at: T.at }, { how: 'pick', s: pick, at: T.at, spare: T.swap.filter((o) => o !== pick).map((o) => o.cars[T.at]) }];
  saw.forEach((s, i) => turns.push({ how: 'hear', s, held: i ? 0 : 1, spare: i < 2 ? [] : spare(s, all, 1, mix) })); does.forEach((s) => turns.push({ how: 'hear', s, held: 0, spare: spare(s, all, 1, mix) }));
  for (const s of mix([...saw.slice(0, 2), does[0]]).slice(0, level > 1 ? 3 : 1)) turns.push({ how: 'mean', s, held: 0, spare: spare(s, all, level > 2 ? 2 : 1, mix) });
  return turns;
}
