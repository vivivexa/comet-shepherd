// Route pricing at reading size: one panel, three big rows — the RING
// price, the ANCHOR price and the RETURN price home — so both
// destinations and the flight back to the dock are quoted together and
// the route decision reads two-way. The chosen destination carries the
// gold highlight and the largest type. The grappled fragment keeps its
// own dual-price pill in the play field.
import { COLORS, DOCK_REFUEL_COST } from './config.js';
import { findFragment } from './state.js';
import { chainUnlockLabel, anchorMultOf } from './chain.js';
import { priceReturnRoute, quoteSling, selectedFragment } from './routes.js';
import { drawPanel, drawPill, drawText, roundRectPath } from './draw-helpers.js';

const PANEL = { x: 584, y: 62, w: 362, h: 148 };

function destinationRow(ctx, state, fragment, quote, destQuote, rowY) {
  const chosen = quote.chosen.dest === destQuote.dest;
  if (destQuote.locked) {
    drawText(ctx, 'ANCHOR DARK — needs ORG feed', PANEL.x + 14, rowY, { px: 18, weight: 800, color: COLORS.coral });
    return;
  }
  if (chosen) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,217,122,0.18)';
    roundRectPath(ctx, PANEL.x + 8, rowY - 17, PANEL.w - 16, 34, 8);
    ctx.fill();
    ctx.restore();
  }
  const name = destQuote.dest === 'anchor' ? 'ANCHOR' : 'RING';
  const mult = destQuote.dest === 'anchor' && fragment.belt === 'far' ? ` ×${anchorMultOf(state)}` : '';
  const label = `${chosen ? '▸ ' : ''}${name} burn ${destQuote.burn} → +${destQuote.payout} cargo${mult}`;
  drawText(ctx, label, PANEL.x + 14, rowY, {
    px: chosen ? 20 : 18,
    weight: 800,
    color: chosen ? '#eef7f4' : '#cfe8ec',
  });
}

function returnRow(ctx, state, rowY) {
  const ret = priceReturnRoute(state);
  let label;
  let color;
  if (ret.docked) {
    label = state.fuel >= state.fuelMax
      ? 'DOCKED · FUEL FULL'
      : `DOCKED · refuel −${DOCK_REFUEL_COST} cargo → full`;
    color = COLORS.mint;
  } else if (ret.fuelOk) {
    label = `RETURN burn ${ret.burn} · FUEL OK · refuel −${DOCK_REFUEL_COST}`;
    color = COLORS.mint;
  } else {
    label = `RETURN burn ${ret.burn} · LOW — dock soon`;
    color = COLORS.coral;
  }
  drawText(ctx, label, PANEL.x + 14, rowY, { px: 17, weight: 800, color });
}

export function renderRoutePricePanel(ctx, state) {
  if (state.mode !== 'play') return;
  const fragment = selectedFragment(state);
  if (!fragment) return;
  const quote = quoteSling(state, fragment);
  const { x, y, w, h } = PANEL;
  drawPanel(ctx, x, y, w, h, { stroke: COLORS.mint });

  const beltTag = fragment.belt === 'far' ? ' · FAR' : '';
  drawText(ctx, `${fragment.name} ${fragment.type} ${fragment.purity}%${beltTag}`, x + 14, y + 19, { px: 16, weight: 800, color: COLORS.mint });
  drawText(ctx, `NEXT ${chainUnlockLabel(state)}`, x + w - 14, y + 19, { px: 16, weight: 800, align: 'right', color: COLORS.ringGold });

  destinationRow(ctx, state, fragment, quote, quote.ring, y + 56);
  destinationRow(ctx, state, fragment, quote, quote.anchor, y + 92);
  returnRow(ctx, state, y + 126);
}

// The one big pill in the play field: a grappled fragment quotes both of
// its route prices — burn and payout — at full size. It rides above the
// fragment, clear of the tug hull, the headlight cone and the route panel.
export function renderHeldFragmentPricePill(ctx, state) {
  if (state.mode !== 'play') return;
  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;
  if (!held) return;
  const quote = quoteSling(state, held);
  const anchorPrice = quote.anchor.locked
    ? 'ANCHOR DARK'
    : `ANCHOR ${quote.anchor.burn}→+${quote.anchor.payout}${held.belt === 'far' ? ` ×${anchorMultOf(state)}` : ''}`;
  const label = `${held.name} · RING ${quote.ring.burn}→+${quote.ring.payout} · ${anchorPrice}`;
  const cy = held.y - held.radius - 42;
  let cx = held.x - 40;
  // High in the frame the pill steps left so it never slides under the
  // route panel in the top-right corner.
  if (cy < PANEL.y + PANEL.h + 14) {
    ctx.save();
    ctx.font = '700 17px system-ui, sans-serif';
    const pillW = ctx.measureText(label).width + 26;
    ctx.restore();
    cx = Math.min(cx, PANEL.x - 8 - pillW / 2);
  }
  drawPill(ctx, cx, cy, label, {
    bg: '#aee8ff',
    fg: '#06282e',
    fontPx: 17,
    padX: 26,
  });
}
