# Branching roads: three sketches

Rough prototypes to find out whether a fork in the road can carry language. Start at `index.html`. Nobody but a robot and
its author has driven them, no child has, and the sound has not been heard: it is built from recordings and code only.

Numbers below come from `play.mjs`, which plays through real touches or key presses in headless Chrome on this Mac's own
graphics chip with the processor slowed four times. **That is not a phone.**

| | A. Junctions | B. Tone roads | C. Route is the sentence |
|---|---|---|---|
| Mode | Practise, with a detour for a miss | Explore, then practise (first word is shown) | Build |
| Would record | "Known", weighed by 2 or 3 choices | Toy: "met". Words: tone only, never meaning; nothing for a guided try | "Made", with the sentence. Never "known" |
| Start to first decision | 3.7 s | 1.8 s | 3.5 s |
| Between decisions (middle value) | 7.4 s | 4.7 s | 5.4 s, longer after a scene |
| Decisions a minute | 9 | 13 | 8 |
| The fork can be read this long before it | 3.4 s at 430x932, 2.6 s at 360x640 at top speed | 3.5 s, 2.4 s at 360x640 | 3.1 s |
| A miss | The place says its name after 0.7 s; the fork is back after 5.7 s | The pitch driven sounds at once, the word again after 3.1 s, the parting after 4.7 s | There are none |
| Steering at random | 2 of 7 right first go here (chance is 1 in 2, then 1 in 3) | 3 of 13 (chance 1 in 3) | Always makes a sentence |
| Frames a second | 60 | 60 | 60 |
| Most triangles, draw calls | 31,964 and 39 | 15,844 and 27 | 31,494 and 38 |
| Texture | 5.6 MB | 5.6 MB | 5.6 MB |

"Can be read" means every board is at least 44 px wide (40 in B) and its middle is on the screen. At 430 wide, a board is
about 265 px wide by the time a three-way fork is taken. Speeds, sizes and word lists are first guesses.
Nothing is written to the learner's record.

## A. Junctions that go somewhere
**Loop:** a passenger says a place, the child steers under the painted board that shows it, the passenger gets off and the next gets in.
**The child is trying to** take each passenger where they asked to go. Finished trips collect along the top.

- **Two dials.** Ear: two ways, two that sound alike, three, three alike. Hand: speed, then oncoming traffic. Three clean first tries move the
  ear; every fourth trip moves the hand; a knock lowers the hand; a second miss lowers the ear. `?ear=0..3&hand=0..3` holds them still.
- **Works:** both ends of the choice are visible, on the board and as a stall down the road. A miss is a real arrival, and hearing the wrong
  place's name straight before the right one is said again is, I think, the best teaching moment in it. The road never stops or jumps.
- **Does not:** it is the thinnest of the three. One decision every seven seconds is under the project's own target of 15 a minute for ages 6
  to 9. Past the first second of a fork the child is waiting. Faster roads do not fix that, because the word has to be heard. It needs something to do between
  forks that carries the same word (the hooks over the lanes in `game-design.md` 7.1). Six of the twelve "places" are only things
  (key, spoon, ball), so "take me to spoon" is a stretch. A guess is still right half the time on the first rung.
- **Needs recorded:** more real places (shop, hospital, mosque, church, farm, bus stop); "take me to..." and "this is not it" as whole sentences;
  left, right and straight on. The project holds one direction sentence, a left turn.

## B. Tone roads
**Loop:** the road parts into flyover, level road and underpass at every syllable, and the heights driven are the tune heard.
**The child is trying to** make a tune (toy), then drive the tune of a word (words).

- Low is on the left and high on the right, like a keyboard, so there is one verb: steer. The up and down keys work too.
- In the toy the keke hums, and the hum slides up the flyover and sinks into the underpass; after three partings the route is sung back with
  the drawn tune bouncing. Climbing is heavy, going down is quick, and the camera follows late.
