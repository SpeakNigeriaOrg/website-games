// The sets of the slide "Combine verbs and nouns". A new set is two verbs, a few nouns, and one film for every verb with every noun: <films>/<file(verb, noun)>.mp4 and .jpg.
// id: the word in the kit, for its recording. A verb's `said` is its form in the sentence, when that is not the form it has alone: fọ̀, but fọ aṣọ.
// Forms: fọ aṣọ, a recorded example of the dictionary; wọ aṣọ, Wiktionary; wọ bàtà, dé fìlà, Yorùbá Yé Mi; wọ ṣòkòtò, the same book (notes-yemi.md).
import { SAY } from '../combo_say.js';
export const SETS = {
  clothes: { name: 'Wash and put on', ask: 'What is he doing?', first: 'Choose what he does, and what he does it to.',
    verbs: [{ key: 'wash', id: 'fo_wash', yo: 'fọ̀', said: 'fọ', pic: 'pairs/video/tile-wash.jpg', en: 'washing' }, { key: 'wear', id: 'wo_wear', yo: 'wọ̀', said: 'wọ', pic: 'pairs/video/tile-wear.jpg', en: 'putting on' }],
    nouns: [{ key: 'clothes', id: 'aso_cloth', yo: 'aṣọ', en: 'clothes' }, { key: 'trousers', id: 'sokoto_pants', yo: 'ṣòkòtò', en: 'trousers' }, { key: 'shoes', id: 'bata_shoe', yo: 'bàtà', en: 'shoes' }].map((n) => ({ ...n, pic: `pairs/video/tile-${n.key}.jpg` })),
    film: (v, n) => `pairs/video/${v.key}-${n.key}`, still: 'jpg', line: (v, n) => [['Ó ń'], [v, v.said], [n, n.yo]], en: (v, n) => `He is ${v.en} ${n.en}.`, voice: () => null },
  animals: { name: 'Sleep and eat', ask: 'What is happening?', first: 'Choose an animal, and what it does.', nounsFirst: true,
    verbs: [{ key: 'sleep', id: 'sun_to_sleep', yo: 'sùn', pic: 'content/img/sun_to_sleep.webp', en: 'sleeping' }, { key: 'eat', id: 'jeun_eat', yo: 'jẹun', pic: 'content/img/jeun_eat.webp', en: 'eating' }],
    nouns: [{ key: 'dog', id: 'aja_dog', yo: 'ajá', en: 'dog' }, { key: 'chicken', id: 'adiye_chicken', yo: 'adìyẹ', en: 'chicken' }, { key: 'cow', id: 'maluu_cow', yo: 'màlúù', en: 'cow' }].map((n) => ({ ...n, pic: `art/combo/${n.key}.png` })),
    film: (v, n) => `art/combo/${n.key}_${v.key}`, still: 'png', line: (v, n) => [[n, n.yo[0].toUpperCase() + n.yo.slice(1)], ['ń'], [v, v.yo]], en: (v, n) => `The ${n.en} is ${v.en}.`, voice: (v, n) => 'art/' + SAY[`${n.key}_${v.key}`].audio }
};
