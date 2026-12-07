// First-of-type deliveries: each one fits a ship system and climbs the
// discovery ladder (chain.js). ICE and ORE name the next link to chase;
// ORG's garden feed lights the far anchor — and because lighting it
// also charts it, one ORG delivery can cascade up the charting rungs:
// deeper echo, richer anchor, each rung logged as it lands.
import { FRAGMENT_TYPES, CHAIN_ORDER } from './config.js';
import { pushLog, showBanner } from './state.js';
import { chartSite } from './charting.js';
import { updateChainUnlocks, anchorMultOf, nextChainStep } from './chain.js';
import { playTone } from './audio.js';

export function registerDiscovery(state, fragment) {
  if (state.discoveries[fragment.type]) return false;
  state.discoveries[fragment.type] = true;
  const info = FRAGMENT_TYPES[fragment.type];
  state.chainFlash = { key: fragment.type, ttl: 2.4 };

  if (fragment.type === 'ORG') {
    // The garden feed powers the outpost: the anchor beacon comes fully
    // lit and its payout opens. Charting the anchor may cascade the
    // ladder upward, so the cause is logged first and the banner names
    // the rung the cascade reached.
    pushLog(state, 'ORG→GARDEN FEED fitted · FAR ANCHOR lit ×2');
    const unlocked = chartSite(state, 'anchor', { silent: true });
    if (unlocked && unlocked.length) {
      showBanner(state, `CHAIN — GARDEN FEED FITTED → ANCHOR ×${anchorMultOf(state)}`, 3);
    } else {
      showBanner(state, 'CHAIN — GARDEN FEED FITTED → FAR ANCHOR LIT ×2', 3);
    }
  } else {
    const next = nextChainStep(state);
    pushLog(state, `${fragment.type}→${info.discovery} fitted · ${next ? next.need(state).replace('NEXT: ', 'NEXT: ') : 'CHAIN COMPLETE'}`);
    showBanner(state, `CHAIN — ${info.discovery} FITTED → ${info.effect.toUpperCase()}`, 3);
    updateChainUnlocks(state);
  }
  playTone(660, 0.16, 'triangle', 0.07);
  playTone(990, 0.2, 'triangle', 0.06);
  return true;
}

// Every rung the run has earned, for the end-screen manifest.
export function discoverySummary(state) {
  const found = [];
  for (const type of CHAIN_ORDER) {
    if (state.discoveries[type]) found.push(FRAGMENT_TYPES[type].discovery);
  }
  if (state.unlocks.echo) found.push('DEEP ECHO');
  if (state.unlocks.anchor3) found.push('ANCHOR ×3');
  if (state.unlocks.fullChart) found.push('FULL CHART');
  return found;
}
