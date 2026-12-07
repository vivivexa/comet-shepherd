// COMET SHEPHERD entry point: fixed-step simulation, rendering and mode routing.
import { VIEW_W, VIEW_H, ANCHOR, DOCK_REFUEL_COST } from './config.js';
import { bankedCargo, createState } from './state.js';
import { readSeedFromUrl } from './random.js';
import { seedOpeningFragments, maybeSpawnFragment, updateFragments } from './fragments.js';
import { updateTug } from './tug.js';
import { nearestGrappleTarget, beginGrapple, updateGrapple, releaseSling, cancelGrapple } from './sling.js';
import { predictTrajectory } from './trajectory.js';
import { fireScan, updateScan } from './scan.js';
import { updateHarvest, updateEffects } from './harvest.js';
import { updateDocking, buyRefit, dockRefuel } from './refit.js';
import { updateSites, isDockedAtDepot, chartedCount, SITE_TOTAL } from './sites.js';
import { chainProgress, nextChainStep, scanRangeOf, anchorMultOf } from './chain.js';
import { activeSurvey, surveyProgressOf, surveysDoneCount, explorationBonus } from './survey.js';
import { sectorProgress, sectorsDoneCount } from './sectors.js';
import { renderSectorLabels } from './render-survey.js';
import { createInput } from './input.js';
import { createAutopilot, updateAutopilot } from './autopilot.js';
import { applyShot } from './shots.js';
import { renderWorld } from './render-world.js';
import { renderRing } from './render-ring.js';
import { renderAnchor } from './render-anchor.js';
import { renderSites, renderSiteTags } from './render-sites.js';
import { renderServiceDrones } from './ambient.js';
import { renderArcs, renderScanPulse } from './render-arcs.js';
import { renderFragments, renderFragmentLabels } from './render-fragments.js';
import { renderTug } from './render-tug.js';
import { renderHud, renderParticles, renderTitle, renderEndScreen, renderPaused } from './hud.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = readSeedFromUrl(window.location.search);
const shot = params.get('shot');
const auto = params.get('auto') === '1';
const starve = params.get('starve') === '1';
const ringOnly = params.get('ringonly') === '1';
const speed = Math.max(1, Math.min(10, Number(params.get('speed')) || 1));

let state = createState({ seed, auto, starve, ringOnly, speed });
seedOpeningFragments(state);
const pilot = createAutopilot();

function resetRun() {
  state = createState({ seed, auto, starve, ringOnly, speed });
  seedOpeningFragments(state);
  pilot.plan = null;
  if (shot) applyShot(state, shot);
  else if (auto) state.mode = 'play';
}

const input = createInput(canvas, {
  onStart() { if (state.mode === 'title') state.mode = 'play'; },
  onRestart() { resetRun(); if (!shot) state.mode = 'play'; },
  onPause() { if (state.mode === 'play') state.paused = !state.paused; },
  onScan() { if (state.mode === 'play' && !state.paused) fireScan(state); },
  onRefit(index) { if (state.mode === 'play' && !state.paused) buyRefit(state, index); },
  onRefuel() { if (state.mode === 'play' && !state.paused) dockRefuel(state); },
  onHoldStart() {
    if (state.mode === 'title') { state.mode = 'play'; return; }
    if (state.mode !== 'play' || state.paused) return;
    if (!state.grapple.fragmentId) {
      const target = nearestGrappleTarget(state);
      if (target) beginGrapple(state, target);
      else fireScan(state);
    }
  },
  onHoldEnd() {
    if (state.mode !== 'play' || state.paused) return;
    if (state.grapple.fragmentId) releaseSling(state);
  },
});

function checkEndConditions() {
  if (state.cargo >= state.cargoGoal) {
    state.mode = 'won';
    cancelGrapple(state);
    return;
  }
  if (state.fuel <= 0) {
    const salvageable = state.fragments.some((f) => {
      if (f.mode !== 'flying') return false;
      if (predictTrajectory(f.x, f.y, f.vx, f.vy, 4).hitAt > 0) return true;
      // A lit anchor can still save the run with a late intake.
      return state.discoveries.ORG
        && predictTrajectory(f.x, f.y, f.vx, f.vy, 4, ANCHOR).hitAt > 0;
    });
    const heldCharge = state.grapple.fragmentId && state.grapple.charge > 0.3;
    // A tug already docked with banked cargo can still buy its way back
    // to a full tank, so an empty tank at the dock is not yet a loss.
    const dockRefuelReady = !state.starve && state.docked && bankedCargo(state) >= DOCK_REFUEL_COST;
    // Nor is an empty tank alongside KESTREL DEPOT while its free fill
    // still waits — the depot refuels before this check ever runs.
    const depotReady = !state.depotSpent && isDockedAtDepot(state);
    if (!salvageable && !heldCharge && !dockRefuelReady && !depotReady) {
      state.mode = 'lost';
      cancelGrapple(state);
    }
  }
}

