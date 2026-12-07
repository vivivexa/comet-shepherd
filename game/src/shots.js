// Deterministic screenshot staging (?shot=cover|scan|discovery|end&seed=7).
// Each stage builds a real game state through the same systems the player
// uses: route quotes, the discovery chain and both destinations are live.
import { ANCHOR } from './config.js';
import { makeFragment } from './fragments.js';
import { beginGrapple } from './sling.js';
import { solveSlingTo } from './trajectory.js';
import { pushLog, showBanner } from './state.js';

function baseStage(state) {
  state.mode = 'play';
  state.paused = false;
  state.time = 12.4;
  state.elapsed = 96;
  state.fragments = [];
  state.particles = [];
  state.pops = [];
  state.log = [];
  state.depotSpent = false;
  state.depotDocked = false;
  state.relicRevealed = false;
  state.charted = { ring: true, belt: true, depot: true, anchor: false, relic: false, vent: false, spire: false, wreck: false };
  state.unlocks = { echo: false, anchor3: false, fullChart: false };
  state.chainFlash = null;
  state.spireCooldown = 0;
  state.wreckSalvaged = false;
  state.surveys = { done: [], progress: {}, bonus: 0 };
  state.surveyFlash = null;
  state.sectorsDone = {};
  state.sectorBonus = 0;
  state.sectorFlash = null;
}

// Cover, hero composition: SHEPHERD-1 is the largest silhouette in the
// frame, centre-left and driving hard under a long plume, its tractor
// beam thrown diagonally up to far-belt K-9 while the priced anchor arc
// bends around Thessa's limb. K-13 slides into the harvest ring at the
// upper right — a second live action that never covers the tug. The
// discovery ladder stands four rungs climbed — COOLANT, PLATING and
// GARDEN FEED fitted, the anchor lit, DEEP ECHO widening the scan —
// with ANCHOR ×3 pulsing as the next rung and FULL CHART still locked.
// The frame's edges carry the wider map of eight places, five charted:
// KESTREL DEPOT waits with its free fill upper left, the ICE VENT
// breathes on the limb below, the FAR BELT lane runs low — while the
// CHOIR RELIC, DRIFT WRECK and ORE SPIRE still wait unscanned, one
// pulse away from the chart that triples the anchor. The survey
// strip shows the VENT ICE contract earned and CHART RELIC in hand,
// and each sector label stands one chart short of surveyed — three
// regions nearly finished, exploration visibly mid-flight.
function stageCover(state) {
  baseStage(state);
  state.cargo = 42;
  state.fuel = 57;
  state.discoveries = { ICE: true, ORE: true, ORG: true };
  state.charted.anchor = true;
  state.charted.vent = true;
  state.unlocks.echo = true;
  state.chainFlash = { key: 'ECHO', ttl: 1.8 };
  state.manifest = { ICE: 16, ORE: 12, ORG: 10 };
  state.manifestCount = { ICE: 2, ORE: 1, ORG: 1 };
  state.ringFlash = 0.9;

  const k9 = makeFragment(state, { name: 'K-9', x: 495, y: 205, vx: 44, vy: -10, type: 'ORE', purity: 55, mass: 13, scanned: true, belt: 'far' });
  const k7 = makeFragment(state, { name: 'K-7', x: 175, y: 225, vx: 62, vy: -10, type: 'ICE', purity: 70, mass: 14, scanned: true });
  const k3 = makeFragment(state, { name: 'K-3', x: 120, y: 300, vx: 82, vy: -42, type: 'ORG', purity: 42, mass: 12, scanned: true, belt: 'far' });
  // K-13 rides its sling into the ring mouth at the upper right.
  const k13 = makeFragment(state, { name: 'K-13', x: 678, y: 252, vx: 235, vy: 87, type: 'ICE', purity: 66, mass: 12, scanned: true, mode: 'flying' });
  k13.trail = [];
  for (let i = 0; i < 17; i += 1) {
    const t = i / 16;
    const x = 545 + (678 - 545) * t;
    const y = 218 + (252 - 218) * t + Math.sin(t * Math.PI) * 10;
    k13.trail.push({ x, y });
  }
  k7.trail = [{ x: 118, y: 238 }, { x: 144, y: 231 }, { x: 162, y: 227 }];
  k3.trail = [{ x: 66, y: 318 }, { x: 86, y: 310 }, { x: 104, y: 304 }];
  state.fragments.push(k9, k7, k3, k13);

  // Intake burst: sparks spraying off the ring mouth as K-13 arrives.
  for (let i = 0; i < 26; i += 1) {
    const a = Math.PI + (i / 25 - 0.5) * 2.0;
    const r = 62 + (i % 5) * 8;
    state.particles.push({
      x: 802 + Math.cos(a) * r, y: 298 + Math.sin(a) * r,
      vx: Math.cos(a) * (70 + (i % 4) * 22), vy: Math.sin(a) * (70 + (i % 4) * 22),
      ttl: 0.75, color: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#ffd97a' : '#aee8ff', r: 2.8,
    });
  }

  // The tug drives diagonally up-right toward its catch; the anchor run
  // is solved with that tow velocity already in the prediction.
  state.tug.x = 300;
  state.tug.y = 318;
  state.tug.angle = -0.55;
  state.tug.vx = Math.cos(-0.55) * 165;
  state.tug.vy = Math.sin(-0.55) * 165;
  state.tug.thrustX = Math.cos(-0.55);
  state.tug.thrustY = Math.sin(-0.55);
  state.tug.thrusting = true;

  beginGrapple(state, k9);
  const plan = solveSlingTo(state, k9, ANCHOR);
  state.grapple.aimAngle = plan.angle;
  state.grapple.charge = plan.charge;

  // One survey earned (the vent purified an ICE shard), the relic
  // contract in hand; every sector one chart from surveyed.
  state.surveys.done = ['vent-ice'];
  state.surveys.progress = { 'vent-ice': 1 };
  state.surveys.bonus = 4;

  pushLog(state, 'ICE VENT charted — grapple near it for +ICE');
  pushLog(state, 'SURVEY — VENT ICE complete +4 cargo');
  pushLog(state, 'CHAIN — DEEP ECHO unlocked · scan +80');
}

