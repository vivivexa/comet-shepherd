// The echo scan: a pulse from the tug that makes nearby fragments
// answer — and, when the pulse touches them, charts the CHOIR RELIC,
// the ICE VENT, the ORE SPIRE and the DRIFT WRECK. Scanning is how
// the map fills in: every new place starts as a dim silhouette.
import { SCAN } from './config.js';
import { pushLog, showBanner } from './state.js';
import { relicInScanRange, revealRelic } from './sites.js';
import { chartScannedSites } from './charting.js';
import { scanRangeOf } from './chain.js';
import { playTone } from './audio.js';

export function fireScan(state) {
  if (state.scan.cooldown > 0 || state.mode !== 'play') return 0;
  state.scan.cooldown = SCAN.cooldown;
  // The pulse carries the range it was fired with — DEEP ECHO's wider
  // echo sweeps visibly further than the stock pulse.
  const range = scanRangeOf(state);
  state.scan.pulse = { x: state.tug.x, y: state.tug.y, t: 0, radius: range, answered: [], relicAnswered: false, sitesAnswered: [] };
  state.stats.scans += 1;
  let answered = 0;
  for (const f of state.fragments) {
    const d = Math.hypot(f.x - state.tug.x, f.y - state.tug.y);
    if (d <= range) {
      if (!f.scanned) {
        f.scanned = true;
        state.pops.push({ x: f.x, y: f.y + f.radius + 26, text: `${f.type} ${f.purity}%`, ttl: 1.6, color: '#aee8ff' });
      }
      state.scan.pulse.answered.push(f.id);
      answered += 1;
    }
  }
  if (answered > 0) {
    showBanner(state, `SCAN — ${answered} FRAGMENT${answered === 1 ? '' : 'S'} ANSWER`);
    pushLog(state, `Echo scan: ${answered} composition${answered === 1 ? '' : 's'} revealed`);
    playTone(880, 0.14, 'sine', 0.06);
    playTone(1320, 0.1, 'sine', 0.04);
  } else {
    showBanner(state, 'SCAN — NO ANSWER IN RANGE');
    playTone(240, 0.12, 'sine', 0.05);
  }
  // The relic answers too: a pulse that reaches the vortex charts its
  // rich cluster, and that headline outranks the fragment count.
  state.scan.pulse.relicAnswered = relicInScanRange(state);
  if (state.scan.pulse.relicAnswered) revealRelic(state);
  // And every other scannable place the pulse touches charts on the
  // spot — vent, spire, wreck — each answering with its own ring.
  state.scan.pulse.sitesAnswered = chartScannedSites(state);
  return answered;
}

export function updateScan(state, dt) {
  if (state.scan.cooldown > 0) state.scan.cooldown = Math.max(0, state.scan.cooldown - dt);
  if (state.scan.pulse) {
    state.scan.pulse.t += dt;
    if (state.scan.pulse.t > SCAN.pulseSeconds) state.scan.pulse = null;
  }
}
