import { SPIRE, COLORS } from './config.js';
import { roundRectPath } from './draw-helpers.js';

// ORE SPIRE: a stacked rock tower with glowing ore veins and a drill
// collar. Veins burn amber while the spire can pay, dim while they
// cool; uncharted, the whole tower is a grey silhouette.
export function renderSpire(ctx, state) {
  const { x, y } = SPIRE;
  const lit = state.charted.spire;
  const ready = lit && state.spireCooldown <= 0;

  ctx.save();
  ctx.translate(x, y);

  // Dock ring: where the tug holds station to mine.
  if (lit) {
    ctx.save();
    ctx.globalAlpha = ready ? 0.45 + 0.2 * Math.sin(state.time * 3) : 0.2;
    ctx.strokeStyle = ready ? COLORS.amber : '#8a6a20';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 7]);
    ctx.lineDashOffset = -state.time * 10;
    ctx.beginPath();
    ctx.arc(0, 0, SPIRE.dockRadius * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Tower: three stacked rock tiers narrowing to a drill collar.
  const tiers = [[-24, 14, 48, 12], [-18, 2, 36, 13], [-12, -11, 24, 14]];
  for (const [tx, ty, tw, th] of tiers) {
    ctx.fillStyle = lit ? '#2a2016' : '#16242a';
    ctx.strokeStyle = lit ? '#d98a4b' : 'rgba(159,196,204,0.4)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, tx, ty, tw, th, 4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = lit ? '#8a6a20' : '#22363e';
  roundRectPath(ctx, -6, -24, 12, 14, 3);
  ctx.fill();
  ctx.strokeStyle = lit ? COLORS.amber : 'rgba(159,196,204,0.4)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Ore veins: bright seams while ready, embers while cooling.
  ctx.save();
  ctx.strokeStyle = ready ? '#ffd9a0' : lit ? 'rgba(217,138,75,0.45)' : 'rgba(159,196,204,0.3)';
  ctx.lineWidth = ready ? 2.6 : 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 20); ctx.lineTo(-6, 8); ctx.lineTo(2, 14); ctx.lineTo(10, 2);
  ctx.moveTo(-8, -2); ctx.lineTo(0, -9); ctx.lineTo(6, -4);
  ctx.stroke();
  ctx.restore();
  if (ready) {
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(state.time * 4.2);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(0, -17, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
