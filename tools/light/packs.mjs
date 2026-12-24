// What the light build needs to be told, because it cannot work it out from the source alone.
//
// packs: for a game, which rows of content.json it can ever use, and which of a row's recordings and picture it
// plays. Each rule below was written by reading that game's own code (the line it mirrors is quoted), and uses the
// game's own fit.js where free play and the learning path share one rule. A game with no entry gets every word with
// only the fields its modules mention: correct, and not small. The lasting fix is for each game to export this
// selector itself (see "Changes wanted elsewhere" in plan/prototypes/light-offline.md).
//
// A row is { w, keep }: keep lists which of 'audio', 'image', 'syllables' this game plays for that word; the others
// are left out of the pack and are not held for offline play. 'syllableText' keeps the syllables' spelling only.
import { may } from '../../dev/games/engine/roles.js';
const single = (w) => (w.person ?? 'Femi') === 'Femi';                      // loadContent({ voices: 'single' })
const alone = (w) => may(w, 'prompt').ok;                                  // loadContent drops the rest

export const config = {
  skip: [],
  // these folders play clips through <audio> elements, where the page shim cannot swap formats: they keep MP3
  mp3Folders: ['learn'],
  // what engine.js reads on every row in free play (loadContent); its path-only reads (inclusion, tone) are not here
  engineFields: ['id', 'audio', 'slow', 'image', 'syllables', 'person', 'standalone', 'category', 'role', 'labels'],
  // engine helpers that read a field on a game's behalf: a module that mentions the helper needs the field
  engineHelpers: { toneClear: ['tone'], loadContent: [] },
  // only wanted on the learning path and the village: not held offline with a single game
  pathOnly: ['path/path.json'],
  // modules whose import(`.../fit.js`) only runs on the learning path: what they reach is not held with a free-play game
  pathOnlyImportsIn: ['engine/engine.js', 'engine/fits.js'],
  // paths the build cannot see: built by joining strings rather than in one template
  dynamicHints: { 'helper/app.js': ['art/helper/*'] },
  patches: {
    // a file name joined to a folder at run time: written out in full so the build can see and rename it
    'forehead/app.js': [
      { find: "fetch(base + 'examples.json')", replace: "fetch(new URL('../content/examples.json', import.meta.url))" },
    ],
    'helper/app.js': [
      { find: "actImg.src = media(ART + frames[0] + '.webp');", replace: "actImg.src = media(__A(ART + frames[0] + '.webp'));" },
      { find: "actImg.src = media(ART + f + '.webp');", replace: "actImg.src = media(__A(ART + f + '.webp'));" },
      { find: "new Image().src = media(ART + f + '.webp');", replace: "new Image().src = media(__A(ART + f + '.webp'));" },
    ],
  },
  manifest: {
    name: 'Speak Nigeria games', short_name: 'Speak Nigeria', description: 'Play to learn Yorùbá: games for children and families.',
    lang: 'en', start_url: './', scope: './', display: 'standalone', orientation: 'any', background_color: '#fff6de', theme_color: '#f08028',
    categories: ['education', 'kids', 'games'],
  },
  packs: {
    river: {
      // river/app.js: wordsForRiver = content.words.filter(fit.canUse); the distractor pool is every unflagged
      // word's syllables: pool = content.words.filter((w) => !w.flags.some((f) => /clip|no_speech/.test(f))).flatMap((w) => w.syllables)
      async words({ words, load }) {
        const { fit } = await load('river/fit.js');
        return words.filter((w) => single(w) && alone(w)).map((w) => ({ w, keep: fit.canUse(w) ? ['audio', 'image', 'syllables'] : !w.flags.some((f) => /clip|no_speech/.test(f)) ? ['syllables'] : [] }));
      },
    },
    theatre: {
      // theatre/app.js: sPool = SUBJECTS.map((s) => content.byId[s.id]).filter(isSubject); aPool likewise: fit.canUse is that rule
      async words({ words, load }) {
        const { fit } = await load('theatre/fit.js');
        return words.filter((w) => alone(w) && fit.canUse(w)).map((w) => ({ w, keep: ['audio', 'image'] }));
      },
    },
    flyer: {
      // flyer/app.js: pool = content.words.filter((w) => fit.canUse(w) && tunes[w.id]?.clear && tunes[w.id].syl.length <= MAX_SYL[level - 1])
      async words({ words, load }) {
        const { fit, MAX_SYL } = await load('gangan/fit.js'), tunes = (await this.tunes()).words;
        return words.filter((w) => single(w) && alone(w) && fit.canUse(w) && tunes[w.id]?.clear && tunes[w.id].syl.length <= Math.max(...MAX_SYL)).map((w) => ({ w, keep: ['audio', 'image', 'syllableText'] }));
      },
      async tunes() { const fs = await import('node:fs'); return JSON.parse(fs.readFileSync(new URL('../../dev/games/content/melodies.json', import.meta.url), 'utf8')); },
      data: {
        // only the tunes of the words in the pack
        'content/melodies.json': (json, { words }) => ({ json: { ...json, words: Object.fromEntries(words.map((w) => [w.id, json.words[w.id]]).filter((e) => e[1])) }, media: [] }),
      },
    },
    okada: {
      // okada/app.js: words = content.words.filter((w) => fit.canUse(w) && says[w.display])
      async words({ words, load }) {
        const { fit } = await load('okada/fit.js');
        return words.filter((w) => alone(w) && fit.canUse(w)).map((w) => ({ w, keep: ['audio', 'image'] }));
      },
    },
    cook: {
      // cook/app.js wordFor: kit.filter((w) => w.image && !w.imageCheck && w.audio && w.syllables?.some((s) => s.text === x.text)):
      // the word shown as the reward for a syllable. Its syllable CLIPS are never played (those come from syllables.json).
      async words({ words }) {
        return words.filter((w) => single(w) && alone(w) && w.image && !w.imageCheck && w.audio).map((w) => ({ w, keep: ['audio', 'image', 'syllableText'] }));
      },
      data: {
        // cook/tray.js pantry(): one consonant + vowel, a canonical clip, not a sibling outlier; alternatives never read
        'content/syllables.json': (json) => {
          const syllables = json.syllables.filter((s) => /^(gb|[bdfghjklmnprstwyṣ])([aeẹioọu])$/.test(s.base.normalize('NFC')) && s.canonical?.audio && !s.canonical.siblingOutlier)
            .map((s) => ({ syllable: s.syllable, base: s.base, tone: s.tone, canonical: { audio: s.canonical.audio, toneClear: s.canonical.toneClear, siblingOutlier: s.canonical.siblingOutlier } }));
          return { json: { builtAt: json.builtAt, syllables }, media: syllables.map((s) => 'content/' + s.canonical.audio) };
        },
      },
    },
  },
};
