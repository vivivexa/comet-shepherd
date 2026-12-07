// The exploration sites of the arena: eight named places the shepherd
// charts and works. The harvest ring and far anchor are priced
// destinations (routes.js); the far-belt lane is the rich drift the
// anchor pays double for; and five field sites the tug visits directly:
// KESTREL DEPOT (one free refuel), the CHOIR RELIC (a scan charts its
// rich cluster), the ICE VENT (grappled ICE gains purity in its plume),
// the ORE SPIRE (hold station to mine) and the DRIFT WRECK (salvage
// its ORG pod once). Charting is the map filling in: three places are
// known from the first shift, the rest light up as the run explores.
import { RING, ANCHOR, DEPOT, RELIC, VENT, SPIRE, WRECK } from './config.js';
import { pushLog, showBanner, findFragment } from './state.js';
import { makeFragment } from './fragments.js';
import { siteBurst } from './charting.js';
import { updateChainUnlocks, scanRangeOf, harvestMultOf } from './chain.js';
import { onSurveyEvent } from './survey.js';
import { checkSectors } from './sectors.js';
import { playTone } from './audio.js';

// The full site map. `effect` is the charting log line's payoff: what
// working the place gives the shepherd. The route panel quotes only
// the two destinations; the rest of the map is worked by visiting.
export const SITES = [
  { key: 'ring', name: 'HARVEST RING', x: RING.x, y: RING.y, kind: 'destination', effect: 'cargo delivered here' },
  { key: 'anchor', name: 'FAR ANCHOR', x: ANCHOR.x, y: ANCHOR.y, kind: 'destination', effect: 'far-belt cargo pays ×2' },
  { key: 'belt', name: 'FAR BELT', x: 185, y: 408, kind: 'lane', effect: 'heavy pure shards ride low' },
  { key: 'depot', name: 'KESTREL DEPOT', x: DEPOT.x, y: DEPOT.y, kind: 'refuel', effect: 'one free refuel' },
  { key: 'relic', name: 'CHOIR RELIC', x: RELIC.x, y: RELIC.y, kind: 'anomaly', effect: 'a rich cluster hides here' },
  { key: 'vent', name: 'ICE VENT', x: VENT.x, y: VENT.y, kind: 'vent', effect: 'grapple near it for +ICE' },
  { key: 'spire', name: 'ORE SPIRE', x: SPIRE.x, y: SPIRE.y, kind: 'mine', effect: 'hold station to mine +ORE' },
  { key: 'wreck', name: 'DRIFT WRECK', x: WRECK.x, y: WRECK.y, kind: 'wreck', effect: 'an ORG pod aboard' },
];

export const SITE_TOTAL = SITES.length;

export function siteByKey(key) {
  return SITES.find((s) => s.key === key) || null;
}

export function chartedCount(state) {
  return SITES.reduce((n, s) => n + (state.charted[s.key] ? 1 : 0), 0);
}

export function distanceToDepot(state) {
  return Math.hypot(state.tug.x - DEPOT.x, state.tug.y - DEPOT.y);
}

export function isDockedAtDepot(state) {
  return distanceToDepot(state) <= DEPOT.dockRadius;
}

export function distanceToRelic(state) {
  return Math.hypot(state.tug.x - RELIC.x, state.tug.y - RELIC.y);
}

export function relicInScanRange(state) {
  return distanceToRelic(state) <= scanRangeOf(state);
}

// Dock at KESTREL DEPOT: the tank fills free, once per run. A tug that
// brushes past on a nearly full tank keeps the free fill for later —
// the depot only spends itself when the refill is worth having.
export function dockDepot(state) {
  if (state.depotSpent || state.mode !== 'play') return false;
  if (!isDockedAtDepot(state)) return false;
  if (state.fuel >= state.fuelMax - 4) return false;
  state.fuel = state.fuelMax;
  state.depotSpent = true;
  state.stats.depotRefuels += 1;
  pushLog(state, 'KESTREL DEPOT — free refuel, tank full');
  showBanner(state, 'KESTREL DEPOT — FREE REFUEL', 2.6);
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    state.particles.push({
      x: DEPOT.x + Math.cos(a) * 26, y: DEPOT.y + Math.sin(a) * 26,
      vx: Math.cos(a) * 55, vy: Math.sin(a) * 55,
      ttl: 0.7, color: i % 2 ? '#aee8ff' : '#ffd97a', r: 2.4,
    });
  }
  playTone(520, 0.14, 'square', 0.04);
  playTone(780, 0.18, 'sine', 0.05);
  return true;
}