// Scan: the echo pulse answers three fragments, one of them far-belt,
// and its edge touches two dark places at once — the CHOIR RELIC
// answers in mint as its rich cluster drifts out, and the ICE VENT
// charts in ice cyan on the limb below, its name lighting up as the
// answer ring closes around it. Five places now stand charted, yet
// the ladder shows DEEP ECHO still locked behind the missing ORG
// feed — the map alone does not climb; ORE is the next rung, the
// anchor stands dark, and the spire and wreck wait beyond the pulse.
// The same pulse pays twice over: the CHART RELIC survey lands
// (its chip flashes earned) and WEST REACH completes — the first
// sector surveyed, its label flashing mint on the map.
function stageScan(state) {
  baseStage(state);
  state.cargo = 18;
  state.fuel = 74;
  state.discoveries = { ICE: true, ORE: false, ORG: false };
  state.charted.vent = true;
  state.manifest = { ICE: 8, ORE: 0, ORG: 0 };
  state.manifestCount = { ICE: 2, ORE: 0, ORG: 0 };
  // Same hero composition as the cover: the tug large and centre-left,
  // banked under thrust while its echo answers the field around it.
  state.tug.x = 318; state.tug.y = 318;
  state.tug.angle = -0.7;
  state.tug.vx = 110; state.tug.vy = -40;
  state.tug.thrusting = true;
  const a = makeFragment(state, { name: 'K-5', x: 165, y: 222, vx: 95, vy: -25, type: 'ICE', purity: 64, mass: 12, scanned: true });
  const b = makeFragment(state, { name: 'K-11', x: 510, y: 215, vx: 90, vy: -40, type: 'ORG', purity: 48, mass: 10, scanned: true });
  const c = makeFragment(state, { name: 'K-2', x: 215, y: 452, vx: 100, vy: -35, type: 'ORE', purity: 71, mass: 13, scanned: true, belt: 'far' });
  a.trail = [{ x: 118, y: 236 }, { x: 142, y: 229 }, { x: 156, y: 224 }];
  b.trail = [{ x: 464, y: 230 }, { x: 484, y: 223 }, { x: 498, y: 218 }];
  c.trail = [{ x: 164, y: 468 }, { x: 192, y: 460 }, { x: 204, y: 455 }];
  state.fragments.push(a, b, c);
  // The pulse reaches the relic: its rich cluster — two heavy, pure
  // far-belt shards — drifts out of the vortex, charted by the scan.
  state.relicRevealed = true;
  state.charted.relic = true;
  const richA = makeFragment(state, { name: 'K-4', x: 145, y: 308, vx: 26, vy: -22, type: 'ORG', purity: 70, mass: 11, scanned: true, belt: 'far' });
  const richB = makeFragment(state, { name: 'K-6', x: 150, y: 428, vx: 30, vy: -28, type: 'ORE', purity: 68, mass: 12, scanned: true, belt: 'far' });
  richA.trail = [{ x: 100, y: 322 }, { x: 122, y: 314 }];
  richB.trail = [{ x: 108, y: 442 }, { x: 128, y: 434 }];
  state.fragments.push(richA, richB);
  // The echo is near full sweep: every fragment inside it has answered,
  // and the vent rings back as the pulse charts it.
  state.scan.pulse = { x: state.tug.x, y: state.tug.y, t: 0.86, radius: 260, answered: [a.id, b.id, c.id, richA.id, richB.id], relicAnswered: true, sitesAnswered: ['vent'] };
  for (const f of [a, b, c]) {
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2;
      state.particles.push({
        x: f.x + Math.cos(ang) * (f.radius + 12), y: f.y + Math.sin(ang) * (f.radius + 12),
        vx: Math.cos(ang) * 46, vy: Math.sin(ang) * 46,
        ttl: 0.6, color: '#aee8ff', r: 2.2,
      });
    }
  }
  // No composition pops: the small name tags and the answering rings
  // carry the scan result without adding pills to the frame.
  // The pulse just paid the CHART RELIC survey and completed WEST
  // REACH — chip and sector label both flash their moment.
  state.surveys.done = ['chart-relic'];
  state.surveys.progress = { 'chart-relic': 1 };
  state.surveys.bonus = 6;
  state.surveyFlash = { key: 'chart-relic', ttl: 1.9 };
  state.sectorsDone = { west: true };
  state.sectorBonus = 4;
  state.sectorFlash = { key: 'west', ttl: 1.9 };
  showBanner(state, 'SCAN — 3 FRAGMENTS ANSWER', 3);
  pushLog(state, 'Echo scan: 3 compositions revealed');
  pushLog(state, 'SURVEY — CHART RELIC complete +6 cargo');
  pushLog(state, 'SECTOR SURVEYED — WEST REACH +4');
}

