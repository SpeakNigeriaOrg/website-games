// What the yard needs, one thing at a time, and which of the five words answers it. Where a second word would work in a real yard, it works here.
// text: asked. late: what happens when nobody sings in time. It costs nothing: the same word still puts it right.
import { AT, BIDDERS, clamp } from './world.js';
const clear = (w) => { w.putDown(); if (w.fence.rows) w.drop(); w.dry(true); }, missing = (w) => (!w.rod.up ? 'rod' : w.strong.holds !== 3 ? 'strong' : !w.fence.rows || w.fence.raft || w.fence.goes !== null ? 'fence' : !w.sale.on ? 'outbid' : 'flood');
export const NEEDS = {
  water: {
    text: 'It is raining hard up the hill, and the water is on its way down. What could hold it back?', done: { fence: 'Behind those planks there is a whole river. In front of them, dust.', posts: 'The water went up, and the goats went up higher.', strong: 'Goats up! Now let the water come.' }, still: 'The water is still on its way.', word: 'fence',
    start(w) { w.putDown(); if (w.fence.rows) w.drop(); w.dry(true); w.rain = 1; w.threat = .1; }, step(w) { if (!this.done) w.threat = .15 + .75 * this.p; },
    solves(w, key, r) { return (key === 'fence' && r.act !== 'paint') || (key === 'strong' && ['goats', 'both', 'stack'].includes(r.act)); },
    finish(w, key) { if (w.water.to < 5) w.later(key === 'fence' ? .75 : 1.3, () => { w.threat = 0; const f = w.fence.rows; w.on('fx', 'flood'); w.water.at = w.t; w.water.flow = 1; if (f) { w.water.front = -90; w.later(.42, () => { w.water.damTo = AT.picket - 6; w.on('fx', 'held'); w.on('splash', [150, 60, 26]); w.on('shake', .5); }); } else { w.wave(1); w.later(.6, () => w.on('splash', [300, 30, 30])); } }); w.later(2.6, () => { w.rain = 0; w.threat = 0; }); },
    late(w) { w.threat = 0; w.wave(1); w.water.flow = 1; w.on('fx', 'flood'); w.later(.55, () => w.wet()); }, lateText: 'Here it comes! Lucky that goats can swim. It is not too late to help them.',
  },
  storm: {
    text: 'That cloud is full of lightning, and it has stopped right over the house. What could catch it?', done: { rod: 'All that thunder, and it went down a wire.' }, still: 'The cloud is still full of lightning.', word: 'rod',
    start(w) { w.cloud.to = AT.cloud - 60; w.cloud.dark = 1; w.on('fx', 'rumble'); w.rod.up = 0; }, step(w, dt) { this.grumble = (this.grumble ?? 6) - dt; if (this.grumble < 0 && !this.done) { this.grumble = 9 - 4 * this.p; w.on('fx', 'rumble'); } w.cloud.to = this.done ? w.cloud.to : AT.cloud - 60; w.cloud.dark = this.done ? w.cloud.dark : 1; },
    solves: (w, key) => key === 'rod',
    late(w) { w.strike(['goat', w.goats[1].x, w.goats[1].y + 40], false); w.fuzz = w.t; w.on('fx', 'bleat'); }, lateText: 'Zap! Now everybody’s hair is standing on end. There is more where that came from.',
  },
  heavy: {
    text: 'The bus has sunk in the mud, and nobody can push it out. What would it take?', done: { strong: 'Mud on the wheels, and not a hair out of place on her.', flood: 'It floats! A bus that thinks it is a boat.' }, still: 'The bus is still stuck in the mud.', word: 'strong',
    start(w) { w.putDown(); w.dry(true); w.bus.sunk = .7; w.on('fx', 'soft'); }, step(w) { if (!this.done) w.bus.sunk = .7 + .5 * this.p; },
    solves: (w, key, r) => (key === 'strong' && w.strong.holds > 0) || r.act === 'floats',
    late(w) { w.on('fx', 'land'); w.on('dust', [AT.bus, 0, 12]); }, lateText: 'Down it goes, another hand’s width. It needs somebody very, very strong.',
  },
  bid: {
    text: 'Father’s ₦500 is winning the yam, but Grandma wants it too. What could happen to Father?', done: { outbid: 'He had that yam for a moment. Only a moment.' }, still: 'Father is still winning that yam.', word: 'outbid',
    start(w) { w.sale.on = 0; w.open(0); }, step(w, dt) { this.ring = (this.ring ?? 7) - dt; if (this.ring < 0 && !this.done) { this.ring = 8 - 3 * this.p; w.sale.hammer = w.t; w.on('fx', 'knock'); } if (!w.sale.on && !this.done) w.open(0); },
    solves: (w, key) => key === 'outbid', finish(w) { w.later(2.2, () => { w.sale.sold = 1; w.sale.hammer = w.t; w.on('fx', 'knock'); }); },
    late(w) { w.sale.hammer = w.t; w.on('fx', 'knock'); }, lateText: 'Going, going… and he is waiting. Grandma’s hand is in her purse.',
  },
  goats: {
    text: 'The goats have seen the maize, and off they go. What would keep them in?', done: { fence: 'So near to the maize, and now so far.', strong: 'You cannot walk to the maize when your feet are in the air.' }, still: 'The goats still have their eyes on that maize.', word: 'fence',
    start(w) { const had = w.fence.rows; if (had) w.drop(); w.dry(true); w.putDown(); w.goats.forEach((g, i) => { g.walk = 0; w.goat(g, 'maize', (had ? .7 : .1) + i * .3); }); w.on('fx', 'bleat'); if (had) this.text = 'The goats have pushed the fence flat, and off they go to the maize. What would keep them in?'; },
    step(w) { if (!this.done) for (const g of w.goats) g.walk = clamp(Math.max(this.p * 1.1, Math.min(.62, (w.t - this.at) / 11)), 0, 1); },
    solves: (w, key, r) => (key === 'fence' && r.act !== 'paint') || (key === 'strong' && ['goats', 'both', 'stack'].includes(r.act)),
    late(w) { w.on('fx', 'bleat'); }, lateText: 'Munch, munch, munch. They have started on the maize. They could still be brought in.',
  },
  canoe: {
    text: 'A canoe, a paddle, and not one drop of water. What would get it moving?', done: { flood: 'Listen to that paddle go!', strong: 'The best seat in town, and no paddling.' }, still: 'The canoe is still waiting for water.', word: 'flood',
    start(w) { w.putDown(); w.dry(true); if (w.fence.rows) w.drop(); Object.assign(w.canoe, { on: 1, x: AT.canoe, v: 0, sleepy: 0, pass: 0 }); }, step(w) { if (!this.done) w.canoe.sleepy = this.p > .75 ? 1 : 0; },
    solves: (w, key, r) => ['canoe', 'carry'].includes(r.act), finish(w) { w.later(5.5, () => w.dry()); },
    late(w) { w.canoe.sleepy = 1; w.on('fx', 'soft'); }, lateText: 'Still dry, and somebody is nodding off at the paddle.',
  },
  // two words, and the order matters
  both: {
    text: 'The canoe needs water, but the goats have just dried off. Two words this time. Which one first?', long: 1, won: 'Wet canoe, dry goats.', next: (w) => (w.strong.holds === 'goats' ? 'flood' : 'strong'),
    still: 'Goats first, up out of the way. Then the water.',
    start(w) { NEEDS.canoe.start(w); }, step(w) { if (!this.done) w.canoe.sleepy = this.p > .75 ? 1 : 0; }, solves: (w, key, r) => r.act === 'canoe' && w.strong.holds === 'goats', finish(w) { w.later(5, () => w.dry()); },
    late(w) { w.on('fx', 'bleat'); }, lateText: 'Nobody is wet, and nobody is moving. Lift first, and then pour.',
  },
  sail: {
    text: 'The goats want to go sailing, but there is no canoe today. What else floats?', long: 1, won: 'All aboard! Mind the horns.', next: (w) => (w.fence.rows && w.fence.goes === null && !w.fence.raft ? 'flood' : 'fence'),
    still: 'A fence is made of wood, and wood floats. First the fence, then water, and more water.',
    start(w) { w.putDown(); if (w.fence.rows) w.drop(); w.dry(true); w.on('fx', 'bleat'); }, solves: (w, key, r) => r.act === 'raft', finish(w) { w.later(5, () => w.dry()); },
    late(w) { w.on('fx', 'bleat'); }, lateText: 'Three goats, all packed, and no boat. A fence is wood, and wood floats…',
  },
  // ---- wishes, from the fourth day on. Nothing is wrong and nothing is timed: somebody wants to see a sight that two or three words make together, and the
  // yard is left as the last wish made it, so there is more than one way there. Every one of them can also be stumbled on in free play.
  posts: { text: 'The goats would love to stand on top of a fence, one goat to a post. How would they get up there?', won: 'What a view! One goat, one post.', next: (w) => (w.water.to > 5 || w.goats.some((g) => g.mode === 'aloft') ? 'fence' : 'flood'), still: 'Something has to lift the goats first. Then a fence, underneath them.', start(w) { w.putDown(); if (w.fence.rows > 1 || w.goats.some((q) => q.mode === 'post')) { w.drop(); w.dry(true); } }, solves: (w, key, r) => r.act === 'posts' },
  roof: { text: 'The goats have never seen the view from the roof. Can you get them up there?', won: 'They may never come down.', next: () => 'flood', still: 'They can swim. The higher the water, the higher the goats.', start(w) { w.putDown(); if (w.fence.rows) w.drop(); w.dry(true); }, solves: (w, key, r) => ['deeper', 'visitor'].includes(r.act) },
  house: { text: 'The strongest woman in town says a bus is nothing. How much can she carry at once?', won: 'A bus, three goats and a house. Any more?', next: () => 'strong', still: 'She has not even begun to sweat. Ask her for more.', start(w) { if (w.strong.holds === 3) w.putDown(); }, solves: (w, key, r) => r.act === 'house' },
  bolt: { text: 'Lightning loves whatever is highest. Hold the bus up high, and let the rod snatch the bolt away.', won: 'Not a scratch on that bus!', next: (w) => (w.strong.holds >= 1 ? 'rod' : 'strong'), still: 'First somebody to lift the bus. Then the rod.', start(w) { w.putDown(); }, solves: (w, key, r) => key === 'rod' && w.strong.holds >= 1 },
  market: { text: 'Can an auction go on in the middle of a flood? Make them both happen at once.', won: 'It can! Nobody is leaving without that yam.', next: (w) => (w.sale.on ? 'flood' : 'outbid'), still: 'It takes two words: one for the auction, one for the water.', start(w) { w.sale.on = 0; if (w.fence.rows) w.drop(); if (w.strong.holds) w.putDown(); w.dry(true); }, solves: (w, key, r) => !!w.sale.on && (w.water.to > 5 || r.act === 'raft') },
  goatbid: { text: 'One of the goats has been saving up, and it wants that yam. Keep the bids climbing!', won: 'Outbid by a goat, and everybody saw it.', next: () => 'outbid', still: 'Father, then Grandma, then Father again. Somebody else is waiting to bid.', start(w) { w.sale.on = 0; }, solves: (w, key, r) => key === 'outbid' && r.meets === 'goat' },
  visitor: { text: 'Somebody up the river would love to come by in a canoe. How much water would that take?', won: 'Hello! And off he goes.', next: () => 'flood', still: 'A little water is not enough for a canoe. Nor is a little more.', start: clear, solves: (w, key, r) => r.act === 'visitor' },
  hair: { text: 'The goats want to see the lightning from close by. As close as they can get.', won: 'Close enough! Look at that hair.', next: (w) => (w.goats.every((g) => g.mode === 'roof') ? 'rod' : 'flood'), still: 'The rod is on the roof. The goats are not.', start: clear, solves: (w, key) => key === 'rod' && w.goats.every((g) => g.mode === 'roof') },
  pilebid: { text: 'The goat with the money wants to bid from high up, where the whole market can see it.', won: 'Everybody can see it. Nobody can beat it.', next: (w) => (w.goats[2].mode === 'aloft' ? 'outbid' : 'strong'), still: 'Get the goat up in the air, and keep the bids climbing.', start(w) { w.sale.on = 0; if (w.goats[2].mode !== 'aloft') w.putDown(); }, solves: (w, key, r) => (key === 'outbid' && r.meets === 'goat' && w.goats[2].mode === 'aloft') || (!!w.sale.on && BIDDERS[w.sale.n] === 'goat' && ['goats', 'both', 'stack'].includes(r.act)) },
  sold: { text: 'The goat is winning that yam, but Father has not given up. Go on until the hammer falls!', won: 'And who is going to tell Father?', next: () => 'outbid', still: 'The hammer has not fallen yet. Somebody can still be outbid.', start(w) { w.open(3); }, solves: (w, key, r) => r.act === 'sold' },
  skyrod: { text: 'The rod stands on the roof. What if the lightning comes while the whole house is up in the air?', won: 'Straight to the rod, wherever the house may be!', next: (w) => (w.strong.holds === 3 ? 'rod' : 'strong'), still: 'The house first, as high as she can hold it. Then the rod.', start() {}, solves: (w, key) => key === 'rod' && w.strong.holds === 3 },
  under: { text: 'A bus and three goats, no trouble at all. If she took the house as well, could a canoe pass underneath?', won: 'Mind your head!', next: (w) => (w.strong.holds === 3 ? 'flood' : 'strong'), still: 'The house first. Then enough water for a canoe.', start(w) { clear(w); w.settle(); while (w.strong.holds !== 2) { w.do_strong(); w.settle(); } }, solves: (w, key, r) => r.act === 'visitor' && w.strong.holds === 3 },
  all: { text: 'One wish left: all five words at once in one yard, and both her hands full. Leave the water until last.', won: 'All five, together! Same letters, every one of them.', next: missing, still: 'Look round the yard. Which of the five is not there?', start(w) { w.sale.on = 0; }, solves: (w, key, r) => missing(w) === 'flood' && (w.water.to > 5 || w.water.damTo > 5 || r.act === 'held') },
  // only the ear can answer this one: a word is drummed, and nothing on the screen says which
  drum: {
    text: 'A drummer has come, playing one of your five words. Which one? Listen, then sing it back.', ear: 1, still: 'Not that one. Listen again.', word: null,
    start(w) { if (!w.keep) { w.putDown(); w.dry(true); if (w.fence.rows) w.drop(); } w.drummer.on = 1; w.drummer.at = -9; this.again = 1.6; }, step(w, dt) { if (this.done) return; this.again -= dt; if (this.again < 0) { this.again = 11; w.on('drum', this); } },
    solves(w, key) { return key === this.word; }, finish(w) { w.later(3.6, () => { w.drummer.on = 0; }); }, late() {}, lateText: 'The drummer has all day. Here is the tune once more, with rings to help.',
  },
  // the same drummer, asking what the word means: the answer is a card, and the world shows whether it was right
  name: {
    text: 'The drummer is playing a word. What does it mean? Tap its card.', ear: 2, still: 'That card goes like this. Now listen to the drummer again.', word: null,
    start(w) { NEEDS.drum.start.call(this, w); }, step(w, dt) { NEEDS.drum.step.call(this, w, dt); }, solves(w, key) { return key === this.word; }, finish(w) { NEEDS.drum.finish(w); }, late() {}, lateText: '',
  },
  // two words, one after the other
  two: {
    text: 'Two words this time, one after the other. Tap them in the order he plays them.', ear: 2, still: 'Not in that place. Listen to them both again.', word: null, at: 0,
    start(w) { NEEDS.drum.start.call(this, w); this.i = 0; Object.defineProperty(this, 'word', { get: () => this.words[Math.min(this.i, this.words.length - 1)] }); }, step(w, dt) { NEEDS.drum.step.call(this, w, dt); }, solves(w, key) { if (key !== this.word) return false; return ++this.i === this.words.length; }, finish(w) { NEEDS.drum.finish(w); }, late() {}, lateText: '',
  },
};
export const WISHES = ['house', 'goatbid', 'roof', 'market', 'bolt', 'posts', 'sail', 'visitor', 'hair', 'pilebid', 'both', 'sold', 'skyrod', 'under', 'all'], EARS = ['drum', 'name', 'two'], TROUBLE = ['water', 'storm', 'heavy', 'bid', 'goats', 'canoe'];
export const SIGHT = { sail: 'raft', both: null }; // the sight a wish makes has the wish's own name, but for these
/** seconds: how long before it happens; none on the first day. It only begins to count once the question has been read. */
export function ask(w, key, seconds = 0, read = 4) {
  const N = NEEDS[key], n = { ...N, key, p: 0, done: false, late: false, seconds, left: seconds, at: w.t, how: null,
    step(world, dt) { if (n.seconds && !n.done && !n.late && world.t - n.at > read) { n.left = Math.max(0, n.left - dt); n.p = 1 - n.left / n.seconds; if (!n.left) { n.late = true; N.late(world); world.on('late', n); } } N.step?.call(n, world, dt); }, solves: (...a) => N.solves.apply(n, a) };
  if (N.next) Object.defineProperty(n, 'word', { get: () => N.next(w) }); if (N.long) n.seconds = n.left = Math.round(seconds * 1.5);
  w.need = null; w.settle(); w.need = n; N.start.call(n, w); return n;
}