// A scan that touches the relic charts its rich cluster: two pure
// far-belt fragments climb out of the vortex, already scanned — worth
// about three ordinary deliveries once the anchor doubles one of
// them, so the detour pays in cargo without ending the run by itself.
export function revealRelic(state) {
  if (state.relicRevealed) return false;
  state.relicRevealed = true;
  state.charted.relic = true;
  state.stats.sitesCharted = chartedCount(state);
  const cluster = [
    makeFragment(state, {
      x: RELIC.x + 69, y: RELIC.y - 52, vx: 26, vy: -22,
      type: 'ORG', purity: 70, mass: 11, belt: 'far', scanned: true,
    }),
    makeFragment(state, {
      x: RELIC.x + 74, y: RELIC.y + 68, vx: 30, vy: -28,
      type: 'ORE', purity: 68, mass: 12, belt: 'far', scanned: true,
    }),
  ];
  state.fragments.push(...cluster);
  pushLog(state, 'CHOIR RELIC — rich cluster charted');
  showBanner(state, 'CHOIR RELIC — RICH CLUSTER CHARTED', 3);
  // The relic's charting counts toward the ladder like any other
  // place — and toward the survey contract and sector it completes.
  updateChainUnlocks(state);
  onSurveyEvent(state, 'chart:relic', RELIC.x, RELIC.y);
  checkSectors(state);
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    state.particles.push({
      x: RELIC.x + Math.cos(a) * 20, y: RELIC.y + Math.sin(a) * 16,
      vx: Math.cos(a) * 80, vy: Math.sin(a) * 64,
      ttl: 0.8, color: i % 3 === 0 ? '#ffffff' : '#9fe8c9', r: 2.6,
    });
  }
  playTone(660, 0.16, 'sine', 0.06);
  playTone(990, 0.2, 'sine', 0.05);
  playTone(1320, 0.24, 'sine', 0.04);
  return true;
}

// ICE VENT: a grappled ICE fragment held inside the vent's plume
// drinks the cold vapour and purifies. Once per fragment — the vent
// rewards working the low lane, not parking on one shard forever.
export function ventBoostHeld(state) {
  if (!state.charted.vent || state.mode !== 'play') return false;
  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;
  if (!held || held.type !== 'ICE' || held.ventBoosted) return false;
  const d = Math.hypot(held.x - VENT.x, held.y - VENT.y);
  if (d > VENT.bonusRadius) return false;
  held.ventBoosted = true;
  held.purity = Math.min(95, held.purity + VENT.boost);
  state.stats.ventBoosts += 1;
  state.pops.push({ x: held.x, y: held.y - held.radius - 24, text: `VENT +${VENT.boost}% ICE`, ttl: 1.6, color: '#aee8ff' });
  pushLog(state, `ICE VENT — ${held.name} purity boosted to ${held.purity}%`);
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    state.particles.push({
      x: held.x + Math.cos(a) * 16, y: held.y + Math.sin(a) * 16,
      vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 - 22,
      ttl: 0.6, color: i % 2 ? '#d8f4ff' : '#aee8ff', r: 2.2,
    });
  }
  playTone(740, 0.12, 'sine', 0.05);
  playTone(1108, 0.14, 'sine', 0.04);
  // Purifying ICE in the plume is the VENT ICE survey's work.
  onSurveyEvent(state, 'ventBoost', held.x, held.y);
  return true;
}

