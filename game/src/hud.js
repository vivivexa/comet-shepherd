// HUD: big cargo/fuel numbers, NEXT objective, refit panel and overlays.
// The route pricing panels live in route-panel.js; the shepherd log and
// discovery-chain strip live in log-panel.js.
import { VIEW_W, VIEW_H, HUD_H, COLORS } from './config.js';
import { bankedCargo } from './state.js';
import { chartedCount, SITE_TOTAL } from './sites.js';
import { refitRows } from './refit.js';
import { quoteDockRefuel } from './routes.js';
import { discoverySummary } from './discoveries.js';
import { chainProgress, anchorMultOf } from './chain.js';
import { surveysDoneCount, explorationBonus, SURVEYS } from './survey.js';
import { sectorsDoneCount, SECTORS } from './sectors.js';
import { drawPanel, drawPill, drawText } from './draw-helpers.js';
import { renderRoutePricePanel, renderHeldFragmentPricePill } from './route-panel.js';
import { renderShepherdLog } from './log-panel.js';

export function renderHud(ctx, state) {
  ctx.fillStyle = '#08181d';
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = COLORS.amber;
  ctx.fillRect(0, HUD_H - 3, VIEW_W, 3);

  drawText(ctx, 'COMET SHEPHERD', 18, HUD_H / 2, { px: 25, weight: 800 });

  drawText(ctx, 'CARGO', 358, 15, { px: 12, color: '#9fc4cc', align: 'center' });
  drawText(ctx, `${state.cargo}/${state.cargoGoal}`, 358, 38, { px: 27, weight: 800, align: 'center' });

  const lowFuel = state.fuel < 22;
  drawText(ctx, 'FUEL', 446, 15, { px: 12, color: lowFuel ? COLORS.coral : '#9fc4cc', align: 'center' });
  drawText(ctx, `${Math.ceil(state.fuel)}`, 446, 38, { px: 27, weight: 800, align: 'center', color: lowFuel ? COLORS.coral : '#eef7f4' });

  drawText(ctx, 'FRAGMENTS', 534, 15, { px: 12, color: '#9fc4cc', align: 'center' });
  drawText(ctx, `${state.fragments.length}`, 534, 38, { px: 27, weight: 800, align: 'center' });

  // The charted map at a glance: eight named places, filling in as
  // scans and discoveries light them up.
  drawText(ctx, 'SITES', 622, 15, { px: 12, color: '#9fc4cc', align: 'center' });
  drawText(ctx, `${chartedCount(state)}/${SITE_TOTAL}`, 622, 38, { px: 27, weight: 800, align: 'center', color: COLORS.mint });

  drawText(ctx, 'WASD thrust · SPACE sling · E scan', VIEW_W - 16, HUD_H / 2, { px: 13, align: 'right', color: '#cfe8ec' });

  if (lowFuel && state.mode === 'play') {
    const rescue = state.depotSpent ? 'LOW FUEL — DOCK AT THE RING' : 'LOW FUEL — DEPOT: FREE FUEL';
    drawPill(ctx, 465, HUD_H + 20, rescue, { bg: '#5a1f18', fg: '#ffb3a6', fontPx: 14 });
  }

  // Under the end overlay the play HUD steps aside so the manifest reads clean.
  // The NEXT objective and the discovery chain now live inside the route
  // panel and the log header, so no pills float over the tug.
  if (state.mode === 'won' || state.mode === 'lost') return;
  renderRoutePricePanel(ctx, state);
  renderHeldFragmentPricePill(ctx, state);
  renderShepherdLog(ctx, state);
  if (state.banner) renderBanner(ctx, state);
  if (state.docked && state.mode === 'play') renderRefitPanel(ctx, state);
  renderPops(ctx, state);
}

function renderBanner(ctx, state) {
  const b = state.banner;
  const alpha = Math.min(1, b.ttl / 0.4);
  ctx.save();
  ctx.globalAlpha = alpha;
  // Shifted left of centre so the banner never sits under the route panel.
  // Set large: the banner is the headline of its moment — a scan answer,
  // a discovery, a relic charted. Long banners step further left so
  // their right edge stays clear of the panel.
  ctx.font = '700 23px system-ui, sans-serif';
  const pillW = ctx.measureText(b.text).width + 34;
  const cx = Math.max(pillW / 2 + 8, Math.min(318, 576 - pillW / 2));
  drawPill(ctx, cx, 130, b.text, { bg: '#aee8ff', fg: '#06282e', fontPx: 23, padX: 34 });
  ctx.restore();
}

