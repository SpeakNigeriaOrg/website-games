// How far back the camera stands, and where on the screen a room on a small stage is drawn, so that the words round it never lie over it.
// Upright screen: the room is in the middle, between the speaker's balloon and the card. Wide screen: the room is on the left, and the right-hand column (from 63% of
// the width) belongs to the words and buttons. A screen too short or too narrow for that gets a smaller room, not a covered one.
//   roomFit(cam, { span, up, across })   span: the room's width (m); up, across: how much height (m) must fit on an upright and on a wide screen. Returns the distance (m).
const OVER = 340, SHARE = .31; // px above and below an upright room that belong to the words; half of the room's share of a wide screen
export function roomFit(cam, { span, up, across }) {
  const w = innerWidth, h = innerHeight, tall = h > w * 1.1, half = Math.tan((tall ? 40 : 30) * Math.PI / 360); cam.aspect = w / h; cam.fov = tall ? 40 : 30; let far, x = 0, y = 0;
  if (tall) { const k = Math.min(1, Math.max(.7, (h - OVER) / w)); far = Math.max(span / 2 / (half * cam.aspect), up / 2 / half) / k; y = k < 1 ? h * .025 : 0; }
  else { const need = span * .563 / 2 / SHARE / (half * cam.aspect), high = across / 2 / half; far = Math.max(need, high); x = w * (.13 + .05 * Math.max(0, Math.min(1, (need / high - .9) / .1))); } // half of a room turned cornerwise takes .563 of its span
  cam.setViewOffset(w, h, x, y, w, h); cam.updateProjectionMatrix(); return far;
}
