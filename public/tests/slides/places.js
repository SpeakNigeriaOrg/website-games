// The places where things are: a painting behind the things that can be touched, stretched to the shape of the screen. Drawn in paint/scenes.js.
import { art } from './people.js';
export const place = (name) => `<img class="ground" src="${art('place-' + name)}" alt="" draggable="false">`;
