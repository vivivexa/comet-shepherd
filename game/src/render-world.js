// The space around Thessa: deep-teal sky, twinkling starfield and thin
// gravity rings hugging the limb. Ice motes and service drones live in
// ambient.js; the planet itself is painted by render-thessa.js.
import { VIEW_W, VIEW_H, HUD_H, COLORS } from './config.js';
import { renderThessa, VIS } from './render-thessa.js';
import { renderIceMotes } from './ambient.js';

export function renderWorld(ctx, state) {
  const grad = ctx.createLinearGradient(0, HUD_H, 0, VIEW_H);
  grad.addColorStop(0, '#07303a');
  grad.addColorStop(0.55, COLORS.deepTeal);
  grad.addColorStop(1, '#042026');
  ctx.fillStyle = grad;
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);

  for (const s of state.stars) {
    const tw = 0.55 + 0.45 * Math.sin(state.time * 1.4 + s.tw);
    ctx.globalAlpha = 0.35 + 0.5 * tw;
    ctx.fillStyle = '#dff6ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  renderIceMotes(ctx, state);
  renderGravityRings(ctx, state);
  renderThessa(ctx, state);
}

// Thin, quiet field lines hugging the limb — present, never loud.
function renderGravityRings(ctx, state) {
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    const r = VIS.radius + 22 + i * 34 + Math.sin(state.time * 0.8 + i) * 2;
    ctx.strokeStyle = `rgba(159,232,201,${0.24 - i * 0.05})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([11, 14]);
    ctx.lineDashOffset = -state.time * (8 + i * 3);
    ctx.beginPath();
    ctx.arc(VIS.x, VIS.y, r, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

