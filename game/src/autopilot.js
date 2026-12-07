// Autopilot pilot for playtests: scan, chase the discovery chain, price
// both routes and the flight home, sling to the better destination, dock
// to refuel or refit — and work the field sites: the depot's free fill
// when it is the nearer rescue, charting every scannable place a pulse
// reaches, mining the spire when passing, salvaging the wreck's pod.
import { RING, DEPOT, RELIC, VENT, SPIRE, WRECK, RETURN_SAFETY_MARGIN } from './config.js';
import { findFragment, grappleRadiusOf, bankedCargo, nextChainType } from './state.js';
import { beginGrapple, releaseSling } from './sling.js';
import { priceReturnRoute, priceRoute, quoteDockRefuel, anchorLit } from './routes.js';
import { fireScan } from './scan.js';
import { nextChainStep, scanRangeOf } from './chain.js';
import { activeSurvey } from './survey.js';
import { buyRefit, dockRefuel } from './refit.js';

// Fly the route the quote picks: far-belt cargo goes to the lit anchor when
// its net beats the ring's, everything else takes the safe ring run. Before
// ORG lights the anchor, every sling is a ring sling. The decision is
// two-way: an anchor run whose burn would strand the tug short of the
// return flight home loses to the ring.
export function solveSling(state, fragment) {
  const ring = priceRoute(state, fragment, 'ring');
  if (!state.ringOnly && anchorLit(state) && fragment.belt === 'far') {
    const anchor = priceRoute(state, fragment, 'anchor');
    if (anchor.hit && (!ring.hit || anchor.net > ring.net)) {
      const ret = priceReturnRoute(state);
      const anchorRoundTrip = anchor.burn + ret.burn + RETURN_SAFETY_MARGIN;
      const ringRoundTrip = ring.burn + ret.burn + RETURN_SAFETY_MARGIN;
      if (state.fuel < anchorRoundTrip && ring.hit && state.fuel >= ringRoundTrip) return ring;
      return anchor;
    }
  }
  return ring;
}

function steerToward(state, input, tx, ty, arriveSpeed = 150) {
  const tug = state.tug;
  const dx = tx - tug.x;
  const dy = ty - tug.y;
  const dist = Math.hypot(dx, dy) || 1;
  const want = Math.min(arriveSpeed, dist * 1.6);
  const dvx = (dx / dist) * want - tug.vx;
  const dvy = (dy / dist) * want - tug.vy;
  input.thrustX = Math.max(-1, Math.min(1, dvx / 120));
  input.thrustY = Math.max(-1, Math.min(1, dvy / 120));
  return dist;
}

function pickTarget(state) {
  const chainType = nextChainType(state);
  const lit = anchorLit(state);
  let best = null;
  let bestScore = Infinity;
  for (const f of state.fragments) {
    if (f.mode === 'held') continue;
    const speed = Math.hypot(f.vx, f.vy);
    if (f.mode === 'flying' && speed > 95) continue; // let a good sling finish its flight
    const d = Math.hypot(f.x - state.tug.x, f.y - state.tug.y);
    let score = d - f.mass * 5 - (f.scanned ? 30 : 0);
    // Chain first: a scanned fragment of the next undiscovered type is the
    // unlock the whole run is chasing, so it outranks nearer cargo.
    if (f.scanned && chainType && f.type === chainType) score -= 150;
    // ORG before the anchor lights outranks even the chain link: it is the
    // delivery that opens the ×2 site, so the pilot hunts it early.
    if (f.scanned && !lit && f.type === 'ORG') score -= 175;
    // Far-belt shards are perishable (Thessa pulls them down) and rich:
    // worth chasing before they fall, and the top run once the anchor is lit.
    if (f.belt === 'far') score -= lit ? 120 : 45;
    // ICE inside the charted vent's plume purifies on the grapple, so
    // a low-lane ICE shard is worth more than its face value — and
    // while the VENT ICE survey is in hand it also pays the contract.
    if (f.type === 'ICE' && state.charted.vent && !f.ventBoosted
      && Math.hypot(f.x - VENT.x, f.y - VENT.y) < VENT.bonusRadius + 60) {
      score -= 45;
      if (activeSurvey(state)?.key === 'vent-ice') score -= 80;
    }
    if (score < bestScore) { best = f; bestScore = score; }
  }
  return best;
}

