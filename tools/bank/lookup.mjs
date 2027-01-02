// The bank for the builders: bankOf('ọmọ') -> { audio, s, grade, … } or null. Ask it only after our own recordings. What comes out of it is for
// hearing a word or a sentence and knowing what it means; a tone game must ask with tune: true, and then gets only clips whose tones are clear.
import fs from 'node:fs'; import { plain } from './plain.mjs';
const G = new URL('../../dev/games/', import.meta.url), F = new URL('content/bank.json', G), items = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')).items : {};
export const bankOf = (yo, { tune = false } = {}) => { const o = items[plain(yo ?? '')]; return o && (!tune || o.grade === 'tune') ? o : null; };
