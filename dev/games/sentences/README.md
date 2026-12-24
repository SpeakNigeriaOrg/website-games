# What People Say

The recorded example sentences, as something to teach with. Three pages in one.

| Address | Mode | Records |
|---|---|---|
| `/sentences/` | Explore, be shown. Choose a picture, hear somebody use the word, tap any word of the sentence, turn the English on, go to another sentence or another word in it | `shown` for the word whose sentence was heard to the end |
| `/sentences/?mode=ask` | Practise. Hear a sentence, choose the picture of something said in it | `chosen` out of 3 or 4, for the word asked |
| `/sentences/?mode=say` | Say it. Hear a sentence they can mostly follow, hold the button and say it, hear both voices. Also opened by the microphone plate under a sentence | nothing |
| add `?as=60` or `&as=100` | Dev server only: an invented child who knows the first 60 (100) words of the curriculum's packs | nothing |

## A word is met where it is the only stranger

The striped card at the top is a new word in a sentence whose other words the child knows. Its picture stays covered until they have heard the
sentence; the pictures of the words they know stand over the text. It is there only when such a sentence exists. Small grammar words are not
counted when it is chosen, so the sentence may still hold some nobody has taught.

## What the listening turn proves, and what it does not

**It proves** that the child picked one word out of running speech, spoken at ordinary speed, and knew what it means, against two or three
other things they also know.

**It does not prove** that they understood the sentence. `Màmá wà ní ilé ìdáná` is answered by whoever hears `Màmá`; where she is, they may have
missed. No pattern and no other word gets any credit. Showing that a whole sentence was understood needs pictures of whole scenes that differ in
one thing at a time, which Windows and Sticker Studio have and this page does not.

Who is asked about what: only a word the child has answered right at least once, only in a sentence where they know at least two of the content
words and at least three in four (`engine/coverage.js`, `ASK`), and only from a sentence with no open question about its text or recording. With
fewer than three such words the page says there is nothing to ask and offers the sentences instead. Since the small words may all be unknown,
"three in four" is of the things and actions, not of everything said.

## The speaking turn

It does not score anything and claims nothing: no judge of pronunciation or tone in a browser has earned that. The learner hears the speaker,
then themself, and may hold again. The recording is a buffer in this page's memory (`mic.js`): never sent, never stored, dropped at the next
sentence, on the way back, and when the page is left. The microphone is open only while the button is held. Refused or missing, the button
becomes "say it out loud": time to say it, then the speaker again.

The site's `_headers` still blocks the microphone everywhere. Until it is allowed for `/sentences/`, the published page takes the way without one.

## Rules it keeps

- **Sound decides.** The words appear only after the right answer; before it there is one dot per word. A touch counts only from 0.3 s after the
  word begins. Wrong pictures come from the same few all round, none is in the sentence or its English, none looks like the right one, and the
  picture just asked sits out. A settled word is sometimes asked again, so leaving it out gains nothing.
- **A miss** is answered at once with a short sentence of the picture that was touched. Every picture stays open while it plays. After two misses
  the right picture moves.
- **Nothing is locked.** After a right answer the rest of the sentence is heard with its words showing; a touch goes on to the next.
- A word is won when it is picked first time in two turns running (three in a round of fewer than five words).

## Checks

```
node tools/kit/check_sentences.mjs                                                         the files, the bands, players who cannot hear
SIZE=360x640 node tools/devcheck/check.mjs sentences tools/devcheck/plays/sentences.js --query=as=60
SIZE=360x640 FEEL=1 TARGETS=1 node tools/devcheck/check.mjs sentences tools/devcheck/plays/sentences_ask.js "--query=mode=ask&as=100"
CHROME_ARGS="--use-fake-device-for-media-stream|--use-fake-ui-for-media-stream" node tools/devcheck/check.mjs sentences tools/devcheck/plays/sentences_say.js "--query=mode=say&as=100"
CHROME_ARGS="--deny-permission-prompts" node tools/devcheck/check.mjs sentences tools/devcheck/plays/sentences_say_refused.js "--query=mode=say&as=100"
node tools/devcheck/sentences_touch.mjs                                                    a robot touching at random
```

Nobody has listened to a word cut by the timings, and no child has played this.
