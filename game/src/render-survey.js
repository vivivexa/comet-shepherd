// The exploration layers as pictures: the survey chip strip inside
// the shepherd log — last contract earned, contract in hand with its
// progress, next contract waiting — and the three sector names laid
// dim across the map with their charting progress, flashing mint
// when a sector completes. Both read at a glance in a still frame:
// what exploration paid, what it asks for next, and how much of the
// map still waits.
import { COLORS } from './config.js';
import { surveyChips, surveyProgressOf } from './survey.js';
import { sectorProgress } from './sectors.js';
import { drawText, roundRectPath } from './draw-helpers.js';

function chipText(state, chip) {
  const s = chip.survey;
  if (chip.status === 'done') return `✓ ${s.chip} +${s.bonus}`;
  if (chip.status === 'active') {
    const prog = s.need > 1 ? ` ${surveyProgressOf(state, s.key)}/${s.need}` : '';
    return `▸ ${s.chip}${prog} +${s.bonus}`;
  }
  return `${s.chip} +${s.bonus}`;
}

export function renderSurveyChips(ctx, state, x, y, w) {
  drawText(ctx, 'SURVEY', x, y, { px: 11, weight: 800, color: COLORS.mint });
  const chips = surveyChips(state);
  const gap = 7;
  const chipW = (w - 46 - gap * (chips.length - 1)) / chips.length;
  chips.forEach((chip, i) => {
    const cx = x + 46 + i * (chipW + gap);
    const flash = state.surveyFlash && state.surveyFlash.key === chip.survey.key;
    ctx.save();
    if (chip.status === 'active') {
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 3.4);
      ctx.globalAlpha = 0.12 + 0.14 * pulse;
      ctx.fillStyle = COLORS.amber;
      roundRectPath(ctx, cx - 3, y - 13, chipW + 6, 26, 13);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (flash) {
      const p = 1 - Math.max(0, state.surveyFlash.ttl) / 2.4;
      ctx.globalAlpha = 0.85 * (1 - p);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      roundRectPath(ctx, cx - 3 - p * 8, y - 13 - p * 6, chipW + 6 + p * 16, 26 + p * 12, 13);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    roundRectPath(ctx, cx, y - 10, chipW, 20, 10);
    if (chip.status === 'done') {
      ctx.fillStyle = COLORS.mint;
      ctx.fill();
      ctx.strokeStyle = '#d9ffe9';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (chip.status === 'active') {
      ctx.fillStyle = '#3a2a08';
      ctx.fill();
      ctx.strokeStyle = COLORS.amber;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(10,32,38,0.9)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(159,196,204,0.4)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    drawText(ctx, chipText(state, chip), cx + chipW / 2, y + 0.5, {
      px: 10.5,
      weight: 800,
      align: 'center',
      color: chip.status === 'done' ? '#06282e' : chip.status === 'active' ? '#ffd9a0' : 'rgba(159,196,204,0.65)',
    });
    ctx.restore();
  });
}

// Sector names on the map itself, dim until surveyed: the region's
// name and how many of its places stand charted. A completed sector
// turns mint and flashes an expanding ring the moment it lands.
export function renderSectorLabels(ctx, state) {
  for (const sector of sectorProgress(state)) {
    const flash = state.sectorFlash && state.sectorFlash.key === sector.key;
    ctx.save();
    if (flash) {
      const p = 1 - Math.max(0, state.sectorFlash.ttl) / 2.4;
      ctx.globalAlpha = 0.8 * (1 - p);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sector.labelX, sector.labelY, 16 + p * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.shadowColor = 'rgba(4,20,24,0.85)';
    ctx.shadowBlur = 5;
    drawText(ctx, `${sector.name} ${sector.charted}/${sector.total}`, sector.labelX, sector.labelY, {
      px: 11.5,
      weight: 800,
      align: 'center',
      color: sector.done ? 'rgba(159,232,201,0.92)' : 'rgba(207,232,236,0.5)',
    });
    ctx.restore();
  }
}