- With a word, the right height plays that syllable's own recording at the crest. A wrong one keeps humming the pitch that was driven, then the
  word is said again.
- **Works:** the three heights cannot be confused, even at 360x640. The road *is* the tone, so nothing has to be explained and no symbol is
  needed. It has the most decisions a minute, and it is the only one with something to enjoy when there is no goal.
- **Does not:** a tune of three notes takes 14 s to drive, so the first note is old by the last; it has to be sung back, and faster roads or a "replay
  run" down a short version would help. Real speech drifts down across a word, and the hum's three fixed pitches do not. The syllables come from
  careful single clips, so a syllable at the crest may not sit at quite the pitch it has inside the word. Left and right may be learned instead of high and low:
  a later level should swap the sides. Level words (`erin`) have no hill in them, so I expect them to be dull.
- **Needs recorded:** nothing to start. Later, words that differ only in tone, by one speaker, and a sung syllable to replace the hum.

## C. The route is the sentence
**Loop:** the first fork chooses who, the second chooses what they do, and at the end of the road it is said and it happens.
**The child is trying to** see what happens if the cow swims.

- The chosen animal rides on the roof to the second fork, and the boards there show *that* animal doing each thing. Touching it while it performs makes it
  hop. Sentences made collect along the top.
- Four animals and eight actions: 32 sentences, a part of what Word Magic allows (`magic/fit.js`), joined by the same code (`engine/sentence.js`).
- **Works:** it is the funniest, order is felt with the hand (who, then does what), and a pre-reader can author a sentence with two steers.
- **Does not:** the boards show the answer, so it teaches only what the child listens to. Word Magic needs one drag for a sentence and this needs a drive of about 14 s. The road adds order and suspense and costs speed. Run and jump look alike from far away. The animals are single stiff boards.
- **Needs recorded:** people as subjects (mother, father, child) with these actions; an object fork ("eats" then "what"); a place fork ("at home", "at market").
  Each fork added is a longer sentence. Whole recorded sentences would sound better than joined ones.

## Which to build first
**B**, then A, then C. B does something no other page here does: height is the lesson and also the fun, it needs no new recordings, and it already has the most decisions. Test first
whether children hear the hum and the syllable as the same thing. A is the better *frame* for a driving game, and should be the junction inside
The Ride (`game-design.md` 7.1), with things to catch between forks, not a game by itself. C is charming but Word Magic makes a sentence faster; keep it as a treat, or wait for recordings that make three
or four forks possible.

## Five more ideas for branching roads
1. **Follow the voice:** two callers stand at the fork, each saying a word; take the road of the one who said what the passenger said, before any picture shows.
2. **The road that grows:** each fork adds a syllable, and only some routes end at a real word's picture; the others end at a wall you can paint on.
3. **Who said it properly:** one branch greets an elder, one a friend; the person waiting at the end answers in kind, warmly or with a puzzled look.
4. **Market round:** three errands and a small map of real branches; the child plans the order, and the list is only spoken.
5. **Two kekes:** two children, one screen, one hears the directions and says them, the other steers.

## For whoever works on this next
- `forkroad.js` lays the endless road (A and C): each fork's ways end in a street, and only the way taken is carried on, so a "loop back" is the same fork laid again
  ahead with its ways in a new order. `b.js` is a straight road with real height. `core.js` has the screen, boards, hand, voice and log.
- Copied from `r3-3d` and changed: no stains, scabs, cracks, litter or potholes; the food sign now reads OÚNJẸ (the lettering has a U);
  the welcome banner has no words, because that greeting is not in the kit. Sketch A has no words on any wall: a sign that said market would be a false clue.
- From `r3-kit`: the painted objects and animals. The school, market, soap, cap, key, bananas, spoon and rabbit are new.
- Pages: `node play.mjs "a.html?ear=3" 430 932 60 know|random|wrongfirst touch|keys 4`; pictures: `shot2.mjs`; the painted sheet: `atlas.html`.
