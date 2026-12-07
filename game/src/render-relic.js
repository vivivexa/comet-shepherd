// The CHOIR RELIC: a three-armed vortex anomaly that spins dim
// until a scan charts it, then brightens and sheds orbiting
// sparkles over its rich cluster.
import { RELIC, COLORS } from './config.js';

export function renderRelic(ctx, state) {
  const { x, y } = RELIC;
  const lit = state.relicRevealed;
  const spin = state.time * (lit ? 1.7 : 0.55);

  ctx.save();
  ctx.translate(x, y);

  // Halo: a soft disc the vortex sits in, brighter once charted.
  const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
  halo.addColorStop(0, lit ? 'rgba(159,232,201,0.30)' : 'rgba(111,168,160,0.14)');
  halo.addColorStop(1, 'rgba(159,232,201,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.fill();

  // Three spiral arms winding into the core — a vortex, not a blob.
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k += 1) {
    ctx.save();
    ctx.globalAlpha = lit ? 0.9 : 0.45;
    ctx.strokeStyle = lit ? COLORS.mint : '#6fa8a0';
    ctx.lineWidth = lit ? 3.4 : 2.6;
    ctx.beginPath();
    for (let s = 0; s <= 14; s += 1) {
      const r = 5 + s * 2;
      const a = spin + k * 2.094 + s * 0.22;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.82;
      if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Core and its holding ring.
  ctx.beginPath();
  ctx.arc(0, 0, lit ? 7 : 5, 0, Math.PI * 2);
  ctx.fillStyle = lit ? '#ffffff' : '#bfe6da';
  ctx.globalAlpha = lit ? 1 : 0.65;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = lit ? '#d9ffe9' : 'rgba(159,196,204,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.stroke();

  // Charted, the relic sheds orbiting sparkles; unscanned, it waits.
  if (lit) {
    for (let i = 0; i < 5; i += 1) {
      const a = state.time * 2.2 + (i / 5) * Math.PI * 2;
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(state.time * 5 + i * 1.9);
      ctx.fillStyle = '#eafff3';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 25, Math.sin(a) * 20, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}
