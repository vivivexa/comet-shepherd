// The shepherd log: the running record of deliveries, headed by the
// discovery ladder — six rungs from COOLANT to FULL CHART, the active
// rung's price on the NEXT line — then the survey chip strip (last
// contract earned, contract in hand, next waiting) and the log's
// last two entries beneath. Ladder, contracts, sectors and story
// share one panel: the whole exploration state at a glance.
import { VIEW_H, COLORS } from './config.js';
import { chainProgress, nextUnlockLine } from './chain.js';
import { sectorsDoneCount, SECTORS } from './sectors.js';
import { renderChainLadder } from './render-chain.js';
import { renderSurveyChips } from './render-survey.js';
import { drawPanel, drawText } from './draw-helpers.js';

export function renderShepherdLog(ctx, state) {
  const x = 14; const y = VIEW_H - 162; const w = 364; const h = 148;
  drawPanel(ctx, x, y, w, h, { stroke: COLORS.amber });
  const progress = chainProgress(state);
  drawText(ctx, 'SHEPHERD LOG', x + 14, y + 15, { px: 15, weight: 800, color: COLORS.amber });
  drawText(ctx, `SECTORS ${sectorsDoneCount(state)}/${SECTORS.length}`, x + w - 102, y + 15, { px: 13, weight: 800, align: 'right', color: COLORS.mint });
  drawText(ctx, `CHAIN ${progress.done}/${progress.total}`, x + w - 14, y + 15, { px: 14, weight: 800, align: 'right', color: COLORS.mint });
  renderChainLadder(ctx, state, x + 12, y + 24, w - 24);
  drawText(ctx, nextUnlockLine(state), x + 14, y + 84, { px: 12.5, weight: 800, color: COLORS.ringGold });
  renderSurveyChips(ctx, state, x + 12, y + 103, w - 24);
  const lines = state.log.slice(-2);
  lines.forEach((line, i) => {
    drawText(ctx, line, x + 14, y + 124 + i * 16, { px: 13, weight: 600 });
  });
}
