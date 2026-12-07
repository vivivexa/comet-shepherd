// SHEPHERD-1's motion paint: the chunky hull outline, speed ghosts
// trailing the hull, drift streaks along its velocity and the long
// flickering plume with jet puffs — momentum written on the frame
// so a still reads as a vehicle driving hard.
import { COLORS } from './config.js';

// Chunky hull: broad nose, squared tail, room for pods and a canopy dome.
export function hullPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(27, 0);
  ctx.lineTo(16, -10);
  ctx.lineTo(-6, -13);
  ctx.lineTo(-22, -9);
  ctx.lineTo(-25, 0);
  ctx.lineTo(-22, 9);
  ctx.lineTo(-6, 13);
  ctx.lineTo(16, 10);
  ctx.closePath();
}

export function drawGhosts(ctx, tug, scale, bank) {
  const speed = Math.hypot(tug.vx, tug.vy);
  if (speed < 30) return;
  const ux = tug.vx / speed;
  const uy = tug.vy / speed;
  for (let i = 4; i >= 1; i -= 1) {
    const back = speed * 0.16 * i;
    ctx.save();
    ctx.globalAlpha = 0.22 - i * 0.04;
    ctx.translate(tug.x - ux * back, tug.y - uy * back);
    ctx.rotate(tug.angle + bank);
    ctx.scale(scale, scale);
    hullPath(ctx);
    ctx.fillStyle = COLORS.amber;
    ctx.fill();
    ctx.restore();
  }
}

// Long drift streaks flanking the hull along its velocity: the tug's
// momentum written on the frame, so a still reads as motion.
export function drawDriftStreaks(ctx, state, tug, scale, dirX, dirY) {
  const speed = Math.hypot(tug.vx, tug.vy);
  if (speed < 45) return;
  const px = -dirY;
  const py = dirX;
  const len = 90 + speed * 0.55;
  ctx.save();
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i += 1) {
      const off = side * (16 + i * 13) * (scale / 3.4);
      const wob = Math.sin(state.time * 7 + i * 2.3 + side) * 3;
      const sx = tug.x + px * off + py * wob - dirX * 14 * scale * 0.4;
      const sy = tug.y + py * off - px * wob - dirY * 14 * scale * 0.4;
      const ex = sx - dirX * len * (1 - i * 0.22);
      const ey = sy - dirY * len * (1 - i * 0.22);
      const grad = ctx.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, 'rgba(238,247,244,0.5)');
      grad.addColorStop(1, 'rgba(238,247,244,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.8 - i * 0.7;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Long plume plus expanding jet puffs trailing off the tip, so the thrust
// reads as a vehicle driving hard even frozen in a still.
export function drawPlume(ctx, state, tug, scale, dirX, dirY) {
  const flicker = 1 + Math.sin(state.time * 28) * 0.16 + Math.sin(state.time * 43) * 0.07;
  const rearDist = 25 * scale;
  const rearX = tug.x - dirX * rearDist;
  const rearY = tug.y - dirY * rearDist;
  const len = 175 * flicker;
  const tipX = rearX - dirX * len;
  const tipY = rearY - dirY * len;
  const px = -dirY;
  const py = dirX;
  const halfW = 24 * flicker;

  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = COLORS.amberHot;
  ctx.beginPath();
  ctx.moveTo(rearX + px * (halfW + 10), rearY + py * (halfW + 10));
  ctx.lineTo(tipX - dirX * 26, tipY - dirY * 26);
  ctx.lineTo(rearX - px * (halfW + 10), rearY - py * (halfW + 10));
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  const grad = ctx.createLinearGradient(rearX, rearY, tipX, tipY);
  grad.addColorStop(0, '#fff8dc');
  grad.addColorStop(0.3, COLORS.amber);
  grad.addColorStop(0.65, COLORS.amberHot);
  grad.addColorStop(1, 'rgba(255,154,61,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(rearX + px * halfW, rearY + py * halfW);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(rearX - px * halfW, rearY - py * halfW);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = 0.7;
  for (const side of [-1, 1]) {
    const tongueLen = len * (0.55 + 0.12 * Math.sin(state.time * 37 + side * 2.4));
    ctx.fillStyle = COLORS.amberHot;
    ctx.beginPath();
    ctx.moveTo(rearX + px * side * (halfW - 3), rearY + py * side * (halfW - 3));
    ctx.lineTo(rearX - dirX * tongueLen + px * side * (halfW + 8), rearY - dirY * tongueLen + py * side * (halfW + 8));
    ctx.lineTo(rearX + px * side * (halfW - 11), rearY + py * side * (halfW - 11));
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#fffdf2';
  ctx.beginPath();
  ctx.ellipse(rearX - dirX * 7, rearY - dirY * 7, 12, 7.5, Math.atan2(dirY, dirX), 0, Math.PI * 2);
  ctx.fill();

  // Jet puffs: soft exhaust balls swelling and fading behind the tip.
  for (let i = 0; i < 7; i += 1) {
    const t = i / 6;
    const wob = Math.sin(state.time * 9 + i * 2.1) * 7;
    const cx = tipX - dirX * (10 + t * 74) + px * wob * t;
    const cy = tipY - dirY * (10 + t * 74) + py * wob * t;
    ctx.globalAlpha = 0.34 * (1 - t) + 0.05;
    ctx.fillStyle = i % 2 ? '#ffd9a0' : '#fff3d9';
    ctx.beginPath();
    ctx.arc(cx, cy, 6 + t * 15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
