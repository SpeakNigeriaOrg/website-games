# Ẹyẹ (Voice Flyer), a prototype

A bird flies up a river. The teacher says a word, then its tones come as rings: high, middle, low. The child steers the
bird's height by finger, by Up/Down keys, or (after tapping the microphone) by the pitch of their own voice.

- Guided words show one coloured ring for each syllable, with seeds on the way. As a child does well the rings become stacks
  of three plain ones, and only the ear says which to take.
- A miss sounds the tone that was flown, shows the right ring, and the word is flown once more with the guide.
- A clean word is a burst of speed. The world's speed never depends on a recording: a longer word places its rings further away.
- The country is a 720-unit loop built once at the start and never rebuilt, so nothing stutters in flight. Its light is
  painted into the colours, there are no real shadows, and sharpness drops by itself if the phone falls behind.
- Not yet in the learner model (`engine/fits.js`) or the path: it has to prove it is fun first.

`engine/vendor/three.js` is three.js (MIT) bundled with esbuild from the names below.

```sh
# in an unpacked `npm pack three`, with this line as entry.js:
export {  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Sprite, SpriteMaterial, CanvasTexture, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, MeshLambertMaterial, ShaderMaterial, HemisphereLight, DirectionalLight, Fog, Color, Vector3, Matrix4, Quaternion, Euler, TorusGeometry, IcosahedronGeometry, ConeGeometry, CylinderGeometry, BoxGeometry, SphereGeometry, PlaneGeometry, CircleGeometry, BackSide, Raycaster, Plane, Vector2, Box3, DoubleSide, SRGBColorSpace } from './build/three.module.js';
npx esbuild entry.js --bundle --minify --format=esm --outfile=three.js
```
