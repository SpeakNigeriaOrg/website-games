// Where a picture, a letter or a sound is. bbb/build.mjs puts another version of this file in its place: there every file has a name that changes with what is in it, so a device never has to ask whether its copy is still good.
/** file('slides/art/orb-sun.webp') -> its address */
export const file = (f) => new URL('../' + f, import.meta.url).href;
