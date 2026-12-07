// Thessa, the planet the game happens over: a huge limb sweeping
// diagonally across the lower half of the frame, with a readable
// surface — storm vortex, polar cap, shadowed cloud bands, dark ocean
// shelves — under a thick atmospheric glow. Physics constants are
// untouched; only the painted planet is larger than its gravity circle.
// Starfield, ice motes and gravity rings live in render-world.js.
import { drawText } from './draw-helpers.js';

// Painted planet: centre low and right so the limb climbs diagonally
// from the lower-left toward the harvest ring. render-world.js reads
// the same centre for its gravity rings.
export const VIS = { x: 700, y: 880, radius: 600 };

export function renderThessa(ctx, state) {
  const { x, y, radius } = VIS;

  // Thick atmospheric glow stacked past the limb.
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, radius * 0.72, x, y, radius * 1.16);
  glow.addColorStop(0, 'rgba(159,232,201,0)');
  glow.addColorStop(0.8, 'rgba(159,232,201,0.2)');
  glow.addColorStop(1, 'rgba(159,232,201,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.16, Math.PI, Math.PI * 2);
  ctx.fill();
  for (const [off, w, a] of [[26, 34, 0.1], [12, 18, 0.2], [4, 7, 0.32]]) {
    ctx.strokeStyle = `rgba(159,232,201,${a})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(x, y, radius + off, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();

  const body = ctx.createRadialGradient(x - 240, y - radius + 60, 60, x, y, radius * 1.12);
  body.addColorStop(0, '#d9fbec');
  body.addColorStop(0.32, '#63cda9');
  body.addColorStop(0.68, '#1d7a6b');
  body.addColorStop(1, '#08332f');
  ctx.fillStyle = body;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

  // Dark ocean shelves: broad deep-water shapes under the cloud deck.
  ctx.fillStyle = 'rgba(5,52,50,0.55)';
  for (const [ox, oy, w, h, rot] of [[-260, 190, 300, 58, -0.08], [40, 250, 340, 66, -0.05], [-120, 320, 420, 74, -0.03], [-40, 150, 240, 40, -0.06]]) {
    ctx.beginPath();
    ctx.ellipse(x + ox + Math.sin(state.time * 0.05) * 5, y - radius + oy, w, h, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shadowed cloud bands with altitude: a dark under-shadow dropped
  // below each bright deck so the weather has thickness. Bands stay
  // slim and broken so the surface reads as weather, not lanes.
  const bands = [
    [-260, 92, 170, 13], [40, 112, 150, 12], [-120, 146, 200, 14],
    [170, 160, 140, 12], [-320, 196, 160, 13], [90, 214, 190, 13],
    [-180, 258, 200, 14], [60, 298, 170, 13], [-280, 326, 160, 12],
  ];
  bands.forEach(([ox, oy, w, h], i) => {
    const drift = Math.sin(state.time * 0.11 + i * 1.7) * 16;
    const cx = x + ox + drift;
    const cy = y - radius + oy;
    ctx.fillStyle = 'rgba(3,34,32,0.3)';
    ctx.beginPath();
    ctx.ellipse(cx + 6, cy + 7, w, h, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 ? 'rgba(238,255,248,0.34)' : 'rgba(238,255,248,0.46)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w, h, -0.05, 0, Math.PI * 2);
    ctx.fill();
    // A brighter puff riding each band so the deck breaks into clouds.
    ctx.fillStyle = 'rgba(242,255,252,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.3, cy - 3, w * 0.32, h * 0.9, -0.05, 0, Math.PI * 2);
    ctx.fill();
  });

  renderStormVortex(ctx, state, x - 125, y - radius + 175);

  // Polar cap hugging the high limb.
  ctx.fillStyle = 'rgba(242,255,252,0.94)';
  ctx.beginPath();
  ctx.ellipse(x - 80, y - radius + 25, 150, 24, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,240,232,0.55)';
  ctx.beginPath();
  ctx.ellipse(x - 120, y - radius + 40, 110, 15, -0.04, 0, Math.PI * 2);
  ctx.fill();

  // Terminator: night eats the lower-right surface through a long
  // twilight band, so the lit limb stays the bright edge of the world.
  const night = ctx.createLinearGradient(x - 340, y - radius, x + radius * 0.7, y + 60);
  night.addColorStop(0, 'rgba(2,16,20,0)');
  night.addColorStop(0.5, 'rgba(2,16,20,0.1)');
  night.addColorStop(0.72, 'rgba(2,16,20,0.34)');
  night.addColorStop(0.9, 'rgba(2,16,20,0.62)');
  night.addColorStop(1, 'rgba(2,16,20,0.85)');
  ctx.fillStyle = night;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();

  // Bright limb line: the edge of the world at thumbnail size.
  ctx.save();
  ctx.strokeStyle = 'rgba(222,255,240,0.95)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, radius, Math.PI * 1.03, Math.PI * 1.97);
  ctx.stroke();
  ctx.restore();

  // The world's name painted on its surface, not floating in a pill —
  // set on the open limb right of the vent, clear of the log panel.
  if (state.mode !== 'won' && state.mode !== 'lost') {
    ctx.save();
    ctx.shadowColor = 'rgba(3,30,28,0.8)';
    ctx.shadowBlur = 6;
    drawText(ctx, 'T H E S S A', 575, 505, { px: 27, weight: 800, align: 'center', color: 'rgba(222,255,240,0.92)' });
    drawText(ctx, 'GRAVITY WELL', 575, 527, { px: 12, weight: 700, align: 'center', color: 'rgba(190,240,220,0.8)' });
    ctx.restore();
  }
}

// A big slow storm: three spiral arms winding into a bright eye, turning
// with time so the weather reads alive in a still frame.
function renderStormVortex(ctx, state, cx, cy) {
  // Soft shadow spiral first, offset down-right, so the storm has depth.
  ctx.save();
  ctx.translate(cx + 7, cy + 9);
  ctx.rotate(state.time * 0.1);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(3,34,32,0.28)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  for (let i = 0; i <= 30; i += 1) {
    const t = i / 30;
    const a = t * Math.PI * 2.1;
    const r = 6 + t * 62;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r * 0.6;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.time * 0.1);
  ctx.lineCap = 'round';
  for (let arm = 0; arm < 3; arm += 1) {
    ctx.strokeStyle = arm === 0 ? 'rgba(242,255,252,0.68)' : 'rgba(238,255,248,0.4)';
    ctx.lineWidth = 7 - arm * 2;
    ctx.beginPath();
    const phase = (arm / 3) * Math.PI * 2;
    for (let i = 0; i <= 30; i += 1) {
      const t = i / 30;
      const a = phase + t * Math.PI * 2.1;
      const r = 6 + t * 62;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.6;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(242,255,252,0.92)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
