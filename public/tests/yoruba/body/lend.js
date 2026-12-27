// The boy, for the other pictures on this page. The wall's scripts are wrapped together in wall.js, because the paint they use has the same names as the paint of ../looks/.
'use strict';
{ const kept = new Map();
  /** draws him on ctx, whose origin is between his feet; z: his size (he is about 440 tall at 1), p: what has moved, as in child.js; S: device pixels to a unit there */
  window.BOY = { rest: REST, stand(ctx, z, p = {}, S = 2) { const px = Math.max(.4, Math.round(z * S * 20) / 20); if (!kept.has(px)) { kept.set(px, paintBoy(px)); if (kept.size > 8) kept.delete(kept.keys().next().value); } const was = g, cels = CELS; use(ctx); ctx.save(); ctx.scale(z, z); ctx.translate(0, -SOLE); ctx.imageSmoothingQuality = 'high'; drawBoy(kept.get(px), { ...REST, ...p }); ctx.restore(); CELS = cels; if (was) use(was); } }; }