// ORE SPIRE: hold station beside the charted spire and the drill
// fills the hold with raw ore. The veins then cool while they
// re-seep, so the spire pays in visits, not in camping.
export function mineSpire(state) {
  if (!state.charted.spire || state.mode !== 'play') return false;
  if (state.spireCooldown > 0) return false;
  const d = Math.hypot(state.tug.x - SPIRE.x, state.tug.y - SPIRE.y);
  const speed = Math.hypot(state.tug.vx, state.tug.vy);
  if (d > SPIRE.dockRadius || speed > 70) return false;
  // The FULL CHART rung sweetens every harvest, the spire's ore included.
  const yieldOre = Math.round(SPIRE.mineYield * harvestMultOf(state));
  state.cargo += yieldOre;
  state.manifest.ORE += yieldOre;
  state.spireCooldown = SPIRE.mineCooldown;
  state.stats.spireMines += 1;
  state.pops.push({ x: SPIRE.x, y: SPIRE.y - SPIRE.radius - 30, text: `+${yieldOre} ORE`, ttl: 1.7, color: '#ffd9a0' });
  pushLog(state, `ORE SPIRE — mined +${yieldOre} ORE, veins cooling`);
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    state.particles.push({
      x: SPIRE.x + Math.cos(a) * 18, y: SPIRE.y + Math.sin(a) * 18,
      vx: Math.cos(a) * 62, vy: Math.sin(a) * 62,
      ttl: 0.65, color: i % 3 === 0 ? '#ffffff' : '#ffd9a0', r: 2.4,
    });
  }
  playTone(392, 0.12, 'square', 0.045);
  playTone(587, 0.14, 'sine', 0.05);
  // Each mining counts toward the MINE SPIRE survey (two visits).
  onSurveyEvent(state, 'mine', SPIRE.x, SPIRE.y);
  return true;
}

// DRIFT WRECK: close in on the charted wreck and the salvage arm
// frees its ORG pod — a scanned organic fragment that still needs
// delivering, so the wreck opens the chain's last link without
// skipping the sling. Once per run; the log keeps its last words.
export function salvageWreck(state) {
  if (!state.charted.wreck || state.wreckSalvaged || state.mode !== 'play') return false;
  const d = Math.hypot(state.tug.x - WRECK.x, state.tug.y - WRECK.y);
  if (d > WRECK.salvageRadius) return false;
  state.wreckSalvaged = true;
  state.stats.salvages += 1;
  const pod = makeFragment(state, {
    x: WRECK.x + 30, y: WRECK.y + 26, vx: 34, vy: 30,
    type: 'ORG', purity: 62, mass: 12, scanned: true,
  });
  state.fragments.push(pod);
  pushLog(state, `DRIFT WRECK — ORG pod salvaged (${pod.name})`);
  pushLog(state, `Wreck log: '…the choir still sings below.'`);
  showBanner(state, 'DRIFT WRECK — ORG POD SALVAGED', 3);
  state.pops.push({ x: WRECK.x, y: WRECK.y + WRECK.radius + 30, text: 'ORG POD', ttl: 1.7, color: '#b9f2c0' });
  siteBurst(state, siteByKey('wreck'), ['#ffffff', '#b9f2c0', '#9fe8c9']);
  playTone(523, 0.14, 'triangle', 0.05);
  playTone(784, 0.16, 'triangle', 0.05);
  // The salvaged pod is the WRECK POD survey's work.
  onSurveyEvent(state, 'salvage', WRECK.x, WRECK.y);
  return true;
}

// Per-step site upkeep: depot docking and its free refuel, the
// spire's cooling veins, the vent's plume boost and the wreck's
// salvage arm — every charted place keeps working while it is visited.
export function updateSites(state, dt) {
  state.depotDocked = isDockedAtDepot(state);
  if (state.depotDocked) dockDepot(state);
  if (state.spireCooldown > 0) state.spireCooldown = Math.max(0, state.spireCooldown - dt);
  ventBoostHeld(state);
  mineSpire(state);
  salvageWreck(state);
}
