import { WRECK } from './config.js';

// DRIFT WRECK: two hull plates torn apart, drifting slow, SOS light
// blinking until the pod is salvaged. Uncharted it is a grey shape
// with one blinking light — enough to make a shepherd curious.
export function renderWreck(ctx, state) {
  const { x, y } = WRECK;
  const lit = state.charted.wreck;
  const salvaged = state.wreckSalvaged;
  const drift = Math.sin(state.time * 0.5) * 2;

  ctx.save();
  ctx.translate(x, y + drift);
  ctx.rotate(Math.sin(state.time * 0.22) * 0.05 - 0.12);

  const hull = lit ? '#cfe8ec' : 'rgba(150,180,188,0.7)';
  const plate = lit ? '#274b54' : '#1a2e34';

  // Stern plate with a torn edge.
  ctx.fillStyle = plate;
  ctx.strokeStyle = hull;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26, 8); ctx.lineTo(-24, -10); ctx.lineTo(-6, -14); ctx.lineTo(-2, -4); ctx.lineTo(-8, 2); ctx.lineTo(-3, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Bow plate, split away and tilted.
  ctx.save();
  ctx.translate(14, 2);
  ctx.rotate(0.35);
  ctx.beginPath();
  ctx.moveTo(-4, -8); ctx.lineTo(16, -4); ctx.lineTo(20, 4); ctx.lineTo(2, 10); ctx.lineTo(-6, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  // Spar connecting the plates, bent.
  ctx.strokeStyle = hull;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -2); ctx.lineTo(8, 1);
  ctx.stroke();
  // The ORG pod, still clamped in the stern until salvaged.
  if (!salvaged) {
    ctx.save();
    ctx.globalAlpha = lit ? 1 : 0.55;
    ctx.fillStyle = lit ? '#b9f2c0' : '#7fae8c';
    ctx.beginPath();
    ctx.arc(-14, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#eafff3';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
  // SOS light: blinks while the pod waits, dark once salvaged.
  if (!salvaged) {
    const on = Math.sin(state.time * 5.2) > 0.1;
    ctx.save();
    ctx.globalAlpha = on ? 1 : 0.25;
    ctx.fillStyle = '#ff8a7a';
    ctx.beginPath();
    ctx.arc(-20, -13, 3.4, 0, Math.PI * 2);
    ctx.fill();
    if (on) {
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.arc(-20, -13, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}
