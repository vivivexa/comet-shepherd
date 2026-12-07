// Comet fragments: spawning, drift under gravity, trails and cargo value.
import { VIEW_W, VIEW_H, HUD_H, FAR_BELT } from './config.js';
import { integrateBody } from './gravity.js';
import { spawnIntervalFor } from './world.js';

const NAMES = ['K-7', 'K-9', 'K-3', 'K-5', 'K-11', 'K-2', 'K-13', 'K-4', 'K-8', 'K-6'];

export function makeFragment(state, spec = {}) {
  const rng = state.rng;
  const id = state.nextFragmentId;
  state.nextFragmentId += 1;
  const roll = rng.next();
  const type = spec.type || (roll < 0.4 ? 'ICE' : roll < 0.75 ? 'ORE' : 'ORG');
  const belt = spec.belt === 'far' ? 'far' : 'near';
  // Far-belt shards ride in heavier and purer: their base cargo is worth
  // more before the anchor's double payout is even counted.
  const mass = spec.mass ?? (belt === 'far' ? rng.int(12, 16) : rng.int(8, 16));
  return {
    id,
    name: spec.name || NAMES[(id - 1) % NAMES.length],
    x: spec.x ?? -24,
    y: spec.y ?? rng.range(110, 500),
    vx: spec.vx ?? rng.range(26, 58),
    vy: spec.vy ?? rng.range(-16, 16),
    type,
    belt,
    dest: null,
    purity: spec.purity ?? (belt === 'far' ? rng.int(48, 88) : rng.int(32, 86)),
    mass,
    radius: 12 + mass * 0.55,
    scanned: Boolean(spec.scanned),
    ventBoosted: false,
    mode: spec.mode || 'drift',
    spin: rng.range(-0.7, 0.7),
    angle: rng.range(0, Math.PI * 2),
    shapeSeed: rng.range(0, 100),
    trail: [],
    bornAt: state.elapsed,
    spawnX: spec.x ?? -24,
  };
}

export function seedOpeningFragments(state) {
  state.fragments.push(makeFragment(state, { name: 'K-7', x: 185, y: 175, vx: 34, vy: 8, type: 'ICE', purity: 70, mass: 13 }));
  state.fragments.push(makeFragment(state, { name: 'K-9', x: 240, y: 380, vx: 40, vy: -6, type: 'ORE', purity: 55, mass: 12 }));
  state.fragments.push(makeFragment(state, { name: 'K-3', x: 110, y: 432, vx: 44, vy: -26, type: 'ORG', purity: 42, mass: 12, belt: 'far' }));
}

export function maybeSpawnFragment(state, dt) {
  state.spawnTimer -= dt;
  if (state.spawnTimer > 0 || state.fragments.length >= 6) return;
  state.spawnTimer = spawnIntervalFor(state);
  const rng = state.rng;
  const fromTop = state.elapsed > 70 && rng.next() < 0.35;
  // Far-belt shards enter low on Thessa's far side and climb against the
  // well: the long haul across the planet is what the anchor pays double for.
  const farBelt = !fromTop && rng.next() < FAR_BELT.spawnChance;
  const spec = farBelt
    ? { x: -24, y: rng.range(FAR_BELT.minY, FAR_BELT.maxY), vx: rng.range(40, 58), vy: rng.range(-38, -24), belt: 'far' }
    : fromTop
      ? { x: rng.range(60, 420), y: HUD_H - 16, vx: rng.range(14, 40), vy: rng.range(18, 36) }
      : { x: -24, y: rng.range(105, 510), vx: rng.range(28, 62), vy: rng.range(-18, 18) };
  state.fragments.push(makeFragment(state, spec));
  state.spawnCount += 1;
}

export function updateFragments(state, dt) {
  const kept = [];
  for (const f of state.fragments) {
    if (f.mode === 'held') {
      f.trail.length = 0;
      kept.push(f);
      continue;
    }
    integrateBody(f, dt, 1);
    f.angle += f.spin * dt;
    f.trail.push({ x: f.x, y: f.y });
    if (f.trail.length > 26) f.trail.shift();
    const speed = Math.hypot(f.vx, f.vy);
    if (f.mode === 'flying' && speed < 55) f.mode = 'drift';
    const gone = f.x < -90 || f.x > VIEW_W + 90 || f.y < HUD_H - 90 || f.y > VIEW_H + 40;
    if (!gone) kept.push(f);
  }
  state.fragments = kept;
}

export function fragmentValue(fragment) {
  const speed = Math.hypot(fragment.vx, fragment.vy);
  const purityFactor = 0.4 + fragment.purity / 180;
  const speedBonus = Math.min(2.5, speed * 0.01);
  const farBonus = Math.max(0, (fragment.x - fragment.spawnX)) * 0.0025;
  return Math.max(4, Math.round(fragment.mass * purityFactor + speedBonus + farBonus));
}

// Small name tag only — prices live on the grappled fragment's pill and
// the route panel, never on drifting shards. The far-belt tag carries
// the anchor's live multiplier, so the ladder's ×3 rung shows here too.
export function fragmentLabel(state, fragment) {
  if (!fragment.scanned) return `${fragment.name} · ?`;
  const mult = state.unlocks.anchor3 ? 3 : 2;
  return `${fragment.name} · ${fragment.type} ${fragment.purity}%${fragment.belt === 'far' ? ` ×${mult}` : ''}`;
}
