// The discovery ladder: six rungs, each one earned by the rung below.
// Three deliveries fit ship systems (ICE coolant, ORE plating, ORG
// garden feed — the feed lights the far anchor), then the charted map
// itself pays: DEEP ECHO widens the scan, ANCHOR ×3 triples far-belt
// payouts, and the FULL CHART adds a harvest bonus to every intake.
// A rung only completes when every rung below it is done, so progress
// reads as a chain of cause and effect, never a skipped step.
import { ANCHOR, SCAN, CHART_TIERS, ECHO_SCAN_BONUS, HARVEST_BONUS } from './config.js';
import { pushLog, showBanner } from './state.js';
import { playTone } from './audio.js';

export function chartedCountOf(state) {
  return Object.values(state.charted).filter(Boolean).length;
}

function chartNeedText(state, need, name, effect) {
  const left = Math.max(0, need - chartedCountOf(state));
  return `NEXT: chart ${left} more site${left === 1 ? '' : 's'} → ${name} · ${effect}`;
}

// The six rungs in order. `done` reads live state; `need` is the NEXT
// line shown while the rung is the ladder's active step.
export const CHAIN_STEPS = [
  {
    key: 'ICE', label: 'COOLANT', name: 'COOLANT', effect: 'thrust −25%',
    done: (s) => s.discoveries.ICE,
    need: () => 'NEXT: deliver ICE → COOLANT · thrust −25%',
  },
  {
    key: 'ORE', label: 'PLATING', name: 'PLATING', effect: 'charge −30%',
    done: (s) => s.discoveries.ORE,
    need: () => 'NEXT: deliver ORE → PLATING · charge −30%',
  },
  {
    key: 'ORG', label: 'FEED', name: 'GARDEN FEED', effect: 'ANCHOR ×2 lit',
    done: (s) => s.discoveries.ORG,
    need: () => 'NEXT: deliver ORG → GARDEN FEED · lights ANCHOR ×2',
  },
  {
    key: 'ECHO', label: 'ECHO', name: 'DEEP ECHO', effect: `scan +${ECHO_SCAN_BONUS}`,
    chartNeed: CHART_TIERS.echo, req: `${CHART_TIERS.echo} sites`,
    done: (s) => s.unlocks.echo,
    need: (s) => chartNeedText(s, CHART_TIERS.echo, 'DEEP ECHO', `scan +${ECHO_SCAN_BONUS}`),
  },
  {
    key: 'ANCHOR3', label: '×3', name: 'ANCHOR ×3', effect: 'far pays triple',
    chartNeed: CHART_TIERS.anchor3, req: `${CHART_TIERS.anchor3} sites`,
    done: (s) => s.unlocks.anchor3,
    need: (s) => chartNeedText(s, CHART_TIERS.anchor3, 'ANCHOR ×3', 'far pays triple'),
  },
  {
    key: 'FULL', label: 'FULL', name: 'FULL CHART', effect: 'harvest +10%',
    chartNeed: CHART_TIERS.fullChart, req: `${CHART_TIERS.fullChart} sites`,
    done: (s) => s.unlocks.fullChart,
    need: (s) => chartNeedText(s, CHART_TIERS.fullChart, 'FULL CHART', 'harvest +10%'),
  },
];

// Every rung with its live status: 'done', 'next' (the active rung —
// all below it done, this one not yet), or 'locked' (a rung below is
// still missing, so this one cannot complete yet).
export function chainSteps(state) {
  let blocked = false;
  return CHAIN_STEPS.map((step) => {
    const done = step.done(state);
    const status = done ? 'done' : blocked ? 'locked' : 'next';
    if (!done) blocked = true;
    return { ...step, status };
  });
}

export function chainProgress(state) {
  const steps = chainSteps(state);
  const done = steps.filter((s) => s.status === 'done').length;
  return { done, total: steps.length, steps };
}

export function nextChainStep(state) {
  return chainSteps(state).find((s) => s.status === 'next') || null;
}

// The NEXT line under the ladder: what the active rung asks for.
export function nextUnlockLine(state) {
  const step = nextChainStep(state);
  if (!step) return 'CHAIN COMPLETE — FULL CHART · harvest +10%';
  return step.need(state);
}

// Short label for the route panel header.
export function chainUnlockLabel(state) {
  const step = nextChainStep(state);
  if (!step) return 'CHAIN COMPLETE';
  if (step.key === 'ICE') return 'ICE→COOLANT';
  if (step.key === 'ORE') return 'ORE→PLATING';
  if (step.key === 'ORG') return 'ORG→GARDEN FEED';
  return step.name;
}

const UNLOCK_FLAGS = { ECHO: 'echo', ANCHOR3: 'anchor3', FULL: 'fullChart' };

// Complete every charting rung whose threshold is met and whose lower
// rungs are all done. Runs after each charting and each delivery, so
// a single ORG delivery can cascade: the feed lights the anchor, the
// anchor's charting deepens the echo, and the echo's map triples the
// anchor — each rung logged as it lands. Returns the rungs unlocked.
export function updateChainUnlocks(state) {
  const unlocked = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const step of CHAIN_STEPS) {
      if (!step.chartNeed || step.done(state)) continue;
      const belowDone = CHAIN_STEPS.slice(0, CHAIN_STEPS.indexOf(step)).every((s) => s.done(state));
      if (!belowDone) continue;
      if (chartedCountOf(state) < step.chartNeed) continue;
      state.unlocks[UNLOCK_FLAGS[step.key]] = true;
      unlocked.push(step);
      changed = true;
    }
  }
  for (const step of unlocked) {
    pushLog(state, `CHAIN — ${step.name} unlocked · ${step.effect}`);
    state.chainFlash = { key: step.key, ttl: 2.4 };
  }
  if (unlocked.length) {
    const last = unlocked[unlocked.length - 1];
    showBanner(state, `CHAIN — ${last.name}: ${last.effect.toUpperCase()}`, 3);
    playTone(587, 0.14, 'triangle', 0.06);
    playTone(880, 0.18, 'triangle', 0.06);
    playTone(1175, 0.22, 'triangle', 0.05);
  }
  return unlocked;
}

// Live system values the ladder drives. Every price, payout and pulse
// in the game reads these, so an unlock changes the whole board at once.
export function scanRangeOf(state) {
  return SCAN.radius + (state.unlocks.echo ? ECHO_SCAN_BONUS : 0);
}

export function anchorMultOf(state) {
  return state.unlocks.anchor3 ? 3 : ANCHOR.payoutMult;
}

export function harvestMultOf(state) {
  return state.unlocks.fullChart ? HARVEST_BONUS : 1;
}
