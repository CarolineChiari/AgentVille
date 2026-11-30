// Pride ground, ways and fences: a lawn trodden with confetti, a mown park lawn, a boardwalk by
// the water or plaza paving inside each plot, a paved street round it with a rainbow crosswalk
// painted across it here and there, a trodden path across the plot, and fences of flagposts,
// rainbow bunting, ribboned rails and white pickets.
//
// Contract (see ThemePack in ../index.js and the village's src/render/sprites/tiles.js):
// - `tone` is a plot's yard, an index into THEMES.pride.dims.yard (confetti, lawn, boardwalk, plaza).
// - Ground, trail and road tiles are 16×16 and fully opaque; each variant is its own picture.
// - A fence's `style` indexes THEMES.pride.dims.fence; `mask` which sides carry on (1 N, 2 E, 4 S,
//   8 W). A straight run meets the next tile's edge to edge, so nothing a run draws may differ in
//   shape between its first column and its last. Every pattern below therefore has a period that
//   divides 15 — 3 or 5 — which is the only way column 0 and column 15 agree.
// - `patches(tone)` is [plain, sunny, lush]: the ground's plain colours, and what each becomes
//   where it has dried out and where it grows lush. Only pixels exactly a plain colour change.
// - `prideCover` is pure: the same tile always has the same thing lying on it, or nothing.
// - Fences aren't told the plot's sub-theme, so they fly the rainbow, which belongs to everybody;
//   a folder's own flag is on its buildings.
import { PALETTE as P, shade } from '../../sprites/palette.js'
import { PixelCanvas } from '../../sprites/pixel.js'
import { mulberry32 } from '../../../sim/rng.js'
import { fbm, lattice } from '../../../sim/noise.js'
import { RAINBOW, drawFlag } from './banners.js'

const T = 16
const LEAVES = 0
const LAWN = 1
const BOARDS = 2

const toneOf = (tone) => (tone || 0) % P.prideGround.length
/** A ground's colours: base, shade, light, deepest. All four are its plain colours. */
const groundOf = (tone) => P.prideGround[toneOf(tone)]
/** The colours of the confetti that falls on everything: the rainbow's. */
const FALL = RAINBOW

/** How many looks each thing lying about has; drawn as `deco.<kind>.<variant>`. */
export const COVER_VARIANTS = { confetti: 2, glitter: 2, pennants: 2, handflag: 2, petalscatter: 2, streamer: 1 }
/** The lip drawn where the lane meets anything else: its kerb of worn concrete. */
export const ROAD_EDGE = P.paradeLaneEdge
/** What the finished-work bed is edged in: the boards that hold its mulch in. */
export const BED_EDGE = P.barnTimberDark

// ---------- the ground ----------

/** Seeds per kind of tile, so a path and a ground of the same variant don't share a scatter. */
const SEED = { ground: 71, trail: 72, road: 73 }

function scatter(rand, n, draw) {
  for (let i = 0; i < n; i++) draw(Math.floor(rand() * T), Math.floor(rand() * T))
}

/** A tuft of dry grass: three blades. */
function tuft(pc, x, y, c, dark) {
  pc.px(x, y, dark)
  pc.px(x + 1, y - 1, c)
  pc.px(x + 1, y, dark)
  pc.px(x + 2, y, c)
}

/** One bit of confetti: two pixels, in whichever colour. */
function fallen(pc, x, y, i) {
  const c = FALL[i % FALL.length]
  pc.px(x, y, c)
  pc.px(x + 1, y + (i & 1), c)
}

