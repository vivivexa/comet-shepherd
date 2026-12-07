// Intake at both destinations: the harvest ring pays face value, the lit
// far anchor pays its multiplier on far-belt cargo (×2, then ×3 once
// the ladder's ANCHOR ×3 rung lands), and the FULL CHART rung adds its
// harvest bonus to every intake. A dark anchor takes nothing.
import { RING, ANCHOR } from './config.js';
import { fragmentValue } from './fragments.js';
import { registerDiscovery } from './discoveries.js';
import { anchorMultOf, harvestMultOf } from './chain.js';
import { pushLog } from './state.js';
import { playTone } from './audio.js';

export function captureFragment(state, fragment, dest = 'ring') {
  const site = dest === 'anchor' ? ANCHOR : RING;
  const mult = anchorMultOf(state);
  let value = fragmentValue(fragment);
  const multiplied = dest === 'anchor' && fragment.belt === 'far';
  if (multiplied) value *= mult;
  value = Math.round(value * harvestMultOf(state));
  state.cargo += value;
  state.manifest[fragment.type] += value;
  state.manifestCount[fragment.type] += 1;
  state.stats.captures += 1;
  if (dest === 'anchor') {
    state.stats.anchorCaptures += 1;
    state.anchorFlash = 1;
  } else {
    state.ringFlash = 1;
  }
  // The cargo pop floats clear above the site so its pill never sits on
  // the torus stroke.
  state.pops.push({
    x: site.x,
    // Anchor pops ride the beacon itself: above it sits the ring's cargo
    // gauge, below it the anchor label, so the centre is the clear spot.
    y: dest === 'anchor' ? site.y : site.y - site.radius - 66,
    text: multiplied ? `+${value} CARGO ×${mult}` : `+${value} CARGO`,
    ttl: 1.8,
    color: dest === 'anchor' ? '#9fe8c9' : '#ffd97a',
  });
  for (let i = 0; i < 22; i += 1) {
    const a = (i / 22) * Math.PI * 2;
    state.particles.push({
      x: site.x + Math.cos(a) * site.radius * 0.7,
      y: site.y + Math.sin(a) * site.radius * 0.7,
      vx: -Math.cos(a) * 60, vy: -Math.sin(a) * 60,
      ttl: 0.7, color: dest === 'anchor' ? '#9fe8c9' : '#ffd97a', r: 2.4,
    });
  }
  if (dest === 'anchor') {
    pushLog(state, `Anchor intake ${fragment.name}: +${value} cargo${multiplied ? ` ×${mult}` : ''} (${fragment.type} ${fragment.purity}%${fragment.belt === 'far' ? ' FAR BELT' : ''})`);
  } else {
    pushLog(state, `Ring intake ${fragment.name}: +${value} cargo (${fragment.type} ${fragment.purity}%)`);
  }
  registerDiscovery(state, fragment);
  playTone(440, 0.12, 'sine', 0.06);
  playTone(660, 0.16, 'sine', 0.05);
  return value;
}

export function updateHarvest(state) {
  const kept = [];
  const anchorOpen = state.discoveries.ORG;
  for (const f of state.fragments) {
    if (f.mode === 'held') { kept.push(f); continue; }
    const ringDist = Math.hypot(f.x - RING.x, f.y - RING.y);
    if (ringDist <= RING.captureRadius) {
      captureFragment(state, f, 'ring');
      if (state.grapple.fragmentId === f.id) state.grapple.fragmentId = null;
      continue;
    }
    const anchorDist = Math.hypot(f.x - ANCHOR.x, f.y - ANCHOR.y);
    if (anchorOpen && anchorDist <= ANCHOR.captureRadius) {
      captureFragment(state, f, 'anchor');
      if (state.grapple.fragmentId === f.id) state.grapple.fragmentId = null;
      continue;
    }
    kept.push(f);
  }
  state.fragments = kept;
}

export function updateEffects(state, dt) {
  if (state.ringFlash > 0) state.ringFlash = Math.max(0, state.ringFlash - dt * 1.4);
  if (state.anchorFlash > 0) state.anchorFlash = Math.max(0, state.anchorFlash - dt * 1.4);
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.ttl -= dt; }
  state.particles = state.particles.filter((p) => p.ttl > 0);
  for (const p of state.pops) { p.y -= 18 * dt; p.ttl -= dt; }
  state.pops = state.pops.filter((p) => p.ttl > 0);
  if (state.banner) {
    state.banner.ttl -= dt;
    if (state.banner.ttl <= 0) state.banner = null;
  }
  if (state.chainFlash) {
    state.chainFlash.ttl -= dt;
    if (state.chainFlash.ttl <= 0) state.chainFlash = null;
  }
  if (state.surveyFlash) {
    state.surveyFlash.ttl -= dt;
    if (state.surveyFlash.ttl <= 0) state.surveyFlash = null;
  }
  if (state.sectorFlash) {
    state.sectorFlash.ttl -= dt;
    if (state.sectorFlash.ttl <= 0) state.sectorFlash = null;
  }
}
