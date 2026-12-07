import { VENT, COLORS } from './config.js';

// ICE VENT: a cluster of ice crystals on a dark rock base, breathing
// a plume of cold vapour. Charted, the crystals glow cyan and the
// plume rises thick — the visible promise of the purity boost.
export function renderVent(ctx, state) {
  const { x, y } = VENT;
  const lit = state.charted.vent;

  ctx.save();
  ctx.translate(x, y);

  // Plume: soft puffs rising and swelling, denser once charted.
  const puffs = lit ? 7 : 3;
  for (let i = 0; i < puffs; i += 1) {
    const rise = ((state.time * 14 + i * 13) % 52);
    const sway = Math.sin(state.time * 1.8 + i * 1.7) * 5;
    ctx.save();
    ctx.globalAlpha = (lit ? 0.30 : 0.13) * (1 - rise / 60);
    ctx.fillStyle = '#d8f4ff';
    ctx.beginPath();
    ctx.arc(sway, -8 - rise, 6 + rise * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Bonus halo: the plume's reach, faint and breathing once charted.
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.16 + 0.07 * Math.sin(state.time * 2.4);
    ctx.strokeStyle = COLORS.iceCyan;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 9]);
    ctx.lineDashOffset = -state.time * 12;
    ctx.beginPath();
    ctx.arc(0, 0, VENT.bonusRadius * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Rock base the crystals grow from.
  ctx.fillStyle = lit ? '#12333a' : '#0c2228';
  ctx.strokeStyle = lit ? '#5fb6d9' : 'rgba(159,196,204,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, 16); ctx.lineTo(-14, 6); ctx.lineTo(8, 4); ctx.lineTo(28, 12); ctx.lineTo(32, 18); ctx.lineTo(-30, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crystals: three shards leaning out of the vent mouth.
  const shards = [[-13, 8, -0.35, 26], [0, 6, 0.05, 34], [13, 9, 0.4, 22]];
  for (const [sx, sy, lean, h] of shards) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(lean);
    ctx.beginPath();
    ctx.moveTo(-6, 0); ctx.lineTo(0, -h); ctx.lineTo(6, 0); ctx.lineTo(2, 4); ctx.lineTo(-2, 4);
    ctx.closePath();
    ctx.fillStyle = lit ? COLORS.iceCyan : 'rgba(120,160,170,0.55)';
    ctx.globalAlpha = lit ? 0.92 : 0.6;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = lit ? '#eaf9ff' : 'rgba(200,225,232,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.5 + 0.3 * Math.sin(state.time * 3.2);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -30, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