/** The ground itself, before anything is found in it. */
function texture(pc, rand, t) {
  const [base, dark, light, deep] = P.prideGround[t]
  pc.rect(0, 0, T, T, base)
  if (t === LEAVES) {
    // A lawn trodden by the crowd, confetti lying on top of the grass.
    scatter(rand, 14, (x, y) => pc.px(x, y, dark))
    scatter(rand, 10, (x, y) => pc.px(x, y, light))
    scatter(rand, 4, (x, y) => pc.px(x, y, deep))
    let i = 0
    scatter(rand, 9, (x, y) => fallen(pc, x, y, i++))
  } else if (t === LAWN) {
    // A park lawn mown in broad stripes, a few clover tufts and a bit of confetti.
    for (let y = 0; y < T; y++) if (y % 8 < 4) pc.hline(0, T - 1, y, dark)
    scatter(rand, 9, (x, y) => tuft(pc, x, y, light, dark))
    scatter(rand, 5, (x, y) => pc.px(x, y, deep))
    scatter(rand, 3, (x, y) => fallen(pc, x, y, x + y))
  } else if (t === BOARDS) {
    // A boardwalk by the water: boards laid across on a period of four, a nail head here and
    // there and confetti caught between them.
    for (let y = 0; y < T; y++) {
      const s = y % 4
      if (s === 0) pc.hline(0, T - 1, y, light)
      else if (s === 2) pc.hline(0, T - 1, y, dark)
      else if (s === 3) pc.hline(0, T - 1, y, deep)
    }
    // The boards' ends, staggered, so they read as planks and not as ridges.
    for (let y = 0; y < T; y += 4) pc.vline((y * 5 + 3) % T, y, y + 2, deep)
    scatter(rand, 5, (x, y) => pc.px(x, y - (y % 4) + 1, deep))
    scatter(rand, 3, (x, y) => fallen(pc, x, y, x))
  } else {
    // Plaza paving: square slabs, the joints dark and a bit of confetti caught in them.
    for (let y = 0; y < T; y++) {
      const row = y >> 3
      for (let x = 0; x < T; x++) {
        const u = (x + row * 5) % 8
        if (y % 8 === 7 || u === 7) pc.px(x, y, deep)
        else if (y % 8 === 0 || u === 0) pc.px(x, y, light)
      }
    }
    scatter(rand, 12, (x, y) => pc.px(x, y, dark))
    scatter(rand, 3, (x, y) => fallen(pc, x, y, x + y))
  }
}

/** What a rare tile has in it: variants 3, 4 and 5 of each ground. */
function find(pc, rand, t, variant) {
  const [, dark, light] = P.prideGround[t]
  const x = 4 + Math.floor(rand() * 6)
  const y = 4 + Math.floor(rand() * 6)
  const k = variant - 3
  if (k === 0) {
    // A drift of confetti heaped where the crowd stood, the brightest on top.
    pc.ellipse(x, y, 4.5, 2.5, dark)
    for (let i = 0; i < 9; i++) fallen(pc, x - 4 + ((i * 3) % 8), y - 2 + ((i * 5) % 4), i + t)
  } else if (k === 1) {
    // A dropped hand flag, the rainbow on a white stick, lying on its side.
    pc.hline(x - 3, x + 1, y + 3, P.porchWhiteDark)
    drawFlag(pc, x + 2, y, 4, 4, 0)
  } else {
    // Glitter, a scatter of single bright pixels, and a ribbon dropped in a curl.
    for (let i = 0; i < 7; i++) pc.px(x - 3 + ((i * 3) % 7), y + ((i * 2) % 4), i % 2 ? P.prideWhite : P.starGold)
    pc.line(x - 3, y + 5, x + 3, y + 4, RAINBOW[t % RAINBOW.length])
    pc.hline(x - 1, x + 2, y + 6, light)
  }
}

/**
 * A plot's ground. Variants 0–2 are plain and carry the ground; 3–5 are rare (see TILE_WEIGHTS in
 * the village's tiles) and each holds something the crowd has left there.
 */
export function drawGround(variant, tone) {
  const t = toneOf(tone)
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 149 + t * 6151 + SEED.ground)
  texture(pc, rand, t)
  if (variant >= 3) find(pc, rand, t, variant)
  return pc
}

