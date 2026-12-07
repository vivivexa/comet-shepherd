// Small canvas drawing helpers: rounded pills, panels and measured text.
export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function drawPill(ctx, cx, cy, text, opts = {}) {
  const fontPx = opts.fontPx ?? 16;
  ctx.font = `700 ${fontPx}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + (opts.padX ?? 22);
  const h = fontPx + 14;
  const x = Math.max(6, Math.min(cx - w / 2, 960 - w - 6));
  const y = cy - h / 2;
  ctx.fillStyle = opts.bg ?? 'rgba(8,20,24,0.88)';
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fill();
  if (opts.stroke) { ctx.strokeStyle = opts.stroke; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.fillStyle = opts.fg ?? '#eef7f4';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, cy + 1);
  return { x, y, w, h };
}

export function drawPanel(ctx, x, y, w, h, opts = {}) {
  ctx.fillStyle = opts.bg ?? 'rgba(7,18,22,0.92)';
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = opts.stroke ?? '#ffb347';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawText(ctx, text, x, y, opts = {}) {
  ctx.font = `${opts.weight ?? 700} ${opts.px ?? 16}px system-ui, sans-serif`;
  ctx.fillStyle = opts.color ?? '#eef7f4';
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = opts.baseline ?? 'middle';
  ctx.fillText(text, x, y);
}
