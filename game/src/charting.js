// Charting: how a dim silhouette becomes a named place on the map.
// A scan pulse charts every scannable site it touches; the ORG garden
// feed charts the anchor it lights. Each new place ticks the HUD
// counter up and re-checks the discovery ladder — a fuller map is
// what climbs its upper rungs.
import { pushLog, showBanner } from './state.js';
import { SITES, siteByKey, chartedCount } from './sites.js';
import { updateChainUnlocks, scanRangeOf } from './chain.js';
import { onSurveyEvent } from './survey.js';
import { checkSectors } from './sectors.js';
import { playTone } from './audio.js';

// A ring of sparks off a newly named place — the map answering back.
export function siteBurst(state, site, colors) {
  for (let i = 0; i < 22; i += 1) {
    const a = (i / 22) * Math.PI * 2;
    state.particles.push({
      x: site.x + Math.cos(a) * 24, y: site.y + Math.sin(a) * 24,
      vx: Math.cos(a) * 78, vy: Math.sin(a) * 78,
      ttl: 0.8, color: colors[i % colors.length], r: 2.5,
    });
  }
}

// Chart a site: the map gains a named place. The log records what the
// place pays, the banner headlines it, and the ladder re-checks its
// charting rungs. Silent charting (the anchor, lit by the ORG
// discovery) skips banner and log because that moment already has its
// own headline — but the ladder still climbs. Returns the rungs the
// charting unlocked, or null when the place was already charted.
export function chartSite(state, key, opts = {}) {
  if (state.charted[key]) return null;
  const site = siteByKey(key);
  if (!site) return null;
  state.charted[key] = true;
  state.stats.sitesCharted = chartedCount(state);
  siteBurst(state, site, ['#ffffff', '#9fe8c9', '#aee8ff']);
  if (!opts.silent) {
    pushLog(state, `${site.name} charted — ${site.effect}`);
    showBanner(state, `NEW SITE CHARTED — ${site.name}`, 3);
    playTone(587, 0.14, 'sine', 0.06);
    playTone(880, 0.18, 'sine', 0.05);
    playTone(1175, 0.22, 'sine', 0.04);
  }
  const unlocked = updateChainUnlocks(state);
  // Charting is also survey work: a contract counting this place
  // pays, and the sector this place completes pays after it — the
  // sector headline outranks the contract's when both land together.
  onSurveyEvent(state, `chart:${key}`, site.x, site.y);
  checkSectors(state);
  return unlocked;
}

// An echo scan charts every scannable site its pulse touches. The
// relic answers through revealRelic (its cluster is the headline);
// the vent, spire and wreck chart here. Returns the keys charted.
export function chartScannedSites(state) {
  const charted = [];
  const range = scanRangeOf(state);
  for (const site of SITES) {
    if (site.kind !== 'vent' && site.kind !== 'mine' && site.kind !== 'wreck') continue;
    if (state.charted[site.key]) continue;
    const d = Math.hypot(site.x - state.tug.x, site.y - state.tug.y);
    if (d <= range && chartSite(state, site.key)) charted.push(site.key);
  }
  return charted;
}
