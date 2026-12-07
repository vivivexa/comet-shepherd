# COMET SHEPHERD: a space exploration game

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/vivivexa/comet-shepherd/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/vivivexa/comet-shepherd/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

You are the pilot of tug **SHEPHERD-1**, stationed over the gravity well of planet **THESSA**.
Comet fragments drift in from the dark — ice, ore and organics frozen into glittering shards.
Your job is not to chase them down and haul them home. Your job is to *shepherd* them: grapple a
fragment, read its two priced routes, charge the sling, and let go at the exact moment the curve
falls into a destination. The safe destination is the golden **HARVEST RING**. The rich one is
the **FAR ANCHOR**, a small outpost across Thessa that pays **double** for far-belt cargo — once
the discovery ladder has woken it, and **triple** once the charted map climbs a rung further.
Every fragment you deliver teaches the ship something new, and every rung changes how the next
sling should be flown. Deliver **60 cargo** before the fuel runs dry.

## How to play

- **WASD / arrow keys** — thrust with momentum and drift (watch the plume; Thessa tugs at you too)
- **SPACE / mouse hold** — grapple the nearest fragment within tractor range and charge the sling;
  the dashed amber arc predicts the gravity-bent path live to the chosen destination, a thin ghost
  arc shows the solved route to the other one, and longer charges cost more fuel
- **Release** — sling the fragment; if it enters the harvest ring or the lit far anchor it becomes
  cargo, scored by composition, mass and speed — farther, faster fragments pay more
- **E** (or SPACE with nothing in grapple range) — echo scan: nearby fragments answer and reveal
  their composition (ICE / ORE / ORG and purity); far-belt shards also reveal their anchor
  multiplier tag (×2, then ×3 once the ladder earns it)
- **Three priced routes** — a grappled fragment's pill and the ROUTE panel quote both destinations
  (ring burn vs anchor burn — the anchor's tighter capture window carries a precision surcharge —
  and the cargo each pays, with the chosen route highlighted) **plus the RETURN price**: the burn
  to fly the tug itself home to the ring dock from its current position and velocity, with a
  `FUEL OK` / `LOW — dock soon` verdict, so every sling decision is two-way
- **Far belt** — heavier, purer shards that enter low on Thessa's far side; their base cargo is
  worth more anywhere, and the far anchor pays that base value double
- **KESTREL DEPOT** — a small refuel station in the upper left (tank, docking arm, guide lights):
  dock beside it and the tank fills **free, once per run** — afterwards its tag reads
  `DEPOT SPENT`. The low-fuel warning points at it while the free fill waits, and the autopilot
  takes it whenever it is the nearer rescue
- **CHOIR RELIC** — a dim vortex on the far left, labelled `CHOIR RELIC — unscanned`: an echo
  scan that touches it charts a **rich cluster** of two heavy, high-purity far-belt fragments
  (`CHOIR RELIC — rich cluster charted` in the log), worth a detour before the anchor even lights
- **Chart the map — 8 sites** — the arena holds eight named places and the HUD counts them
  (`SITES 3/8` at launch: HARVEST RING, FAR BELT, KESTREL DEPOT). The FAR ANCHOR charts when
  ORG lights it; the relic, vent, spire and wreck start as dim `— unscanned` silhouettes and
  chart when an echo scan touches them (`NEW SITE CHARTED — …` banner + log line + the counter
  ticks up). Charting is exploration made visible: every place you name starts paying you back
- **ICE VENT** — a crystal vent breathing cold vapour on Thessa's limb: once charted, an ICE
  fragment grappled inside its plume gains **+18% purity** (`VENT +18% ICE` pop), so the low
  lane turns ordinary ice into premium coolant cargo
- **ORE SPIRE** — a vein-lit rock tower low on the right: once charted, hold station beside it
  and the drill mines **+8 ORE** straight into the hold, then the veins cool for 20 seconds
  (`ORE SPIRE · COOLING`) before they pay again — income for shepherds who route past it
- **DRIFT WRECK** — a broken hull adrift top-centre, SOS light blinking: chart it with a scan,
  then close in to salvage its **ORG pod** — a scanned organic fragment that still needs a
  sling home, so the wreck can open the chain's last link. Once per run; the log keeps the
  wreck's last words
