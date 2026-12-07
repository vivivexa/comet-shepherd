// SHEPHERD-1 as the hero of the frame: the largest silhouette on
// screen. A chunky amber tug with cargo pods and a glass canopy —
// readable as a vehicle in a 320px thumbnail before any label is
// read. The hull grows while grappling or staged so the working
// moment is the picture; physics radius is untouched. Motion
// paint lives in render-tug-fx.js, working light in
// render-tug-beam.js.
import { COLORS } from './config.js';
import { findFragment } from './state.js';
import { drawPill } from './draw-helpers.js';
import { hullPath, drawGhosts, drawDriftStreaks, drawPlume } from './render-tug-fx.js';
import { drawHeadlight, drawBeam } from './render-tug-beam.js';

function tugScale(state, held) {
  if (state.staging) return 4.6;
  return held ? 4.25 : 3.3;
}

export function renderTug(ctx, state) {
  const tug = state.tug;
  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;
  const scale = tugScale(state, held);
  const speed = Math.hypot(tug.vx, tug.vy);
  const thrusting = tug.thrusting || state.staging === 'cover' || state.staging === 'scan';
  const dirX = speed > 25 ? tug.vx / speed : Math.cos(tug.angle);
  const dirY = speed > 25 ? tug.vy / speed : Math.sin(tug.angle);

  let bank = 0;
  if (speed > 25) {
    let diff = Math.atan2(tug.vy, tug.vx) - tug.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    bank = Math.max(-0.55, Math.min(0.55, diff)) * 0.5;
  }

  // Nose point in world space (hull nose at local x=27, banked with hull).
  const facing = tug.angle + bank;
  const nose = {
    x: tug.x + Math.cos(facing) * 27 * scale,
    y: tug.y + Math.sin(facing) * 27 * scale,
    fx: Math.cos(facing),
    fy: Math.sin(facing),
  };

  drawGhosts(ctx, tug, scale, bank);
  drawDriftStreaks(ctx, state, tug, scale, dirX, dirY);
  if (thrusting) drawPlume(ctx, state, tug, scale, dirX, dirY);
  drawHeadlight(ctx, state, tug, nose, held);
  if (held) drawBeam(ctx, state, nose, held);

  ctx.save();
  ctx.translate(tug.x, tug.y);
  ctx.rotate(tug.angle + bank);
  ctx.scale(scale, scale);

  // Engine bells across the squared tail.
  ctx.fillStyle = '#4a2c08';
  for (const ey of [-7, 0, 7]) ctx.fillRect(-28, ey - 2.4, 5, 4.8);

  // Cargo pods slung under the hull flanks.
  ctx.fillStyle = '#c47a1e';
  ctx.strokeStyle = '#7a4a0e';
  ctx.lineWidth = 1.4;
  for (const py of [-15.5, 11.5]) {
    ctx.beginPath();
    ctx.rect(-14, py, 24, 4.6);
    ctx.fill();
    ctx.stroke();
  }

  // Hull with a shaded belly and a lit top deck.
  hullPath(ctx);
  ctx.fillStyle = COLORS.amber;
  ctx.fill();
  ctx.strokeStyle = '#8a5410';
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ctx.save();
  hullPath(ctx);
  ctx.clip();
  ctx.fillStyle = 'rgba(138,84,16,0.55)';
  ctx.fillRect(-25, 4, 52, 9);
  ctx.fillStyle = 'rgba(255,248,220,0.55)';
  ctx.fillRect(-18, -13, 38, 3.6);
  // Panel seams, not a slash: two thin dark lines along the hull.
  ctx.fillStyle = 'rgba(90,50,10,0.5)';
  ctx.fillRect(-19, -1.4, 36, 1.3);
  ctx.fillRect(-19, 2.2, 36, 1.3);
  ctx.restore();

  // Tail fin so the silhouette reads vehicle-first, not blob-first.
  ctx.fillStyle = '#d98a2b';
  ctx.beginPath();
  ctx.moveTo(-20, -9);
  ctx.lineTo(-27, -17);
  ctx.lineTo(-12, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a5410';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Glass canopy dome with a hard glint — a cockpit, not an eye.
  ctx.fillStyle = '#0b2b33';
  ctx.beginPath();
  ctx.arc(10, -1.5, 5.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#eef7f4';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = COLORS.iceCyan;
  ctx.beginPath();
  ctx.arc(11.8, -3.2, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(12.6, -4, 0.9, 0, Math.PI * 2);
  ctx.fill();
  // Canopy frame mullion so the dome reads as glass, not an eye.
  ctx.strokeStyle = 'rgba(238,247,244,0.55)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(10, -7);
  ctx.lineTo(10, 4);
  ctx.stroke();

  // Short grapple claw arms hugging the nose.
  ctx.strokeStyle = '#cfe8ec';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, -3); ctx.lineTo(32, -5);
  ctx.moveTo(26, 3); ctx.lineTo(32, 5);
  ctx.stroke();
  ctx.restore();

  // Compact name tag tucked under the hull — the ship, not the text, is
  // the hero. Steps aside near the ring's cargo gauge.
  if (state.mode !== 'won' && state.mode !== 'lost') {
    let cx = tug.x - 6;
    let cy = tug.y + 13 * scale + 24;
    if (cx > 620 && cy > 350 && cy < 450) { cx = tug.x - 96; cy = tug.y + 44; }
    // Low over the refit bay (docked at the ring) the tag rides above
    // the hull instead of landing on the panel.
    if (cy > 445 && cx > 360) cy = tug.y - 13 * scale - 22;
    cy = Math.max(76, Math.min(cy, 570));
    drawPill(ctx, cx, cy, 'SHEPHERD-1', { bg: COLORS.amber, fg: '#3a2205', fontPx: 13, padX: 16 });
  }
}
