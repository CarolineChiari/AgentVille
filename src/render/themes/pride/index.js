// The Pride theme: every plot a street on the parade route. Each folder flies its own flag (its
// sub-theme: progress pride, transgender, bisexual, lesbian, nonbinary, pansexual, asexual or
// intersex, recipes in src/sim/themes.js) on its buildings and paints them in its colours; the
// rainbow is on the fences, the bunting and the crosswalks, which belong to everybody. Finished work
// is a small flag planted in the plot's flag row where the village has a garden. The countryside
// between the plots, the arrival square and the plots' landmarks stay the village's, so a Pride plot
// can stand in any village.
import { buildingFrames, chimneyOf, drawPrideBuilding, fitted, heightOf, shadowOf } from './buildings.js'
import { drawFinished } from './flags.js'
import { BED_EDGE, COVER_VARIANTS, ROAD_EDGE, drawBed, drawCover, drawFence, drawFringe, drawGround, drawRoad, drawTrail, drawVerge, patches, prideCover } from './ground.js'
import { drawPrideInterior } from './interiors.js'
import { drawPrideSpotlight } from './spotlights.js'

/** @type {import('../index.js').ThemePack} */
export const pride = {
  id: 'pride',
  sprite(name, frame, p) {
    const [group, a, b] = name.split('.')
    const n = Number(b || 0)
    switch (group) {
      case 'fx':
        // Its own markers for a spotlight. Every other effect means what it does in every theme.
        return a === 'spotlight' ? drawPrideSpotlight(b) : null
      case 'building':
        return drawPrideBuilding({ kind: a, stage: n, accent: p.accent, variant: p.variant, lit: p.lit, frame, wall: p.wall, roofs: p.roofs, low: p.low, wear: p.wear, grade: p.grade })
      case 'fence':
        return drawFence(Number(a), n)
      case 'flower':
        return drawFinished(Number(a), n, p.color)
      case 'interior':
        // Inside one of its buildings: what the room is made of, and the things in it that could
        // only be here. Everything else in a room is the village's, and means what it does there.
        return drawPrideInterior(a, n)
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
  cover: prideCover,
  patches,
  edges: { road: ROAD_EDGE, bed: BED_EDGE },
}
