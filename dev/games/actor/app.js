// The Actor: one code-drawn cast, three pages.
//   ./           the stage: touch an action and the child does it while the teacher says the word
//   ./?test      the silent test: two actions side by side, one word: which is it? (add &adult for the grown-up version)
//   ./?scene     a ten-second scene, the one tools/render turns into a video
const q = new URLSearchParams(location.search);
import(q.has('test') ? './test.js' : q.has('scene') ? './scene.js' : './demo.js');