/**
 * The flag bed, where the village has its flower bed: mulched soil under straw in rows, a
 * hollow dibbed for every spot a flag stands on. The hollows are on the village's grid, 8 px
 * apart: variant 0 is the patch's top row, variant 1 every row below it, which carries the grid on
 * from the row above (see the village's `bed` tile). Its soil is its own, not the plot's ground,
 * so a flag reads against it whatever the plot is laid in.
 */
export function drawBed(variant) {
  const pc = new PixelCanvas(T, T)
  pc.rect(0, 0, T, T, P.lawnSoil)
  for (let y = 0; y < T; y++) {
    for (let x = 0; x < T; x++) {
      const s = y % 4
      if (s === 1) pc.px(x, y, (x * 5 + y) % 7 ? P.lawnSoilLight : P.lawnSoil)
      else if (s === 3) pc.px(x, y, P.lawnSoilDark)
    }
  }
  for (const y0 of variant ? [-4, 4] : [4]) {
    for (const x0 of [0, 8]) {
      pc.hline(x0 + 3, x0 + 5, y0 + 6, P.lawnSoilDeep)
      pc.px(x0 + 4, y0 + 5, P.lawnSoilDeep)
      // Straw pulled round the hollow.
      pc.px(x0 + 2, y0 + 5, P.hayDark)
      pc.px(x0 + 6, y0 + 5, P.hay)
    }
  }
  if (!variant) {
    // The top row is where the patch starts: a line strung along it on two pegs.
    pc.hline(0, T - 1, 1, P.hayLight)
    pc.px(1, 0, P.barnTimber)
    pc.px(14, 0, P.barnTimber)
  }
  return pc
}

// ---------- the path across a plot ----------

/** Where the path runs across its tile: 8 px wide, down the middle, so arms meet their neighbours'. */
const LO = 4
const HI = 11

/**
 * A path trodden across the plot: packed earth 8 px wide down the middle of the tile, an arm out
 * of each linked side to its edge, and the ground's own edge ragged either side.
 */
export function drawTrail(variant, links, tone) {
  const t = toneOf(tone)
  const g = P.prideGround[t]
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 149 + links * 19 + t * 6151 + SEED.trail)
  texture(pc, rand, t)
  const N = links & 1
  const E = links & 2
  const S = links & 4
  const W = links & 8
  const down = N || S
  const across = E || W || !down
  const earth = (x0, y0, x1, y1) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const n = (x * 7 + y * 13 + variant * 3) % 11
        pc.px(x, y, n === 0 ? P.paradeLaneDark : n === 5 ? P.paradeLaneLight : P.paradeLane)
      }
    }
  }
  const dy0 = N ? 0 : LO
  const dy1 = S ? T - 1 : HI
  const ax0 = W ? 0 : LO
  const ax1 = E ? T - 1 : HI
  if (down) earth(LO, dy0, HI, dy1)
  if (across) earth(ax0, LO, ax1, HI)
  const ragged = (x, y) => {
    if ((x * 3 + y * 5) % 4 === 0) pc.px(x, y, g[1])
  }
  if (down) for (let y = dy0; y <= dy1; y++) {
    ragged(LO, y)
    ragged(HI, y)
  }
  if (across) for (let x = ax0; x <= ax1; x++) {
    ragged(x, LO)
    ragged(x, HI)
  }
  // Something on the path, by variant.
  if (variant === 1) pc.hline(6, 8, 9, P.paradeLaneLight)
  else if (variant === 2) fallen(pc, 7, 7, 1)
  else if (variant === 3) {
    pc.px(6, 8, P.paradeLaneEdge)
    pc.px(7, 9, P.paradeLaneEdge)
  }
  return pc
}

// ---------- the lane round a plot ----------

/**
 * The street round a plot: worn concrete, grit and small stones in a pale binding, the stones on a
 * scatter rather than a grid so the lane reads as one surface running on. Variants 0–2 are plain;
 * 3 has a rainbow crosswalk painted across it, 4 a scatter of glitter, 5 a drift of confetti.
 */
