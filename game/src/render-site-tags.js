import { DEPOT, RELIC, VENT, SPIRE, WRECK } from './config.js';
import { anchorMultOf } from './chain.js';
import { drawPill } from './draw-helpers.js';

// Small name tags at the frame's edge — site names, not billboards.
// Drawn after the tug so plume wash never eats the text.
export function renderSiteTags(ctx, state) {
  if (state.mode === 'won' || state.mode === 'lost') return;
  drawPill(ctx, DEPOT.x, DEPOT.y + 48, state.depotSpent ? 'DEPOT SPENT' : 'KESTREL DEPOT · FREE', {
    bg: state.depotSpent ? 'rgba(8,20,24,0.92)' : '#aee8ff',
    fg: state.depotSpent ? '#ffb3a6' : '#06282e',
    fontPx: 13,
    padX: 16,
    stroke: state.depotSpent ? 'rgba(255,138,122,0.5)' : undefined,
  });
  drawPill(ctx, RELIC.x, RELIC.y + 60, state.relicRevealed ? 'CHOIR RELIC · CHARTED' : 'CHOIR RELIC — unscanned', {
    bg: state.relicRevealed ? '#9fe8c9' : 'rgba(8,20,24,0.92)',
    fg: state.relicRevealed ? '#06282e' : '#9fc4cc',
    fontPx: 12,
    padX: 14,
    stroke: state.relicRevealed ? undefined : 'rgba(159,196,204,0.4)',
  });
  // The far-belt lane keeps a small road sign at its right end, clear
  // of the log panel below; its multiplier follows the ladder live.
  drawPill(ctx, 335, 424, `FAR BELT ×${anchorMultOf(state)}`, {
    bg: 'rgba(8,20,24,0.88)',
    fg: '#9fe8c9',
    fontPx: 12,
    padX: 14,
    stroke: 'rgba(159,232,201,0.4)',
  });
  drawPill(ctx, VENT.x, VENT.y + 50, state.charted.vent ? 'ICE VENT · +ICE NEAR' : 'ICE VENT — unscanned', {
    bg: state.charted.vent ? '#aee8ff' : 'rgba(8,20,24,0.92)',
    fg: state.charted.vent ? '#06282e' : '#9fc4cc',
    fontPx: 12,
    padX: 14,
    stroke: state.charted.vent ? undefined : 'rgba(159,196,204,0.4)',
  });
  const spireReady = state.charted.spire && state.spireCooldown <= 0;
  // The spire tag sits low-left of the tower, clear of the anchor's
  // own pill on the right.
  drawPill(ctx, SPIRE.x - 25, SPIRE.y + 60, !state.charted.spire ? 'ORE SPIRE — unscanned' : spireReady ? 'ORE SPIRE · +ORE' : 'ORE SPIRE · COOLING', {
    bg: spireReady ? '#ffd9a0' : 'rgba(8,20,24,0.92)',
    fg: spireReady ? '#3a2205' : state.charted.spire ? '#ffd9a0' : '#9fc4cc',
    fontPx: 12,
    padX: 14,
    stroke: spireReady ? undefined : 'rgba(159,196,204,0.4)',
  });
  drawPill(ctx, WRECK.x, WRECK.y + 42, state.wreckSalvaged ? 'DRIFT WRECK · SALVAGED' : state.charted.wreck ? 'DRIFT WRECK · ORG POD' : 'DRIFT WRECK — unscanned', {
    bg: state.charted.wreck && !state.wreckSalvaged ? '#b9f2c0' : 'rgba(8,20,24,0.92)',
    fg: state.charted.wreck && !state.wreckSalvaged ? '#06282e' : '#9fc4cc',
    fontPx: 12,
    padX: 14,
    stroke: state.charted.wreck && !state.wreckSalvaged ? undefined : 'rgba(159,196,204,0.4)',
  });
}
