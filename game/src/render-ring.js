// The harvest ring: a golden intake station — rotating outer segments,
// docking arms, marker lamps, cargo gauge and the intake flash that
// lights the whole torus when a fragment comes home.
import { RING, COLORS } from './config.js';
import { drawPill, drawText, roundRectPath } from './draw-helpers.js';

export function renderRing(ctx, state) {
  const { x, y } = RING;
  // Painted larger than its capture circle: a physical station with a
  // thick torus and long docking arms, not a thin target ring.
  const radius = RING.radius * 1.34;
  const pulse = 1 + Math.sin(state.time * 2.2) * 0.015;
  const flash = state.ringFlash;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);

  // Intake glow: the station mouth lights up while a capture lands.
  if (flash > 0) {
    ctx.save();
    ctx.globalAlpha = flash * 0.5;
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, radius + 34);
    glow.addColorStop(0, '#fff8dc');
    glow.addColorStop(0.55, 'rgba(255,217,122,0.55)');
    glow.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Rotating outer segment ring: chunky station modules turning against
  // the intake ticks so the station's spin is visible in a still.
  ctx.save();
  ctx.rotate(-state.time * 0.45);
  ctx.strokeStyle = 'rgba(255,217,122,0.55)';
  ctx.lineWidth = 11;
  for (let i = 0; i < 5; i += 1) {
    const a0 = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 19, a0, a0 + Math.PI * 0.28);
    ctx.stroke();
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10,44,48,0.85)';
  ctx.fill();
  ctx.strokeStyle = flash > 0 ? '#fff3c4' : COLORS.ringGold;
  ctx.lineWidth = 15 + flash * 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius - 24, 0, Math.PI * 2);
  ctx.strokeStyle = flash > 0 ? 'rgba(255,243,196,0.9)' : 'rgba(255,217,122,0.5)';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Docking arms reaching out from the torus, turning slowly the other
  // way, each ending in a clamp pad.
  ctx.save();
  ctx.rotate(state.time * 0.22);
  ctx.strokeStyle = COLORS.ringGold;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (const a of [0.5, 0.5 + Math.PI]) {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(radius - 4, 0);
    ctx.lineTo(radius + 24, 0);
    ctx.stroke();
    ctx.fillStyle = '#8a6a20';
    ctx.fillRect(radius + 20, -8, 12, 16);
    ctx.restore();
  }
  ctx.restore();

  // Rotating intake ticks.
  ctx.fillStyle = COLORS.ringGold;
  for (let i = 0; i < 8; i += 1) {
    const a = state.time * 0.7 + (i * Math.PI) / 4;
    ctx.save();
    ctx.rotate(a);
    ctx.fillRect(radius - 8, -4, 16, 8);
    ctx.restore();
  }

  // Marker lamps around the torus, blinking in sequence.
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const on = Math.sin(state.time * 4 + i * 1.7) > -0.2;
    ctx.save();
    ctx.globalAlpha = on ? 1 : 0.35;
    ctx.fillStyle = on ? '#fff8dc' : COLORS.ringGold;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius, Math.sin(a) * radius, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, 19 + flash * 5, 0, Math.PI * 2);
  ctx.fillStyle = flash > 0 ? '#fff8dc' : COLORS.iceCyan;
  ctx.fill();
  ctx.restore();

  if (flash > 0) {
    ctx.save();
    ctx.globalAlpha = flash * 0.85;
    ctx.strokeStyle = '#fff3c4';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y, radius + 18 * (1 - flash), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = flash * 0.45;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(x, y, radius + 34 * (1 - flash), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Under the end overlay only the torus remains; its labels step aside.
  if (state.mode === 'won' || state.mode === 'lost') return;

  // Cargo gauge tucked under the torus, clear of the anchor below. It
  // carries the station's name — the route panel owns the sky above
  // the torus, so the name rides with the gauge it belongs to.
  const gw = 168;
  const gx = x - gw / 2;
  const gy = y + radius + 12;
  ctx.fillStyle = 'rgba(7,18,22,0.9)';
  roundRectPath(ctx, gx - 8, gy - 20, gw + 16, 42, 10);
  ctx.fill();
  drawText(ctx, `HARVEST RING ${state.cargo}/${state.cargoGoal}`, x, gy - 10, { px: 14, weight: 800, align: 'center', color: COLORS.ringGold });
  ctx.fillStyle = '#12333a';
  roundRectPath(ctx, gx, gy + 1, gw, 10, 5);
  ctx.fill();
  ctx.fillStyle = COLORS.iceCyan;
  const fill = Math.max(0, Math.min(1, state.cargo / state.cargoGoal));
  if (fill > 0) {
    roundRectPath(ctx, gx, gy + 1, gw * fill, 10, 5);
    ctx.fill();
  }
}