export function drawRoad(variant) {
  const pc = new PixelCanvas(T, T)
  const rand = mulberry32(variant * 149 + SEED.road * 6151)
  pc.rect(0, 0, T, T, P.paradeLane)
  scatter(rand, 22, (x, y) => pc.px(x, y, P.paradeLaneDark))
  scatter(rand, 16, (x, y) => pc.px(x, y, P.paradeLaneLight))
  for (let i = 0; i < 5; i++) {
    const x = Math.floor(rand() * 15)
    const y = Math.floor(rand() * 15)
    pc.px(x, y, P.fieldstoneLight)
    pc.px(x, y + 1, P.paradeLaneEdge)
    pc.px(x + 1, y, P.fieldstone)
  }
  if (variant === 3) {
    // The crosswalk: the rainbow's six stripes, two pixels each, painted from kerb to kerb, worn
    // pale here and there where the parade has walked them.
    RAINBOW.forEach((c, i) => pc.rect(2 + i * 2, 0, 2, T, c))
    for (let y = 0; y < T; y += 5) pc.px(3 + ((y * 3) % 11), y + 2, P.paradeLaneLight)
  } else if (variant === 4) {
    for (let i = 0; i < 10; i++) pc.px(Math.floor(rand() * T), Math.floor(rand() * T), i % 2 ? P.prideWhite : P.starGold)
  } else if (variant === 5) {
    for (let i = 0; i < 8; i++) fallen(pc, Math.floor(rand() * 14), Math.floor(rand() * 14), i)
  }
  return pc
}

// ---------- fences ----------

/** A timber post down a column, from y0 to y1. */
function post(pc, x, y0, y1, face = P.barnTimber, dark = P.barnTimberDark, light = P.barnTimberLight) {
  pc.vline(x, y0, y1, face)
  pc.vline(x + 1, y0, y1, dark)
  pc.px(x, y0, light)
  pc.px(x + 1, y0, face)
}

/** A small rainbow flag on a pole at column x, flying to the right: the top row is y0. */
function flag(pc, x, y0) {
  pc.vline(x, y0, y0 + 5, P.starGold)
  drawFlag(pc, x + 1, y0, 3, 4, 0)
}

/** The rainbow colour of a pennant `k` along a run, so neighbouring tiles carry the order on. */
const hue = (k) => RAINBOW[((k % RAINBOW.length) + RAINBOW.length) % RAINBOW.length]

/**
 * Each style draws a run across the tile (x from a to b, at the fence's height), a run down it
 * (y from a to b), and the post that stands at a corner or the end of a run.
 */
