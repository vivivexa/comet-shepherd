// The discovery ladder as a picture: six rungs on a rising track.
// Earned rungs glow mint with a check, the active rung pulses amber
// with an arrow, and locked rungs wait dim with their step number —
// the chain's cause and effect readable before any label is read.
// A freshly earned rung flashes an expanding ring so the moment it
// lands is visible in a still frame.
import { COLORS } from './config.js';
import { chainSteps } from './chain.js';
import { drawText } from './draw-helpers.js';

export function renderChainLadder(ctx, state, x, y, w) {
  const steps = chainSteps(state);
  const n = steps.length;
  const slot = w / n;
  const cy = y + 16;
  const centers = steps.map((_, i) => x + slot * (i + 0.5));

  // The track: lit mint as far as the ladder has been climbed, then a
  // dim dashed road to the rungs still waiting.
  for (let i = 0; i < n - 1; i += 1) {
    const travelled = steps[i].status === 'done';
    ctx.save();
    ctx.strokeStyle = travelled ? COLORS.mint : 'rgba(159,196,204,0.35)';
    ctx.lineWidth = travelled ? 3.4 : 2;
    if (!travelled) ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(centers[i] + 14, cy);
    ctx.lineTo(centers[i + 1] - 14, cy);
    ctx.stroke();
    ctx.setLineDash([]);
    // Arrowhead: the chain only climbs one way.
    ctx.fillStyle = travelled ? COLORS.mint : 'rgba(159,196,204,0.4)';
    const ax = centers[i + 1] - 15;
    ctx.beginPath();
    ctx.moveTo(ax, cy - 4);
    ctx.lineTo(ax + 6, cy);
    ctx.lineTo(ax, cy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  steps.forEach((step, i) => {
    const cx = centers[i];
    const flash = state.chainFlash && state.chainFlash.key === step.key;
    ctx.save();
    if (step.status === 'next') {
      // The active rung breathes: an amber halo swelling and fading.
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 3.4);
      ctx.globalAlpha = 0.16 + 0.16 * pulse;
      ctx.fillStyle = COLORS.amber;
      ctx.beginPath();
      ctx.arc(cx, cy, 19 + pulse * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (flash) {
      const p = 1 - Math.max(0, state.chainFlash.ttl) / 2.4;
      ctx.globalAlpha = 0.85 * (1 - p);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 14 + p * 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // Node disc.
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    if (step.status === 'done') {
      ctx.fillStyle = COLORS.mint;
      ctx.fill();
      ctx.strokeStyle = '#d9ffe9';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (step.status === 'next') {
      ctx.fillStyle = '#3a2a08';
      ctx.fill();
      ctx.strokeStyle = COLORS.amber;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(10,32,38,0.9)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(159,196,204,0.4)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    // Glyph: check earned, arrow active, number waiting.
    const glyph = step.status === 'done' ? '✓' : step.status === 'next' ? '▸' : `${i + 1}`;
    drawText(ctx, glyph, cx, cy + 0.5, {
      px: step.status === 'locked' ? 12 : 15,
      weight: 800,
      align: 'center',
      color: step.status === 'done' ? '#06282e' : step.status === 'next' ? COLORS.amber : 'rgba(159,196,204,0.65)',
    });
    // Name under the node; charting rungs carry their price beneath.
    drawText(ctx, step.label, cx, cy + 24, {
      px: 10,
      weight: 800,
      align: 'center',
      color: step.status === 'done' ? COLORS.mint : step.status === 'next' ? '#ffd9a0' : 'rgba(159,196,204,0.6)',
    });
    if (step.req) {
      drawText(ctx, step.req, cx, cy + 35, {
        px: 8.5,
        weight: 700,
        align: 'center',
        color: step.status === 'done' ? 'rgba(159,232,201,0.75)' : 'rgba(159,196,204,0.5)',
      });
    }
    ctx.restore();
  });
}
