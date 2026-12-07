// Comet fragments: icy shards with thick fading motion trails, spin and
// readable composition labels. A slung fragment's trail is drawn as
// tapering segments along its real path, so flight reads in a still;
// the dashed prediction arc stays separate in render-arcs.js.
import { FRAGMENT_TYPES } from './config.js';
import { fragmentLabel } from './fragments.js';
import { drawPill } from './draw-helpers.js';

function shardPath(ctx, f) {
  const n = 7;
  ctx.beginPath();
  for (let i = 0; i < n; i += 1) {
    const a = f.angle + (i / n) * Math.PI * 2;
    const wobble = 0.78 + 0.3 * Math.abs(Math.sin(f.shapeSeed + i * 1.7));
    const r = f.radius * wobble;
    const px = f.x + Math.cos(a) * r;
    const py = f.y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawMotionTrail(ctx, f) {
  const points = [...f.trail, { x: f.x, y: f.y }];
  if (points.length < 2) return;
  const speed = Math.hypot(f.vx, f.vy);
  const flying = f.mode === 'flying' || speed > 120;
  const info = FRAGMENT_TYPES[f.type];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Tapering segments: thin and faint at the tail, thick and bright at
  // the shard. Flying fragments burn a comet tail; drifting ones leave
  // only a whisper of a wake.
  for (let i = 1; i < points.length; i += 1) {
    const t = i / (points.length - 1);
    ctx.globalAlpha = (flying ? 0.16 : 0.06) + t * t * (flying ? 0.74 : 0.3);
    ctx.strokeStyle = info.tint;
    ctx.lineWidth = (flying ? 4 : 1.6) + t * (flying ? 14 : 3);
    ctx.beginPath();
    ctx.moveTo(points[i - 1].x, points[i - 1].y);
    ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  }
  if (flying) {
    // A bright core thread down the middle of the tail.
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const coreStart = Math.max(0, points.length - 7);
    ctx.moveTo(points[coreStart].x, points[coreStart].y);
    for (let i = coreStart + 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
    // Speed streaks flanking the shard along its velocity.
    if (speed > 30) {
      const ux = f.vx / speed;
      const uy = f.vy / speed;
      const px = -uy;
      const py = ux;
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = '#eef7f4';
      ctx.lineWidth = 2.6;
      for (const off of [-f.radius - 7, f.radius + 7]) {
        const sx = f.x - ux * (f.radius + 4) + px * off;
        const sy = f.y - uy * (f.radius + 4) + py * off;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - ux * 30, sy - uy * 30);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function renderFragments(ctx, state) {
  for (const f of state.fragments) {
    drawMotionTrail(ctx, f);

    const info = FRAGMENT_TYPES[f.type];
    shardPath(ctx, f);
    const grad = ctx.createRadialGradient(f.x - f.radius * 0.3, f.y - f.radius * 0.3, 2, f.x, f.y, f.radius * 1.2);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, info.tint);
    grad.addColorStop(1, info.deep);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Facet lines so the shard reads as ice, not a blob.
    ctx.save();
    ctx.strokeStyle = 'rgba(6,40,46,0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(f.x - f.radius * 0.5, f.y + f.radius * 0.3);
    ctx.lineTo(f.x, f.y - f.radius * 0.45);
    ctx.lineTo(f.x + f.radius * 0.55, f.y + f.radius * 0.25);
    ctx.stroke();
    ctx.restore();

  }
}

// Small dark name tags for drifting fragments — name and composition
// only, set quiet so the tug and the one priced pill own the frame. The
// held fragment's dual-price pill is drawn by the route panel module.
export function renderFragmentLabels(ctx, state) {
  for (const f of state.fragments) {
    if (f.mode === 'held') continue;
    const labelY = f.y - f.radius - 15;
    const info = FRAGMENT_TYPES[f.type];
    drawPill(ctx, f.x, labelY, fragmentLabel(state, f), {
      bg: 'rgba(7,18,22,0.82)',
      fg: f.scanned ? info.tint : '#9fc4cc',
      fontPx: 12,
      padX: 12,
    });
  }
}
