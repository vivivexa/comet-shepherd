// Trajectory prediction and the route solver: gravity-integrated sling
// forecasts plus the charge × aim grid search that prices a sling to
// either destination (ring or anchor). Grapple handling lives in sling.js.
import { RING, ANCHOR, SLING, VIEW_W, VIEW_H, HUD_H } from './config.js';
import { gravityAccel } from './gravity.js';
import { slingCostFor } from './state.js';

export function slingSpeedFor(charge) {
  return SLING.minSpeed + SLING.speedSpan * charge;
}

// Fuel a route actually burns: the charge cost plus the anchor's precision
// surcharge for its tighter capture window. Quotes and release share this.
export function burnForRoute(state, charge, target) {
  const surcharge = target === ANCHOR ? ANCHOR.precisionBurn : 0;
  return Math.round(slingCostFor(state, charge) + surcharge);
}

// Search charge × aim for the cheapest sling that falls into `target`.
// The anchor's smaller window gets a finer grid. Returns the best hit, or
// the closest miss when no grid point captures.
export function solveSlingTo(state, fragment, target) {
  const base = Math.atan2(target.y - fragment.y, target.x - fragment.x);
  const fine = target === ANCHOR;
  const charges = fine
    ? [0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.68, 0.76, 0.84, 0.92, 1]
    : [0.25, 0.4, 0.55, 0.7, 0.85, 1];
  const degStep = fine ? 2 : 3;
  let bestHit = null;
  let bestMiss = null;
  for (const charge of charges) {
    const burn = burnForRoute(state, charge, target);
    for (let deg = -80; deg <= 80; deg += degStep) {
      const angle = base + (deg * Math.PI) / 180;
      const pred = predictSling(state, fragment, angle, charge, target);
      if (pred.hitAt > 0) {
        if (!bestHit || burn < bestHit.burn) bestHit = { angle, charge, pred, burn, hit: true, target };
      } else if (!bestMiss || pred.minDist < bestMiss.pred.minDist) {
        bestMiss = { angle, charge, pred, burn, hit: false, target };
      }
    }
    // Charges ascend, so the first charge with any hit is the cheapest.
    if (bestHit) break;
  }
  return bestHit || bestMiss;
}

export function predictTrajectory(x, y, vx, vy, seconds = 4.5, target = RING) {
  const step = 1 / 30;
  const points = [{ x, y }];
  let px = x; let py = y; let pvx = vx; let pvy = vy;
  let minDist = Math.hypot(px - target.x, py - target.y);
  let hitAt = -1;
  let hitSpeed = 0;
  const steps = Math.floor(seconds / step);
  for (let i = 0; i < steps; i += 1) {
    const g = gravityAccel(px, py, 1);
    pvx += g.ax * step;
    pvy += g.ay * step;
    px += pvx * step;
    py += pvy * step;
    if (i % 2 === 0) points.push({ x: px, y: py });
    const d = Math.hypot(px - target.x, py - target.y);
    if (d < minDist) minDist = d;
    if (d <= target.captureRadius) {
      hitAt = (i + 1) * step;
      hitSpeed = Math.hypot(pvx, pvy);
      points.push({ x: px, y: py });
      break;
    }
    if (px < -60 || px > VIEW_W + 60 || py < HUD_H - 60 || py > VIEW_H + 30) break;
  }
  return { points, minDist, minRingDist: minDist, hitAt, hitSpeed, endX: px, endY: py, target };
}

export function predictSling(state, fragment, angle, charge, target = RING) {
  const speed = slingSpeedFor(charge);
  const vx = Math.cos(angle) * speed + state.tug.vx * 0.25;
  const vy = Math.sin(angle) * speed + state.tug.vy * 0.25;
  return predictTrajectory(fragment.x, fragment.y, vx, vy, 4.5, target);
}
