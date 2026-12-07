// Sectors: the arena read as three survey regions. WEST REACH holds
// the depot, the relic and the far-belt lane; THESSA LIMB the wreck
// and the vent; EAST REACH the spire, the ring and the anchor. Each
// sector starts one chart short of complete, so the map always shows
// three near-finished regions — and charting a sector's last place
// pays a survey bonus once, with the sector's name flashing on the
// map it just completed.
import { pushLog, showBanner } from './state.js';
import { playTone } from './audio.js';

export const SECTORS = [
  { key: 'west', name: 'WEST REACH', sites: ['depot', 'relic', 'belt'], bonus: 4, labelX: 215, labelY: 76 },
  { key: 'limb', name: 'THESSA LIMB', sites: ['wreck', 'vent'], bonus: 4, labelX: 500, labelY: 440 },
  { key: 'east', name: 'EAST REACH', sites: ['spire', 'ring', 'anchor'], bonus: 4, labelX: 838, labelY: 424 },
];

export function sectorByKey(key) {
  return SECTORS.find((s) => s.key === key) || null;
}

export function sectorProgress(state) {
  return SECTORS.map((sector) => {
    const charted = sector.sites.filter((key) => state.charted[key]).length;
    return { ...sector, charted, total: sector.sites.length, done: Boolean(state.sectorsDone[sector.key]) };
  });
}

export function sectorsDoneCount(state) {
  return SECTORS.filter((s) => state.sectorsDone[s.key]).length;
}

// Re-check every sector after a charting: a sector whose places all
// stand charted pays its bonus once — cargo, a log line, the banner
// headline and a flash on its map label. Returns sectors completed.
export function checkSectors(state) {
  if (state.mode !== 'play') return [];
  const completed = [];
  for (const sector of SECTORS) {
    if (state.sectorsDone[sector.key]) continue;
    if (!sector.sites.every((key) => state.charted[key])) continue;
    state.sectorsDone[sector.key] = true;
    state.sectorBonus += sector.bonus;
    state.cargo += sector.bonus;
    state.sectorFlash = { key: sector.key, ttl: 2.4 };
    completed.push(sector);
    pushLog(state, `SECTOR SURVEYED — ${sector.name} +${sector.bonus}`);
    showBanner(state, `SECTOR SURVEYED — ${sector.name} +${sector.bonus}`, 3);
    state.pops.push({ x: sector.labelX, y: sector.labelY - 26, text: `+${sector.bonus} SECTOR`, ttl: 1.8, color: '#ffd97a' });
    playTone(523, 0.14, 'triangle', 0.06);
    playTone(784, 0.18, 'triangle', 0.05);
    playTone(1047, 0.22, 'triangle', 0.05);
  }
  return completed;
}
