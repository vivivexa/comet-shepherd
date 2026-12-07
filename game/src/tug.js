// The SHEPHERD-1 tug: momentum thrust, gentle damping and Thessa's weak pull.
import { TUG, VIEW_H } from './config.js';
import { gravityAccel } from './gravity.js';
import { clampToArena, thessaSurfaceY } from './world.js';
import { thrustFuelRate } from './state.js';

export function tugAccel(state) {
  return TUG.baseAccel * (1 + state.refit.thruster * 0.35);
}

export function updateTug(state, input, dt) {
  const tug = state.tug;
  const tx = input.thrustX || 0;
  const ty = input.thrustY || 0;
  const mag = Math.hypot(tx, ty);
  tug.thrustX = mag > 1 ? tx / mag : tx;
  tug.thrustY = mag > 1 ? ty / mag : ty;
  tug.thrusting = mag > 0.08 && state.fuel > 0;

  if (tug.thrusting) {
    const a = tugAccel(state);
    tug.vx += tug.thrustX * a * dt;
    tug.vy += tug.thrustY * a * dt;
    state.fuel = Math.max(0, state.fuel - thrustFuelRate(state) * Math.min(1, mag) * dt);
    tug.angle = Math.atan2(tug.thrustY, tug.thrustX);
  }

  const g = gravityAccel(tug.x, tug.y, TUG.gravityFactor);
  tug.vx += g.ax * dt;
  tug.vy += g.ay * dt;

  const damp = Math.exp(-TUG.damping * dt);
  tug.vx *= damp;
  tug.vy *= damp;

  tug.x += tug.vx * dt;
  tug.y += tug.vy * dt;

  clampToArena(tug, TUG.radius);
  const floorY = Math.min(VIEW_H - TUG.radius, thessaSurfaceY(tug.x) - TUG.radius - 4);
  if (tug.y > floorY && tug.x > 250 && tug.x < 710) {
    tug.y = floorY;
    if (tug.vy > 0) tug.vy = 0;
  }
}
