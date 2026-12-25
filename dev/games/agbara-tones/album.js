// The album: sights that the five words make when they meet. Each is a photograph of the player's own yard, taken by itself at the moment it happens.
// see: is it there to be photographed now?   frame: where to point the camera, [left, top, width] in the yard's units   hint: said of a blank, and never a tune
// wait: seconds it has to hold still, for the dust to settle
import { BIDDERS } from './world.js';
const all = (w, mode) => w.goats.every((g) => g.mode === mode && !g.from), up = (w) => w.strong.holds >= 1 && w.busUp >= 1, bids = (w) => w.sale.on && BIDDERS[w.sale.n] === 'goat' && w.t - w.sale.at > .35, struck = (w) => !!w.bolt?.to && w.t - w.bolt.t > .15 && w.t - w.bolt.t < .4;
export const SIGHTS = [
  { id: 'swim', wait: .55, name: 'Goats out for a swim', hint: 'Three goats in the water.', frame: [196, 128, 262], see: (w) => all(w, 'float') && w.water.level > 36 },
  { id: 'jump', name: 'A goat looks out', hint: 'A fence so tall that the goats have to jump.', frame: [196, 176, 270], see: (w) => w.fence.rows === 2 && !w.water.to && w.goats.some((g) => g.i && g.mode === 'ground' && g.hop?.h > 60 && w.t - g.hop.t > .11 && w.t - g.hop.t < .19) },
  { id: 'posts', wait: .55, name: 'One goat, one post', hint: 'Goats standing along the top of the fence.', frame: [176, 166, 270], see: (w) => all(w, 'post') && w.t - w.fence.since > .8 },
  { id: 'roof', wait: .55, name: 'The view from the roof', hint: 'So much water that the goats go up, and up.', frame: [410, 258, 228], see: (w) => all(w, 'roof') && w.house < .02 },
  { id: 'raft', name: 'The good ship Fence', hint: 'A fence that goes to sea.', frame: (w) => [216 + (w.fence.raft?.x ?? 0), 150, 262], see: (w) => w.fence.raft?.x > 60 && all(w, 'raft') && w.water.level > 34 },
  { id: 'visitor', name: 'Somebody paddles by', hint: 'So much water that a visitor comes through by canoe.', frame: (w) => [w.canoe.x - 130, 190, 262], see: (w) => !!w.canoe.pass && w.canoe.x > 240 && w.canoe.x < 420 },
  { id: 'stack', wait: .55, name: 'Goats on the top deck', hint: 'Three goats riding a bus that is nowhere near the road.', frame: [214, 306, 246], see: (w) => w.strong.holds === 2 && up(w) && all(w, 'aloft') },
  { id: 'house', name: 'A bus in one hand, a house in the other', hint: 'The strongest woman in town, with both hands full.', frame: [136, 326, 420], see: (w) => w.strong.holds === 3 && w.house >= 1 },
  { id: 'bolt', name: 'Lightning misses the bus', hint: 'A bus in the air, and a bolt that goes for it.', frame: [230, 336, 390], see: (w) => up(w) && struck(w) },
  { id: 'hair', name: 'Hair standing on end', hint: 'Goats up beside the rod just when the lightning comes.', frame: [406, 276, 234], see: (w) => all(w, 'roof') && !!w.fuzz && w.t - w.fuzz > .1 && w.t - w.fuzz < 3 },
  { id: 'market', name: 'The market never closes', hint: 'People buying a yam, up to their knees in water.', frame: [388, 186, 250], see: (w) => !!w.sale.on && w.water.level > 36 && w.t - w.sale.at > .6 },
  { id: 'goatbid', name: 'Outbid by a goat', hint: 'A bidder with horns.', frame: [340, 176, 262], see: (w) => bids(w) && w.goats[2].mode !== 'aloft' },
  { id: 'pilebid', name: 'A bid from the top deck', hint: 'The goat with the money, bidding from high off the ground.', frame: [214, 330, 300], see: (w) => bids(w) && w.goats[2].mode === 'aloft' && !w.goats[2].from },
  // the second page
  { id: 'sold', page: 2, wait: .5, name: 'Home with the yam', hint: 'The hammer falls, and the biggest yam in town goes to somebody with four legs.', frame: [330, 176, 262], see: (w) => !!w.sale.on && !!w.sale.sold && BIDDERS[w.sale.n] === 'goat' },
  { id: 'skyrod', page: 2, name: 'Lightning finds the house', hint: 'A bolt that has to look for the roof up in the sky.', frame: [120, 396, 470], see: (w) => w.strong.holds === 3 && w.house >= 1 && struck(w) },
  { id: 'under', page: 2, name: 'Mind your head', hint: 'A canoe with a house for a sky.', frame: [120, 330, 430], see: (w) => w.strong.holds === 3 && w.house >= 1 && !!w.canoe.pass && w.canoe.x > 300 && w.canoe.x < 430 },
  { id: 'all', page: 2, name: 'Everything at once', hint: 'All five words at work in one picture, and both her hands full. Water never stays long, so leave it until last.', frame: [96, 380, 530], see: (w) => w.fence.rows > 0 && !w.fence.raft && w.rod.up > 0 && w.strong.holds === 3 && w.house >= 1 && !!w.sale.on && w.t - w.sale.at > .6 && (w.water.level > 30 || w.water.dam > 40) },
];
