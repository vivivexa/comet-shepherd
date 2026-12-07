// FAR ANCHOR outpost: a physical station across Thessa — habitat dome,
// beacon mast, a docked pod and a capture ring. Lit by the ORG garden
// feed its windows glow mint and it pays ×2; dark, the same outpost sits
// dim and labelled with the discovery that wakes it.
import { ANCHOR, COLORS } from './config.js';
import { anchorLit } from './routes.js';
import { anchorMultOf } from './chain.js';
import { drawPill, roundRectPath } from './draw-helpers.js';

export function renderAnchor(ctx, state) {
  const { x, y, radius } = ANCHOR;
  // Painted at 1.4× its capture circle: a physical outpost with a real
  // dome and pod, not a small icon across the planet.
  const VIS_SCALE = 1.4;
  const lit = anchorLit(state);
  const blink = lit ? 0.65 + 0.35 * Math.sin(state.time * 4.2) : 0.18;
  const hull = lit ? '#d8f4ff' : 'rgba(190,220,228,0.8)';
  const lampOn = lit && Math.sin(state.time * 3.1) > -0.4;
  const lampOn2 = lit && Math.sin(state.time * 3.1 + 2.2) > -0.4;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(VIS_SCALE, VIS_SCALE);

  // Capture ring: solid when lit, dashed and dim while dark.
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = lit ? 'rgba(10,44,40,0.85)' : 'rgba(10,26,30,0.7)';
  ctx.fill();
  ctx.strokeStyle = lit ? COLORS.mint : 'rgba(159,196,204,0.4)';
  ctx.lineWidth = lit ? 6 : 3;
  if (!lit) ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(0, 0, ANCHOR.captureRadius - 12, 0, Math.PI * 2);
  ctx.strokeStyle = lit ? 'rgba(159,232,201,0.55)' : 'rgba(159,196,204,0.22)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Truss struts tying the outpost core to the capture ring.
  ctx.strokeStyle = lit ? 'rgba(216,244,255,0.7)' : 'rgba(159,196,204,0.35)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 16); ctx.lineTo(-30, 26);
  ctx.moveTo(14, 16); ctx.lineTo(30, 26);
  ctx.moveTo(0, 18); ctx.lineTo(0, 34);
  ctx.stroke();

  // Habitat dome on a deck plate, windows lit when the garden feed runs.
  ctx.fillStyle = lit ? '#123a36' : '#0d2226';
  roundRectPath(ctx, -17, 12, 34, 7, 3);
  ctx.fill();
  ctx.strokeStyle = hull;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 13, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = lit ? '#1d5a4e' : '#122c30';
  ctx.fill();
  ctx.strokeStyle = hull;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  for (const wx of [-8, 0, 8]) {
    ctx.save();
    ctx.globalAlpha = lit ? 0.95 : 0.3;
    ctx.fillStyle = lit ? '#ffe9a8' : '#7d979e';
    ctx.beginPath();
    ctx.arc(wx, 6, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Docked pod clamped to the dome's right side, porthole facing out.
  ctx.save();
  ctx.translate(24, 2);
  ctx.rotate(0.5);
  ctx.fillStyle = lit ? '#2a6b5c' : '#162f33';
  roundRectPath(ctx, -5, -11, 10, 22, 5);
  ctx.fill();
  ctx.strokeStyle = hull;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = lit ? 0.95 : 0.3;
  ctx.fillStyle = lit ? COLORS.iceCyan : '#7d979e';
  ctx.beginPath();
  ctx.arc(0, -3, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Beacon mast with a blinking lamp, crossarm and a small dish.
  ctx.strokeStyle = hull;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, -26);
  ctx.moveTo(-13, -14);
  ctx.lineTo(13, -14);
  ctx.stroke();
  ctx.save();
  ctx.strokeStyle = hull;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-16, -8, 6, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.fillStyle = lit ? COLORS.mint : '#7d979e';
  ctx.beginPath();
  ctx.arc(0, -30, lit ? 7 : 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.16 + 0.1 * Math.sin(state.time * 4.2);
    ctx.fillStyle = COLORS.mint;
    ctx.beginPath();
    ctx.arc(0, -30, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Deck lamps blinking out of phase on the ring itself.
  for (const [lx, ly, on] of [[-26, -22, lampOn], [26, -22, lampOn2]]) {
    ctx.save();
    ctx.globalAlpha = lit ? (on ? 1 : 0.3) : 0.25;
    ctx.fillStyle = lit ? '#ffe9a8' : '#7d979e';
    ctx.beginPath();
    ctx.arc(lx, ly, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  if (state.anchorFlash > 0) {
    ctx.save();
    ctx.globalAlpha = state.anchorFlash * 0.75;
    ctx.strokeStyle = '#d9ffe9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, radius * VIS_SCALE + 16 * (1 - state.anchorFlash), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Under the end overlay only the outpost remains; its label steps aside.
  if (state.mode === 'won' || state.mode === 'lost') return;

  if (lit) {
    drawPill(ctx, x, y + radius * VIS_SCALE + 20, `FAR ANCHOR ×${anchorMultOf(state)}`, { bg: COLORS.mint, fg: '#06282e', fontPx: 15 });
  } else {
    drawPill(ctx, x, y + radius * VIS_SCALE + 20, 'ANCHOR DARK — ORG feed', {
      bg: 'rgba(8,20,24,0.92)',
      fg: '#ffb3a6',
      fontPx: 14,
      stroke: 'rgba(255,138,122,0.5)',
    });
  }
}
