// Shared constants for COMET SHEPHERD: arena, palette, physics and economy.
export const VIEW_W = 960;
export const VIEW_H = 600;
export const HUD_H = 58;

export const COLORS = {
  deepTeal: '#06282e',
  tealMid: '#0a3a41',
  tealSoft: '#12525b',
  amber: '#ffb347',
  amberHot: '#ff9a3d',
  iceCyan: '#aee8ff',
  icePale: '#d8f4ff',
  ringGold: '#ffd97a',
  ink: '#0b1418',
  paper: '#eef7f4',
  mint: '#9fe8c9',
  coral: '#ff8a7a',
};

export const RING = { x: 802, y: 298, radius: 64, captureRadius: 58, dockRadius: 96 };
// FAR ANCHOR: a small outpost across Thessa (lower right). Its capture
// window is tighter than the ring's, so anchor slings carry a precision
// burn surcharge, but far-belt cargo delivered there pays double.
export const ANCHOR = { x: 838, y: 478, radius: 40, captureRadius: 34, payoutMult: 2, precisionBurn: 3 };
// FAR BELT fragments drift in low on the far side of Thessa: heavier and
// purer than near shards, so their base cargo is worth more anywhere —
// and the anchor pays that base value double.
export const FAR_BELT = { spawnChance: 0.35, minY: 378, maxY: 428 };
// KESTREL DEPOT: a small refuel station in the upper left. Docking beside
// it fills the tank free, once per run — a one-shot lifeline priced in
// position, not cargo, so the flight home has a second answer.
export const DEPOT = { x: 86, y: 112, radius: 30, dockRadius: 74 };
// CHOIR RELIC: a dim vortex on the far left. An echo scan that touches it
// charts a rich cluster of two high-purity far-belt fragments.
export const RELIC = { x: 76, y: 360, radius: 30 };
// ICE VENT: a crystal vent on Thessa's limb, bottom centre. Once charted,
// an ICE fragment grappled inside its plume drinks the cold vapour and
// gains purity — the vent pays shepherds who work the low lane.
export const VENT = { x: 475, y: 505, radius: 26, bonusRadius: 130, boost: 18 };
// ORE SPIRE: a vein-rich rock tower low on the right. Once charted, a tug
// that holds station beside it mines ore straight into the hold, then
// the veins need time to re-seep before they pay again.
export const SPIRE = { x: 680, y: 505, radius: 24, dockRadius: 72, mineYield: 8, mineCooldown: 20 };
// DRIFT WRECK: a broken hull adrift top-centre, SOS light still blinking.
// Chart it with a scan, then close in to salvage its ORG pod — one pod,
// once per run, and the log keeps the wreck's last words.
export const WRECK = { x: 420, y: 80, radius: 22, salvageRadius: 64 };
export const THESSA = { x: 480, y: 758, radius: 248, mu: 12000000 };

export const CARGO_GOAL = 60;
export const FUEL_START = 100;

// Dock refuel: while docked at the ring, F trades this much banked cargo
// for a full tank. The return-route quote keeps this much fuel in reserve
// before it calls the flight home safe.
export const DOCK_REFUEL_COST = 2;
export const RETURN_SAFETY_MARGIN = 6;

export const TUG = {
  radius: 17,
  baseAccel: 260,
  damping: 0.32,
  gravityFactor: 0.16,
  thrustFuelPerSec: 3.4,
  grappleRadius: 92,
};

export const SLING = {
  minSpeed: 150,
  speedSpan: 250,
  chargeRate: 1.15,
  baseCost: 1.5,
  chargeCost: 4.5,
};

export const SCAN = { radius: 260, cooldown: 3.2, pulseSeconds: 1.1 };

export const REFITS = [
  { key: 'thruster', name: 'THRUSTER+', cost: 12, blurb: 'accel +35%' },
  { key: 'tank', name: 'TANK+', cost: 10, blurb: 'fuel max +30, refill' },
  { key: 'tractor', name: 'TRACTOR+', cost: 12, blurb: 'grapple +40px' },
];

export const FRAGMENT_TYPES = {
  ICE: { tint: '#aee8ff', deep: '#5fb6d9', discovery: 'COOLANT', effect: 'thrust burns 25% less', shortHint: 'thrust burns 25% less' },
  ORE: { tint: '#ffd9a0', deep: '#d98a4b', discovery: 'PLATING', effect: 'charge −30%', shortHint: 'cheap charge' },
  ORG: { tint: '#b9f2c0', deep: '#5fae72', discovery: 'GARDEN FEED', effect: 'fuel regrows while docked', shortHint: 'lights FAR ANCHOR ×2' },
};

// The discovery chain: each first-of-type delivery fits a ship system and
// names the next link to chase. ORG is the link that lights the anchor.
export const CHAIN_ORDER = ['ICE', 'ORE', 'ORG'];

// The chain's upper rungs are charting unlocks: once the three delivery
// links are fitted, filling in the map pays in systems — a deeper echo,
// a richer anchor, and finally a harvest bonus on the full chart. Each
// rung needs the one below it, so the ladder never skips.
export const CHART_TIERS = { echo: 5, anchor3: 6, fullChart: 8 };
export const ECHO_SCAN_BONUS = 80;
export const HARVEST_BONUS = 1.1;