function renderRefitPanel(ctx, state) {
  // Bottom centre, over Thessa's limb: the lower right belongs to the
  // far anchor now, and the log keeps the lower left.
  const x = 430; const y = 448; const w = 296; const h = 142;
  drawPanel(ctx, x, y, w, h, { stroke: COLORS.ringGold });
  drawText(ctx, `REFIT BAY — BANKED ${bankedCargo(state)}`, x + 14, y + 19, { px: 16, weight: 800, color: COLORS.ringGold });
  refitRows(state).forEach((row, i) => {
    const yy = y + 47 + i * 26;
    const color = row.affordable ? '#eef7f4' : '#7d979e';
    drawText(ctx, `[${row.key}] ${row.name} Lv${row.level}`, x + 14, yy, { px: 15, color });
    drawText(ctx, `${row.cost} · ${row.blurb}`, x + w - 14, yy, { px: 14, align: 'right', color });
  });
  const refuel = quoteDockRefuel(state);
  const refuelColor = refuel.canRefuel ? '#eef7f4' : '#7d979e';
  drawText(ctx, '[F] REFUEL', x + 14, y + 125, { px: 15, color: refuelColor });
  drawText(ctx, refuel.fuelGain > 0 ? `−${refuel.cost} cargo → fuel full` : 'FUEL FULL', x + w - 14, y + 125, { px: 14, align: 'right', color: refuelColor });
}

function renderPops(ctx, state) {
  // Pops ride on dark pills so bright text keeps contrast over the golden
  // ring, the planet limb and the starfield alike. Each pop carries an
  // expanding burst ring so the moment it announces — a scan answer, an
  // intake — visibly pops in a still frame.
  for (const p of state.pops) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.ttl);
    const burstR = (p.big ? 44 : 30) + Math.max(0, 1.6 - p.ttl) * (p.big ? 34 : 26);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.big ? 4.5 : 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, burstR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = p.big ? 3 : 2;
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(p.x + Math.cos(a) * (burstR + 3), p.y + Math.sin(a) * (burstR + 3));
      ctx.lineTo(p.x + Math.cos(a) * (burstR + (p.big ? 16 : 11)), p.y + Math.sin(a) * (burstR + (p.big ? 16 : 11)));
      ctx.stroke();
    }
    drawPill(ctx, p.x, p.y, p.text, {
      bg: 'rgba(7,18,22,0.94)',
      fg: p.color,
      fontPx: p.big ? 25 : 18,
      padX: p.big ? 30 : 22,
      stroke: 'rgba(238,247,244,0.35)',
    });
    ctx.restore();
  }
}

export function renderParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.ttl));
    // A short streak behind each particle along its velocity, so a burst
    // reads as motion even frozen in a screenshot.
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(1.4, p.r * 0.8);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x - (p.vx || 0) * 0.09, p.y - (p.vy || 0) * 0.09);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function renderTitle(ctx, state) {
  ctx.fillStyle = 'rgba(4,20,24,0.72)';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  drawText(ctx, 'COMET SHEPHERD', VIEW_W / 2, 196, { px: 52, weight: 800, align: 'center' });
  drawText(ctx, 'a space exploration game', VIEW_W / 2, 232, { px: 20, align: 'center', color: '#9fe8c9' });
  drawText(ctx, 'Sling comet fragments around THESSA into the HARVEST RING.', VIEW_W / 2, 278, { px: 18, align: 'center' });
  drawText(ctx, 'Climb the discovery ladder: COOLANT → PLATING → GARDEN FEED lights the FAR ANCHOR ×2,', VIEW_W / 2, 304, { px: 16, align: 'center', color: '#9fe8c9' });
  drawText(ctx, 'then the charted map pays: DEEP ECHO scan +80 · ANCHOR ×3 · FULL CHART harvest +10%.', VIEW_W / 2, 328, { px: 16, align: 'center', color: '#9fe8c9' });
  drawText(ctx, 'Chart 8 sites: depot refuels free · relic hides a cluster · vent boosts ICE · spire mines ORE · wreck holds an ORG pod.', VIEW_W / 2, 352, { px: 15, align: 'center', color: '#aee8ff' });
  drawText(ctx, 'Work survey contracts for bonus cargo · complete a sector (WEST / LIMB / EAST) for +4 more.', VIEW_W / 2, 376, { px: 15, align: 'center', color: '#9fe8c9' });
  drawText(ctx, 'WASD thrust · SPACE grapple + sling · mouse aims · E scan', VIEW_W / 2, 402, { px: 16, align: 'center', color: '#cfe8ec' });
  drawText(ctx, 'Dock at the ring: 1/2/3 refit · F refuel (−2 cargo → full fuel)', VIEW_W / 2, 426, { px: 16, align: 'center', color: '#cfe8ec' });
  drawPill(ctx, VIEW_W / 2, 460, 'PRESS ENTER TO FLY', { bg: COLORS.amber, fg: '#3a2205', fontPx: 18 });
}

