// The room asks nothing, so it takes no words from the learning path and gives no evidence that a word is known. It only records what was heard ("shown").
export const fit = { game: 'space-play', job: 'meet', turn: 'shown', voices: 'any', minFocus: 0, maxFocus: 0, curated: [], canUse: () => false };
export const why = () => 'this room asks nothing: the child decides what is heard';
export const ladder = [];
