// Game state creation and the small helpers every system reads from it.
import { FUEL_START, CARGO_GOAL, CHAIN_ORDER, FRAGMENT_TYPES } from './config.js';
import { makeRng } from './random.js';
import { buildStarfield } from './world.js';

export function createState(options = {}) {
  const seed = options.seed ?? 7;
  return {
    seed,
    rng: makeRng(seed),
    mode: 'title',
    paused: false,
    time: 0,
    elapsed: 0,
    auto: Boolean(options.auto),
    starve: Boolean(options.starve),
    ringOnly: Boolean(options.ringOnly),
    staging: null,
    speed: options.speed ?? 1,

    tug: { x: 300, y: 300, vx: 0, vy: 0, angle: 0, thrustX: 0, thrustY: 0, thrusting: false },
    fuel: options.starve ? 26 : FUEL_START,
    fuelMax: FUEL_START,
    cargo: 0,
    cargoGoal: CARGO_GOAL,
    spent: 0,
    manifest: { ICE: 0, ORE: 0, ORG: 0 },
    manifestCount: { ICE: 0, ORE: 0, ORG: 0 },

    fragments: [],
    nextFragmentId: 1,
    spawnTimer: 2.4,
    spawnCount: 0,

    grapple: { fragmentId: null, charge: 0, aimAngle: 0, heldSeconds: 0, cooldown: 0 },
    scan: { cooldown: 0, pulse: null },
    discoveries: { ICE: false, ORE: false, ORG: false },
    // The ladder's upper rungs (chain.js): charting unlocks that only
    // complete once every rung below them is done.
    unlocks: { echo: false, anchor3: false, fullChart: false },
    chainFlash: null,
    refit: { thruster: 0, tank: 0, tractor: 0 },
    docked: false,
    // Field sites: the depot's one free fill, the relic's charted cluster.
    depotSpent: false,
    depotDocked: false,
    relicRevealed: false,
    // The charted map: eight named places. The ring, the far-belt lane
    // and the depot are known from the first shift; the anchor charts
    // when ORG lights it, and the relic, vent, spire and wreck chart
    // when an echo scan touches them.
    charted: { ring: true, belt: true, depot: true, anchor: false, relic: false, vent: false, spire: false, wreck: false },
    spireCooldown: 0,
    wreckSalvaged: false,
    // Survey contracts (survey.js): five optional exploration orders
    // paying bonus cargo as their work lands. `done` keeps completion
    // order so the chip strip can show the last one earned.
    surveys: { done: [], progress: {}, bonus: 0 },
    surveyFlash: null,
    // Sectors (sectors.js): three survey regions, each one chart
    // short of complete at the start; completing one pays once.
    sectorsDone: {},
    sectorBonus: 0,
    sectorFlash: null,

    log: ['SHEPHERD-1 on station over THESSA', 'Scan a fragment, then sling it home'],
    banner: null,
    particles: [],
    pops: [],
    ringFlash: 0,
    anchorFlash: 0,
    stats: { slings: 0, captures: 0, scans: 0, anchorCaptures: 0, refuels: 0, depotRefuels: 0, ventBoosts: 0, spireMines: 0, salvages: 0, sitesCharted: 3 },
    stars: buildStarfield(seed),
    finalManifest: null,
  };
}

export function bankedCargo(state) {
  return Math.max(0, state.cargo - state.spent);
}

export function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 6) state.log.splice(0, state.log.length - 6);
}

export function showBanner(state, text, seconds = 2.2) {
  state.banner = { text, ttl: seconds, total: seconds };
}

export function grappleRadiusOf(state) {
  return 92 + state.refit.tractor * 40;
}

export function thrustFuelRate(state) {
  return 4.2 * (state.discoveries.ICE ? 0.75 : 1);
}

export function slingCostFor(state, charge) {
  const base = 2 + 6 * charge;
  return base * (state.discoveries.ORE ? 0.7 : 1);
}

export function findFragment(state, id) {
  return state.fragments.find((f) => f.id === id) || null;
}

// The next undiscovered link in the ICE → ORE → ORG chain, or null.
export function nextChainType(state) {
  return CHAIN_ORDER.find((type) => !state.discoveries[type]) || null;
}

export function nextObjective(state) {
  if (state.mode === 'won') return 'NEXT: MANIFEST FILED — PRESS R TO FLY AGAIN';
  if (state.mode === 'lost') return 'NEXT: DRIFTING DARK — PRESS R TO RETRY';
  const chainType = nextChainType(state);
  const anchorLit = state.discoveries.ORG;
  const anchorMult = state.unlocks.anchor3 ? 3 : 2;
  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;
  if (held) {
    if (held.type === chainType) {
      const info = FRAGMENT_TYPES[held.type];
      return `NEXT: sling ${held.type} ${held.name} → ${info.discovery}: ${info.shortHint}`;
    }
    if (held.belt === 'far' && anchorLit) return `NEXT: sling ${held.name} FAR BELT → ANCHOR ×${anchorMult}`;
    return `NEXT: AIM ${held.name} — RELEASE TO SLING HOME`;
  }
  const flying = state.fragments.find((f) => f.mode === 'flying');
  if (flying) return `NEXT: WATCH ${flying.name} — INTAKE OR RE-GRAPPLE`;
  const chainTarget = chainType
    ? state.fragments.find((f) => f.scanned && f.type === chainType)
    : null;
  if (chainTarget) {
    const info = FRAGMENT_TYPES[chainTarget.type];
    return `NEXT: grapple ${chainTarget.type} ${chainTarget.name} → ${info.discovery}: ${info.shortHint}`;
  }
  const unscanned = state.fragments.find((f) => !f.scanned);
  if (unscanned) return `NEXT: SCAN ${unscanned.name} — LEARN ITS CARGO`;
  if (!state.depotSpent && state.fuel < 34) return 'NEXT: KESTREL DEPOT — FREE REFUEL WAITS';
  if (!state.relicRevealed) return 'NEXT: SCAN THE CHOIR RELIC — A RICH CLUSTER HIDES THERE';
  if (!state.charted.vent) return 'NEXT: SCAN THE ICE VENT — CHART IT FOR +ICE';
  if (!state.charted.spire) return 'NEXT: SCAN THE ORE SPIRE — CHART IT TO MINE';
  if (!state.charted.wreck) return 'NEXT: SCAN THE DRIFT WRECK — SOMETHING BLINKS THERE';
  if (!state.wreckSalvaged) return 'NEXT: DRIFT WRECK — CLOSE IN, SALVAGE THE ORG POD';
  if (state.spireCooldown <= 0) return 'NEXT: ORE SPIRE READY — HOLD STATION, MINE +ORE';
  const farTarget = anchorLit ? state.fragments.find((f) => f.belt === 'far') : null;
  if (farTarget) return `NEXT: GRAPPLE ${farTarget.name} — FAR BELT ×${anchorMult} VIA ANCHOR`;
  const target = state.fragments[0];
  if (target) return `NEXT: GRAPPLE ${target.name} — BEND IT AROUND THESSA`;
  return 'NEXT: HOLD STATION — NEW FRAGMENTS INBOUND';
}
