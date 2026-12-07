// Ambient life over Thessa: drifting ice motes in the starfield and
// two service drones endlessly tending the ring and the far anchor,
// each trailing a fading wake with a blinking lamp. Everything here
// is a pure function of state.time, so staged frames stay alive.
import { VIEW_W, RING, ANCHOR, COLORS } from './config.js';
import { roundRectPath } from './draw-helpers.js';

export function renderIceMotes(ctx, state) {
  ctx.save();
  ctx.lineCap = 'round';
  state.stars.forEach((s, i) => {
    if (i % 5 !== 0) return;
    const drift = 7 + s.r * 5;
    const mx = (s.x + state.time * drift) % VIEW_W;
    const my = s.y + Math.sin(state.time * 0.7 + s.tw) * 7;
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#aee8ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(mx - drift * 1.6, my + 2);
    ctx.lineTo(mx, my);
    ctx.stroke();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath();
    ctx.moveTo(mx, my - 3.4);
    ctx.lineTo(mx + 2.6, my);
    ctx.lineTo(mx, my + 3.4);
    ctx.lineTo(mx - 2.6, my);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}

// Elliptical patrols, flattened so the ring drone never slides under
// the route panel and the anchor drone stays clear of the cargo gauge.
const DRONES = [
  { cx: RING.x, cy: RING.y, rx: 118, ry: 62, speed: 0.55, phase: 0.8, lamp: '#ff8a7a' },
  { cx: ANCHOR.x, cy: ANCHOR.y, rx: 84, ry: 44, speed: -0.75, phase: 2.4, lamp: '#9fe8c9' },
];

function dronePosition(drone, time) {
  const a = drone.phase + drone.speed * time;
  return {
    x: drone.cx + Math.cos(a) * drone.rx,
    y: drone.cy + Math.sin(a) * drone.ry,
    heading: Math.atan2(Math.cos(a) * drone.ry * drone.speed, -Math.sin(a) * drone.rx * drone.speed),
  };
}

export function renderServiceDrones(ctx, state) {
  for (const drone of DRONES) {
    ctx.save();
    ctx.lineCap = 'round';
    // Wake: short segments sampled behind the drone along its orbit,
    // thinning and fading with age so the patrol reads in a still.
    for (let k = 8; k >= 1; k -= 1) {
      const p0 = dronePosition(drone, state.time - k * 0.14);
      const p1 = dronePosition(drone, state.time - (k - 1) * 0.14);
      ctx.globalAlpha = 0.08 + (8 - k) * 0.045;
      ctx.strokeStyle = COLORS.iceCyan;
      ctx.lineWidth = 1 + (8 - k) * 0.35;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const p = dronePosition(drone, state.time);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.heading);

    // Thruster flicker at the tail.
    ctx.globalAlpha = 0.55 + 0.3 * Math.sin(state.time * 17 + drone.phase);
    ctx.fillStyle = COLORS.amberHot;
    ctx.beginPath();
    ctx.arc(-9.5, 0, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Capsule body with a glass dome and a blinking service lamp.
    ctx.fillStyle = '#d8f4ff';
    roundRectPath(ctx, -8, -4.5, 16, 9, 4.5);
    ctx.fill();
    ctx.strokeStyle = '#5b7d86';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#0b2b33';
    ctx.beginPath();
    ctx.arc(2.5, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.iceCyan;
    ctx.beginPath();
    ctx.arc(3.4, -0.8, 1.2, 0, Math.PI * 2);
    ctx.fill();
    const lampOn = Math.sin(state.time * 6 + drone.phase * 3) > 0;
    ctx.save();
    ctx.globalAlpha = lampOn ? 1 : 0.2;
    ctx.fillStyle = drone.lamp;
    ctx.beginPath();
    ctx.arc(-3.5, -5.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}