function stepSimulation(dt) {
  state.time += dt;
  if (state.mode !== 'play' || state.paused) return;
  state.elapsed += dt;

  let frameInput;
  if (auto) {
    frameInput = { thrustX: 0, thrustY: 0, aimAngle: state.grapple.aimAngle, holding: false };
    updateAutopilot(state, frameInput, pilot, dt);
  } else {
    frameInput = input.poll(state);
  }

  if (starve) state.fuel = Math.max(0, state.fuel - 5 * dt);

  updateTug(state, frameInput, dt);
  updateGrapple(state, frameInput, dt);
  maybeSpawnFragment(state, dt);
  updateFragments(state, dt);
  updateScan(state, dt);
  updateHarvest(state);
  updateDocking(state, dt);
  updateSites(state, dt);
  updateEffects(state, dt);
  checkEndConditions();
}

function render() {
  renderWorld(ctx, state);
  renderArcs(ctx, state);
  renderRing(ctx, state);
  renderAnchor(ctx, state);
  renderSites(ctx, state);
  renderSectorLabels(ctx, state);
  renderServiceDrones(ctx, state);
  renderScanPulse(ctx, state);
  renderFragments(ctx, state);
  renderTug(ctx, state);
  renderSiteTags(ctx, state);
  renderFragmentLabels(ctx, state);
  renderParticles(ctx, state);
  renderHud(ctx, state);
  if (state.mode === 'title') renderTitle(ctx, state);
  if (state.mode === 'won' || state.mode === 'lost') renderEndScreen(ctx, state);
  if (state.paused && state.mode === 'play') renderPaused(ctx);
}

if (shot) applyShot(state, shot);
else if (auto) state.mode = 'play';

window.__shepherd = {
  get state() { return state; },
  summary() {
    return {
      mode: state.mode,
      paused: state.paused,
      cargo: state.cargo,
      fuel: Math.round(state.fuel * 10) / 10,
      elapsed: Math.round(state.elapsed * 10) / 10,
      fragments: state.fragments.length,
      slings: state.stats.slings,
      captures: state.stats.captures,
      anchorCaptures: state.stats.anchorCaptures,
      refuels: state.stats.refuels,
      depotRefuels: state.stats.depotRefuels,
      depotSpent: state.depotSpent,
      depotDocked: state.depotDocked,
      relicRevealed: state.relicRevealed,
      sitesCharted: chartedCount(state),
      siteTotal: SITE_TOTAL,
      charted: { ...state.charted },
      ventBoosts: state.stats.ventBoosts,
      spireMines: state.stats.spireMines,
      spireCooldown: Math.round(state.spireCooldown * 10) / 10,
      salvages: state.stats.salvages,
      wreckSalvaged: state.wreckSalvaged,
      discoveries: { ...state.discoveries },
      unlocks: { ...state.unlocks },
      chainDone: chainProgress(state).done,
      chainTotal: chainProgress(state).total,
      chainNext: nextChainStep(state)?.key ?? null,
      chainSteps: chainProgress(state).steps.map((s) => `${s.key}:${s.status}`),
      scanRange: scanRangeOf(state),
      anchorMult: anchorMultOf(state),
      surveysDone: surveysDoneCount(state),
      surveyBonus: explorationBonus(state),
      surveyActive: activeSurvey(state)?.key ?? null,
      surveyActiveProgress: activeSurvey(state) ? surveyProgressOf(state, activeSurvey(state).key) : 0,
      surveysList: [...state.surveys.done],
      sectorsDone: sectorsDoneCount(state),
      sectorProgress: sectorProgress(state).map((s) => `${s.key}:${s.charted}/${s.total}${s.done ? ':done' : ''}`),
      scans: state.stats.scans,
      grappled: Boolean(state.grapple.fragmentId),
    };
  },
  restart() { resetRun(); state.mode = 'play'; },
};

const STEP = 1 / 60;
let last = performance.now();
let accumulator = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const delta = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.staging) {
    render();
    return;
  }
  accumulator += delta * speed;
  let guard = 0;
  while (accumulator >= STEP && guard < 40) {
    stepSimulation(STEP);
    accumulator -= STEP;
    guard += 1;
  }
  render();
}

render();
requestAnimationFrame(frame);
