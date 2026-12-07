// Docking at the ring: spend banked cargo on thruster, tank or tractor
// refits — or on a dock refuel that trades cargo for a full tank.
import { REFITS } from './config.js';
import { isDockedAtRing } from './world.js';
import { bankedCargo, pushLog, showBanner } from './state.js';
import { quoteDockRefuel } from './routes.js';
import { playTone } from './audio.js';

export function updateDocking(state, dt) {
  state.docked = isDockedAtRing(state.tug);
  if (state.docked && state.discoveries.ORG && state.fuel < state.fuelMax) {
    state.fuel = Math.min(state.fuelMax, state.fuel + 2.2 * dt);
  }
}

export function buyRefit(state, index) {
  const item = REFITS[index];
  if (!item || !state.docked) return false;
  if (bankedCargo(state) < item.cost) {
    showBanner(state, `${item.name} NEEDS ${item.cost} BANKED CARGO`);
    return false;
  }
  state.spent += item.cost;
  state.refit[item.key] += 1;
  if (item.key === 'tank') {
    state.fuelMax += 30;
    state.fuel = state.fuelMax;
  }
  pushLog(state, `Refit ${item.name} installed — ${item.blurb}`);
  showBanner(state, `REFIT — ${item.name} ONLINE`);
  playTone(540, 0.14, 'square', 0.04);
  return true;
}

export function refitRows(state) {
  return REFITS.map((item, i) => ({
    key: `${i + 1}`,
    name: item.name,
    cost: item.cost,
    blurb: item.blurb,
    level: state.refit[item.key],
    affordable: bankedCargo(state) >= item.cost,
  }));
}

// Dock refuel (F while docked): banked cargo buys a full tank. Spending
// banked cargo never lowers delivered cargo, so the trade costs refit
// savings, not manifest progress.
export function dockRefuel(state) {
  const quote = quoteDockRefuel(state);
  if (!quote.docked) return false;
  if (quote.fuelGain <= 0) {
    showBanner(state, 'FUEL ALREADY FULL');
    return false;
  }
  if (!quote.affordable) {
    showBanner(state, `REFUEL NEEDS ${quote.cost} BANKED CARGO`);
    return false;
  }
  state.spent += quote.cost;
  state.fuel = state.fuelMax;
  state.stats.refuels += 1;
  pushLog(state, `Dock refuel — −${quote.cost} cargo banked, fuel full`);
  showBanner(state, 'REFUELLED — FUEL FULL');
  playTone(440, 0.12, 'square', 0.04);
  return true;
}