export function createAutopilot() {
  return { plan: null, searchTimer: 0, dockForTank: false, dockForDepot: false };
}

export function updateAutopilot(state, input, pilot, dt) {
  input.thrustX = 0; input.thrustY = 0; input.holding = false;
  if (state.mode !== 'play') return;

  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;
  if (held) {
    pilot.searchTimer -= dt;
    if (!pilot.plan || pilot.searchTimer <= 0) {
      pilot.plan = solveSling(state, held);
      pilot.searchTimer = 0.35;
    }
    if (pilot.plan) {
      input.aimAngle = pilot.plan.angle;
      state.grapple.aimAngle = pilot.plan.angle;
      input.holding = true;
      if (state.grapple.charge >= pilot.plan.charge) {
        releaseSling(state);
        pilot.plan = null;
      }
    } else {
      steerToward(state, input, RING.x - 400, RING.y);
    }
    return;
  }

  // Head home while the tank still covers the return flight with room to
  // spare: a cheap dock refuel first, a bigger tank when cargo allows.
  // KESTREL DEPOT's free fill wins the rescue whenever it is the nearer
  // of the two docks — free fuel beats paid fuel at any distance it wins.
  if (!state.starve) {
    const ret = priceReturnRoute(state);
    const refuel = quoteDockRefuel(state);
    const fuelTight = state.fuel < ret.burn + RETURN_SAFETY_MARGIN + 16 || state.fuel < 30;
    if (fuelTight) {
      const depotDist = Math.hypot(state.tug.x - DEPOT.x, state.tug.y - DEPOT.y);
      const ringDist = Math.hypot(state.tug.x - RING.x, state.tug.y - RING.y);
      if (!state.depotSpent && depotDist < ringDist) pilot.dockForDepot = true;
      else if (refuel.affordable || bankedCargo(state) >= 10) pilot.dockForTank = true;
    }
  }
  if (pilot.dockForDepot) {
    steerToward(state, input, DEPOT.x + 26, DEPOT.y + 8, 90);
    if (state.depotSpent || state.fuel >= state.fuelMax - 4) pilot.dockForDepot = false;
    return;
  }
  if (pilot.dockForTank) {
    steerToward(state, input, RING.x - 40, RING.y, 90);
    if (state.docked) {
      const refuel = quoteDockRefuel(state);
      if (refuel.canRefuel && state.fuel < state.fuelMax - 15) dockRefuel(state);
      else if (bankedCargo(state) >= 10 && state.fuel < 36) buyRefit(state, 1);
      pilot.dockForTank = false;
    }
    return;
  }

  const unscannedNear = state.fragments.some((f) => !f.scanned && Math.hypot(f.x - state.tug.x, f.y - state.tug.y) < 250);
  if (unscannedNear && state.scan.cooldown <= 0) fireScan(state);

  // A scan that reaches an uncharted place charts it for free: the
  // relic's cluster, the vent's plume, the spire's veins, the wreck.
  const scannable = [
    { key: 'relic', x: RELIC.x, y: RELIC.y, done: state.relicRevealed },
    { key: 'vent', x: VENT.x, y: VENT.y, done: state.charted.vent },
    { key: 'spire', x: SPIRE.x, y: SPIRE.y, done: state.charted.spire },
    { key: 'wreck', x: WRECK.x, y: WRECK.y, done: state.charted.wreck },
  ];
  if (state.scan.cooldown <= 0) {
    const inRange = scannable.some((s) => !s.done
      && Math.hypot(state.tug.x - s.x, state.tug.y - s.y) < scanRangeOf(state) * 0.95);
    if (inRange) fireScan(state);
  }

  // Climb the ladder: when the active rung is a charting unlock, the
  // nearest dark place within a short detour outranks ordinary cargo —
  // a fuller map is what deepens the echo and triples the anchor.
  const ladderStep = nextChainStep(state);
  if (ladderStep && ladderStep.chartNeed) {
    const dark = scannable.filter((s) => !s.done)
      .sort((a, b) => Math.hypot(state.tug.x - a.x, state.tug.y - a.y) - Math.hypot(state.tug.x - b.x, state.tug.y - b.y))[0];
    if (dark && Math.hypot(state.tug.x - dark.x, state.tug.y - dark.y) < 430) {
      steerToward(state, input, dark.x + 110, dark.y - 10, 120);
      return;
    }
  }

  // Work the survey contract in hand when its site is a short detour:
  // chart the relic or wreck it names, close on the wreck for its
  // pod, hold station at the spire it counts. Bonus cargo for work
  // the shepherd was nearly doing anyway — but never a long haul
  // away from the harvest.
  const contract = activeSurvey(state);
  if (contract) {
    const distTo = (x, y) => Math.hypot(state.tug.x - x, state.tug.y - y);
    if (contract.key === 'chart-relic' && !state.relicRevealed && distTo(RELIC.x, RELIC.y) < 430) {
      steerToward(state, input, RELIC.x + 110, RELIC.y - 10, 120);
      return;
    }
    if (contract.key === 'chart-wreck' && !state.charted.wreck && distTo(WRECK.x, WRECK.y) < 430) {
      steerToward(state, input, WRECK.x + 110, WRECK.y + 40, 120);
      return;
    }
    if (contract.key === 'salvage-wreck' && state.charted.wreck && !state.wreckSalvaged && distTo(WRECK.x, WRECK.y) < 320) {
      steerToward(state, input, WRECK.x + 18, WRECK.y + 16, 80);
      return;
    }
    if (contract.key === 'mine-spire') {
      if (!state.charted.spire && distTo(SPIRE.x, SPIRE.y) < 430) {
        steerToward(state, input, SPIRE.x + 100, SPIRE.y - 40, 120);
        return;
      }
      if (state.charted.spire && state.spireCooldown <= 0 && state.cargo < state.cargoGoal - SPIRE.mineYield && distTo(SPIRE.x, SPIRE.y) < 260) {
        steerToward(state, input, SPIRE.x - 8, SPIRE.y - 6, 55);
        return;
      }
    }
  }

  // Work the charted places when passing: mine the spire while its
  // veins are ready, close on the wreck for its ORG pod. Both are
  // opportunistic — cargo in hand outranks a detour.
  if (state.charted.wreck && !state.wreckSalvaged
    && Math.hypot(state.tug.x - WRECK.x, state.tug.y - WRECK.y) < 230) {
    steerToward(state, input, WRECK.x + 18, WRECK.y + 16, 80);
    return;
  }
  if (state.charted.spire && state.spireCooldown <= 0 && state.cargo < state.cargoGoal - SPIRE.mineYield
    && Math.hypot(state.tug.x - SPIRE.x, state.tug.y - SPIRE.y) < 175) {
    steerToward(state, input, SPIRE.x - 8, SPIRE.y - 6, 55);
    return;
  }

  const target = pickTarget(state);
  if (!target) {
    // Nothing to chase: go chart the nearest dark place, else hold station.
    const dark = scannable.filter((s) => !s.done)
      .sort((a, b) => Math.hypot(state.tug.x - a.x, state.tug.y - a.y) - Math.hypot(state.tug.x - b.x, state.tug.y - b.y))[0];
    if (dark) steerToward(state, input, dark.x + 120, dark.y - 20, 110);
    else steerToward(state, input, 320, 300, 80);
    return;
  }
  const lead = Math.min(1.6, Math.hypot(target.x - state.tug.x, target.y - state.tug.y) / 170);
  const dist = steerToward(state, input, target.x + target.vx * lead, target.y + target.vy * lead, 190);
  if (dist < grappleRadiusOf(state) * 0.82) {
    beginGrapple(state, target);
    pilot.plan = null;
    pilot.searchTimer = 0;
  }
}
