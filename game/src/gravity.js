// Thessa's gravity well: one acceleration law shared by tug, fragments and prediction.
import { THESSA } from './config.js';

const MAX_ACCEL = 300;

export function gravityAccel(x, y, factor = 1) {
  const dx = THESSA.x - x;
  const dy = THESSA.y - y;
  const distSq = Math.max(140 * 140, dx * dx + dy * dy);
  const dist = Math.sqrt(distSq);
  let a = (THESSA.mu / distSq) * factor;
  if (a > MAX_ACCEL) a = MAX_ACCEL;
  return { ax: (dx / dist) * a, ay: (dy / dist) * a };
}

export function integrateBody(body, dt, factor = 1) {
  const { ax, ay } = gravityAccel(body.x, body.y, factor);
  body.vx += ax * dt;
  body.vy += ay * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
