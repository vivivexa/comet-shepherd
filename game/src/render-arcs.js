// Predicted trajectory arcs: the live sling forecast to the chosen
// destination, a thin ghost arc to the other destination, and drift
// forecasts for fragments gravity is carrying. Dashes flow toward the
// destination and bright pulses ride the chosen arc, so the forecast
// reads as a path being travelled, not a static diagram line.
import { COLORS, SCAN, RELIC, VENT, SPIRE, WRECK } from './config.js';
import { predictSling } from './trajectory.js';
import { quoteSling } from './routes.js';
import { findFragment } from './state.js';

// Sites that ring back when a scan charts them, each in its own colour.
const SITE_ANSWERS = {
  relic: { x: RELIC.x, y: RELIC.y, radius: RELIC.radius, color: '#9fe8c9' },
  vent: { x: VENT.x, y: VENT.y, radius: VENT.radius, color: '#aee8ff' },
  spire: { x: SPIRE.x, y: SPIRE.y, radius: SPIRE.radius, color: '#ffd9a0' },
  wreck: { x: WRECK.x, y: WRECK.y, radius: WRECK.radius, color: '#b9f2c0' },
};

function drawDashedPath(ctx, points, color, width, alpha, dash = [9, 7], flowOffset = 0) {
  if (points.length < 2) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.lineDashOffset = flowOffset;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.stroke();
  ctx.setLineDash([]);
  const last = points[points.length - 1];
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Bright pulses travelling along a path toward its destination, plus a
// chevron at the arrival end pointing the way in.
function drawPathPulses(ctx, state, points, color) {
  if (points.length < 3) return;
  ctx.save();
  for (let k = 0; k < 3; k += 1) {
    const frac = (state.time * 0.22 + k / 3) % 1;
    const idx = Math.min(points.length - 1, Math.floor(frac * (points.length - 1)));
    const p = points[idx];
    ctx.globalAlpha = 0.35 + 0.5 * frac;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  const last = points[points.length - 1];
  const prev = points[Math.max(0, points.length - 4)];
  const a = Math.atan2(last.y - prev.y, last.x - prev.x);
  ctx.globalAlpha = 0.95;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(last.x - Math.cos(a - 0.55) * 13, last.y - Math.sin(a - 0.55) * 13);
  ctx.lineTo(last.x, last.y);
  ctx.lineTo(last.x - Math.cos(a + 0.55) * 13, last.y - Math.sin(a + 0.55) * 13);
  ctx.stroke();
  ctx.restore();
}

export function renderArcs(ctx, state) {
  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;

  // Only the grappled fragment draws forecast arcs — the chosen sling and
  // its ghost alternative. Drifting shards keep just their motion trails,
  // so the frame reads as a scene, not a diagram.
  if (!held) return;
  const quote = quoteSling(state, held);
  const chosen = quote.chosen;
  const other = quote.other;

  // Ghost arc first: the road not taken, solved for the other destination.
  if (!other.locked && other.pred) {
    drawDashedPath(ctx, other.pred.points, COLORS.iceCyan, 2.8, 0.65, [5, 8], -state.time * 18);
  }

  // Solid arc: the live aim, judged against the chosen destination. A
  // locked arc burns full amber with pulses riding it; the route panel
  // already names the destination, burn and payout, so no lock pill
  // floats over the tug.
  const pred = predictSling(state, held, state.grapple.aimAngle, state.grapple.charge, chosen.target);
  const locked = pred.hitAt > 0;
  const arcColor = locked ? COLORS.amber : '#e8b07a';
  drawDashedPath(ctx, pred.points, arcColor, 5, 1, [12, 6], -state.time * 42);
  drawPathPulses(ctx, state, pred.points, arcColor);
}

export function renderScanPulse(ctx, state) {
  const pulse = state.scan.pulse;
  if (!pulse) return;
  const t = Math.min(1, pulse.t / SCAN.pulseSeconds);
  // The range this pulse was fired with (DEEP ECHO sweeps wider).
  const range = pulse.radius ?? SCAN.radius;
  ctx.save();
  // The swept disc: everything inside the echo has been asked.
  const sweepR = range * t;
  const disc = ctx.createRadialGradient(pulse.x, pulse.y, 4, pulse.x, pulse.y, Math.max(6, sweepR));
  disc.addColorStop(0, 'rgba(174,232,255,0.16)');
  disc.addColorStop(0.8, 'rgba(174,232,255,0.07)');
  disc.addColorStop(1, 'rgba(174,232,255,0)');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(pulse.x, pulse.y, Math.max(6, sweepR), 0, Math.PI * 2);
  ctx.fill();
  // Full-range boundary, dashed, so the sweep's reach is explicit.
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = COLORS.iceCyan;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 9]);
  ctx.lineDashOffset = -state.time * 16;
  ctx.beginPath();
  ctx.arc(pulse.x, pulse.y, range, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Concentric echo rings racing outward from the tug: a thick white
  // shock front with a soft under-glow, trailing rings behind it.
  for (let i = 0; i < 5; i += 1) {
    const r = range * Math.max(0, t - i * 0.12);
    if (r <= 0) continue;
    if (i === 0) {
      ctx.globalAlpha = (1 - t * 0.5) * 0.3;
      ctx.strokeStyle = COLORS.iceCyan;
      ctx.lineWidth = 17;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = (1 - t * 0.5) * (1 - i * 0.16);
    ctx.strokeStyle = i === 0 ? '#ffffff' : COLORS.iceCyan;
    ctx.lineWidth = i === 0 ? 9 : 4.5;
    ctx.beginPath();
    ctx.arc(pulse.x, pulse.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Answered fragments ring back: double pulsing rings, burst spokes and
  // a ping line to the tug with a bright echo dot riding it home, so
  // the answer is unmistakable.
  for (const id of pulse.answered) {
    const f = findFragment(state, id);
    if (!f) continue;
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = COLORS.iceCyan;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 6]);
    ctx.lineDashOffset = -state.time * 30;
    ctx.beginPath();
    ctx.moveTo(pulse.x, pulse.y);
    ctx.lineTo(f.x, f.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const ride = (state.time * 1.5 + f.id * 0.23) % 1;
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pulse.x + (f.x - pulse.x) * ride, pulse.y + (f.y - pulse.y) * ride, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    const pulseR = f.radius + 12 + Math.sin(state.time * 8) * 3;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(f.x, f.y, pulseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = COLORS.iceCyan;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(f.x, f.y, pulseR + 11 + Math.sin(state.time * 8 + 1.4) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(f.x, f.y, pulseR + 22 + Math.sin(state.time * 8 + 2.8) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + state.time * 1.6;
      ctx.beginPath();
      ctx.moveTo(f.x + Math.cos(a) * (pulseR + 16), f.y + Math.sin(a) * (pulseR + 16));
      ctx.lineTo(f.x + Math.cos(a) * (pulseR + 28), f.y + Math.sin(a) * (pulseR + 28));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Charted sites ring back in their own colour when the pulse reaches
  // them: the relic in mint, the vent in ice cyan, the spire in ore
  // amber, the wreck in pod green — a ping line home and double rings,
  // so a new place on the map announces itself.
  const answering = [];
  if (pulse.relicAnswered) answering.push(SITE_ANSWERS.relic);
  for (const key of pulse.sitesAnswered || []) {
    if (SITE_ANSWERS[key]) answering.push(SITE_ANSWERS[key]);
  }
  for (const site of answering) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = site.color;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 6]);
    ctx.lineDashOffset = -state.time * 30;
    ctx.beginPath();
    ctx.moveTo(pulse.x, pulse.y);
    ctx.lineTo(site.x, site.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const ride = (state.time * 1.5 + site.x * 0.01) % 1;
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pulse.x + (site.x - pulse.x) * ride, pulse.y + (site.y - pulse.y) * ride, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    const pulseR = site.radius + 12 + Math.sin(state.time * 8) * 3;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(site.x, site.y, pulseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = site.color;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(site.x, site.y, pulseR + 11 + Math.sin(state.time * 8 + 1.4) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(site.x, site.y, pulseR + 22 + Math.sin(state.time * 8 + 2.8) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