const FENCE_DRAW = {
  // Flagposts: a white post every fifth column, a rainbow flag flying from the ones in the middle
  // of the tile, and a rope strung between them.
  flagposts: {
    across(pc, a, b) {
      pc.hline(a, b, 9, P.prideTrim)
      pc.hline(a, b, 10, P.porchWhiteDark)
      for (let x = a; x <= b; x++) {
        if (x % 5 !== 0) continue
        post(pc, x, 5, 15, P.porchWhite, P.porchWhiteDark, P.porchWhiteLight)
        if (x === 5 || x === 10) flag(pc, x, 1) // never within two columns of the tile's edge
      }
    },
    down(pc, a, b) {
      pc.vline(6, a, b, P.porchWhiteLight)
      pc.vline(7, a, b, P.porchWhite)
      pc.vline(9, a, b, P.prideTrim)
      pc.vline(10, a, b, P.porchWhiteDark)
      for (let y = a; y <= b; y++) if (y % 5 === 0) pc.hline(5, 10, y, hue(y / 5))
    },
    post(pc) {
      pc.rect(6, 3, 4, 13, P.porchWhite)
      pc.vline(6, 3, 15, P.porchWhiteLight)
      pc.vline(9, 3, 15, P.porchWhiteDark)
      flag(pc, 10, 0)
      pc.hline(3, 12, 9, P.prideTrim)
      return pc
    },
  },
  // Bunting: two rails on stakes with rainbow pennants swagged along the top one, a pennant every
  // fifth column in the rainbow's order.
  bunting: {
    across(pc, a, b) {
      for (const y of [7, 11]) {
        pc.hline(a, b, y, P.barnTimberLight)
        pc.hline(a, b, y + 1, P.barnTimber)
        pc.hline(a, b, y + 2, P.barnTimberDark)
      }
      for (let x = a; x <= b; x++) {
        if (x % 5 === 0) {
          pc.vline(x, 4, 15, P.barnTimberDark)
          pc.vline(x + 1, 5, 15, P.barnTimber)
          pc.px(x, 4, P.barnTimberLight)
        }
        if (x % 5 !== 2) continue
        const c = hue(Math.floor(x / 5))
        pc.hline(x - 1, x + 1, 5, c)
        pc.hline(x - 1, x + 1, 6, c)
        pc.px(x, 4, c)
        pc.px(x, 3, c)
      }
    },
    down(pc, a, b) {
      pc.vline(6, a, b, P.barnTimberLight)
      pc.vline(7, a, b, P.barnTimber)
      pc.vline(8, a, b, P.barnTimberDark)
      for (let y = a; y <= b; y++) if (y % 5 === 0) pc.hline(5, 9, y, hue(y / 5))
    },
    post(pc) {
      pc.rect(6, 3, 4, 13, P.barnTimber)
      pc.vline(6, 3, 15, P.barnTimberLight)
      pc.vline(9, 3, 15, P.barnTimberDark)
      pc.hline(6, 9, 3, P.barnTimberLight)
      pc.hline(10, 12, 5, P.prideRed)
      pc.hline(10, 12, 6, P.prideYellow)
      pc.px(11, 7, P.prideBlue)
      return pc
    },
  },
  // A low white rail on posts, a ribbon of each rainbow colour tied round it in turn, the ends
  // hanging down.
  ribbons: {
    across(pc, a, b) {
      pc.hline(a, b, 8, P.porchWhiteLight)
      pc.hline(a, b, 9, P.porchWhite)
      pc.hline(a, b, 10, P.porchWhiteDark)
      for (let x = a; x <= b; x++) {
        const u = x % 5
        if (u === 0) post(pc, x, 6, 15, P.porchWhite, P.porchWhiteDark, P.porchWhiteLight)
        if (u !== 3) continue
        const c = hue(Math.floor(x / 5) * 2)
        pc.vline(x, 8, 10, c)
        pc.px(x - 1, 7, c)
        pc.px(x + 1, 7, c)
        pc.vline(x - 1, 11, 13, c)
        pc.vline(x + 1, 11, 12, shade(c, -0.25))
      }
    },
    down(pc, a, b) {
      pc.vline(7, a, b, P.porchWhiteLight)
      pc.vline(8, a, b, P.porchWhite)
      pc.vline(9, a, b, P.porchWhiteDark)
      for (let y = a; y <= b; y++) {
        if (y % 5 !== 3) continue
        const c = hue(Math.floor(y / 5) * 2)
        pc.hline(6, 10, y, c)
        pc.px(11, y + 1, c)
      }
    },
    post(pc) {
      pc.rect(6, 4, 4, 12, P.porchWhite)
      pc.vline(6, 4, 15, P.porchWhiteLight)
      pc.vline(9, 4, 15, P.porchWhiteDark)
      pc.hline(5, 10, 4, P.porchWhiteLight)
      RAINBOW.forEach((c, i) => pc.px(6 + (i % 4), 6 + (i >> 2), c))
      return pc
    },
  },
  // A white picket fence, with a ribbon along the top rail in the rainbow's colours.
  picket: {
    across(pc, a, b) {
      pc.hline(a, b, 7, P.prideTrim)
      pc.hline(a, b, 8, P.porchWhiteDark)
      pc.hline(a, b, 12, P.prideTrim)
      pc.hline(a, b, 13, P.porchWhiteDark)
      for (let x = a; x <= b; x++) {
        const u = x % 5
        if (u === 4) continue
        pc.vline(x, u === 2 ? 4 : 5, 14, u === 0 ? P.porchWhiteDark : P.prideTrim)
        if (u === 2) pc.px(x, 4, P.porchWhiteLight)
      }
      // Ribbon along the top rail, a colour for each picket.
      for (let x = a; x <= b; x++) if (x % 5 === 1) pc.px(x, 6, hue(Math.floor(x / 5)))
    },
    down(pc, a, b) {
      pc.vline(6, a, b, P.prideTrim)
      pc.vline(7, a, b, P.porchWhiteDark)
      pc.vline(9, a, b, P.prideTrim)
      pc.vline(10, a, b, P.porchWhiteDark)
      for (let y = a; y <= b; y++) if (y % 5 === 0) pc.hline(5, 11, y, P.porchWhiteDark)
    },
    post(pc) {
      pc.rect(6, 2, 4, 14, P.prideTrim)
      pc.vline(9, 2, 15, P.porchWhiteDark)
      pc.hline(5, 10, 2, P.prideTrim)
      pc.hline(6, 9, 1, P.porchWhiteDark)
      pc.px(7, 4, P.prideRed)
      pc.px(8, 5, P.prideBlue)
      return pc
    },
  },
}
const STYLES = ['flagposts', 'bunting', 'ribbons', 'picket']