// Discovery: the first ORG delivery fits the GARDEN FEED — a +24
// cargo pop on a dark pill, two shells of sparks off the torus — and
// the ladder cascades: the feed lights and charts the far anchor,
// the fuller map deepens the echo, and the echo's chart triples the
// anchor, each rung logged as it lands. The same deepened pulse
// charts the DRIFT WRECK, and that chart pays twice more: the CHART
// WRECK survey lands (the banner's headline, its chip flashing) and
// THESSA LIMB completes — two sectors surveyed, the ×3 node still
// flashing on the ladder, only the ORE SPIRE waiting unscanned.
function stageDiscovery(state) {
  baseStage(state);
  state.cargo = 58;
  state.fuel = 49;
  state.spent = 0;
  state.discoveries = { ICE: true, ORE: true, ORG: true };
  state.charted.anchor = true;
  state.charted.vent = true;
  state.charted.wreck = true;
  state.unlocks.echo = true;
  state.unlocks.anchor3 = true;
  state.chainFlash = { key: 'ANCHOR3', ttl: 2.0 };
  state.manifest = { ICE: 6, ORE: 5, ORG: 24 };
  state.manifestCount = { ICE: 2, ORE: 1, ORG: 1 };
  // Hero tug docked at the ring's mouth, nose in, refit bay open below.
  state.tug.x = 600; state.tug.y = 385;
  state.tug.angle = -0.45;
  state.tug.vx = 0; state.tug.vy = 0;
  state.tug.thrusting = false;
  state.docked = true;
  state.ringFlash = 0.9;
  state.anchorFlash = 0.85;
  state.relicRevealed = true;
  state.charted.relic = true;
  const inbound = makeFragment(state, { name: 'K-8', x: 300, y: 235, vx: 150, vy: -38, type: 'ORG', purity: 52, mass: 12, scanned: true });
  const far = makeFragment(state, { name: 'K-6', x: 228, y: 448, vx: 120, vy: -55, type: 'ICE', purity: 58, mass: 10, scanned: true, belt: 'far' });
  inbound.trail = [];
  for (let i = 0; i < 12; i += 1) {
    const t = i / 11;
    inbound.trail.push({ x: 178 + (300 - 178) * t, y: 262 + (235 - 262) * t + Math.sin(t * Math.PI) * -8 });
  }
  far.trail = [{ x: 168, y: 470 }, { x: 198, y: 458 }, { x: 215, y: 452 }];
  state.fragments.push(inbound, far);
  // Cargo pop floats left of the ring at headline size, clear of the
  // route panel above.
  state.pops.push({ x: 612, y: 248, text: '+24 CARGO', ttl: 1.6, color: '#ffd97a', big: true });
  // Intake burst at the ring, thrown wide: two shells of sparks spraying
  // off the torus mouth so the delivery reads as an event, not a tick.
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    const speed = 90 + (i % 5) * 30;
    const rr = 50 + (i % 4) * 12;
    state.particles.push({ x: 802 + Math.cos(a) * rr, y: 298 + Math.sin(a) * rr, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, ttl: 0.85, color: i % 3 === 0 ? '#ffffff' : '#ffd97a', r: 3.6 });
  }
  for (let i = 0; i < 28; i += 1) {
    const a = (i / 28) * Math.PI * 2 + 0.16;
    state.particles.push({ x: 802 + Math.cos(a) * 92, y: 298 + Math.sin(a) * 92, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, ttl: 0.7, color: '#aee8ff', r: 2.8 });
  }
  // The deepened echo still hangs in the air at its wider sweep: its
  // ping line runs from the docked tug to the wreck it just named.
  state.scan.pulse = { x: state.tug.x, y: state.tug.y, t: 0.92, radius: 340, answered: [inbound.id, far.id], relicAnswered: false, sitesAnswered: ['wreck'] };
  // Three surveys earned, the wreck's pod next in hand; the wreck
  // chart just completed THESSA LIMB — two sectors surveyed.
  state.surveys.done = ['chart-relic', 'vent-ice', 'chart-wreck'];
  state.surveys.progress = { 'chart-relic': 1, 'vent-ice': 1, 'chart-wreck': 1 };
  state.surveys.bonus = 15;
  state.surveyFlash = { key: 'chart-wreck', ttl: 2.0 };
  state.sectorsDone = { west: true, limb: true };
  state.sectorBonus = 8;
  state.sectorFlash = { key: 'limb', ttl: 2.0 };
  showBanner(state, 'SURVEY COMPLETE — CHART WRECK +5 CARGO', 3);
  pushLog(state, 'Ring intake K-4: +24 cargo (ORG 71%)');
  pushLog(state, 'SURVEY — CHART WRECK complete +5 cargo');
  pushLog(state, 'SECTOR SURVEYED — THESSA LIMB +4');
}

