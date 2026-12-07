// KESTREL DEPOT as a physical place: a small refuel station with a
// banded tank, docking arm with chasing guide lights, a solar wing
// and a beacon mast — amber while its one free fill waits, dim red
// once spent.
import { DEPOT, COLORS } from './config.js';
import { roundRectPath } from './draw-helpers.js';

export function renderDepot(ctx, state) {
  const { x, y } = DEPOT;
  const spent = state.depotSpent;
  const hull = spent ? 'rgba(160,190,198,0.75)' : '#d8f4ff';

  ctx.save();
  ctx.translate(x, y);

  // Dock guide ring: dashed and breathing while the free fill waits.
  ctx.save();
  ctx.globalAlpha = spent ? 0.22 : 0.5 + 0.2 * Math.sin(state.time * 3);
  ctx.strokeStyle = spent ? '#7d979e' : COLORS.mint;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 7]);
  ctx.lineDashOffset = -state.time * 10;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Solar wing on the left flank.
  ctx.fillStyle = spent ? '#23424a' : '#2e6f7e';
  roundRectPath(ctx, -42, -16, 13, 24, 3);
  ctx.fill();
  ctx.strokeStyle = hull;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216,244,255,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-42, -8); ctx.lineTo(-29, -8);
  ctx.moveTo(-42, 0); ctx.lineTo(-29, 0);
  ctx.stroke();

  // Fuel tank: a banded sphere, bright while it still holds a fill.
  ctx.beginPath();
  ctx.arc(-9, -6, 15, 0, Math.PI * 2);
  ctx.fillStyle = spent ? '#8fa9b0' : '#d8f4ff';
  ctx.fill();
  ctx.strokeStyle = '#5b7d86';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.arc(-9, -6, 15, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = spent ? 'rgba(90,110,116,0.7)' : COLORS.amber;
  ctx.fillRect(-24, -9, 30, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(-14, -11, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Deck plate under the tank.
  ctx.fillStyle = '#0d2b31';
  roundRectPath(ctx, -27, 8, 46, 11, 4);
  ctx.fill();
  ctx.strokeStyle = hull;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Docking arm reaching right, guide lights chasing toward the clamp.
  ctx.strokeStyle = hull;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, 2);
  ctx.lineTo(34, 2);
  ctx.stroke();
  ctx.fillStyle = spent ? '#6b5a30' : '#8a6a20';
  roundRectPath(ctx, 32, -6, 9, 16, 2);
  ctx.fill();
  ctx.strokeStyle = hull;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const on = !spent && Math.sin(state.time * 5 - i * 1.2) > -0.2;
    ctx.save();
    ctx.globalAlpha = spent ? 0.25 : on ? 1 : 0.35;
    ctx.fillStyle = spent ? '#7d979e' : '#ffe9a8';
    ctx.beginPath();
    ctx.arc(13 + i * 8, -4, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Beacon mast: amber while the depot can still give, dim red after.
  ctx.strokeStyle = hull;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, -20);
  ctx.lineTo(-9, -34);
  ctx.stroke();
  const lampOn = spent ? Math.sin(state.time * 1.6) > 0.4 : Math.sin(state.time * 4) > -0.3;
  ctx.save();
  ctx.globalAlpha = lampOn ? 1 : 0.3;
  ctx.fillStyle = spent ? '#ff8a7a' : COLORS.amber;
  ctx.beginPath();
  ctx.arc(-9, -37, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (!spent && lampOn) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = COLORS.amber;
    ctx.beginPath();
    ctx.arc(-9, -37, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
