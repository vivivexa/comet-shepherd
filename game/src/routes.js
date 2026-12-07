// Route pricing: every fragment carries two priced slings — the safe ring
// run and the richer far-anchor run — and the tug itself carries a priced
// flight home to the ring dock, so every route decision is two-way: what
// the sling burns, what it pays, and whether the tank still gets the tug
// home to refuel. The HUD quotes these numbers verbatim.
import { RING, ANCHOR, DOCK_REFUEL_COST, RETURN_SAFETY_MARGIN } from './config.js';
import { bankedCargo, findFragment, nextChainType, thrustFuelRate } from './state.js';
import { anchorMultOf, harvestMultOf } from './chain.js';
import { solveSlingTo } from './trajectory.js';

// Price one destination for one fragment: solve the sling, then quote its
// burn and payout. A dark anchor is quoted locked, never priced.
export function priceRoute(state, fragment, dest) {
  const target = dest === 'anchor' ? ANCHOR : RING;
  if (dest === 'anchor' && !anchorLit(state)) {
    return { dest, target, locked: true, hit: false, burn: 0, payout: 0, net: -Infinity, angle: 0, charge: 0, pred: null };
  }
  const sol = solveSlingTo(state, fragment, target);
  const payout = estimatePayout(state, fragment, sol.pred, dest);
  return {
    dest,
    target,
    locked: false,
    hit: sol.hit,
    burn: sol.burn,
    payout,
    net: payout - sol.burn,
    angle: sol.angle,
    charge: sol.charge,
    pred: sol.pred,
  };
}

// Quote both routes and pick the winner: a hitting anchor run wins when its
// net (payout − burn) beats the ring's; otherwise the ring is the safe pick.
// Solving is grid search, so quotes are memoised per fragment position cell:
// the arcs, the fragment pill and the route panel all read the same quote.
let quoteCache = { key: '', quote: null };

export function quoteSling(state, fragment) {
  const key = [
    fragment.id,
    Math.round(fragment.x / 10),
    Math.round(fragment.y / 10),
    Math.round(state.tug.vx / 25),
    Math.round(state.tug.vy / 25),
    state.discoveries.ICE ? 1 : 0,
    state.discoveries.ORE ? 1 : 0,
    state.discoveries.ORG ? 1 : 0,
    state.unlocks.anchor3 ? 1 : 0,
    state.unlocks.fullChart ? 1 : 0,
  ].join(':');
  if (quoteCache.key === key && quoteCache.quote) return quoteCache.quote;
  const ring = priceRoute(state, fragment, 'ring');
  const anchor = priceRoute(state, fragment, 'anchor');
  let chosen = ring;
  if (anchor.hit && (!ring.hit || anchor.net > ring.net)) chosen = anchor;
  const other = chosen === anchor ? ring : anchor;
  const quote = { ring, anchor, chosen, other, unlock: nextChainType(state) };
  quoteCache = { key, quote };
  return quote;
}

export function anchorLit(state) {
  return state.discoveries.ORG;
}

// Cargo a route pays on arrival: mass × purity, a speed bonus from the
// predicted capture speed, and a distance bonus for the long haul. The
// anchor multiplies far-belt cargo by the ladder's live multiplier,
// and the FULL CHART bonus sweetens every arrival — the quote always
// matches what intake will actually pay.
export function estimatePayout(state, fragment, pred, dest) {
  const speed = pred && pred.hitSpeed > 0 ? pred.hitSpeed : Math.hypot(fragment.vx, fragment.vy);
  const purityFactor = 0.4 + fragment.purity / 180;
  const speedBonus = Math.min(2.5, speed * 0.01);
  const haul = pred ? Math.max(0, pred.endX - fragment.spawnX) : Math.max(0, fragment.x - fragment.spawnX);
  const farBonus = haul * 0.0025;
  let value = Math.max(4, Math.round(fragment.mass * purityFactor + speedBonus + farBonus));
  if (dest === 'anchor' && fragment.belt === 'far') value *= anchorMultOf(state);
  return Math.round(value * harvestMultOf(state));
}

// The fragment the route panel quotes: the held one, else the chain's next
// link when scanned, else a far-belt fragment once the anchor is lit, else
// the nearest scanned fragment.
export function selectedFragment(state) {
  const held = state.grapple.fragmentId ? findFragment(state, state.grapple.fragmentId) : null;
  if (held) return held;
  const chainType = nextChainType(state);
  if (chainType) {
    const chainTarget = state.fragments.find((f) => f.scanned && f.type === chainType);
    if (chainTarget) return chainTarget;
  }
  if (anchorLit(state)) {
    const far = state.fragments.find((f) => f.scanned && f.belt === 'far');
    if (far) return far;
  }
  let best = null;
  let bestDist = Infinity;
  for (const f of state.fragments) {
    if (!f.scanned) continue;
    const d = Math.hypot(f.x - state.tug.x, f.y - state.tug.y);
    if (d < bestDist) { best = f; bestDist = d; }
  }
  return best || state.fragments[0] || null;
}

// Price the tug's flight home: the burn to fly from its current position
// and velocity back inside the ring's dock radius. The quote is built
// from the same thrust fuel rate the tug actually burns — cruise time
// over the remaining distance plus braking time for its current speed,
// discounted when its momentum already carries it toward the ring and
// surcharged when it is flying away. The verdict is FUEL OK only when
// the tank covers the return burn plus a safety margin.
export function priceReturnRoute(state) {
  const tug = state.tug;
  const dx = RING.x - tug.x;
  const dy = RING.y - tug.y;
  const dist = Math.hypot(dx, dy);
  const docked = dist <= RING.dockRadius;
  const speed = Math.hypot(tug.vx, tug.vy);
  const closingSpeed = dist > 1 ? (tug.vx * dx + tug.vy * dy) / dist : 0;
  // Arrive 56px short of the ring centre: inside the dock radius with
  // room to spare, so the quote never prices flying into the torus.
  const travel = Math.max(0, dist - 56);
  const cruiseSeconds = travel / 150;
  const brakeSeconds = (speed / 260) * 0.8;
  const momentumFactor = Math.max(0.55, Math.min(1.6, 1 - closingSpeed / 300));
  const burn = docked
    ? 0
    : Math.max(1, Math.round(thrustFuelRate(state) * (cruiseSeconds + brakeSeconds) * momentumFactor));
  return {
    burn,
    dist: Math.round(dist),
    closingSpeed: Math.round(closingSpeed),
    docked,
    fuelOk: state.fuel >= burn + RETURN_SAFETY_MARGIN,
    margin: Math.round(state.fuel - burn),
  };
}

// Price a dock refuel: a full tank in exchange for banked cargo. The
// quote is readable anywhere (the route panel shows the cost before the
// tug flies home); the trade itself only executes while docked.
export function quoteDockRefuel(state) {
  const ret = priceReturnRoute(state);
  const banked = bankedCargo(state);
  const fuelGain = Math.max(0, Math.round(state.fuelMax - state.fuel));
  return {
    cost: DOCK_REFUEL_COST,
    fuelGain,
    banked,
    docked: ret.docked,
    affordable: banked >= DOCK_REFUEL_COST,
    canRefuel: ret.docked && banked >= DOCK_REFUEL_COST && fuelGain > 0,
  };
}