function stageEnd(state) {
  baseStage(state);
  state.cargo = 63;
  state.fuel = 31;
  state.manifest = { ICE: 9, ORE: 7, ORG: 7 };
  state.manifestCount = { ICE: 2, ORE: 1, ORG: 1 };
  state.discoveries = { ICE: true, ORE: true, ORG: true };
  state.unlocks = { echo: true, anchor3: true, fullChart: true };
  state.depotSpent = true;
  state.relicRevealed = true;
  state.charted = { ring: true, belt: true, depot: true, anchor: true, relic: true, vent: true, spire: true, wreck: true };
  state.wreckSalvaged = true;
  // A survey-led run: every contract filed, every sector surveyed —
  // exploration paid 40 of the 63 cargo on the manifest.
  state.surveys.done = ['chart-relic', 'vent-ice', 'chart-wreck', 'salvage-wreck', 'mine-spire'];
  state.surveys.progress = { 'chart-relic': 1, 'vent-ice': 1, 'chart-wreck': 1, 'salvage-wreck': 1, 'mine-spire': 2 };
  state.surveys.bonus = 28;
  state.sectorsDone = { west: true, limb: true, east: true };
  state.sectorBonus = 12;
  state.stats = { slings: 7, captures: 4, scans: 7, anchorCaptures: 2, refuels: 1, depotRefuels: 1, ventBoosts: 1, spireMines: 2, salvages: 1, sitesCharted: 8 };
  state.tug.x = 700; state.tug.y = 340;
  state.tug.angle = -0.6;
  state.tug.vx = 0; state.tug.vy = 0;
  state.tug.thrusting = false;
  state.mode = 'won';
  pushLog(state, 'SURVEY — MINE SPIRE complete +8 cargo');
  pushLog(state, 'Manifest complete — 63 cargo delivered');
}

export function applyShot(state, shot) {
  state.staging = shot;
  if (shot === 'cover') stageCover(state);
  else if (shot === 'scan') stageScan(state);
  else if (shot === 'discovery') stageDiscovery(state);
  else if (shot === 'end') stageEnd(state);
  else state.staging = null;
}