/**
 * A plot's fence, one tile of it. A run reaches the edge of the tile on a linked side and stops
 * in the middle otherwise, so it ends in a post at a gap and turns a proper corner.
 */
export function drawFence(style, mask) {
  const pc = new PixelCanvas(T, T)
  const f = FENCE_DRAW[STYLES[style]] || FENCE_DRAW.bunting
  const across = mask & (2 | 8)
  const down = mask & (1 | 4)
  if (across) f.across(pc, mask & 8 ? 0 : 7, mask & 2 ? T - 1 : 8)
  if (down) f.down(pc, mask & 1 ? 0 : 7, mask & 4 ? T - 1 : 8)
  const straight = mask === (2 | 8) || mask === (1 | 4)
  if (!straight) f.post(pc)
  return pc
}

/**
 * What lies at a fence's foot where the mower doesn't reach: dry grass, a clover vine, a bit of
 * confetti. `mask` as the fence's (1 N, 2 E, 4 S, 8 W). The grass is drawn in the ground's own
 * colours, so the patches tint it along with the ground round it.
 */
export function drawVerge(mask, tone) {
  const pc = new PixelCanvas(T, T)
  const [, dark, light, deep] = groundOf(tone)
  const rand = mulberry32(mask * 883 + toneOf(tone) * 149 + 57)
  const long = (x, y) => {
    pc.vline(x, y - 2, y, dark)
    pc.px(x + 1, y - 1, light)
    pc.px(x + 1, y, dark)
    pc.px(x - 1, y, deep)
  }
  const vine = (x, y) => {
    pc.hline(x, x + 2, y, P.bine)
    pc.px(x + 1, y - 1, P.vegLeafDark)
    pc.px(x + 2, y + 1, P.bine)
  }
  const across = mask & (2 | 8)
  const down = mask & (1 | 4)
  if (across) {
    const x0 = mask & 8 ? 0 : 4
    const x1 = mask & 2 ? T - 3 : 10
    long(x0 + 1 + Math.floor(rand() * 2), 15)
    for (let x = x0 + 3; x <= x1; x += 3) {
      const r = rand()
      if (r < 0.4) long(x, 15)
      else if (r < 0.6) vine(x, 14)
      else if (r < 0.8) fallen(pc, x, 13, x)
    }
    for (let x = x0; x <= x1; x++) if (rand() < 0.2) pc.px(x, 15, light)
  }
  if (down) {
    const left = !(mask & 8)
    const right = !(mask & 2)
    for (let y = mask & 1 ? 3 : 6; y <= (mask & 4 ? 14 : 10); y += 3) {
      if (left && rand() < 0.5) long(2, y)
      if (right && rand() < 0.5) long(12, y)
    }
    if (right) vine(12, mask & 4 ? 14 : 10)
    else if (left) vine(2, mask & 4 ? 14 : 10)
  }
  if (!across && !down) {
    long(3, 15)
    vine(9, 14)
    fallen(pc, 6, 13, 2)
  }
  return pc
}

