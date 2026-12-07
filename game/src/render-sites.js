// The field sites as physical places, one renderer per place:
// KESTREL DEPOT, the CHOIR RELIC, the ICE VENT, the ORE SPIRE, the
// DRIFT WRECK and the FAR BELT lane. Uncharted places stay dim
// silhouettes — the scan is what brings them into colour. This file
// only composes them in draw order; name tags ride in a late pass
// (render-site-tags.js) so they stay readable over plume wash.
import { renderDepot } from './render-depot.js';
import { renderRelic } from './render-relic.js';
import { renderVent } from './render-vent.js';
import { renderSpire } from './render-spire.js';
import { renderWreck } from './render-wreck.js';
import { renderBeltLane } from './render-belt.js';

export { renderSiteTags } from './render-site-tags.js';

export function renderSites(ctx, state) {
  renderBeltLane(ctx, state);
  renderRelic(ctx, state);
  renderDepot(ctx, state);
  renderVent(ctx, state);
  renderSpire(ctx, state);
  renderWreck(ctx, state);
}
