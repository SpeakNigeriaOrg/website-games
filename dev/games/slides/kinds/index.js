// Every kind of slide. start(d) the state it begins with; build(box, d, x) draws it and returns what to do when the state changes; wish() what a touch does (teacher's page only);
// strip() what the teacher alone sees; turns: the slide is done by turns ('one': never everybody at once); keeps: answers given while the teacher's page was away still count.
import * as show from './show.js';
import * as say from './say.js';
import * as play from './play.js';
import * as look from './look.js';
import * as words from './words.js';
import * as film from './film.js';
import * as change from './change.js';
import * as scene from './scene.js';
import * as tree from './tree.js';
import * as year from './year.js';
import * as like from './like.js';
import * as now from './now.js';
import * as riddle from './riddle.js';
import * as season from './season.js';
import * as meant from './meant.js';
import * as cnt from './count.js';
export const KINDS = { ...show.kinds, ...say.kinds, ...play.kinds, ...look.kinds, ...words.kinds, ...film.kinds, ...change.kinds, ...scene.kinds, ...tree.kinds, ...year.kinds, ...like.kinds, ...now.kinds, ...riddle.kinds, ...season.kinds, ...meant.kinds, ...cnt.kinds };