/**
 * The plot's ground spilling over the edge of the lane: leaf litter and earth creeping out onto
 * the packed lane. Variant `side * 2 + k`, as the village's grass fringe: side 0 top, 1 right, 2
 * bottom, 3 left of the lane's tile, k one of two scatters, and 8 more leaves the mouth of a path
 * open.
 */
export function drawFringe(variant, tone) {
  const pc = new PixelCanvas(T, T)
  const [base, dark, light] = groundOf(tone)
  const mouth = variant >= 8
  const side = (variant & 7) >> 1
  const rand = mulberry32(variant * 661 + toneOf(tone) * 79 + 67)
  const set = (i, d, c) => {
    if (side === 0) pc.px(i, d, c)
    else if (side === 1) pc.px(T - 1 - d, i, c)
    else if (side === 2) pc.px(i, T - 1 - d, c)
    else pc.px(d, i, c)
  }
  const open = (i) => mouth && i >= 4 && i <= 11
  let n = 0
  for (let i = 0; i < T; i++) {
    const r = rand()
    if (r < 0.3 || open(i)) continue
    set(i, 0, r < 0.7 ? base : dark)
    if (r > 0.8) set(i, 1, r > 0.9 ? light : base)
    n++
  }
  for (let s = 0; s < 3; s++) {
    const i = Math.floor(rand() * T)
    if (open(i) || rand() < 0.3) continue
    set(i, 2 + Math.floor(rand() * 2), dark)
    n++
  }
  if (!n) set(0, 0, base)
  return pc
}

// ---------- what lies about ----------

/** A shadow on the ground under whatever has been drawn, where it meets the ground. */
function dropShadow(pc) {
  const under = []
  for (let y = 1; y < T; y++) for (let x = 0; x < T; x++) if (!pc.opaque(x, y) && pc.opaque(x, y - 1)) under.push(x, y)
  for (let i = 0; i < under.length; i += 2) pc.px(under[i], under[i + 1], P.shadow)
  return pc
}

