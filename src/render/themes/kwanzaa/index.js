// The Kwanzaa theme: every plot a corner of a neighbourhood keeping the seven days from 26 December
// to New Year's Day. Its sub-themes (a gathering hall, the karamu feast, a harvest market, makers'
// row) are recipes in src/sim/themes.js; this is how it draws them. Finished work is mazao, a crop
// in a bowl on the harvest mat where the village has a flower bed. The countryside between the
// plots, the arrival square and the plots' landmarks stay the village's, and so do the villagers'
// own clothes, so a Kwanzaa plot can stand in any village.
import { buildingFrames, chimneyOf, drawKwanzaaBuilding, fitted, heightOf, shadowOf } from './buildings.js'
import { drawFinished } from './crops.js'
import { BED_EDGE, COVER_VARIANTS, ROAD_EDGE, drawBed, drawCover, drawFence, drawFringe, drawGround, drawRoad, drawTrail, drawVerge, kwanzaaCover, patches } from './ground.js'
import { drawKwanzaaInterior } from './interiors.js'
import { drawKwanzaaSpotlight } from './spotlights.js'

/** @type {import('../index.js').ThemePack} */
export const kwanzaa = {
  id: 'kwanzaa',
  sprite(name, frame, p) {
    const [group, a, b] = name.split('.')
    const n = Number(b || 0)
    switch (group) {
      case 'fx':
        // Its own markers for a spotlight. Every other effect means what it does in every theme.
        return a === 'spotlight' ? drawKwanzaaSpotlight(b) : null
      case 'building':
        return drawKwanzaaBuilding({ kind: a, stage: n, accent: p.accent, variant: p.variant, lit: p.lit, frame, wall: p.wall, roofs: p.roofs, low: p.low, wear: p.wear, grade: p.grade })
      case 'fence':
        return drawFence(Number(a), n)
      case 'flower':
        return drawFinished(Number(a), n, p.color)
      case 'interior':
        // Inside one of its buildings: what the room is made of, and the things in it that could
        // only be here. Everything else in a room is the village's, and means what it does there.
        return drawKwanzaaInterior(a, n)
      case 'tile':
        if (a === 'yard') return drawGround(n, p.tone)
        if (a === 'trail') return drawTrail(n, p.links || 0, p.tone)
        if (a === 'road') return drawRoad(n)
        if (a === 'bed') return drawBed(n)
        return null
      case 'deco':
        if (a === 'verge') return drawVerge(n, p.tone)
        // Where the lane meets the plot's ground. Grass hanging over it from the wild is the
        // village's, so only the plot's own ground is drawn here.
        if (a === 'fringe') return p.ground === 'yard' ? drawFringe(n, p.tone) : null
        if (Object.hasOwn(COVER_VARIANTS, a)) return drawCover(a, n, p.tone)
        return null
    }
    // Everything in fx says what it means in every theme — badges, rings, smoke, shadows, the
    // birds — and is left exactly as it is.
    return null
  },
  buildings: { fitted, heightOf, shadowOf, frames: buildingFrames, chimneyOf },
  cover: kwanzaaCover,
  patches,
  edges: { road: ROAD_EDGE, bed: BED_EDGE },
}
