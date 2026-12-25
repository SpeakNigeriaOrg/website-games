// The sound of the lesson pieces (engine/pieces/sound.js), and the bubble of the touchable words kept quiet while something else speaks.
import { onHush } from '../../engine/pieces/sound.js';
import { quiet } from '../describing/gloss.js';
onHush(quiet);
export * from '../../engine/pieces/sound.js';
