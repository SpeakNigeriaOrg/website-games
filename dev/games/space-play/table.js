// What the room says, and when. Written by hand: one row for every (thing, what was done) the room can tell apart. Pure module; the checks read it too.
//   ex     a whole recorded sentence (content/examples.json) that truly describes what just happened, or the state it left
//   words  recorded words (content/content.json) for the action and the thing: played one by one with a gap, shown as separate cards. They are not a sentence.
//          Where the kit rules a word's recording out, its card is still shown, marked as having no sound yet.
//   name   nothing recorded describes it: only what the thing is called
//   at     whom or what it is about; the balloon stands there. thing/did: for the table, in English
// No Yorùbá is written in this folder. Text and sound both come from the two content files.
export const SAY = {
  door_shut: { thing: 'door', did: 'shut', ex: '560582cc-dc5d-4d43-a263-6d32b300c1ce', at: 'door' }, // the door is firmly shut
  door_open: { thing: 'door', did: 'opened', words: ['si_open', 'ilekun_door'], at: 'door' },
  win_open: { thing: 'window', did: 'opened', words: ['si_open', 'ferese_window'], at: 'win' },
  win_shut: { thing: 'window', did: 'shut', words: ['pade_shut', 'ferese_window'], at: 'win' },
  lamp_off: { thing: 'lamp', did: 'Father puts it out', ex: '8e219a63-fb07-49d9-bb9d-fe609d1b76eb', at: 'dad' }, // Father put out the lamp
  lamp_on: { thing: 'lamp', did: 'lit', name: 'ina_fire', at: 'lamp' },
  clock_on: { thing: 'clock', did: 'wound up, it runs', ex: '49e3656e-3205-4d71-9673-69c5693890df', at: 'clock' }, // the clock is working properly
  clock_off: { thing: 'clock', did: 'stopped', name: 'aago_clock', at: 'clock' },
  bed_sleep: { thing: 'bed', did: 'the child sleeps in it', words: ['sun_to_sleep', 'ibusun_bed'], at: 'child' },
  pillow_bed: { thing: 'pillow', did: 'touched on the floor: Father puts it on the bed', ex: 'b07dd0d0-6855-42b7-b6ae-0dd1d9db4a2d', at: 'dad' }, // Father placed the pillow on the bed
  pillow_throw: { thing: 'pillow', did: 'thrown on the floor', words: ['so_throw', 'irori_pillow'], at: 'child' },
  pillow_floor: { thing: 'pillow', did: 'dragged about the floor', name: 'irori_pillow', at: 'pillow' },
  pillow_onbed: { thing: 'pillow', did: 'dragged on to the bed', words: ['irori_pillow', 'ibusun_bed'], at: 'pillow' },
  pillow_ontable: { thing: 'pillow', did: 'dragged on to the table', words: ['irori_pillow', 'tabili_table'], at: 'pillow' },
  shoes_under: { thing: 'shoes', did: 'put under the bed', ex: '95c7c037-fa38-4925-b9fb-16bdb71efc70', at: 'child' }, // my shoes are under the bed
  shoes_out: { thing: 'shoes', did: 'taken out', words: ['mu_take', 'bata_shoe'], at: 'shoes' },
  shoes_ontable: { thing: 'shoes', did: 'dragged on to the table', words: ['bata_shoe', 'tabili_table'], at: 'shoes' },
  shoes_floor: { thing: 'shoes', did: 'dragged about the floor', name: 'bata_shoe', at: 'shoes' },
  shoes_on_child: { thing: 'shoes', did: 'carried to the child, who puts them on', words: ['wo_wear', 'bata_shoe'], at: 'child' },
  shoes_on_friend: { thing: 'shoes', did: 'carried to the smaller child, who puts them on', words: ['wo_wear', 'bata_shoe', 'aburo_younger_sibling'], at: 'friend' },
  shoes_on_elder: { thing: 'shoes', did: 'carried to the bigger child, who puts them on', words: ['wo_wear', 'bata_shoe', 'egbon_older_sibling'], at: 'elder' },
  shoes_on_dad: { thing: 'shoes', did: 'carried to Father: far too small', ex: '58d6752c-cb74-4e26-be77-04feaa0b8752', at: 'dad' }, // the shoe doesn't fit you anymore
  shoes_off: { thing: 'shoes', did: 'touched while somebody has them on: they come off', name: 'bata_shoe', at: 'shoes' },
  shoes_dirty: { thing: 'shoes', did: 'dropped in the mud', words: ['bata_shoe', 'doti_dirty'], at: 'shoes' },
  shoes_wash: { thing: 'shoes', did: 'carried to the tap or the tub: the child washes them', words: ['fo_wash', 'bata_shoe'], at: 'child' },
  chair_sit: { thing: 'chair', did: 'the child sits', ex: '48d0c825-5a2c-436a-8abc-f863586d0a6c', at: 'child' }, // I sat on the chair
  chair_still: { thing: 'chair', did: 'touched again: the child sits quite still', ex: '0199dff5-272d-4bad-a63f-ac5d01b06d59', at: 'child' }, // the child sat still on the chair
  floor_sit: { thing: 'rug', did: 'the child sits', ex: '02c6d235-1bae-4ef9-a207-1504cd07bf2f', at: 'child' }, // I sat on the floor
  get_up: { thing: 'child', did: 'sitting or lying: gets up', words: ['dide_stand'], at: 'child' },
  laugh: { thing: 'child', did: 'laughs', words: ['rerin-in_laugh'], at: 'child' },
  jump: { thing: 'child', did: 'jumps', words: ['fo_jump'], at: 'child' },
  dance: { thing: 'child', did: 'dances', words: ['jo_dance'], at: 'child' },
  clap: { thing: 'child', did: 'claps', words: ['patewo_clap'], at: 'child' },
  sing: { thing: 'child', did: 'sings', words: ['korin_sing'], at: 'child' },
  slip: { thing: 'puddle', did: 'jumped or run on: the child falls', words: ['subu_to_fall'], at: 'child' },
  cry: { thing: 'child', did: 'fallen, touched: cries', words: ['sunkun_weep'], at: 'child' },
  comfort: { thing: 'child', did: 'crying, touched: Father says do not', words: ['ma_sunkun_not_cry'], at: 'dad' },
  play: { thing: 'toys', did: 'the child plays', ex: '32259ff9-ba6e-428f-9aec-9149f0214dd5', at: 'child' }, // the child is playing
  bathe: { thing: 'tub', did: 'the child baths', ex: '3c756096-6e0c-4fe0-a375-1d504dcb16f6', at: 'child' }, // the child is taking a bath
  ball_kick: { thing: 'ball', did: 'kicked, both children', ex: '50ac55e8-8219-4ed8-a650-9ca96a887053', at: 'ball' }, // they kicked the ball
  ball_dog: { thing: 'ball', did: 'kicked out of the open window: the dog runs after it', words: ['aja_dog', 'sare_run'], at: 'dog' },
  dog_sleep: { thing: 'dog', did: 'goes to sleep', ex: '3ae3aaca-ef07-484d-883c-3296f6ac5d63', at: 'dog' }, // the dog is sleeping
  dog_bark: { thing: 'dog', did: 'woken, it barks', words: ['aja_dog', 'gbo_to_bark'], at: 'dog' },
  dog_feed: { thing: 'dog bowl', did: 'the child feeds the dog', words: ['bo_feed', 'aja_dog'], at: 'dog' },
  kitten_play: { thing: 'kitten', did: 'plays in the yard', ex: 'b3a566bf-c259-4e49-a485-9d96770cdb21', at: 'kitten' }, // the kitten is playing outside
  cloth_dirty: { thing: 'cloth', did: 'falls in the mud', ex: 'dc7d1ecc-7755-4b55-b26b-c9457a0c6aee', at: 'cloth' }, // the cloth is dirty
  cloth_wash: { thing: 'cloth', did: 'washed at the tap, both children', ex: '7ea40986-071c-4e9e-a996-8af8043413dc', at: 'child' }, // the children are washing their clothes
  tap_fill: { thing: 'tap', did: 'the empty cup is filled for the child', ex: 'a2921261-9a83-4eee-9e8e-8de75b6b558d', at: 'child' }, // I want to drink water
  tap_over: { thing: 'tap', did: 'the cup is full: it runs over on to the ground', words: ['omi_water', 'ile_land'], at: 'tap' },
  cup_drink: { thing: 'cup', did: 'full: the child drinks', words: ['mu_omi_drink_water'], at: 'child' },
  cup_plate: { thing: 'cup', did: 'put on the table by the plate', ex: '51f55bc5-2e04-4bb2-b34b-c442f77c68b3', at: 'cup' }, // the cup is beside the plate
  cup_table: { thing: 'cup', did: 'put on the table, no plate there', words: ['ife_cup', 'tabili_table'], at: 'cup' },
  cup_bed: { thing: 'cup', did: 'dragged on to the bed', words: ['ife_cup', 'ibusun_bed'], at: 'cup' },
  cup_floor: { thing: 'cup', did: 'put on the floor', name: 'ife_cup', at: 'cup' },
  splash: { thing: 'bucket', did: 'the child splashes', ex: '85967268-fb18-49ee-bb04-5de1f26e005b', at: 'child' }, // the child splashed water on the floor
  wipe: { thing: 'puddle', did: 'the child wipes it up', ex: 'fb4d0ffa-f22d-4111-aaa4-0cbed31a201b', at: 'child' }, // he or she wiped the water
  book_put: { thing: 'book', did: 'touched: the child puts it on the table', ex: '76006ca9-fffc-42d6-8806-204a1d1fb08c', at: 'child' }, // I placed my book on the table
  book_table: { thing: 'book', did: 'dragged on to the table', ex: '8eeb00ae-ec8b-47c0-870e-45105c728b82', at: 'book' }, // my book is on the table
  book_down: { thing: 'book', did: 'put down on the floor', ex: '6b5ce0af-7965-4f9a-a494-96300dab708a', at: 'child' }, // I put the book down
  book_bed: { thing: 'book', did: 'dragged on to the bed', words: ['gbe_put', 'ibusun_bed'], at: 'book' },
  key_table: { thing: 'key', did: 'put on the table', ex: '09b8d3c4-d518-444e-ac10-acb8cce5bec3', at: 'key' }, // my house key is on the table
  key_bed: { thing: 'key', did: 'dragged on to the bed', words: ['kokoro_key', 'ibusun_bed'], at: 'key' },
  key_floor: { thing: 'key', did: 'put on the floor', name: 'kokoro_key', at: 'key' },
  shirt_on: { thing: 'new clothes', did: 'put on', ex: '059365ae-a52d-41ea-8863-f9821f07ede8', at: 'child' }, // the new cloth fits me
  shirt_off: { thing: 'new clothes', did: 'hung up again', name: 'aso_cloth', at: 'shirt' },
  hat_on: { thing: 'cap', did: 'put on', words: ['de_cover', 'fila_hat'], at: 'child' },
  hat_off: { thing: 'cap', did: 'hung up again', name: 'fila_hat', at: 'hat' },
  pot_serve: { thing: 'pot', did: 'food goes on the plate, the child comes to it', ex: '0235b1d2-f098-484c-847d-6d5c32d4f0f2', at: 'child' }, // I want to eat
  plate_eat: { thing: 'plate', did: 'full: the child eats it up', ex: '7c099fec-3a22-4232-9054-7c6a996c6c69', at: 'child' }, // I have eaten
  plate_empty: { thing: 'plate', did: 'empty: the child looks at it', ex: 'b52f48dd-a8ea-49de-8e6d-312629993bbd', at: 'child' }, // I am hungry
  plate_break: { thing: 'plate', did: 'dragged off the table', ex: 'ceade3a9-aa04-4d21-9301-9de208230925', at: 'plate' }, // the plate broke into pieces
  plate_sweep: { thing: 'broken plate', did: 'swept up', words: ['gba_sweep', 'ile_land'], at: 'child' },
  plate_table: { thing: 'plate', did: 'moved on the table', words: ['awo_plate', 'tabili_table'], at: 'plate' },
  plate_bed: { thing: 'plate', did: 'dragged on to the bed', words: ['awo_plate', 'ibusun_bed'], at: 'plate' },
  leaf_cut: { thing: 'plant', did: 'the child cuts a leaf', ex: '6807f06a-4007-48cc-aaf9-ba35ce90515e', at: 'child' }, // I cut the leaf
  dad_phone: { thing: 'Father', did: 'talks on his phone', ex: 'cc0a18a6-a200-48bb-b264-6efe70dc165a', at: 'dad' }, // Father is talking on the phone
  friend: { thing: 'the smaller child', did: 'hops', name: 'aburo_younger_sibling', at: 'friend' },
  elder: { thing: 'the bigger child', did: 'hops', name: 'egbon_older_sibling', at: 'elder' },
  table: { thing: 'table', did: 'knocked on', name: 'tabili_table', at: 'table' },
};
/** Two things done whose recordings differ in a way worth hearing side by side. lit: the words that change (token numbers), where they are not simply the words
 * the other one has not got. en: what changed, for the parent. */
export const PAIRS = [
  { a: 'pot_serve', b: 'plate_eat', en: 'want to, and done already' },
  { a: 'cry', b: 'comfort', en: 'do, and don’t' },
  { a: 'chair_sit', b: 'floor_sit', en: 'on the chair, on the floor' },
  { a: 'play', b: 'bathe', en: 'playing, bathing' },
  { a: 'tap_fill', b: 'pot_serve', en: 'want to drink, want to eat' },
  { a: 'book_table', b: 'key_table', en: 'my book, my house key' },
  { a: 'pillow_bed', b: 'shoes_under', lit: [[3, 4], [3, 4]], en: 'on the bed, under the bed' },
  { a: 'splash', b: 'wipe', lit: [[2], [1, 4]], en: 'splashed it, wiped it up' },
  { a: 'book_put', b: 'book_down', en: 'on to the table, down on the floor' },
  { a: 'play', b: 'kitten_play', en: 'the child, the kitten outside' },
  { a: 'win_open', b: 'win_shut', en: 'open, shut' },
];
export const kind = (k) => (SAY[k].ex ? 'sentence' : SAY[k].words ? 'words' : 'name');