- **Discovery ladder, six rungs** — the first ICE delivered fits COOLANT (thrust burns 25% less),
  the first ORE fits PLATING (sling charges cost 30% less), the first ORG fits GARDEN FEED (fuel
  regrows while docked) **and lights the FAR ANCHOR beacon** — until then the anchor stands dark
  and takes nothing, so the chain genuinely opens the next site. Then the charted map itself pays,
  one rung at a time and never skipping: chart **5 sites → DEEP ECHO** (scan range +80), **6 sites
  → ANCHOR ×3** (far-belt cargo pays triple), **8 sites → FULL CHART** (every harvest +10%). One
  ORG delivery can cascade the whole ladder — feed lights anchor, anchor charts, chart deepens the
  echo, echo triples the anchor. The ladder over the shepherd log always shows the active rung and
  its price: `NEXT: chart 1 more site → ANCHOR ×3 · far pays triple`
- **Survey contracts** — five optional exploration orders queue over the log (CHART RELIC +6,
  VENT ICE +4, CHART WRECK +5, WRECK POD +5, MINE SPIRE ×2 +8): each pays **bonus cargo** the
  moment its work lands (`SURVEY COMPLETE — …` banner), progress counts whenever the work
  happens, and the chip strip always shows the last contract earned, the one in hand with its
  progress (`▸ SPIRE 1/2 +8`), and the next one waiting — goal-directed exploring on top of the
  harvest, never required to win
- **Sectors** — the arena reads as three survey regions (WEST REACH, THESSA LIMB, EAST REACH),
  each starting one chart short of complete; charting a sector's last place pays **+4** once
  (`SECTOR SURVEYED — …`), its name turning mint on the map. The log header counts `SECTORS n/3`
- **Dock at the ring** — the refit bay opens: **1** THRUSTER+ (accel +35%), **2** TANK+ (fuel max
  +30 and refill), **3** TRACTOR+ (grapple range +40px), paid from banked cargo; **F** trades
  2 banked cargo for a full tank on the spot (dock refuel)
- **P** pause · **R** restart · **Enter** launch from the title screen

Win by delivering 60 cargo — reachable on ring runs alone, faster once far-belt cargo starts
paying double at the anchor, and faster still when the ladder triples it. Lose when the fuel hits
zero with no fragment still flying a path a destination can catch. A run lasts about three to
four minutes; fragments arrive faster and from farther out the longer you fly.

## Modes

- `?seed=7` — deterministic fragment stream (any positive integer)
- `?auto=1` — autopilot flies the full loop (scan → chase the chain's next link → price both
  routes → sling to the better destination → dock and refit); add `&speed=6` to fast-forward,
  `&starve=1` to watch the out-of-fuel ending
- `?shot=cover|scan|discovery|end&seed=7` — staged frames used for the entry screenshots

## Run it

```
node serve.ts          # serves game/ at http://localhost:8080
```

The game is plain static files (canvas + ES modules, no build step, no network). To build the
make.fun submission output:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

One task per module under `game/src/`: `config`, `random`, `state`, `world`, `gravity`, `tug`,
`fragments`, `trajectory` (gravity-integrated prediction + route solver), `sling` (grapple,
charge, release), `routes` (pricing: `priceRoute`, `quoteSling`, `priceReturnRoute`,
`quoteDockRefuel`), `scan`, `harvest` (ring + anchor intake),
`chain` (the six-rung discovery ladder + the live scan/anchor/harvest values it drives),
`discoveries` (first-of-type deliveries), `refit` (refits + dock refuel),
`sites` (the 8-place site map + `dockDepot` / `revealRelic` / `ventBoostHeld` /
`mineSpire` / `salvageWreck` mechanics), `charting` (how places get named),
`survey` (the five survey contracts + their bonus payouts), `sectors` (the three
survey regions + completion bonuses), `hud`,
`route-panel` (three-row route pricing), `log-panel`, `render-chain` (the ladder picture),
`render-survey` (survey chips + sector labels),
`render-world` (starfield, gravity rings), `ambient` (ice motes + service drones),
`render-thessa` (the planet), `render-tug` + `render-tug-fx` + `render-tug-beam`,
`render-fragments`, `render-arcs`, `render-ring`, `render-anchor`,
`render-sites` composing `render-depot`, `render-relic`, `render-vent`, `render-spire`,
`render-wreck`, `render-belt` and `render-site-tags`,
`audio` (generative WebAudio, no assets), `input`, `autopilot`, `shots`, `main`.

MIT licensed — see `LICENSE`.
