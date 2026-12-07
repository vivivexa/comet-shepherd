import { COLORS } from './config.js';

// The FAR BELT lane: a faint dashed drift line low on Thessa's far
// side where the heavy shards ride in — a named road on the map, not
// just a spawn rule.
export function renderBeltLane(ctx, state) {
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = COLORS.mint;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 9]);
  ctx.lineDashOffset = -state.time * 14;
  ctx.beginPath();
  ctx.moveTo(34, 408);
  ctx.quadraticCurveTo(200, 392, 392, 404);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = COLORS.mint;
  for (let i = 0; i < 3; i += 1) {
    const cx = 120 + i * 90 + ((state.time * 12) % 30);
    ctx.beginPath();
    ctx.moveTo(cx, 400); ctx.lineTo(cx + 9, 404); ctx.lineTo(cx, 408);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
