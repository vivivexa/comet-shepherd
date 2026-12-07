// The fixed geography of the arena: starfield, Thessa's well, the harvest ring.
import { VIEW_W, VIEW_H, HUD_H, RING, THESSA } from './config.js';
import { makeRng } from './random.js';

export function buildStarfield(seed) {
  const rng = makeRng(seed * 7919 + 13);
  const stars = [];
  for (let i = 0; i < 150; i += 1) {
    stars.push({
      x: rng.range(0, VIEW_W),
      y: rng.range(HUD_H + 4, VIEW_H),
      r: rng.range(0.6, 2.1),
      tw: rng.range(0, Math.PI * 2),
    });
  }
  return stars;
}

export function distanceToRing(x, y) {
  return Math.hypot(x - RING.x, y - RING.y);
}

export function isDockedAtRing(tug) {
  return distanceToRing(tug.x, tug.y) <= RING.dockRadius;
}

export function thessaSurfaceY(x) {
  const dx = x - THESSA.x;
  const inside = Math.max(0, THESSA.radius * THESSA.radius - dx * dx);
  return THESSA.y - Math.sqrt(inside);
}

export function clampToArena(body, radius) {
  body.x = Math.max(radius, Math.min(VIEW_W - radius, body.x));
  body.y = Math.max(HUD_H + radius, Math.min(VIEW_H - radius, body.y));
}

export function spawnIntervalFor(state) {
  return Math.max(1.7, 3.4 - state.elapsed / 55);
}