/** Flat things that lie about on a plot: `deco.<kind>.<variant>`, over the ground of `tone`. */
export function drawCover(kind, variant, tone) {
  const pc = new PixelCanvas(T, T)
  if (kind === 'confetti') {
    // Confetti scattered thick, the bright bits on top.
    const n = variant ? 16 : 10
    for (let i = 0; i < n; i++) fallen(pc, 2 + ((i * 5) % 11), 4 + ((i * 7) % 9), i)
    return pc
  }
  if (kind === 'glitter') {
    // Glitter: single bright pixels, gold and white, thrown in handfuls.
    const n = variant ? 14 : 9
    for (let i = 0; i < n; i++) pc.px(1 + ((i * 7) % 14), 2 + ((i * 5) % 13), i % 3 ? P.starGold : P.prideWhite)
    return pc
  }
  if (kind === 'pennants') {
    // Bunting that has come down: little triangles in the rainbow's colours.
    const n = variant ? 6 : 4
    for (let i = 0; i < n; i++) {
      const x = 1 + ((i * 5) % 12)
      const y = 3 + ((i * 7) % 11)
      const c = RAINBOW[(i * 2 + variant) % RAINBOW.length]
      pc.hline(x, x + 2, y, c)
      pc.px(x + 1, y + 1, c)
    }
    return pc
  }
  if (kind === 'handflag') {
    // A hand flag dropped on the grass: a white stick and the rainbow, or another of the flags.
    pc.line(3, 12, 9, 9, P.porchWhiteDark)
    drawFlag(pc, 9, 5, 5, 4, variant ? 1 : 0)
    return dropShadow(pc)
  }
  if (kind === 'petalscatter') {
    // Petals thrown from a float, pink and white.
    const n = variant ? 8 : 5
    for (let i = 0; i < n; i++) {
      const x = 1 + ((i * 5) % 12)
      const y = 3 + ((i * 7) % 11)
      pc.hline(x, x + 1, y, i % 2 ? P.transPink : P.prideTrim)
      pc.px(x + 1, y + 1, P.lesbianPink)
    }
    return pc
  }
  // streamer: a curl of ribbon dropped in passing, in three of the rainbow's colours.
  pc.line(4, 12, 11, 5, P.prideRed)
  pc.line(5, 12, 12, 6, P.prideGreen)
  pc.line(5, 11, 11, 4, P.prideYellow)
  pc.px(3, 13, P.prideViolet)
  return dropShadow(pc)
}

/**
 * Where things lie: slow noise, a step every few tiles, so they gather in drifts rather than
 * peppering the ground, and only some tiles in a drift, so a drift thins out raggedly.
 */
const DRIFT_SCALE = 1 / 4.5
const LOOSE_DRIFT = 0.62
const LOOSE_FILL = 0.3
const WORK_DRIFT = 0.68
/** How much of a working drift holds anything, by ground. */
const WORK_FILL = [0.3, 0.2, 0.22, 0.2]
/** What gathers in a drift, by ground: confetti on the trodden lawn, petals on the park lawn, bunting down on the boardwalk. */
const WORK = ['confetti', 'petalscatter', 'pennants', 'confetti']
/** And what lies loose everywhere between the drifts. */
const LOOSE = ['glitter', 'glitter', 'petalscatter', 'glitter']
/** The odd thing, anywhere, by ground. */
const ODDS = [
  ['streamer', 'handflag', 'pennants', 'glitter'],
  ['streamer', 'handflag', 'confetti', 'pennants'],
  ['handflag', 'streamer', 'confetti', 'glitter'],
  ['confetti', 'streamer', 'handflag', 'petalscatter'],
]
const ODD_SHARE = 0.03

/** What lies on the plot ground tile (tx, ty), if anything: `{ kind, variant }`, or null. */
export function prideCover(tx, ty, tone) {
  const t = toneOf(tone)
  const h = lattice(tx, ty, 791)
  const v = lattice(tx, ty, 792)
  const x = tx * DRIFT_SCALE
  const y = ty * DRIFT_SCALE
  if (fbm(x, y, 737) > WORK_DRIFT) {
    const kind = WORK[t]
    if (h < WORK_FILL[t]) return { kind, variant: Math.floor(v * COVER_VARIANTS[kind]) }
  } else if (fbm(x, y, 731) > LOOSE_DRIFT) {
    const kind = LOOSE[t]
    if (h < LOOSE_FILL) return { kind, variant: v < 0.55 ? 0 : 1 }
  }
  if (h > 1 - ODD_SHARE) {
    const list = ODDS[t]
    const kind = list[Math.floor(v * list.length)]
    return { kind, variant: Math.floor(lattice(tx, ty, 793) * COVER_VARIANTS[kind]) }
  }
  return null
}

/** The ground's plain colours, each paired with its dry partner and its lush one. */
export function patches(tone) {
  const t = toneOf(tone)
  return [P.prideGround[t], P.prideGroundSunny[t], P.prideGroundLush[t]]
}
