// What the grandparents ask, whole recorded sentences from OpenSLR 86 (see audio/CREDITS.txt), and what makes each one true.
// do: every [thing, place] must happen, in any order. Places: asker, tot, pot, bed, table, up (anywhere off the floor).
// tap: a thing to touch where it stands. pair: requests that share a noun, so only the whole sentence tells them apart.
export const REQUESTS = [
  { id: 'key', yo: 'Lọ gba kọ́kọ́rọ́ wá', en: 'Go and get the key', do: [['key', 'asker']], ease: 1 },
  { id: 'book', yo: 'Bá mi gbé ìwé wá', en: 'Bring me the book', do: [['book', 'asker']], ease: 1 },
  { id: 'mat', yo: 'Lọ gbé ẹní wá', en: 'Go and bring the mat', do: [['mat', 'asker']], ease: 1 },
  { id: 'knock', yo: 'Kan ilẹ̀kùn pẹ̀lú sùúrù', en: 'Knock on the door gently', tap: 'door', ease: 1 },
  { id: 'fan', yo: 'Ẹ yí fáànù náà sókè', en: 'Turn the fan up', tap: 'fan', ease: 1 },
  { id: 'leaf', yo: 'Lọ já ewé efinrin wá', en: 'Go and pick some scent leaf', do: [['leaf', 'asker']], ease: 2 },
  { id: 'clothup', yo: 'Mú aṣọ kúrò nílẹ̀', en: 'Pick the cloth up off the floor', do: [['cloth', 'up']], ease: 2, pair: 'cloth' },
  { id: 'spoonup', yo: 'Mú ṣíbí yẹn kúrò nílẹ̀', en: 'Pick that spoon up off the floor', do: [['spoon', 'up']], ease: 2 },
  { id: 'cover', yo: 'Lọ fi aṣọ bo omi mímu yẹn', en: 'Cover that drinking water with a cloth', do: [['cloth', 'pot']], ease: 2, pair: 'cloth' },
  { id: 'bed', yo: 'Lọ tẹ́ ibùsùn bàbá', en: "Go and make father's bed", do: [['cloth', 'bed']], ease: 2, pair: 'cloth' },
  { id: 'water', yo: 'Ẹ fún un ní omi kó mu', en: 'Give them water to drink', do: [['cup', 'tot']], ease: 2 },
  { id: 'nutspop', yo: 'Lọ ra ẹ̀pà àti gúgúrú wá', en: 'Go and buy groundnuts and popcorn', do: [['nuts', 'asker'], ['popcorn', 'asker']], ease: 3, pair: 'nuts' },
  { id: 'garri', yo: 'Mo fẹ́ mu gààrí àti ẹ̀pà', en: 'I want garri and groundnuts', do: [['garri', 'asker'], ['nuts', 'asker']], ease: 3, pair: 'nuts' },
  { id: 'meatfish', yo: 'Fún mi ní ẹran àti ẹja jẹ', en: 'Give me meat and fish to eat', do: [['meat', 'asker'], ['fish', 'asker']], ease: 3 },
  { id: 'breadbeans', yo: 'Jẹ́ ká jẹ búrẹ́dì àti ẹ̀wà', en: "Let's eat bread and beans", do: [['bread', 'asker'], ['beans', 'asker']], ease: 3 },
];
export const thingsOf = (r) => (r.do ?? []).map((d) => d[0]);