export function renderEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(4,20,24,0.9)';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  const won = state.mode === 'won';
  drawText(ctx, won ? 'HARVEST COMPLETE' : 'OUT OF FUEL', VIEW_W / 2, 168, { px: 44, weight: 800, align: 'center', color: won ? COLORS.ringGold : COLORS.coral });
  drawText(ctx, won ? 'SHEPHERD-1 delivered the full comet manifest.' : 'SHEPHERD-1 drifts dark over THESSA.', VIEW_W / 2, 204, { px: 17, align: 'center' });

  const x = 300; const y = 222; const w = 360; const h = 262;
  drawPanel(ctx, x, y, w, h, { stroke: won ? COLORS.ringGold : COLORS.coral, bg: 'rgba(7,18,22,0.98)' });
  drawText(ctx, 'CARGO MANIFEST', x + w / 2, y + 26, { px: 18, weight: 800, align: 'center', color: COLORS.amber });
  const progress = chainProgress(state);
  const rows = [
    [`ICE  ×${state.manifestCount.ICE}`, `${state.manifest.ICE}`],
    [`ORE  ×${state.manifestCount.ORE}`, `${state.manifest.ORE}`],
    [`ORG  ×${state.manifestCount.ORG}`, `${state.manifest.ORG}`],
    ['SURVEY BONUS', `${explorationBonus(state)}`],
    [`ANCHOR ×${anchorMultOf(state)} DELIVERIES`, `${state.stats.anchorCaptures}`],
    ['SITES CHARTED', `${chartedCount(state)}/${SITE_TOTAL}`],
    ['SURVEYS DONE', `${surveysDoneCount(state)}/${SURVEYS.length}`],
    ['SECTORS', `${sectorsDoneCount(state)}/${SECTORS.length}`],
    ['CHAIN RUNGS', `${progress.done}/${progress.total}`],
    ['TOTAL DELIVERED', `${state.cargo}/${state.cargoGoal}`],
    ['FUEL LEFT', `${Math.ceil(state.fuel)}`],
    ['SLINGS FIRED', `${state.stats.slings}`],
  ];
  rows.forEach(([label, value], i) => {
    const yy = y + 52 + i * 17.5;
    drawText(ctx, label, x + 26, yy, { px: 14 });
    drawText(ctx, value, x + w - 26, yy, { px: 14, align: 'right', weight: 800 });
  });

  const found = discoverySummary(state);
  if (found.length) {
    drawText(ctx, `DISCOVERED: ${found.join(' · ')}`, VIEW_W / 2, y + h + 26, { px: 15, align: 'center', color: '#9fe8c9' });
  }
  drawPill(ctx, VIEW_W / 2, y + h + 62, 'PRESS R TO FLY AGAIN', { bg: COLORS.amber, fg: '#3a2205', fontPx: 17 });
}

export function renderPaused(ctx) {
  ctx.fillStyle = 'rgba(4,20,24,0.55)';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  drawPill(ctx, VIEW_W / 2, 300, 'PAUSED — PRESS P TO RESUME', { bg: COLORS.amber, fg: '#3a2205', fontPx: 18 });
}
