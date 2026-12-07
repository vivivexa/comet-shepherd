// Grapple handling: catching a fragment, holding the sling charge while
// the player aims, and releasing the sling. Trajectory prediction and
// route solving live in trajectory.js.
import { RING, ANCHOR, SLING } from './config.js';
import { findFragment, grappleRadiusOf, pushLog, slingCostFor } from './state.js';
import { predictSling, burnForRoute, slingSpeedFor } from './trajectory.js';
import { playTone } from './audio.js';

export function nearestGrappleTarget(state) {
  const radius = grappleRadiusOf(state);
  let best = null;
  let bestDist = Infinity;
  for (const f of state.fragments) {
    if (f.mode === 'held') continue;
    const d = Math.hypot(f.x - state.tug.x, f.y - state.tug.y);
    if (d < radius && d < bestDist) { best = f; bestDist = d; }
  }
  return best;
}

export function beginGrapple(state, fragment) {
  if (state.grapple.cooldown > 0) return false;
  fragment.mode = 'held';
  fragment.trail.length = 0;
  state.grapple.fragmentId = fragment.id;
  state.grapple.charge = 0.12;
  state.grapple.heldSeconds = 0;
  state.grapple.aimAngle = Math.atan2(RING.y - fragment.y, RING.x - fragment.x);
  playTone(320, 0.08, 'triangle');
}

export function updateGrapple(state, input, dt) {
  if (state.grapple.cooldown > 0) state.grapple.cooldown = Math.max(0, state.grapple.cooldown - dt);
  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;
  if (!held) return;
  state.grapple.heldSeconds += dt;
  if (input.aimAngle !== null && input.aimAngle !== undefined) state.grapple.aimAngle = input.aimAngle;
  if (input.holding) {
    state.grapple.charge = Math.min(1, state.grapple.charge + SLING.chargeRate * dt);
  }
  const back = 34;
  held.x = state.tug.x - Math.cos(state.grapple.aimAngle) * back;
  held.y = state.tug.y - Math.sin(state.grapple.aimAngle) * back;
  held.vx = state.tug.vx;
  held.vy = state.tug.vy;
}

export function releaseSling(state) {
  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;
  if (!held) return false;
  const charge = state.grapple.charge;
  // The burn matches the route the trajectory is actually locked onto:
  // anchor locks pay the precision surcharge, ring locks pay plain charge.
  const ringPred = predictSling(state, held, state.grapple.aimAngle, charge, RING);
  const anchorPred = state.discoveries.ORG
    ? predictSling(state, held, state.grapple.aimAngle, charge, ANCHOR)
    : null;
  let dest = null;
  let cost = slingCostFor(state, charge);
  if (anchorPred && anchorPred.hitAt > 0 && (ringPred.hitAt <= 0 || anchorPred.minDist <= ringPred.minDist)) {
    dest = 'anchor';
    cost = burnForRoute(state, charge, ANCHOR);
  } else if (ringPred.hitAt > 0) {
    dest = 'ring';
    cost = burnForRoute(state, charge, RING);
  }
  held.dest = dest;
  state.fuel = Math.max(0, state.fuel - cost);
  const speed = slingSpeedFor(charge);
  held.vx = Math.cos(state.grapple.aimAngle) * speed + state.tug.vx * 0.25;
  held.vy = Math.sin(state.grapple.aimAngle) * speed + state.tug.vy * 0.25;
  held.mode = 'flying';
  held.trail.length = 0;
  state.grapple.fragmentId = null;
  state.grapple.charge = 0;
  state.grapple.cooldown = 0.8;
  state.stats.slings += 1;
  const destLabel = dest === 'anchor' ? ' → ANCHOR' : dest === 'ring' ? ' → RING' : ' → open dark';
  pushLog(state, `${held.name} slung${destLabel} — ${(speed / 120).toFixed(1)} km/s, burn ${cost.toFixed(0)} fuel`);
  playTone(520, 0.12, 'sawtooth', 0.05);
  return true;
}

export function cancelGrapple(state) {
  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;
  if (held) held.mode = 'drift';
  state.grapple.fragmentId = null;
  state.grapple.charge = 0;
}
