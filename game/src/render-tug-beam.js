// SHEPHERD-1's working light: the headlight cone thrown from the
// nose onto its catch, dust motes drifting inside it, and the
// thick tractor beam — wide glow, flowing dashed core, energy
// orbs running claw-to-catch.
import { COLORS } from './config.js';

// Headlight cone from the nose onto the grappled fragment (or straight
// ahead when empty-handed): a broad, bright wedge with rim light and
// dust motes drifting inside it, so the tug visibly works its catch.
export function drawHeadlight(ctx, state, tug, nose, held) {
  const noseX = nose.x;
  const noseY = nose.y;
  const tx = held ? held.x : nose.x + nose.fx * 235;
  const ty = held ? held.y : nose.y + nose.fy * 235;
  const dx = tx - noseX;
  const dy = ty - noseY;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;
  const spread = held ? held.radius + 46 : 86;

  ctx.save();
  if (!held) ctx.globalAlpha = 0.6;
  const grad = ctx.createLinearGradient(noseX, noseY, tx, ty);
  grad.addColorStop(0, 'rgba(255,243,196,0.52)');
  grad.addColorStop(0.55, 'rgba(255,243,196,0.26)');
  grad.addColorStop(1, 'rgba(255,243,196,0.05)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(noseX, noseY);
  ctx.lineTo(tx + px * spread, ty + py * spread);
  ctx.lineTo(tx - px * spread, ty - py * spread);
  ctx.closePath();
  ctx.fill();
  // Rim light along both cone edges.
  ctx.strokeStyle = 'rgba(255,248,220,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(noseX, noseY);
  ctx.lineTo(tx + px * spread, ty + py * spread);
  ctx.moveTo(noseX, noseY);
  ctx.lineTo(tx - px * spread, ty - py * spread);
  ctx.stroke();
  // Dust motes suspended in the beam, drifting nose-to-catch.
  for (let i = 0; i < 16; i += 1) {
    const seedA = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    const u0 = seedA - Math.floor(seedA);
    const seedB = Math.sin(i * 269.5 + 183.3) * 28001.8384;
    const v0 = (seedB - Math.floor(seedB)) * 2 - 1;
    const u = (u0 + state.time * 0.05 * (0.5 + u0)) % 1;
    const w = v0 * spread * u * 0.9;
    const mx = noseX + ux * dist * u + px * w;
    const my = noseY + uy * dist * u + py * w;
    ctx.globalAlpha = (held ? 0.3 : 0.18) + 0.45 * u;
    ctx.fillStyle = '#fff8dc';
    ctx.beginPath();
    ctx.arc(mx, my, 1.4 + u * 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (held) {
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#fff8dc';
    ctx.beginPath();
    ctx.arc(tx, ty, held.radius + 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Thick tractor beam from the nose claw: wide glow, flowing dashed
// core, energy orbs running claw-to-catch, double grapple ring.
export function drawBeam(ctx, state, nose, held) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(174,232,255,0.38)';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(nose.x, nose.y);
  ctx.lineTo(held.x, held.y);
  ctx.stroke();

  ctx.strokeStyle = COLORS.iceCyan;
  ctx.lineWidth = 7;
  ctx.setLineDash([13, 7]);
  ctx.lineDashOffset = -state.time * 52;
  ctx.beginPath();
  ctx.moveTo(nose.x, nose.y);
  ctx.lineTo(held.x, held.y);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let k = 0; k < 3; k += 1) {
    const t = (state.time * 0.55 + k / 3) % 1;
    const ox = nose.x + (held.x - nose.x) * t;
    const oy = nose.y + (held.y - nose.y) * t;
    ctx.globalAlpha = 0.5 + 0.5 * t;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ox, oy, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const pulse = 3 + Math.sin(state.time * 7) * 1.8;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.arc(held.x, held.y, held.radius + 9 + pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = COLORS.mint;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(held.x, held.y, held.radius + 17 + pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
